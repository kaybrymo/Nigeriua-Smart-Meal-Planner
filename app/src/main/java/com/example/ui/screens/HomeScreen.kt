package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Devices
import androidx.compose.material.icons.filled.Fastfood
import androidx.compose.material.icons.filled.Kitchen
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.SoupKitchen
import androidx.compose.material.icons.filled.Tv
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.ui.theme.GlassCard
import com.example.ui.theme.GlassSurface
import androidx.compose.ui.unit.sp
import android.content.Intent
import android.net.Uri
import androidx.compose.ui.platform.LocalContext
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.OpenInNew
import com.example.ui.theme.*
import com.example.service.GoogleAccountState
import com.example.data.model.HouseholdEntity
import com.example.data.model.MealHistoryEntity
import com.example.data.model.MealSlotEntity
import com.example.engine.RecommendationEngine
import com.example.ui.viewmodel.AppScreen
import java.util.Calendar

@Composable
fun HomeScreen(
    household: HouseholdEntity?,
    mealSlots: List<MealSlotEntity>,
    recentHistory: List<MealHistoryEntity>,
    onSelectMeal: (MealSlotEntity) -> Unit,
    onChangeMeal: (String) -> Unit,
    onToggleLock: (String) -> Unit,
    onRegenerateDay: (Int) -> Unit,
    onNavigate: (AppScreen) -> Unit,
    onOpenSync: (() -> Unit)? = null,
    lastSyncStatus: String = "Not synced yet",
    googleAccount: GoogleAccountState? = null,
    onOpenGoogleDatabase: (() -> Unit)? = null,
    onSyncGoogleSheets: (() -> Unit)? = null
) {
    // Determine today's day of week (0=Mon, 1=Tue ... 6=Sun)
    val todayIndex = remember {
        val cal = Calendar.getInstance()
        val dayOfWeek = cal.get(Calendar.DAY_OF_WEEK) // 1=Sunday, 2=Monday ... 7=Saturday
        if (dayOfWeek == Calendar.SUNDAY) 6 else dayOfWeek - 2
    }
    val todayName = RecommendationEngine.DAY_NAMES.getOrElse(todayIndex) { "Today" }

    val todaysSlots = mealSlots.filter { it.dayOfWeek == todayIndex }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
                .testTag("home_screen_scroll"),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // iOS Large Title
            item {
                IosLargeTitle(
                    title = "Today",
                    subtitle = "NIGERIAN MEAL PLANNER",
                    action = {
                        IosStatusBadge(
                            text = todayName.uppercase(),
                            color = Color(0xFF007AFF)
                        )
                    }
                )
            }

            // Hero Greeting Banner
            item {
            GlassCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("household_greeting_card"),
                shape = RoundedCornerShape(22.dp),
                containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.72f),
                borderColor = Color.White.copy(alpha = 0.60f),
                elevation = 6.dp,
                contentPadding = PaddingValues(18.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "Ẹ n lẹ o / Sannu / Nnọ!",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                        Text(
                            text = household?.name ?: "My Nigerian Household",
                            style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.ExtraBold),
                            color = MaterialTheme.colorScheme.primary
                        )
                    }

                    GlassSurface(
                        shape = CircleShape,
                        containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.85f),
                        borderColor = Color.White.copy(alpha = 0.50f),
                        contentPadding = PaddingValues(0.dp),
                        modifier = Modifier.size(44.dp)
                    ) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Default.Restaurant,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    GlassSurface(
                        shape = RoundedCornerShape(10.dp),
                        containerColor = Color.White.copy(alpha = 0.75f),
                        borderColor = Color.White.copy(alpha = 0.60f)
                    ) {
                        Text(
                            text = "👨‍👩‍👧‍👦 ${household?.adultCount ?: 2} Adults, ${household?.childrenCount ?: 2} Kids",
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Medium),
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    GlassSurface(
                        shape = RoundedCornerShape(10.dp),
                        containerColor = Color.White.copy(alpha = 0.75f),
                        borderColor = Color.White.copy(alpha = 0.60f)
                    ) {
                        Text(
                            text = "🍲 ${household?.primaryCuisine ?: "Yoruba"} Cuisine",
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Medium),
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        // 2-Device Menu Sync (QR) Banner
        if (onOpenSync != null) {
            item {
                GlassCard(
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("home_partner_sync_card"),
                    shape = RoundedCornerShape(20.dp),
                    containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.76f),
                    borderColor = Color.White.copy(alpha = 0.50f),
                    elevation = 4.dp,
                    contentPadding = PaddingValues(14.dp),
                    onClick = { onOpenSync() }
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primaryContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.QrCodeScanner,
                                    contentDescription = "Sync QR",
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column {
                                Text(
                                    text = "2-Device Menu Sync (QR)",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = lastSyncStatus,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Button(
                            onClick = onOpenSync,
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                            modifier = Modifier.testTag("home_partner_sync_button"),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                        ) {
                            Text("Sync / Scan", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }

        // Today's Meals Header & Quick Regenerate
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IosSectionTitle(
                    text = "TODAY'S TIMETABLE • ${todayName.uppercase()}",
                    modifier = Modifier.padding(bottom = 0.dp)
                )

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF007AFF).copy(alpha = 0.12f))
                        .clickable { onRegenerateDay(todayIndex) }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                        .testTag("regenerate_today_button"),
                    contentAlignment = Alignment.Center
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Refresh,
                            contentDescription = "Regenerate Today",
                            tint = Color(0xFF007AFF),
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "Refresh",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF007AFF)
                        )
                    }
                }
            }
        }

        // Today's Meals Slots
        if (todaysSlots.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("No meal plan generated yet.")
                        Spacer(modifier = Modifier.height(8.dp))
                        Button(onClick = { onNavigate(AppScreen.WEEKLY_PLAN) }) {
                            Text("Open Weekly Planner")
                        }
                    }
                }
            }
        } else {
            items(todaysSlots) { slot ->
                TodayMealCard(
                    slot = slot,
                    onClick = { onSelectMeal(slot) },
                    onChange = { onChangeMeal(slot.id) },
                    onToggleLock = { onToggleLock(slot.id) }
                )
            }
        }

        // Quick Shortcuts
        item {
            Text(
                text = "Quick Shortcuts",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurface
            )
        }

        // Feature Highlight: Kitchen Foodstuff / Cook From What You Have
        item {
            GlassCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("home_kitchen_foodstuff_banner"),
                shape = RoundedCornerShape(20.dp),
                containerColor = MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.65f),
                borderColor = Color.White.copy(alpha = 0.55f),
                elevation = 4.dp,
                contentPadding = PaddingValues(16.dp),
                onClick = { onNavigate(AppScreen.KITCHEN_FOODSTUFF) }
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.tertiary),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Kitchen,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "Cook From What You Have",
                                style = MaterialTheme.typography.titleSmall.copy(
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp
                                ),
                                color = MaterialTheme.colorScheme.onTertiaryContainer
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Enter foodstuff at home to tailor your plan",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onTertiaryContainer.copy(alpha = 0.8f)
                            )
                        }
                    }

                    GlassSurface(
                        shape = RoundedCornerShape(10.dp),
                        containerColor = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.9f),
                        borderColor = Color.White.copy(alpha = 0.50f)
                    ) {
                        Text(
                            text = "Open",
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = Color.White
                        )
                    }
                }
            }
        }

        item {
            IosSectionTitle(
                text = "QUICK NAVIGATION",
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        item {
            IosGroupedCard(
                modifier = Modifier.testTag("home_quick_shortcuts_group")
            ) {
                Column {
                    IosCellRow(
                        title = "7-Day Meal Timetable",
                        subtitle = "Full week Nigerian breakfast, lunch & dinner",
                        icon = Icons.Default.CalendarMonth,
                        iconBgColor = Color(0xFF007AFF),
                        showDivider = true,
                        modifier = Modifier.testTag("home_open_weekly_planner_card"),
                        onClick = { onNavigate(AppScreen.WEEKLY_PLAN) }
                    )
                    IosCellRow(
                        title = "Kitchen Foodstuff",
                        subtitle = "Track pantry ingredients & inventory status",
                        icon = Icons.Default.SoupKitchen,
                        iconBgColor = Color(0xFFFF9500),
                        showDivider = true,
                        modifier = Modifier.testTag("home_open_pantry_card"),
                        onClick = { onNavigate(AppScreen.KITCHEN_FOODSTUFF) }
                    )
                    IosCellRow(
                        title = "Market Shopping List",
                        subtitle = "Smart ingredients & live Naira budget estimator",
                        icon = Icons.Default.ShoppingCart,
                        iconBgColor = Color(0xFF34C759),
                        showDivider = true,
                        modifier = Modifier.testTag("home_open_shopping_list_card"),
                        onClick = { onNavigate(AppScreen.SHOPPING_LIST) }
                    )
                    IosCellRow(
                        title = "Food Explorer",
                        subtitle = "Complete catalog of authentic Nigerian dishes",
                        icon = Icons.Default.Fastfood,
                        iconBgColor = Color(0xFFAF52DE),
                        showDivider = true,
                        modifier = Modifier.testTag("home_open_food_explorer_card"),
                        onClick = { onNavigate(AppScreen.FOOD_EXPLORER) }
                    )
                    IosCellRow(
                        title = "Household & Preferences",
                        subtitle = "Family size, dietary rules & heritage cuisine",
                        icon = Icons.Default.Settings,
                        iconBgColor = Color(0xFF8E8E93),
                        showDivider = false,
                        modifier = Modifier.testTag("home_open_preferences_card"),
                        onClick = { onNavigate(AppScreen.PROFILE_PREFERENCES) }
                    )
                }
            }
        }

        // Recent History Section
        if (recentHistory.isNotEmpty()) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Recently Served",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    OutlinedButton(
                        onClick = { onNavigate(AppScreen.MEAL_HISTORY) },
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text("View All", fontSize = 11.sp)
                    }
                }
            }

            items(recentHistory.take(3)) { history ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(1.dp)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(
                                text = history.mealName,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold)
                            )
                            Text(
                                text = "${history.mealPeriod} • ${history.date}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Icon(
                            imageVector = Icons.Default.CheckCircle,
                            contentDescription = "Completed",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(16.dp))
        }
    }
    }
}

