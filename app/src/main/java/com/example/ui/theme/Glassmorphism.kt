package com.example.ui.theme

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Creates an atmospheric radiant canvas with soft glowing orbs (Nigerian emerald green, warm amber, gold)
 * that illuminate and shimmer beneath translucent glassmorphic surfaces.
 */
@Composable
fun GlassmorphicCanvasBackground(
    modifier: Modifier = Modifier,
    isDark: Boolean = isSystemInDarkTheme(),
    content: @Composable BoxScope.() -> Unit
) {
    val baseBg = if (isDark) GlassCanvasDark else GlassCanvasLight
    val primaryGlow = if (isDark) Color(0x3552B788) else Color(0x281E6F42)
    val secondaryGlow = if (isDark) Color(0x2EF39C12) else Color(0x22D35400)
    val tertiaryGlow = if (isDark) Color(0x25FCD34D) else Color(0x1EFBBF24)
    val mintGlow = if (isDark) Color(0x203A7D5C) else Color(0x184A9B6D)

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(baseBg)
            .drawBehind {
                val canvasWidth = size.width
                val canvasHeight = size.height

                // Top-Right Emerald / Palm Green Radiant Glow
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(primaryGlow, Color.Transparent),
                        center = Offset(canvasWidth * 0.90f, canvasHeight * 0.08f),
                        radius = canvasWidth * 0.70f
                    ),
                    center = Offset(canvasWidth * 0.90f, canvasHeight * 0.08f),
                    radius = canvasWidth * 0.70f
                )

                // Center-Left Warm Amber Glow
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(secondaryGlow, Color.Transparent),
                        center = Offset(canvasWidth * 0.05f, canvasHeight * 0.38f),
                        radius = canvasWidth * 0.65f
                    ),
                    center = Offset(canvasWidth * 0.05f, canvasHeight * 0.38f),
                    radius = canvasWidth * 0.65f
                )

                // Lower Golden Plantain Glow
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(tertiaryGlow, Color.Transparent),
                        center = Offset(canvasWidth * 0.85f, canvasHeight * 0.72f),
                        radius = canvasWidth * 0.60f
                    ),
                    center = Offset(canvasWidth * 0.85f, canvasHeight * 0.72f),
                    radius = canvasWidth * 0.60f
                )

                // Bottom-Left Mint Glow
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(mintGlow, Color.Transparent),
                        center = Offset(canvasWidth * 0.15f, canvasHeight * 0.92f),
                        radius = canvasWidth * 0.55f
                    ),
                    center = Offset(canvasWidth * 0.15f, canvasHeight * 0.92f),
                    radius = canvasWidth * 0.55f
                )
            }
    ) {
        content()
    }
}

/**
 * Modifier extension to apply authentic glassmorphic styling:
 * - Translucent background with top-to-bottom frosted sheen
 * - Specular highlight hairline border (stronger on top-left, subtler on bottom-right)
 * - Soft diffuse elevation
 */
fun Modifier.glassmorphic(
    shape: Shape = RoundedCornerShape(20.dp),
    backgroundColor: Color? = null,
    borderColor: Color? = null,
    borderAlpha: Float = 0.50f,
    elevation: Dp = 4.dp,
    isDark: Boolean = false
): Modifier {
    val defaultBg = if (isDark) {
        backgroundColor ?: GlassSurfaceDarkFrosted
    } else {
        backgroundColor ?: GlassSurfaceLightFrosted
    }

    val topBorderAlpha = if (isDark) (borderAlpha * 0.7f).coerceIn(0f, 1f) else borderAlpha
    val bottomBorderAlpha = topBorderAlpha * 0.30f

    val specularBorder = Brush.linearGradient(
        colors = listOf(
            (borderColor ?: Color.White).copy(alpha = topBorderAlpha),
            (borderColor ?: Color.White).copy(alpha = bottomBorderAlpha)
        ),
        start = Offset.Zero,
        end = Offset(Float.POSITIVE_INFINITY, Float.POSITIVE_INFINITY)
    )

    val frostedGradient = Brush.verticalGradient(
        colors = listOf(
            defaultBg.copy(alpha = (defaultBg.alpha * 1.15f).coerceAtMost(0.95f)),
            defaultBg.copy(alpha = (defaultBg.alpha * 0.85f).coerceAtLeast(0.35f))
        )
    )

    return this
        .then(
            if (elevation > 0.dp) {
                Modifier.shadow(
                    elevation = elevation,
                    shape = shape,
                    spotColor = if (isDark) GlassShadowDark else GlassShadowLight,
                    ambientColor = if (isDark) GlassShadowDark else GlassShadowLight
                )
            } else Modifier
        )
        .clip(shape)
        .background(brush = frostedGradient, shape = shape)
        .border(
            width = 1.dp,
            brush = specularBorder,
            shape = shape
        )
}

/**
 * High-craft Frosted Glass Card Composable
 */
@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(20.dp),
    containerColor: Color? = null,
    borderColor: Color? = null,
    borderAlpha: Float = 0.55f,
    elevation: Dp = 4.dp,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit
) {
    val isDark = isSystemInDarkTheme()
    val baseModifier = modifier
        .glassmorphic(
            shape = shape,
            backgroundColor = containerColor,
            borderColor = borderColor,
            borderAlpha = borderAlpha,
            elevation = elevation,
            isDark = isDark
        )
        .then(
            if (onClick != null) {
                Modifier.clickable(onClick = onClick)
            } else Modifier
        )

    Column(
        modifier = baseModifier.padding(contentPadding)
    ) {
        content()
    }
}

/**
 * Translucent Glass Surface / Pill for badges, tags, buttons and chips
 */
@Composable
fun GlassSurface(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(10.dp),
    containerColor: Color = Color.White.copy(alpha = 0.65f),
    borderColor: Color = Color.White.copy(alpha = 0.50f),
    contentPadding: PaddingValues = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
    content: @Composable BoxScope.() -> Unit
) {
    Box(
        modifier = modifier
            .clip(shape)
            .background(containerColor)
            .border(width = 1.dp, color = borderColor, shape = shape)
            .padding(contentPadding)
    ) {
        content()
    }
}
