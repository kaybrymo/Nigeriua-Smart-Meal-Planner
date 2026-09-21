package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Kitchen
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Kitchen
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.ShoppingCart
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.IosHomeIndicator
import com.example.ui.viewmodel.AppScreen

/**
 * Authentic iPhone iOS Tab Bar Menu with frosted glass sheen, refined SF-style iconography,
 * smooth spring micro-animations, and bottom Home Indicator pill.
 */
@Composable
fun AppBottomNav(
    currentScreen: AppScreen,
    onSelectScreen: (AppScreen) -> Unit
) {
    var homeTapCount by remember { mutableIntStateOf(0) }
    var lastHomeTapTime by remember { mutableLongStateOf(0L) }
    val isDark = isSystemInDarkTheme()

    // iOS Tab Bar frosted translucent styling
    val tabBackground = if (isDark) {
        Color(0xEE1C1C1E)
    } else {
        Color(0xFAFCFDFD)
    }

    val topBorderColor = if (isDark) {
        Color(0x33FFFFFF)
    } else {
        Color(0x28000000)
    }

    val activeTint = if (isDark) Color(0xFF34C759) else Color(0xFF00875A)
    val inactiveTint = if (isDark) Color(0xFF8E8E93) else Color(0xFF94A3B8)

    val navItems = listOf(
        Triple(AppScreen.HOME, "Home", Icons.Filled.Home to Icons.Outlined.Home),
        Triple(AppScreen.WEEKLY_PLAN, "Planner", Icons.Filled.CalendarMonth to Icons.Outlined.CalendarMonth),
        Triple(AppScreen.KITCHEN_FOODSTUFF, "Foodstuff", Icons.Filled.Kitchen to Icons.Outlined.Kitchen),
        Triple(AppScreen.SHOPPING_LIST, "Shopping", Icons.Filled.ShoppingCart to Icons.Outlined.ShoppingCart),
        Triple(AppScreen.PROFILE_PREFERENCES, "Profile", Icons.Filled.Person to Icons.Outlined.Person)
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(tabBackground)
            .border(
                width = 0.5.dp,
                brush = Brush.verticalGradient(listOf(topBorderColor, Color.Transparent)),
                shape = CircleShape
            )
            .windowInsetsPadding(WindowInsets.navigationBars)
            .testTag("app_bottom_navigation_bar"),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Tab row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 4.dp, bottom = 2.dp),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically
        ) {
            navItems.forEach { (screen, label, icons) ->
                val isSelected = (currentScreen == screen)

                val iconScale by animateFloatAsState(
                    targetValue = if (isSelected) 1.08f else 1.0f,
                    animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                    label = "tabScale"
                )

                val itemColor by animateColorAsState(
                    targetValue = if (isSelected) activeTint else inactiveTint,
                    label = "tabColor"
                )

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                            role = Role.Tab,
                            onClick = {
                                if (screen == AppScreen.HOME) {
                                    val now = System.currentTimeMillis()
                                    if (now - lastHomeTapTime < 2500L) {
                                        homeTapCount++
                                    } else {
                                        homeTapCount = 1
                                    }
                                    lastHomeTapTime = now

                                    if (homeTapCount >= 4) {
                                        homeTapCount = 0
                                        onSelectScreen(AppScreen.ADMIN_SETTINGS)
                                    } else {
                                        onSelectScreen(AppScreen.HOME)
                                    }
                                } else {
                                    homeTapCount = 0
                                    onSelectScreen(screen)
                                }
                            }
                        )
                        .padding(vertical = 4.dp)
                        .testTag("nav_item_${screen.name.lowercase()}"),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    // Crisp Apple-style icon
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .scale(iconScale),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (isSelected) icons.first else icons.second,
                            contentDescription = label,
                            tint = itemColor,
                            modifier = Modifier.size(24.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(2.dp))

                    // SF Pro style label
                    Text(
                        text = label,
                        fontSize = 10.sp,
                        letterSpacing = 0.15.sp,
                        fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
                        color = itemColor,
                        maxLines = 1
                    )
                }
            }
        }

        // Apple Home Indicator bar
        Spacer(modifier = Modifier.height(2.dp))
        IosHomeIndicator(
            color = if (isDark) Color.White.copy(alpha = 0.20f) else Color.Black.copy(alpha = 0.18f),
            width = 134.dp,
            height = 4.5.dp
        )
        Spacer(modifier = Modifier.height(4.dp))
    }
}
