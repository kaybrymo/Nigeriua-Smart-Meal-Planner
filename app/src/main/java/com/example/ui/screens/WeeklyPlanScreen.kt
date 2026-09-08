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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SoupKitchen
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.MealSlotEntity
import com.example.data.model.WeeklyPlanEntity
import com.example.engine.RecommendationEngine
import kotlinx.coroutines.launch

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
    val coroutineScope = rememberCoroutineScope()
    val listState = rememberLazyListState()

    val dayNames = RecommendationEngine.DAY_NAMES

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
                .testTag("weekly_plan_screen_scroll"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
        // Top Action Bar
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("weekly_planner_header_card"),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "Weekly Timetable",
                                style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "Dynamic rotation • Locked meals preserved",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Button(
                            onClick = onRegenerateWeek,
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                            modifier = Modifier.testTag("regenerate_entire_week_button")
                        ) {
                            Icon(
                                imageVector = Icons.Default.Refresh,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Regenerate", fontSize = 12.sp)
                        }
                    }

                    if (onNavigateToPantry != null) {
                        Spacer(modifier = Modifier.height(10.dp))
                        OutlinedButton(
                            onClick = onNavigateToPantry,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("weekly_planner_cook_from_pantry_button"),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.SoupKitchen,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                "Design Plan from Foodstuff at Home",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            }
        }

        // Day Selector Chips (All, Mon..Sun)
        item {
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                item {
                    FilterChip(
                        selected = (selectedDayFilter == null),
                        onClick = { selectedDayFilter = null },
                        label = { Text("All 7 Days") },
                        modifier = Modifier.testTag("day_chip_all")
                    )
                }

                items(dayNames.indices.toList()) { index ->
                    FilterChip(
                        selected = (selectedDayFilter == index),
                        onClick = { selectedDayFilter = index },
                        label = { Text(dayNames[index].take(3)) },
                        modifier = Modifier.testTag("day_chip_${dayNames[index].lowercase()}")
                    )
                }
            }
        }

        // Render Day Cards
        val daysToRender = if (selectedDayFilter != null) listOf(selectedDayFilter!!) else (0..6).toList()

        items(daysToRender) { dayIndex ->
            val dayName = dayNames[dayIndex]
            val daySlots = mealSlots.filter { it.dayOfWeek == dayIndex }

            DayPlanCard(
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
fun DayPlanCard(
    dayName: String,
    dayIndex: Int,
    slots: List<MealSlotEntity>,
    onSelectMeal: (MealSlotEntity) -> Unit,
    onChangeMeal: (String) -> Unit,
    onToggleLock: (String) -> Unit,
    onRegenerateDay: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("day_card_${dayName.lowercase()}"),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(2.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            // Day Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        shape = CircleShape,
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.size(32.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = dayName.take(1),
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = dayName.uppercase(),
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }

                OutlinedButton(
                    onClick = onRegenerateDay,
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                    modifier = Modifier.testTag("regenerate_day_button_${dayName.lowercase()}")
                ) {
                    Icon(imageVector = Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Regenerate Day", fontSize = 11.sp)
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Meal slots in this day
            val periods = listOf("BREAKFAST", "LUNCH", "DINNER", "DRINK")
            periods.forEach { period ->
                val slot = slots.firstOrNull { it.mealPeriod == period }
                if (slot != null) {
                    MealSlotItem(
                        slot = slot,
                        onClick = { onSelectMeal(slot) },
                        onChange = { onChangeMeal(slot.id) },
                        onToggleLock = { onToggleLock(slot.id) }
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                }
            }
        }
    }
}

@Composable
fun MealSlotItem(
    slot: MealSlotEntity,
    onClick: () -> Unit,
    onChange: () -> Unit,
    onToggleLock: () -> Unit
) {
    val periodBadgeColor = when (slot.mealPeriod) {
        "BREAKFAST" -> Color(0xFFFFF3E0) to Color(0xFFE65100)
        "LUNCH" -> Color(0xFFE8F5E9) to Color(0xFF1B5E20)
        "DINNER" -> Color(0xFFEDE7F6) to Color(0xFF512DA8)
        "DRINK" -> Color(0xFFE0F7FA) to Color(0xFF006064)
        else -> MaterialTheme.colorScheme.surfaceVariant to MaterialTheme.colorScheme.onSurfaceVariant
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .testTag("meal_slot_${slot.mealPeriod.lowercase()}"),
        shape = RoundedCornerShape(12.dp),
        color = if (slot.isCompleted) Color(0xFFF1F8E9) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = periodBadgeColor.first
                    ) {
                        Text(
                            text = slot.mealPeriod,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = periodBadgeColor.second,
                            fontSize = 9.sp
                        )
                    }

                    if (slot.isLocked) {
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(
                            imageVector = Icons.Default.Lock,
                            contentDescription = "Locked",
                            tint = MaterialTheme.colorScheme.tertiary,
                            modifier = Modifier.size(14.dp)
                        )
                    }

                    if (slot.isCompleted) {
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(
                            imageVector = Icons.Default.CheckCircle,
                            contentDescription = "Eaten",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(4.dp))

                Text(
                    text = slot.mealName,
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                    color = MaterialTheme.colorScheme.onSurface
                )

                // Sub-items (protein, soup, swallow)
                val subText = listOfNotNull(slot.proteinName, slot.soupName, slot.swallowName).joinToString(" • ")
                if (subText.isNotBlank()) {
                    Text(
                        text = subText,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            // Quick Actions: [Lock] [Change]
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onToggleLock,
                    modifier = Modifier.size(32.dp)
                ) {
                    Icon(
                        imageVector = if (slot.isLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                        contentDescription = "Lock/Unlock",
                        tint = if (slot.isLocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(16.dp)
                    )
                }

                IconButton(
                    onClick = onChange,
                    modifier = Modifier.size(32.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Refresh,
                        contentDescription = "Change Meal",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
        }
    }
}
