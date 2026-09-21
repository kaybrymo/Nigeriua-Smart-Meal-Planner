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
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SoupKitchen
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.MealSlotEntity
import com.example.data.model.WeeklyPlanEntity
import com.example.engine.RecommendationEngine
import com.example.ui.theme.*

@Composable
fun WeeklyPlanScreen(
    weeklyPlan: WeeklyPlanEntity?,
    mealSlots: List<MealSlotEntity>,
    onSelectMeal: (MealSlotEntity) -> Unit,
    onChangeMeal: (String) -> Unit,
    onToggleLock: (String) -> Unit,
    onRegenerateDay: (Int) -> Unit,
    onRegenerateWeek: () -> Unit,
    onNavigateToPantry: (() -> Unit)? = null
) {
    var selectedDayFilter by remember { mutableStateOf<Int?>(null) } // null = All 7 Days
    val listState = rememberLazyListState()

    val dayNames = RecommendationEngine.DAY_NAMES
    val dayFilterOptions = listOf("All") + dayNames.map { it.take(3) }
    val currentFilterIndex = if (selectedDayFilter == null) 0 else (selectedDayFilter!! + 1)

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
                .testTag("weekly_plan_screen_scroll"),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // iOS Large Title Header with Regenerate Action
            item {
                IosLargeTitle(
                    title = "Meal Planner",
                    subtitle = "WEEKLY ROTATION",
                    action = {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(Color(0xFF007AFF))
                                .clickable { onRegenerateWeek() }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                                .testTag("regenerate_entire_week_button"),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.Refresh,
                                    contentDescription = "Regenerate Week",
                                    tint = Color.White,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "Regenerate",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color.White
                                )
                            }
                        }
                    }
                )
            }

            // iOS Button Cell: Cook from Foodstuff at Home
            if (onNavigateToPantry != null) {
                item {
                    IosGroupedCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("weekly_planner_cook_from_pantry_button")
                    ) {
                        IosCellRow(
                            title = "Design Plan from Foodstuff at Home",
                            subtitle = "Smart matching to what is in your fridge & pantry",
                            icon = Icons.Default.SoupKitchen,
                            iconTint = Color(0xFFFF9500),
                            iconBgColor = Color(0xFFFF9500).copy(alpha = 0.15f),
                            onClick = onNavigateToPantry
                        )
                    }
                }
            }

            // iOS Segmented Control for Days
            item {
                IosSegmentedControl(
                    items = dayFilterOptions,
                    selectedIndex = currentFilterIndex,
                    onItemSelected = { index ->
                        selectedDayFilter = if (index == 0) null else (index - 1)
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("day_filter_segmented_control")
                )
            }

            // Render Days
            val daysToRender = if (selectedDayFilter != null) listOf(selectedDayFilter!!) else (0..6).toList()

            items(daysToRender) { dayIndex ->
                val dayName = dayNames[dayIndex]
                val daySlots = mealSlots.filter { it.dayOfWeek == dayIndex }

                IosDayPlanSection(
                    dayName = dayName,
                    dayIndex = dayIndex,
                    slots = daySlots,
                    onSelectMeal = onSelectMeal,
                    onChangeMeal = onChangeMeal,
                    onToggleLock = onToggleLock,
                    onRegenerateDay = { onRegenerateDay(dayIndex) }
                )
            }

            item {
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}

@Composable
fun IosDayPlanSection(
    dayName: String,
    dayIndex: Int,
    slots: List<MealSlotEntity>,
    onSelectMeal: (MealSlotEntity) -> Unit,
    onChangeMeal: (String) -> Unit,
    onToggleLock: (String) -> Unit,
    onRegenerateDay: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("day_card_${dayName.lowercase()}")
    ) {
        // iOS Section Header with Day Name and Regenerate action
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 4.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IosSectionTitle(
                text = dayName.uppercase(),
                modifier = Modifier.padding(start = 0.dp)
            )

            Text(
                text = "Regenerate Day",
                style = MaterialTheme.typography.labelMedium.copy(
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                ),
                color = Color(0xFF007AFF),
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .clickable { onRegenerateDay() }
                    .padding(horizontal = 6.dp, vertical = 2.dp)
                    .testTag("regenerate_day_button_${dayName.lowercase()}")
            )
        }

        // iOS Grouped Card holding the Day's Meals
        IosGroupedCard(
            modifier = Modifier.fillMaxWidth()
        ) {
            val periods = listOf("BREAKFAST", "LUNCH", "DINNER", "DRINK")
            val validSlots = periods.mapNotNull { period -> slots.firstOrNull { it.mealPeriod == period } }

            validSlots.forEachIndexed { index, slot ->
                IosMealSlotRow(
                    slot = slot,
                    onClick = { onSelectMeal(slot) },
                    onChange = { onChangeMeal(slot.id) },
                    onToggleLock = { onToggleLock(slot.id) }
                )

                if (index < validSlots.size - 1) {
                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.08f),
                        thickness = 0.5.dp,
                        modifier = Modifier.padding(start = 54.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun IosMealSlotRow(
    slot: MealSlotEntity,
    onClick: () -> Unit,
    onChange: () -> Unit,
    onToggleLock: () -> Unit
) {
    val periodConfig = when (slot.mealPeriod) {
        "BREAKFAST" -> Triple(Color(0xFFFF9500), Color(0xFFFF9500).copy(alpha = 0.15f), "B")
        "LUNCH" -> Triple(Color(0xFF34C759), Color(0xFF34C759).copy(alpha = 0.15f), "L")
        "DINNER" -> Triple(Color(0xFF5856D6), Color(0xFF5856D6).copy(alpha = 0.15f), "D")
        "DRINK" -> Triple(Color(0xFF007AFF), Color(0xFF007AFF).copy(alpha = 0.15f), "🥤")
        else -> Triple(Color(0xFF8E8E93), Color(0xFF8E8E93).copy(alpha = 0.15f), "M")
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 10.dp)
            .testTag("meal_slot_${slot.mealPeriod.lowercase()}"),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Period Icon / Letter Avatar
        Box(
            modifier = Modifier
                .size(32.dp)
                .clip(CircleShape)
                .background(periodConfig.second),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = periodConfig.third,
                style = MaterialTheme.typography.labelMedium.copy(
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp
                ),
                color = periodConfig.first
            )
        }

        Spacer(modifier = Modifier.width(12.dp))

        // Meal Details
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = periodConfig.second
                ) {
                    Text(
                        text = slot.mealPeriod,
                        modifier = Modifier.padding(horizontal = 5.dp, vertical = 1.dp),
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontWeight = FontWeight.Bold,
                            fontSize = 9.sp
                        ),
                        color = periodConfig.first
                    )
                }

                if (slot.isLocked) {
                    Spacer(modifier = Modifier.width(6.dp))
                    Icon(
                        imageVector = Icons.Default.Lock,
                        contentDescription = "Locked",
                        tint = Color(0xFFFF9500),
                        modifier = Modifier.size(12.dp)
                    )
                }

                if (slot.isCompleted) {
                    Spacer(modifier = Modifier.width(6.dp))
                    Icon(
                        imageVector = Icons.Default.CheckCircle,
                        contentDescription = "Completed",
                        tint = Color(0xFF34C759),
                        modifier = Modifier.size(12.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(2.dp))

            Text(
                text = slot.mealName,
                style = MaterialTheme.typography.bodyMedium.copy(
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp
                ),
                color = MaterialTheme.colorScheme.onSurface
            )

            val subText = listOfNotNull(slot.proteinName, slot.soupName, slot.swallowName).joinToString(" • ")
            if (subText.isNotBlank()) {
                Text(
                    text = subText,
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                    color = Color(0xFF8E8E93)
                )
            }
        }

        // Action Buttons: Lock & Change & Chevron
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(
                onClick = onToggleLock,
                modifier = Modifier.size(28.dp)
            ) {
                Icon(
                    imageVector = if (slot.isLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                    contentDescription = "Lock/Unlock",
                    tint = if (slot.isLocked) Color(0xFFFF9500) else Color(0xFF8E8E93),
                    modifier = Modifier.size(15.dp)
                )
            }

            IconButton(
                onClick = onChange,
                modifier = Modifier.size(28.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.Refresh,
                    contentDescription = "Change Meal",
                    tint = Color(0xFF007AFF),
                    modifier = Modifier.size(15.dp)
                )
            }

            Spacer(modifier = Modifier.width(2.dp))

            IosChevron()
        }
    }
}
