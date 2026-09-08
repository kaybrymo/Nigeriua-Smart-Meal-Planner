package com.example.ui.components

import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Fastfood
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Kitchen
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Kitchen
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.ShoppingCart
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.viewmodel.AppScreen

@Composable
fun AppBottomNav(
    currentScreen: AppScreen,
    onSelectScreen: (AppScreen) -> Unit
) {
    var homeTapCount by remember { mutableIntStateOf(0) }
    var lastHomeTapTime by remember { mutableLongStateOf(0L) }

    NavigationBar(
        modifier = Modifier
            .windowInsetsPadding(WindowInsets.navigationBars)
            .testTag("app_bottom_navigation_bar"),
        containerColor = MaterialTheme.colorScheme.surface,
        tonalElevation = 4.dp
    ) {
        val navItems = listOf(
            Triple(AppScreen.HOME, "Home", Icons.Filled.Home to Icons.Outlined.Home),
            Triple(AppScreen.WEEKLY_PLAN, "Planner", Icons.Filled.CalendarMonth to Icons.Outlined.CalendarMonth),
            Triple(AppScreen.KITCHEN_FOODSTUFF, "Foodstuff", Icons.Filled.Kitchen to Icons.Outlined.Kitchen),
            Triple(AppScreen.SHOPPING_LIST, "Shopping", Icons.Filled.ShoppingCart to Icons.Outlined.ShoppingCart),
            Triple(AppScreen.PROFILE_PREFERENCES, "Profile", Icons.Filled.Person to Icons.Outlined.Person)
        )

        navItems.forEach { (screen, label, icons) ->
            val isSelected = (currentScreen == screen)
            NavigationBarItem(
                selected = isSelected,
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
                },
                icon = {
                    Icon(
                        imageVector = if (isSelected) icons.first else icons.second,
                        contentDescription = label
                    )
                },
                label = {
                    Text(
                        text = label,
                        fontSize = 11.sp,
                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                    )
                },
                modifier = Modifier.testTag("nav_item_${screen.name.lowercase()}"),
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = MaterialTheme.colorScheme.primary,
                    selectedTextColor = MaterialTheme.colorScheme.primary,
                    indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                    unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                    unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                )
            )
        }
    }
}
