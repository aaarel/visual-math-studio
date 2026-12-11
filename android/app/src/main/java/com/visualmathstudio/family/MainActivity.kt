package com.visualmathstudio.family

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.io.FileInputStream

/**
 * Full-screen immersive tablet wrapper for Family Math Studio (Leo 5.5 & Romi 8.5).
 * Designed for Lenovo Tab P11 (2nd Gen) & Family Link / Google Kids Space:
 * - Serves 100% offline from stable origin https://appassets.androidplatform.net/
 * - 2-tier asset resolver: verified OTA bundle (filesDir/ota_active) -> APK fallback (assets/www)
 * - Blocks all external URLs so kids stay safely inside the app
 * - Intercepts Android Back gesture cleanly into in-game navigation
 */
class MainActivity : AppCompatActivity() {

    companion object {
        private const val APP_HOST = "appassets.androidplatform.net"
        private const val HOME_URL = "https://$APP_HOST/index.html"
    }

    private lateinit var webView: WebView
    private lateinit var otaUpdater: OtaUpdater
    private val ioScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var lastBackPressMs = 0L

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enterImmersiveFullscreen()
        otaUpdater = OtaUpdater(applicationContext)

        val assetLoader = WebViewAssetLoader.Builder()
            .setDomain(APP_HOST)
            .addPathHandler("/", TwoTierAssetPathHandler())
            .build()

        webView = WebView(this).apply {
            isLongClickable = false
            setOnLongClickListener { true }
            isHapticFeedbackEnabled = false
            overScrollMode = WebView.OVER_SCROLL_NEVER

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                mediaPlaybackRequiresUserGesture = false
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                allowFileAccess = false
                allowContentAccess = false
                cacheMode = WebSettings.LOAD_NO_CACHE
            }

            addJavascriptInterface(FamilyMathBridge(), "FamilyMathAndroid")

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest,
                ): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean {
                    // Kid-safe sandbox: keep all navigation strictly on our local offline app origin
                    return request.url.host != APP_HOST
                }
            }
        }

        setContentView(webView)
        webView.loadUrl(HOME_URL)

        // Route Android edge-swipe Back cleanly into our in-game JS handler
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ return typeof window.__handleAndroidBack === 'function' ? Boolean(window.__handleAndroidBack()) : false; })()"
                ) { result ->
                    if (result == "true") return@evaluateJavascript
                    val curUrl = webView.url ?: ""
                    if (!curUrl.endsWith("/index.html") && webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        val now = System.currentTimeMillis()
                        if (now - lastBackPressMs < 2000L) {
                            finish()
                        } else {
                            lastBackPressMs = now
                            Toast.makeText(
                                this@MainActivity,
                                "לחץ שוב ליציאה מהמשחק",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                }
            }
        })

        // Gentle silent Wi-Fi-only OTA check 4s after launch (downloads in background for next open!)
        ioScope.launch {
            delay(4000L)
            if (otaUpdater.isWifiConnected()) {
                otaUpdater.checkAndApply { _, _ -> }
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enterImmersiveFullscreen()
    }

    override fun onDestroy() {
        ioScope.cancel()
        webView.destroy()
        super.onDestroy()
    }

    private fun enterImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    /** 2-Tier Offline Resolver: verified OTA directory first -> baked APK assets/www/ fallback */
    private inner class TwoTierAssetPathHandler : WebViewAssetLoader.PathHandler {
        override fun handle(path: String): WebResourceResponse? {
            val cleanPath = path.trimStart('/').ifEmpty { "index.html" }
            if (cleanPath.contains("..")) return null
            val mime = guessMimeType(cleanPath)

            // Tier 1: Verified OTA bundle in private app storage
            otaUpdater.resolveActiveFile(cleanPath)?.let { otaFile ->
                return WebResourceResponse(mime, "UTF-8", FileInputStream(otaFile))
            }

            // Tier 2: Guaranteed offline fallback baked into APK assets/www/
            return try {
                val stream = assets.open("www/$cleanPath")
                WebResourceResponse(mime, "UTF-8", stream)
            } catch (_: Exception) {
                null
            }
        }

        private fun guessMimeType(path: String): String = when {
            path.endsWith(".html", ignoreCase = true) -> "text/html"
            path.endsWith(".js", ignoreCase = true) -> "application/javascript"
            path.endsWith(".css", ignoreCase = true) -> "text/css"
            path.endsWith(".json", ignoreCase = true) -> "application/json"
            path.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
            path.endsWith(".png", ignoreCase = true) -> "image/png"
            path.endsWith(".woff2", ignoreCase = true) -> "font/woff2"
            else -> "application/octet-stream"
        }
    }

    /** JS Bridge exposed to index.html, Leo, and Romi as window.FamilyMathAndroid */
    private inner class FamilyMathBridge {
        @JavascriptInterface
        fun goHome() {
            runOnUiThread {
                webView.loadUrl(HOME_URL)
            }
        }

        @JavascriptInterface
        fun getVersionInfo(): String {
            val info = otaUpdater.getVersionInfo()
            return JSONObject().apply {
                put("activeVersion", info.activeVersion)
                put("bundledVersion", info.bundledVersion)
                put("usingOta", info.usingOta)
                put("otaBaseUrl", info.otaBaseUrl)
            }.toString()
        }

        @JavascriptInterface
        fun checkForUpdates() {
            ioScope.launch {
                val res = otaUpdater.checkAndApply { state, msg ->
                    notifyOta(state, msg)
                }
                when (res) {
                    is OtaUpdater.UpdateResult.Updated ->
                        notifyOta("updated", "עודכן בהצלחה לגרסה ${res.newVersion}! טוען מחדש...")
                    is OtaUpdater.UpdateResult.UpToDate ->
                        notifyOta("up_to_date", "כבר מותקנת הגרסה העדכנית ביותר (${res.currentVersion}) ✓")
                    is OtaUpdater.UpdateResult.Error ->
                        notifyOta("error", res.messageHe)
                }
            }
        }

        @JavascriptInterface
        fun rollbackToBundled() {
            otaUpdater.rollbackToBundled()
        }

        private fun notifyOta(state: String, msgHe: String) {
            val js = "window.__onOtaStatus && window.__onOtaStatus(${JSONObject.quote(state)}, ${JSONObject.quote(msgHe)});"
            runOnUiThread {
                webView.evaluateJavascript(js, null)
            }
        }
    }
}
