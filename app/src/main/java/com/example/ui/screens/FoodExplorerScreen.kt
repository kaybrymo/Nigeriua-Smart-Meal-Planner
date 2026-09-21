package com.example.ui.screens

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.LocalDrink
import androidx.compose.material.icons.filled.OutdoorGrill
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.SoupKitchen
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.GlassCard
import com.example.ui.theme.GlassSurface
import com.example.data.model.DrinkEntity
import com.example.data.model.MealEntity
import com.example.data.model.PepperSoupEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.engine.CulinaryHarmonizer
import com.example.engine.RecipePreparationGuide
import com.example.engine.RecommendationEngine
import com.example.ui.components.DishPreparationDialog

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FoodExplorerScreen(
    meals: List<MealEntity>,
    soups: List<SoupEntity>,
    swallows: List<SwallowEntity>,
    proteins: List<ProteinEntity>,
    pepperSoups: List<PepperSoupEntity>,
    drinks: List<DrinkEntity>,
    onSelectMeal: (MealEntity) -> Unit,
    onAddHarmonizedMealToPlan: ((dayOfWeek: Int, period: String, mealName: String, soupName: String?, drinkName: String?, proteinName: String?) -> Unit)? = null
) {
    val context = LocalContext.current
    var foodSearchQuery by remember { mutableStateOf("FUFU") }
    var selectedCategory by remember { mutableStateOf("All") }
    var selectedCuisine by remember { mutableStateOf("All") }
    var selectedDishForPrep by remember { mutableStateOf<RecipePreparationGuide?>(null) }
    var showScheduleDialog by remember { mutableStateOf(false) }

    val categories = listOf("All", "Meals", "Soups", "Swallows", "Proteins", "Pepper Soups", "Drinks")
    val cuisines = listOf("All", "Popular across Nigeria", "Yoruba", "Igbo", "Hausa/Fulani", "Efik/Ibibio", "Edo", "Urhobo/Isoko")

    val quickPicks = listOf("FUFU", "Boiled Yam & Garden Egg", "Amala", "Pounded Yam", "Jollof Rice", "Tuwo Shinkafa", "Ewa Agoyin")

    // Dynamic culinary harmony result
    val harmonyResult = remember(foodSearchQuery) {
        if (foodSearchQuery.isNotBlank()) {
            CulinaryHarmonizer.alignAccompaniments(foodSearchQuery)
        } else {
            CulinaryHarmonizer.alignAccompaniments("FUFU")
        }
    }

    var chosenSoup by remember(harmonyResult) { mutableStateOf(harmonyResult.selectedSoup ?: harmonyResult.recommendedSoups.firstOrNull()) }
    var chosenDrink by remember(harmonyResult) { mutableStateOf(harmonyResult.selectedDrink) }
    var chosenProtein by remember(harmonyResult) { mutableStateOf(harmonyResult.selectedProtein) }

    // Schedule Dialog State
    var targetDayIndex by remember { mutableIntStateOf(0) }
    var targetPeriod by remember { mutableStateOf("DINNER") }

    // Filters for catalog items below
    val filteredMeals = meals.filter { meal ->
        (selectedCategory == "All" || selectedCategory == "Meals") &&
        (selectedCuisine == "All" || meal.associatedCuisines.contains(selectedCuisine, ignoreCase = true)) &&
        (foodSearchQuery.isBlank() || meal.name.contains(foodSearchQuery, ignoreCase = true) || meal.ingredients.contains(foodSearchQuery, ignoreCase = true))
    }

    val filteredSoups = soups.filter { soup ->
        (selectedCategory == "All" || selectedCategory == "Soups") &&
        (selectedCuisine == "All" || soup.regionCuisine.contains(selectedCuisine, ignoreCase = true)) &&
        (foodSearchQuery.isBlank() || soup.name.contains(foodSearchQuery, ignoreCase = true) || soup.description.contains(foodSearchQuery, ignoreCase = true))
    }

    val filteredSwallows = swallows.filter { swallow ->
        (selectedCategory == "All" || selectedCategory == "Swallows") &&
        (foodSearchQuery.isBlank() || swallow.name.contains(foodSearchQuery, ignoreCase = true) || swallow.baseIngredient.contains(foodSearchQuery, ignoreCase = true))
    }

    val filteredProteins = proteins.filter { protein ->
        (selectedCategory == "All" || selectedCategory == "Proteins") &&
        (foodSearchQuery.isBlank() || protein.name.contains(foodSearchQuery, ignoreCase = true) || protein.category.contains(foodSearchQuery, ignoreCase = true))
    }

    val filteredPepperSoups = pepperSoups.filter { ps ->
        (selectedCategory == "All" || selectedCategory == "Pepper Soups") &&
        (foodSearchQuery.isBlank() || ps.name.contains(foodSearchQuery, ignoreCase = true) || ps.proteinBase.contains(foodSearchQuery, ignoreCase = true))
    }

    val filteredDrinks = drinks.filter { drink ->
        (selectedCategory == "All" || selectedCategory == "Drinks") &&
        (selectedCuisine == "All" || drink.regionCuisine.contains(selectedCuisine, ignoreCase = true)) &&
        (foodSearchQuery.isBlank() || drink.name.contains(foodSearchQuery, ignoreCase = true) || drink.ingredients.contains(foodSearchQuery, ignoreCase = true))
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent)
            .testTag("food_explorer_screen"),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Food Search Input Card
            item {
                GlassCard(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(22.dp),
                    containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.78f),
                    borderColor = Color.White.copy(alpha = 0.55f),
                    elevation = 4.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                shape = CircleShape,
                                color = MaterialTheme.colorScheme.primaryContainer,
                                modifier = Modifier.size(38.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        imageVector = Icons.Default.Search,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            Column {
                                Text(
                                    text = "African Food Search & Drink Alignment",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "Enter any food to automatically find aligned soups and African drinks",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        OutlinedTextField(
                            value = foodSearchQuery,
                            onValueChange = { foodSearchQuery = it },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("food_explorer_search_input"),
                            placeholder = { Text("e.g., FUFU, Boiled Yam, Amala, Jollof...") },
                            trailingIcon = {
                                if (foodSearchQuery.isNotBlank()) {
                                    IconButton(onClick = { foodSearchQuery = "" }) {
                                        Icon(imageVector = Icons.Default.Clear, contentDescription = "Clear")
                                    }
                                }
                            },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        // Quick Pick Chips
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(quickPicks) { pick ->
                                val isSelected = foodSearchQuery.equals(pick, ignoreCase = true)
                                FilterChip(
                                    selected = isSelected,
                                    onClick = { foodSearchQuery = pick },
                                    label = { Text(pick, fontSize = 11.sp) },
                                    leadingIcon = if (isSelected) {
                                        { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(12.dp)) }
                                    } else null
                                )
                            }
                        }
                    }
                }
            }

            // The African Culinary Harmony Card
            item {
                GlassCard(
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("food_harmony_card"),
                    shape = RoundedCornerShape(22.dp),
                    containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.65f),
                    borderColor = Color.White.copy(alpha = 0.60f),
                    elevation = 4.dp,
                    contentPadding = PaddingValues(18.dp)
                ) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = MaterialTheme.colorScheme.primary
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Culinary Harmony Match", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }

                            Text(
                                text = harmonyResult.foodCategory,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Text(
                            text = harmonyResult.primaryFood,
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.ExtraBold),
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        // Aligned Soup Section
                        Text(
                            text = "Right Aligned Soup / Sauce:",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            harmonyResult.recommendedSoups.take(4).forEach { soup ->
                                val isSelected = (chosenSoup == soup)
                                FilterChip(
                                    selected = isSelected,
                                    onClick = { chosenSoup = soup },
                                    label = { Text(soup, fontSize = 11.sp) },
                                    leadingIcon = if (isSelected) {
                                        { Icon(Icons.Default.SoupKitchen, contentDescription = null, modifier = Modifier.size(12.dp)) }
                                    } else null
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Aligned African Drink Section (Soy Milk, Zobo, Kunu, Chapman, etc.)
                        Text(
                            text = "Right Aligned African Drink:",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = Color(0xFF00695C) // Deep Teal
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            harmonyResult.recommendedDrinks.forEach { drink ->
                                val isSelected = (chosenDrink == drink)
                                FilterChip(
                                    selected = isSelected,
                                    onClick = { chosenDrink = drink },
                                    label = { Text(drink, fontSize = 11.sp) },
                                    leadingIcon = if (isSelected) {
                                        { Icon(Icons.Default.LocalDrink, contentDescription = null, modifier = Modifier.size(12.dp), tint = Color(0xFF00695C)) }
                                    } else null
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Aligned Protein
                        Text(
                            text = "Aligned Protein / Fish:",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.secondary
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            harmonyResult.recommendedProteins.take(4).forEach { prot ->
                                val isSelected = (chosenProtein == prot)
                                FilterChip(
                                    selected = isSelected,
                                    onClick = { chosenProtein = prot },
                                    label = { Text(prot, fontSize = 11.sp) },
                                    leadingIcon = if (isSelected) {
                                        { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(12.dp)) }
                                    } else null
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Cultural Explanation
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.85f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(
                                    text = "Why this combination aligns:",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = harmonyResult.culinaryExplanation,
                                    style = MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Actions: "How to Prepare" & "Schedule into Timetable"
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = {
                                    selectedDishForPrep = harmonyResult.recipeGuide
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("view_preparation_button"),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.Default.OutdoorGrill, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("How to Prepare", fontSize = 12.sp)
                            }

                            Button(
                                onClick = {
                                    showScheduleDialog = true
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("schedule_combo_button"),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.Default.CalendarMonth, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Add to Timetable", fontSize = 12.sp)
                            }
                        }
                    }
                }
            }

            // Catalog Header with category & cuisine filters
            item {
                Column {
                    Text(
                        text = "Nigerian Culinary Catalog",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(categories) { cat ->
                            FilterChip(
                                selected = (selectedCategory == cat),
                                onClick = { selectedCategory = cat },
                                label = { Text(cat, fontSize = 11.sp) }
                            )
                        }
                    }
                }
            }

            // Meals List
            items(filteredMeals) { meal ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            selectedDishForPrep = CulinaryHarmonizer.getPreparationGuide(meal.name, meal.ingredients)
                        }
                        .testTag("meal_card_${meal.id}"),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(1.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = meal.name,
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = MaterialTheme.colorScheme.secondaryContainer
                            ) {
                                Text(
                                    text = meal.category,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSecondaryContainer
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = meal.ingredients,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 2
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = meal.associatedCuisines,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.primary
                            )

                            Text(
                                text = "Tap for Preparation Recipe →",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                }
            }

            // Soups List
            items(filteredSoups) { soup ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            selectedDishForPrep = CulinaryHarmonizer.getPreparationGuide(soup.name, soup.description)
                        },
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF8E1)),
                    elevation = CardDefaults.cardElevation(1.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = soup.name,
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = Color(0xFFE65100)
                            )
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = Color(0xFFFFE0B2)
                            ) {
                                Text(
                                    text = soup.regionCuisine,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFFE65100)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = soup.description,
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFF5D4037)
                        )
                    }
                }
            }

            // Drinks List
            items(filteredDrinks) { drink ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFE0F2F1)),
                    elevation = CardDefaults.cardElevation(1.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = drink.name,
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = Color(0xFF004D40)
                            )
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = Color(0xFFB2DFDB)
                            ) {
                                Text(
                                    text = drink.type,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFF004D40)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Ingredients: ${drink.ingredients}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF004D40).copy(alpha = 0.8f)
                        )
                    }
                }
            }

            item {
                Spacer(modifier = Modifier.height(24.dp))
            }
        }
    }

    // Schedule Dialog for Harmony Match
    if (showScheduleDialog) {
        AlertDialog(
            onDismissRequest = { showScheduleDialog = false },
            title = {
                Text(
                    text = "Add to Weekly Timetable",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                )
            },
            text = {
                Column {
                    Text(
                        text = "Adding: ${harmonyResult.primaryFood} + ${chosenSoup ?: "Soup"} with ${chosenDrink}",
                        style = MaterialTheme.typography.bodySmall
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    Text("Select Day of Week:", style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold))
                    Spacer(modifier = Modifier.height(6.dp))

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(7) { index ->
                            val dayName = RecommendationEngine.DAY_NAMES[index]
                            FilterChip(
                                selected = (targetDayIndex == index),
                                onClick = { targetDayIndex = index },
                                label = { Text(dayName, fontSize = 11.sp) }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text("Select Meal Period:", style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold))
                    Spacer(modifier = Modifier.height(6.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("BREAKFAST", "LUNCH", "DINNER").forEach { period ->
                            FilterChip(
                                selected = (targetPeriod == period),
                                onClick = { targetPeriod = period },
                                label = { Text(period, fontSize = 11.sp) }
                            )
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onAddHarmonizedMealToPlan?.invoke(
                            targetDayIndex,
                            targetPeriod,
                            harmonyResult.primaryFood,
                            chosenSoup,
                            chosenDrink,
                            chosenProtein
                        )
                        showScheduleDialog = false
                        Toast.makeText(context, "Added to ${RecommendationEngine.DAY_NAMES[targetDayIndex]} $targetPeriod!", Toast.LENGTH_SHORT).show()
                    }
                ) {
                    Text("Confirm Schedule")
                }
            },
            dismissButton = {
                TextButton(onClick = { showScheduleDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Dish Preparation Guide Container Dialog
    if (selectedDishForPrep != null) {
        DishPreparationDialog(
            guide = selectedDishForPrep!!,
            onDismiss = { selectedDishForPrep = null }
        )
    }
}
