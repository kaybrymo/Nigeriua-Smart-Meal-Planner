package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.HouseholdEntity
import com.example.ui.theme.GlassSurface
import com.example.ui.viewmodel.AppScreen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppTopBar(
    currentScreen: AppScreen,
    household: HouseholdEntity?,
    onNavigate: (AppScreen) -> Unit,
    onOpenSync: (() -> Unit)? = null,
    onOpenGoogleDatabase: (() -> Unit)? = null,
    unreadNotificationCount: Int = 0
) {
    val isDark = isSystemInDarkTheme()
    val barBg = if (isDark) Color(0xEE1C1C1E) else Color(0xFAFCFDFD)
    val bottomBorderColor = if (isDark) Color(0x28FFFFFF) else Color(0x22000000)
    val actionWellBg = if (isDark) Color(0x25FFFFFF) else Color(0x12000000)

    TopAppBar(
        modifier = Modifier.drawBehind {
            // iOS navigation bar bottom hairline divider
            drawLine(
                color = bottomBorderColor,
                start = Offset(0f, size.height),
                end = Offset(size.width, size.height),
                strokeWidth = 0.5.dp.toPx()
            )
        },
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(MaterialTheme.colorScheme.primary),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.RestaurantMenu,
                        contentDescription = "Meal Planner Icon",
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                }
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = "Nigerian Meal Planner",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp,
                        letterSpacing = (-0.3).sp
                    ),
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        },
        actions = {
            if (household != null) {
                GlassSurface(
                    shape = RoundedCornerShape(12.dp),
                    containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f),
                    borderColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.35f),
                    modifier = Modifier.padding(end = 2.dp)
                ) {
                    Text(
                        text = household.name,
                        modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp),
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold, fontSize = 11.sp),
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }

            // Order Tracking Button
            IconButton(
                onClick = { onNavigate(AppScreen.ORDER_TRACKING) },
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(actionWellBg)
                    .testTag("top_bar_orders_button")
            ) {
                Icon(
                    imageVector = Icons.Default.ReceiptLong,
                    contentDescription = "Track Orders",
                    tint = if (currentScreen == AppScreen.ORDER_TRACKING) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }
            Spacer(modifier = Modifier.width(4.dp))

            // Notification Bell with Badge
            IconButton(
                onClick = { onNavigate(AppScreen.NOTIFICATIONS) },
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(actionWellBg)
                    .testTag("top_bar_notifications_button")
            ) {
                BadgedBox(
                    badge = {
                        if (unreadNotificationCount > 0) {
                            Badge(
                                containerColor = MaterialTheme.colorScheme.error,
                                contentColor = Color.White
                            ) {
                                Text(
                                    text = if (unreadNotificationCount > 9) "9+" else unreadNotificationCount.toString(),
                                    fontSize = 10.sp
                                )
                            }
                        }
                    }
                ) {
                    Icon(
                        imageVector = Icons.Default.Notifications,
                        contentDescription = "Notifications",
                        tint = if (currentScreen == AppScreen.NOTIFICATIONS) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.width(4.dp))

            if (onOpenSync != null) {
                IconButton(
                    onClick = onOpenSync,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(actionWellBg)
                        .testTag("top_bar_sync_qr_button")
                ) {
                    Icon(
                        imageVector = Icons.Default.QrCodeScanner,
                        contentDescription = "Sync Menu with Partner",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(19.dp)
                    )
                }
                Spacer(modifier = Modifier.width(4.dp))
            }

            IconButton(
                onClick = { onNavigate(AppScreen.MEAL_HISTORY) },
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(actionWellBg)
                    .testTag("top_bar_history_button")
            ) {
                Icon(
                    imageVector = Icons.Default.History,
                    contentDescription = "Meal History",
                    tint = if (currentScreen == AppScreen.MEAL_HISTORY) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }

            // Admin button is hidden from regular navigation and only accessible via 4-tap on Home button
            if (currentScreen == AppScreen.ADMIN_DASHBOARD || currentScreen == AppScreen.ADMIN_SETTINGS) {
                Spacer(modifier = Modifier.width(4.dp))
                IconButton(
                    onClick = { onNavigate(AppScreen.HOME) },
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(actionWellBg)
                        .testTag("top_bar_exit_admin_button")
                ) {
                    Icon(
                        imageVector = Icons.Default.AdminPanelSettings,
                        contentDescription = "Exit Admin",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = barBg
        )
    )
}

