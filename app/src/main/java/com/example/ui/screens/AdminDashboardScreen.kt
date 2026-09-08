package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material.icons.filled.Tv
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.data.model.DrinkEntity
import com.example.data.model.MealEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.ui.viewmodel.AppScreen
import java.util.UUID

@Composable
fun AdminDashboardScreen(
    meals: List<MealEntity>,
    soups: List<SoupEntity>,
    swallows: List<SwallowEntity>,
    proteins: List<ProteinEntity>,
    drinks: List<DrinkEntity>,
    onSaveMeal: (MealEntity) -> Unit,
    onToggleMealActive: (MealEntity) -> Unit,
    onSaveSoup: (SoupEntity) -> Unit,
    onToggleSoupActive: (SoupEntity) -> Unit,
    onSaveSwallow: (SwallowEntity) -> Unit,
    onToggleSwallowActive: (SwallowEntity) -> Unit,
    onSaveProtein: (ProteinEntity) -> Unit,
    onToggleProteinActive: (ProteinEntity) -> Unit,
    onSaveDrink: (DrinkEntity) -> Unit,
    onToggleDrinkActive: (DrinkEntity) -> Unit,
    onNavigate: (AppScreen) -> Unit,
    onOpenGoogleDatabase: () -> Unit = {},
    onLaunchKitchenTv: () -> Unit = {}
) {
    var selectedTab by remember { mutableStateOf("Meals") }
    val tabs = listOf("Meals", "Soups", "Swallows", "Proteins", "Drinks")

    var showAddDialog by remember { mutableStateOf(false) }

    // Dialog form states for Meal
    var newName by remember { mutableStateOf("") }
    var newCategory by remember { mutableStateOf("Rice") }
    var newDescription by remember { mutableStateOf("") }
    var newIngredients by remember { mutableStateOf("") }
    var newCuisines by remember { mutableStateOf("Popular across Nigeria") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("admin_dashboard_screen"),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Top Header
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("admin_header_card"),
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
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                            IconButton(onClick = { onNavigate(AppScreen.HOME) }) {
                                Icon(imageVector = Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back to Home")
                            }
                            Column {
                                Text(
                                    text = "Culinary Admin Library",
                                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold)
                                )
                                Text(
                                    text = "Manage national meals, soups, swallows & drinks",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            // Google Sheets icon in Admin
                            IconButton(
                                onClick = onOpenGoogleDatabase,
                                modifier = Modifier.testTag("admin_header_google_sheets_icon")
                            ) {
                                Icon(
                                    imageVector = Icons.Default.TableChart,
                                    contentDescription = "Google Sheets Database",
                                    tint = Color(0xFF1B5E20)
                                )
                            }

                            // YouTube TV icon in Admin
                            IconButton(
                                onClick = onLaunchKitchenTv,
                                modifier = Modifier.testTag("admin_header_youtube_icon")
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Tv,
                                    contentDescription = "YouTube Kitchen TV",
                                    tint = Color(0xFFD32F2F)
                                )
                            }

                            // Settings gear
                            IconButton(
                                onClick = { onNavigate(AppScreen.ADMIN_SETTINGS) },
                                modifier = Modifier.testTag("nav_to_admin_settings_button")
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Settings,
                                    contentDescription = "Settings",
                                    tint = MaterialTheme.colorScheme.secondary
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Stats row
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        StatBadge("Meals", meals.size.toString(), MaterialTheme.colorScheme.primaryContainer)
                        StatBadge("Soups", soups.size.toString(), Color(0xFFE8F5E9))
                        StatBadge("Swallows", swallows.size.toString(), Color(0xFFFFF3E0))
                        StatBadge("Proteins", proteins.size.toString(), MaterialTheme.colorScheme.secondaryContainer)
                        StatBadge("Drinks", drinks.size.toString(), Color(0xFFE0F7FA))
                    }
                }
            }
        }

        // Tabs & Add button
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    items(tabs) { tab ->
                        FilterChip(
                            selected = (selectedTab == tab),
                            onClick = { selectedTab = tab },
                            label = { Text(tab) },
                            modifier = Modifier.testTag("admin_tab_${tab.lowercase()}")
                        )
                    }
                }

                Spacer(modifier = Modifier.width(8.dp))

                Button(
                    onClick = { showAddDialog = true },
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.testTag("admin_add_item_button")
                ) {
                    Icon(imageVector = Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Add", fontSize = 12.sp)
                }
            }
        }

        // Tab Content
        when (selectedTab) {
            "Meals" -> {
                items(meals) { meal ->
                    AdminItemRow(
                        title = meal.name,
                        subtitle = "${meal.category} • ${meal.associatedCuisines}",
                        isActive = meal.isActive,
                        onToggleActive = { onToggleMealActive(meal) }
                    )
                }
            }
            "Soups" -> {
                items(soups) { soup ->
                    AdminItemRow(
                        title = soup.name,
                        subtitle = "${soup.regionCuisine} • ${soup.description}",
                        isActive = soup.isActive,
                        onToggleActive = { onToggleSoupActive(soup) }
                    )
                }
            }
            "Swallows" -> {
                items(swallows) { swallow ->
                    AdminItemRow(
                        title = swallow.name,
                        subtitle = "Base: ${swallow.baseIngredient}",
                        isActive = swallow.isActive,
                        onToggleActive = { onToggleSwallowActive(swallow) }
                    )
                }
            }
            "Proteins" -> {
                items(proteins) { protein ->
                    AdminItemRow(
                        title = protein.name,
                        subtitle = protein.category,
                        isActive = protein.isActive,
                        onToggleActive = { onToggleProteinActive(protein) }
                    )
                }
            }
            "Drinks" -> {
                items(drinks) { drink ->
                    AdminItemRow(
                        title = drink.name,
                        subtitle = "${drink.type} • ${drink.regionCuisine}",
                        isActive = drink.isActive,
                        onToggleActive = { onToggleDrinkActive(drink) }
                    )
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(20.dp))
        }
    }

    // Add Item Dialog
    if (showAddDialog) {
        Dialog(onDismissRequest = { showAddDialog = false }) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        text = "Add to Nigerian Database",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    OutlinedTextField(
                        value = newName,
                        onValueChange = { newName = it },
                        label = { Text("Name") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = newDescription,
                        onValueChange = { newDescription = it },
                        label = { Text("Description") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = newIngredients,
                        onValueChange = { newIngredients = it },
                        label = { Text("Ingredients (comma separated)") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = newCuisines,
                        onValueChange = { newCuisines = it },
                        label = { Text("Associated Cuisines / Region") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.End
                    ) {
                        Button(
                            onClick = { showAddDialog = false },
                            colors = ButtonDefaults.outlinedButtonColors()
                        ) {
                            Text("Cancel")
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Button(
                            onClick = {
                                if (newName.isNotBlank()) {
                                    when (selectedTab) {
                                        "Meals" -> onSaveMeal(
                                            MealEntity(
                                                id = UUID.randomUUID().toString(),
                                                name = newName.trim(),
                                                category = newCategory,
                                                mealPeriods = "BREAKFAST,LUNCH,DINNER",
                                                associatedCuisines = newCuisines,
                                                ingredients = newIngredients,
                                                description = newDescription,
                                                isActive = true
                                            )
                                        )
                                        "Soups" -> onSaveSoup(
                                            SoupEntity(
                                                id = UUID.randomUUID().toString(),
                                                name = newName.trim(),
                                                regionCuisine = newCuisines,
                                                description = newDescription,
                                                ingredients = newIngredients,
                                                isActive = true
                                            )
                                        )
                                        "Swallows" -> onSaveSwallow(
                                            SwallowEntity(
                                                id = UUID.randomUUID().toString(),
                                                name = newName.trim(),
                                                baseIngredient = newIngredients,
                                                compatibleSoups = "All",
                                                isActive = true
                                            )
                                        )
                                        "Proteins" -> onSaveProtein(
                                            ProteinEntity(
                                                id = UUID.randomUUID().toString(),
                                                name = newName.trim(),
                                                category = "Meat/Fish",
                                                isActive = true
                                            )
                                        )
                                        "Drinks" -> onSaveDrink(
                                            DrinkEntity(
                                                id = UUID.randomUUID().toString(),
                                                name = newName.trim(),
                                                type = "Traditional Beverage",
                                                regionCuisine = newCuisines,
                                                ingredients = newIngredients,
                                                isActive = true
                                            )
                                        )
                                    }
                                    newName = ""
                                    newDescription = ""
                                    newIngredients = ""
                                    showAddDialog = false
                                }
                            }
                        ) {
                            Text("Save Item")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun RowScope.StatBadge(label: String, count: String, bgColor: Color) {
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = bgColor,
        modifier = Modifier.weight(1f)
    ) {
        Column(
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(text = count, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(text = label, fontSize = 10.sp, color = Color.DarkGray)
        }
    }
}

@Composable
fun AdminItemRow(
    title: String,
    subtitle: String,
    isActive: Boolean,
    onToggleActive: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(1.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold)
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1
                )
            }

            Switch(
                checked = isActive,
                onCheckedChange = { onToggleActive() },
                colors = SwitchDefaults.colors(checkedThumbColor = MaterialTheme.colorScheme.primary)
            )
        }
    }
}
