plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val otaBaseUrl: String = (project.findProperty("otaBaseUrl") as String?) ?: ""
val bundledVersion: String = (project.findProperty("bundledVersion") as String?) ?: "1.0.0"
val appVersionCode: Int = (project.findProperty("appVersionCode") as String?)?.toIntOrNull() ?: 1

android {
    namespace = "com.visualmathstudio.family"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.visualmathstudio.family"
        minSdk = 26
        targetSdk = 35
        versionCode = appVersionCode
        versionName = bundledVersion

        buildConfigField("String", "OTA_BASE_URL", "\"$otaBaseUrl\"")
        buildConfigField("String", "BUNDLED_VERSION", "\"$bundledVersion\"")
    }

    signingConfigs {
        create("release") {
            val ksPath = System.getenv("KEYSTORE_FILE")
            if (!ksPath.isNullOrBlank() && file(ksPath).exists()) {
                storeFile = file(ksPath)
                storePassword = System.getenv("KEYSTORE_PASSWORD") ?: ""
                keyAlias = System.getenv("KEY_ALIAS") ?: ""
                keyPassword = System.getenv("KEY_PASSWORD") ?: ""
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val ksPath = System.getenv("KEYSTORE_FILE")
            signingConfig = if (!ksPath.isNullOrBlank() && file(ksPath).exists()) {
                signingConfigs.getByName("release")
            } else {
                // Clean fallback so Day-1 CI builds an immediately installable APK before a release keystore secret is added
                signingConfigs.getByName("debug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