@Composable
fun TodayMealCard(
    slot: MealSlotEntity,
    onClick: () -> Unit,
    onChange: () -> Unit,
    onToggleLock: () -> Unit
) {
    val periodIcon = when (slot.mealPeriod) {
        "BREAKFAST" -> "🌅"
        "LUNCH" -> "☀️"
        "DINNER" -> "🌙"
        "DRINK" -> "🥤"
        else -> "🍽️"
    }

    GlassCard(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("today_meal_card_${slot.mealPeriod.lowercase()}"),
        shape = RoundedCornerShape(20.dp),
        containerColor = if (slot.isCompleted) Color(0xDCF1F8E9) else MaterialTheme.colorScheme.surface.copy(alpha = 0.78f),
        borderColor = if (slot.isCompleted) Color(0x9981C784) else Color.White.copy(alpha = 0.55f),
        elevation = 3.dp,
        contentPadding = PaddingValues(16.dp),
        onClick = onClick
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(text = periodIcon, fontSize = 16.sp)
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = slot.mealPeriod,
                    style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                if (slot.isLocked) {
                    GlassSurface(
                        shape = RoundedCornerShape(8.dp),
                        containerColor = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.20f),
                        borderColor = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.40f),
                        modifier = Modifier.padding(end = 4.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Lock,
                                contentDescription = "Locked",
                                tint = MaterialTheme.colorScheme.tertiary,
                                modifier = Modifier.size(12.dp)
                            )
                            Spacer(modifier = Modifier.width(3.dp))
                            Text(
                                text = "Locked",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.tertiary
                            )
                        }
                    }
                }

                IconButton(
                    onClick = onToggleLock,
                    modifier = Modifier.size(28.dp)
                ) {
                    Icon(
                        imageVector = if (slot.isLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                        contentDescription = "Toggle Lock",
                        tint = if (slot.isLocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }

                IconButton(
                    onClick = onChange,
                    modifier = Modifier.size(28.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Refresh,
                        contentDescription = "Change Meal",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = slot.mealName,
            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
            color = MaterialTheme.colorScheme.onSurface
        )

        // Badges row
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            slot.proteinName?.let {
                GlassSurface(
                    shape = RoundedCornerShape(10.dp),
                    containerColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.85f),
                    borderColor = Color.White.copy(alpha = 0.40f)
                ) {
                    Text(
                        text = it,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSecondaryContainer
                    )
                }
            }

            slot.soupName?.let {
                GlassSurface(
                    shape = RoundedCornerShape(10.dp),
                    containerColor = Color(0xCCE8F5E9),
                    borderColor = Color.White.copy(alpha = 0.40f)
                ) {
                    Text(
                        text = it,
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFF1B5E20)
                    )
                }
            }

            slot.swallowName?.let {
                GlassSurface(
                    shape = RoundedCornerShape(10.dp),
                    containerColor = Color(0xCCFFF3E0),
                    borderColor = Color.White.copy(alpha = 0.40f)
                ) {
                    Text(
                        text = it,
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFE65100)
                    )
                }
            }
        }
    }
}
