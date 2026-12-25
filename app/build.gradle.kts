// The Android app is a Trusted Web Activity: a thin shell that opens the live
// website full screen, so it always matches the website. The old native app
// (Room database, Compose screens) is in git history before this change.

plugins {
  alias(libs.plugins.android.application)
}

val siteHost = "nigerian-smart-meal-planner.vercel.app"

// Release signing comes from the environment (GitHub Actions secrets).
// Without it the release build is left unsigned and CI builds a debug APK.
val keystorePath: String? = System.getenv("ANDROID_KEYSTORE_PATH")
val hasReleaseKey = keystorePath != null && file(keystorePath).exists()

android {
  namespace = "com.aistudio.nigerianmealplanner.twa"
  compileSdk = 36

  defaultConfig {
    // New ID (Dec 2026): installs beside old copies that were signed with another key.
    applicationId = "com.smartmealplanner.nigeria"
    minSdk = 24
    targetSdk = 36
    versionCode = (System.getenv("ANDROID_VERSION_CODE") ?: "2").toInt()
    versionName = "2.0"
    manifestPlaceholders["hostName"] = siteHost
    manifestPlaceholders["launchUrl"] = "https://$siteHost/home"
  }

  signingConfigs {
    if (hasReleaseKey) {
      create("release") {
        storeFile = file(keystorePath!!)
        storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
        keyAlias = System.getenv("ANDROID_KEY_ALIAS")
        keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
        // Same key, every signature format, so older and stricter phone installers accept it too.
        enableV1Signing = true
        enableV2Signing = true
        enableV3Signing = true
      }
    }
  }

  buildTypes {
    release {
      isMinifyEnabled = false
      if (hasReleaseKey) signingConfig = signingConfigs.getByName("release")
    }
  }

  // Leave Google's encrypted dependency list out of the APK that people download directly.
  dependenciesInfo {
    includeInApk = false
    includeInBundle = true
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}

dependencies {
  implementation(libs.androidbrowserhelper)
}
