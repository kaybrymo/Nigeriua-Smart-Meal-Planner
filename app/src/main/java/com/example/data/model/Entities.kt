package com.example.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

@Entity(tableName = "meals")
data class MealEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val category: String, // Rice, Legumes, Yam, Plantain, Maize, Wheat, Cassava, Soups, Pepper Soup, etc.
    val description: String,
    val mealPeriods: String, // "BREAKFAST,LUNCH,DINNER"
    val associatedCuisines: String, // "Yoruba,Igbo,Popular across Nigeria"
    val defaultSoup: String? = null,
    val defaultSwallow: String? = null,
    val defaultProtein: String? = null,
    val ingredients: String, // Comma-separated
    val isActive: Boolean = true
)

@Entity(tableName = "soups")
data class SoupEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val regionCuisine: String,
    val description: String,
    val ingredients: String,
    val isActive: Boolean = true
)

@Entity(tableName = "swallows")
data class SwallowEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val baseIngredient: String,
    val compatibleSoups: String, // Comma-separated soup names
    val isActive: Boolean = true
)

@Entity(tableName = "proteins")
data class ProteinEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val category: String, // Beef, Poultry, Fish/Seafood, Offal, Game
    val isActive: Boolean = true
)

@Entity(tableName = "pepper_soups")
data class PepperSoupEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val proteinBase: String,
    val suitablePairings: String, // Boiled Plantain, Yam, Rice
    val isActive: Boolean = true
)

@Entity(tableName = "drinks")
data class DrinkEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val type: String, // Traditional, Juice, Grain-based
    val ingredients: String,
    val isTraditional: Boolean = true,
    val regionCuisine: String,
    val isActive: Boolean = true
)

@Entity(tableName = "households")
data class HouseholdEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val adultCount: Int = 2,
    val childrenCount: Int = 2,
    val primaryCuisine: String = "Yoruba",
    val secondaryCuisine: String = "Popular across Nigeria",
    val state: String = "Lagos",
    val city: String = "Lagos",
    val isCurrent: Boolean = true,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "user_preferences")
data class UserPreferenceEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val category: String, // MEAL, PROTEIN, SOUP, SWALLOW, DRINK
    val itemName: String,
    val level: String // FAVOURITE, PREFERRED, SOMETIMES, AVOID, NEVER
)

@Entity(tableName = "meal_exclusions")
data class MealExclusionEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val itemName: String,
    val reason: String = "User preference",
    val isTemporaryUnavailable: Boolean = false,
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "weekly_plans")
data class WeeklyPlanEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String,
    val startDate: String,
    val isActive: Boolean = true,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "meal_slots")
data class MealSlotEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val planId: String,
    val dayOfWeek: Int, // 0 = Monday, 1 = Tuesday ... 6 = Sunday
    val mealPeriod: String, // BREAKFAST, LUNCH, DINNER, DRINK
    val mealName: String,
    val proteinName: String? = null,
    val soupName: String? = null,
    val swallowName: String? = null,
    val drinkName: String? = null,
    val isLocked: Boolean = false,
    val isCompleted: Boolean = false
)

@Entity(tableName = "meal_history")
data class MealHistoryEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val date: String,
    val dayName: String,
    val mealPeriod: String,
    val mealName: String,
    val proteinName: String? = null,
    val soupName: String? = null,
    val swallowName: String? = null,
    val drinkName: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "shopping_list_items")
data class ShoppingListItemEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val planId: String,
    val category: String, // Staples, Vegetables & Peppers, Proteins, Grains & Tubers, Spices & Oils, Drinks, Other
    val itemName: String,
    val quantity: String,
    val isPurchased: Boolean = false,
    val isCustom: Boolean = false,
    val price: Double = 0.0
)

@Entity(tableName = "admin_config")
data class AdminConfigEntity(
    @PrimaryKey val id: Int = 1,
    val supabaseUrl: String = "",
    val supabaseAnonKey: String = "",
    val geminiApiKey: String = "",
    val isSupabaseConnected: Boolean = false,
    val isGeminiConnected: Boolean = false,
    val lastTested: Long = 0L
)

@Entity(tableName = "pantry_foodstuff")
data class PantryItemEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val category: String, // Grains & Tubers, Soups & Swallow Ingredients, Proteins & Meat, Vegetables & Peppers, Oils & Seasonings, Other Staples
    val quantity: String = "In Stock",
    val isAvailable: Boolean = true,
    val timestamp: Long = System.currentTimeMillis()
)

