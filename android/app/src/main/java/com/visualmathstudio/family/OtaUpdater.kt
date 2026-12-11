package com.visualmathstudio.family

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Atomic, SHA-256 verified Over-The-Air (OTA) bundle updater for Family Math Studio.
 *
 * - Keeps 100% offline fallback inside APK assets/www/.
 * - Downloads new HTML bundles from your GitHub Pages manifest.json into filesDir/ota_staging/,
 *   verifies every file's SHA-256 digest, and only then swaps ota_staging -> ota_active atomically.
 * - Zero impact on WebView localStorage (origin stays https://appassets.androidplatform.net).
 */
class OtaUpdater(private val context: Context) {

    private val activeDir = File(context.filesDir, "ota_active")
    private val stagingDir = File(context.filesDir, "ota_staging")
    private val backupDir = File(context.filesDir, "ota_prev")

    data class VersionInfo(
        val activeVersion: String,
        val bundledVersion: String,
        val usingOta: Boolean,
        val otaBaseUrl: String,
    )

    sealed class UpdateResult {
        data class Updated(val newVersion: String) : UpdateResult()
        data class UpToDate(val currentVersion: String) : UpdateResult()
        data class Error(val messageHe: String) : UpdateResult()
    }

    fun getVersionInfo(): VersionInfo {
        val manifestFile = File(activeDir, "manifest.json")
        if (manifestFile.exists()) {
            try {
                val json = JSONObject(manifestFile.readText(Charsets.UTF_8))
                val v = json.optString("version", "")
                if (v.isNotBlank() && File(activeDir, "index.html").exists()) {
                    return VersionInfo(
                        activeVersion = v,
                        bundledVersion = BuildConfig.BUNDLED_VERSION,
                        usingOta = true,
                        otaBaseUrl = normalizedBaseUrl(),
                    )
                }
            } catch (_: Exception) {
                // Fall back to bundled version info if local manifest is corrupt
            }
        }
        return VersionInfo(
            activeVersion = BuildConfig.BUNDLED_VERSION,
            bundledVersion = BuildConfig.BUNDLED_VERSION,
            usingOta = false,
            otaBaseUrl = normalizedBaseUrl(),
        )
    }

    /** Safely resolves a relative web asset inside ota_active if present. */
    fun resolveActiveFile(relativePath: String): File? {
        val clean = sanitizeRelativePath(relativePath) ?: return null
        if (!File(activeDir, "manifest.json").exists()) return null
        val target = File(activeDir, clean)
        val canonicalRoot = activeDir.canonicalPath + File.separator
        if (!target.canonicalPath.startsWith(canonicalRoot)) return null
        return if (target.exists() && target.isFile) target else null
    }

    fun rollbackToBundled() {
        activeDir.deleteRecursively()
        stagingDir.deleteRecursively()
        backupDir.deleteRecursively()
    }

    fun isWifiConnected(): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) &&
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    fun checkAndApply(
        onProgress: (state: String, msgHe: String) -> Unit,
    ): UpdateResult {
        val baseUrl = normalizedBaseUrl()
        if (baseUrl.isBlank() || !baseUrl.startsWith("https://")) {
            return UpdateResult.Error("כתובת עדכוני GitHub Pages לא הוגדרה בבניית ה-APK.")
        }

        return try {
            onProgress("checking", "בודק אם קיימת גרסה חדשה ב-GitHub...")
            val manifestUrl = "$baseUrl/manifest.json?t=${System.currentTimeMillis()}"
            val manifestText = fetchString(manifestUrl)
            val manifest = JSONObject(manifestText)
            val remoteVersion = manifest.optString("version", "").trim()
            if (remoteVersion.isBlank()) {
                return UpdateResult.Error("קובץ העדכון (manifest.json) אינו תקין.")
            }

            val current = getVersionInfo()
            if (remoteVersion == current.activeVersion) {
                return UpdateResult.UpToDate(current.activeVersion)
            }

            val filesObj = manifest.optJSONObject("files")
                ?: return UpdateResult.Error("לא נמצאה רשימת קבצים בעדכון.")

            val fileKeys = filesObj.keys().asSequence().toList()
            if (fileKeys.isEmpty() || !fileKeys.contains("index.html")) {
                return UpdateResult.Error("חבילת העדכון חסרה את קובץ הבית (index.html).")
            }

            // Prepare clean staging folder
            stagingDir.deleteRecursively()
            stagingDir.mkdirs()

            fileKeys.forEachIndexed { idx, relRaw ->
                val rel = sanitizeRelativePath(relRaw)
                    ?: throw IllegalArgumentException("Invalid file path in manifest: $relRaw")
                val meta = filesObj.getJSONObject(relRaw)
                val expectedSha = meta.optString("sha256", "").lowercase()
                if (expectedSha.length != 64) {
                    throw IllegalArgumentException("Missing SHA-256 for $rel")
                }

                onProgress(
                    "downloading",
                    "מוריד עדכון (${idx + 1}/${fileKeys.size}) — גרסה $remoteVersion..."
                )

                val outFile = File(stagingDir, rel)
                outFile.parentFile?.mkdirs()
                val actualSha = downloadAndHash("$baseUrl/$rel?v=$remoteVersion", outFile)
                if (actualSha != expectedSha) {
                    throw SecurityException("אימות קובץ נכשל עבור $rel")
                }
            }

            // Write verified manifest into staging
            File(stagingDir, "manifest.json").writeText(manifestText, Charsets.UTF_8)

            // Atomic directory swap: active -> backup, staging -> active, delete backup
            backupDir.deleteRecursively()
            if (activeDir.exists()) {
                if (!activeDir.renameTo(backupDir)) {
                    throw IllegalStateException("לא ניתן להחליף את תיקיית העדכון.")
                }
            }
            if (!stagingDir.renameTo(activeDir)) {
                // Restore previous active version immediately on failure
                if (backupDir.exists()) backupDir.renameTo(activeDir)
                throw IllegalStateException("שגיאה בהפעלת העדכון החדש.")
            }
            backupDir.deleteRecursively()

            UpdateResult.Updated(remoteVersion)
        } catch (e: Exception) {
            stagingDir.deleteRecursively()
            UpdateResult.Error("לא ניתן לעדכן כרגע (אין חיבור Wi-Fi או שרת לא זמין). המשחק ממשיך לעבוד אופליין!")
        }
    }

    private fun normalizedBaseUrl(): String =
        BuildConfig.OTA_BASE_URL.trim().trimEnd('/')

    private fun sanitizeRelativePath(raw: String): String? {
        val trimmed = raw.trim().trimStart('/')
        if (trimmed.isEmpty() || trimmed.contains("..") || trimmed.contains("\\")) return null
        return trimmed
    }

    private fun fetchString(urlStr: String): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            connectTimeout = 10_000
            readTimeout = 15_000
            useCaches = false
            setRequestProperty("Cache-Control", "no-cache")
        }
        try {
            if (conn.responseCode !in 200..299) {
                throw IllegalStateException("HTTP ${conn.responseCode}")
            }
            return conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        } finally {
            conn.disconnect()
        }
    }

    private fun downloadAndHash(urlStr: String, dest: File): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            connectTimeout = 12_000
            readTimeout = 25_000
            useCaches = false
            setRequestProperty("Cache-Control", "no-cache")
        }
        try {
            if (conn.responseCode !in 200..299) {
                throw IllegalStateException("HTTP ${conn.responseCode}")
            }
            val digest = MessageDigest.getInstance("SHA-256")
            val buf = ByteArray(16 * 1024)
            conn.inputStream.use { input ->
                FileOutputStream(dest).use { output ->
                    while (true) {
                        val read = input.read(buf)
                        if (read <= 0) break
                        digest.update(buf, 0, read)
                        output.write(buf, 0, read)
                    }
                }
            }
            return digest.digest().joinToString("") { "%02x".format(it) }
        } finally {
            conn.disconnect()
        }
    }
}
