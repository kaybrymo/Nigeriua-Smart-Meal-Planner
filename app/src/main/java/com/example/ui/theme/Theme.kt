package com.example.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

private val DarkColorScheme =
  darkColorScheme(
    primary = DarkPrimary,
    onPrimary = Color(0xFF00391A),
    primaryContainer = PalmGreenDark,
    onPrimaryContainer = Color(0xFFD4ECD8),
    secondary = DarkSecondary,
    onSecondary = Color(0xFF3E1E00),
    secondaryContainer = SuyaAmberDark,
    onSecondaryContainer = Color(0xFFFFDCC2),
    tertiary = DarkTertiary,
    background = DarkBg,
    surface = DarkSurface,
    surfaceVariant = DarkCardSurface,
    onBackground = Color(0xFFEDE9E3),
    onSurface = Color(0xFFEDE9E3),
    outline = Color(0xFF49453F)
  )

private val LightColorScheme =
  lightColorScheme(
    primary = PalmGreenPrimary,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDCF3E3),
    onPrimaryContainer = PalmGreenDark,
    secondary = SuyaAmberSecondary,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFFFECE0),
    onSecondaryContainer = SuyaAmberDark,
    tertiary = GoldenPlantainTertiary,
    onTertiary = Color.White,
    background = WarmIvoryBackground,
    surface = WarmIvorySurface,
    surfaceVariant = WarmCardSurface,
    onBackground = TextPrimaryDark,
    onSurface = TextPrimaryDark,
    outline = WarmBorder
  )

@Composable
fun MyApplicationTheme(
  darkTheme: Boolean = isSystemInDarkTheme(),
  // Dynamic color is available on Android 12+
  dynamicColor: Boolean = true,
  content: @Composable () -> Unit,
) {
  val colorScheme =
    when {
      dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
        val context = LocalContext.current
        if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
      }

      darkTheme -> DarkColorScheme
      else -> LightColorScheme
    }

  MaterialTheme(colorScheme = colorScheme, typography = Typography, content = content)
}
