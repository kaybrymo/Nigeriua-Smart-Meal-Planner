package com.example.data.repository

import com.example.data.db.MealDao
import com.example.data.model.AdminConfigEntity
import com.example.data.model.DrinkEntity
import com.example.data.model.HouseholdEntity
import com.example.data.model.MealEntity
import com.example.data.model.MealExclusionEntity
import com.example.data.model.MealHistoryEntity
import com.example.data.model.MealSlotEntity
import com.example.data.model.PantryItemEntity
import com.example.data.model.PepperSoupEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SeedData
import com.example.data.model.ShoppingListItemEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.data.model.UserPreferenceEntity
import com.example.data.model.WeeklyPlanEntity
import com.example.engine.RecommendationEngine
import com.example.service.GeminiService
import com.example.service.SupabaseService
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.firstOrNull
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

class MealRepository(private val dao: MealDao) {

    val activeMeals: Flow<List<MealEntity>> = dao.getActiveMeals()
    val allMeals: Flow<List<MealEntity>> = dao.getAllMeals()
    val allSoups: Flow<List<SoupEntity>> = dao.getAllSoups()
    val activeSoups: Flow<List<SoupEntity>> = dao.getActiveSoups()
    val allSwallows: Flow<List<SwallowEntity>> = dao.getAllSwallows()
    val activeSwallows: Flow<List<SwallowEntity>> = dao.getActiveSwallows()
    val allProteins: Flow<List<ProteinEntity>> = dao.getAllProteins()
    val activeProteins: Flow<List<ProteinEntity>> = dao.getActiveProteins()
    val allDrinks: Flow<List<DrinkEntity>> = dao.getAllDrinks()
    val activeDrinks: Flow<List<DrinkEntity>> = dao.getActiveDrinks()
    val pepperSoups: Flow<List<PepperSoupEntity>> = dao.getActivePepperSoups()

    val currentHousehold: Flow<HouseholdEntity?> = dao.getCurrentHousehold()
    val allHouseholds: Flow<List<HouseholdEntity>> = dao.getAllHouseholds()
    val allPreferences: Flow<List<UserPreferenceEntity>> = dao.getAllPreferences()
    val allExclusions: Flow<List<MealExclusionEntity>> = dao.getAllExclusions()
    val recentHistory: Flow<List<MealHistoryEntity>> = dao.getRecentHistory()
    val activeWeeklyPlan: Flow<WeeklyPlanEntity?> = dao.getActiveWeeklyPlan()
    val adminConfig: Flow<AdminConfigEntity?> = dao.getAdminConfig()

    // Kitchen Foodstuff / Pantry flows
    val allPantryItems: Flow<List<PantryItemEntity>> = dao.getAllPantryItems()
    val availablePantryItems: Flow<List<PantryItemEntity>> = dao.getAvailablePantryItems()

    suspend fun initializeDatabaseIfEmpty() {
        val existingMeals = dao.getAllMeals().firstOrNull()
        if (existingMeals.isNullOrEmpty()) {
            dao.insertMeals(SeedData.MEALS)
            dao.insertSoups(SeedData.SOUPS)
            dao.insertSwallows(SeedData.SWALLOWS)
            dao.insertProteins(SeedData.PROTEINS)
            dao.insertDrinks(SeedData.DRINKS)
            dao.insertPepperSoups(SeedData.PEPPER_SOUPS)
            dao.insertHousehold(SeedData.STARTER_HOUSEHOLD)
            dao.insertPreferences(SeedData.STARTER_PREFERENCES)
            dao.insertPantryItems(SeedData.DEFAULT_PANTRY_ITEMS)
            dao.insertAdminConfig(
                AdminConfigEntity(
                    id = 1,
                    supabaseUrl = "https://your-project.supabase.co",
                    supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                    geminiApiKey = ""
                )
            )

            // Generate initial weekly plan
            generateNewWeeklyPlan(title = "Weekly Timetable (Week 1)")
        } else {
            // If database has meals but pantry or soups need refresh
            val existingPantry = dao.getAllPantryItemsOnce()
            if (existingPantry.isEmpty() || existingPantry.none { it.category == "Soups & Stews" }) {
                dao.clearPantry()
                dao.insertPantryItems(SeedData.DEFAULT_PANTRY_ITEMS)
            }
            val existingSoups = dao.getAllSoups().firstOrNull() ?: emptyList()
            if (existingSoups.none { it.name.contains("Cow Meat Pepper Soup") }) {
                dao.insertSoups(SeedData.SOUPS)
            }
            val existingPepperSoups = dao.getAllPepperSoups().firstOrNull() ?: emptyList()
            if (existingPepperSoups.none { it.name.contains("Cow Meat Pepper Soup") }) {
                dao.insertPepperSoups(SeedData.PEPPER_SOUPS)
            }
        }
    }

    fun getMealSlotsForPlan(planId: String): Flow<List<MealSlotEntity>> {
        return dao.getMealSlotsForPlan(planId)
    }

    fun getShoppingListForPlan(planId: String): Flow<List<ShoppingListItemEntity>> {
        return dao.getShoppingListForPlan(planId)
    }

    suspend fun generateNewWeeklyPlan(title: String = "Weekly Timetable"): WeeklyPlanEntity {
        val planId = UUID.randomUUID().toString()
        val dateFormat = SimpleDateFormat("MMM d, yyyy", Locale.getDefault())
        val startDateStr = dateFormat.format(Date())

        val plan = WeeklyPlanEntity(
            id = planId,
            title = title,
            startDate = startDateStr,
            isActive = true
        )
        dao.insertWeeklyPlan(plan)

        val household = dao.getCurrentHousehold().firstOrNull() ?: SeedData.STARTER_HOUSEHOLD
        val meals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        val soups = dao.getAllSoups().firstOrNull() ?: SeedData.SOUPS
        val swallows = dao.getAllSwallows().firstOrNull() ?: SeedData.SWALLOWS
        val proteins = dao.getAllProteins().firstOrNull() ?: SeedData.PROTEINS
        val drinks = dao.getAllDrinks().firstOrNull() ?: SeedData.DRINKS
        val prefs = dao.getAllPreferences().firstOrNull() ?: emptyList()
        val exclusions = dao.getAllExclusions().firstOrNull() ?: emptyList()
        val history = dao.getRecentHistoryOnce()

        val slots = RecommendationEngine.generateWeekPlan(
            planId = planId,
            household = household,
            allMeals = meals,
            allSoups = soups,
            allSwallows = swallows,
            allProteins = proteins,
            allDrinks = drinks,
            preferences = prefs,
            exclusions = exclusions,
            recentHistory = history
        )

        dao.insertMealSlots(slots)
        generateShoppingListFromSlots(planId, slots, meals)

        return plan
    }

    suspend fun regenerateWeek(planId: String) {
        val household = dao.getCurrentHousehold().firstOrNull() ?: SeedData.STARTER_HOUSEHOLD
        val meals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        val soups = dao.getAllSoups().firstOrNull() ?: SeedData.SOUPS
        val swallows = dao.getAllSwallows().firstOrNull() ?: SeedData.SWALLOWS
        val proteins = dao.getAllProteins().firstOrNull() ?: SeedData.PROTEINS
        val drinks = dao.getAllDrinks().firstOrNull() ?: SeedData.DRINKS
        val prefs = dao.getAllPreferences().firstOrNull() ?: emptyList()
        val exclusions = dao.getAllExclusions().firstOrNull() ?: emptyList()
        val history = dao.getRecentHistoryOnce()
        val existingSlots = dao.getMealSlotsForPlanOnce(planId)
        val pantryItems = dao.getAvailablePantryItemsOnce()

        val newSlots = RecommendationEngine.generateWeekPlan(
            planId = planId,
            household = household,
            allMeals = meals,
            allSoups = soups,
            allSwallows = swallows,
            allProteins = proteins,
            allDrinks = drinks,
            preferences = prefs,
            exclusions = exclusions,
            recentHistory = history,
            existingSlots = existingSlots,
            pantryItems = pantryItems
        )

        dao.deleteSlotsForPlan(planId)
        dao.insertMealSlots(newSlots)
        generateShoppingListFromSlots(planId, newSlots, meals)
    }

    suspend fun regenerateDay(planId: String, dayOfWeek: Int) {
        val existingSlots = dao.getMealSlotsForPlanOnce(planId)
        val household = dao.getCurrentHousehold().firstOrNull() ?: SeedData.STARTER_HOUSEHOLD
        val meals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        val soups = dao.getAllSoups().firstOrNull() ?: SeedData.SOUPS
        val swallows = dao.getAllSwallows().firstOrNull() ?: SeedData.SWALLOWS
        val proteins = dao.getAllProteins().firstOrNull() ?: SeedData.PROTEINS
        val drinks = dao.getAllDrinks().firstOrNull() ?: SeedData.DRINKS
        val prefs = dao.getAllPreferences().firstOrNull() ?: emptyList()
        val exclusions = dao.getAllExclusions().firstOrNull() ?: emptyList()
        val history = dao.getRecentHistoryOnce()
        val pantryItems = dao.getAvailablePantryItemsOnce()

        val periods = listOf("BREAKFAST", "LUNCH", "DINNER")
        for (period in periods) {
            val slot = existingSlots.firstOrNull { it.dayOfWeek == dayOfWeek && it.mealPeriod == period }
            if (slot != null && !slot.isLocked) {
                val candidate = RecommendationEngine.findAlternativeMeal(
                    currentMealName = slot.mealName,
                    period = period,
                    household = household,
                    allMeals = meals,
                    allSoups = soups,
                    allSwallows = swallows,
                    allProteins = proteins,
                    preferences = prefs,
                    exclusions = exclusions,
                    recentHistory = history,
                    pantryItems = pantryItems
                )
                if (candidate != null) {
                    dao.updateMealSlot(
                        slot.copy(
                            mealName = candidate.meal.name,
                            proteinName = candidate.selectedProtein,
                            soupName = candidate.selectedSoup,
                            swallowName = candidate.selectedSwallow
                        )
                    )
                }
            }
        }

        // Rotate drink if not locked
        val drinkSlot = existingSlots.firstOrNull { it.dayOfWeek == dayOfWeek && it.mealPeriod == "DRINK" }
        if (drinkSlot != null && !drinkSlot.isLocked) {
            val otherDrinks = drinks.filter { it.isActive && it.name != drinkSlot.drinkName }
            val newDrink = otherDrinks.randomOrNull() ?: drinks.randomOrNull()
            if (newDrink != null) {
                dao.updateMealSlot(drinkSlot.copy(mealName = newDrink.name, drinkName = newDrink.name))
            }
        }

        val updatedSlots = dao.getMealSlotsForPlanOnce(planId)
        generateShoppingListFromSlots(planId, updatedSlots, meals)
    }

    suspend fun changeSingleMeal(slotId: String) {
        val slot = dao.getSlotById(slotId) ?: return
        if (slot.isLocked) return

        val household = dao.getCurrentHousehold().firstOrNull() ?: SeedData.STARTER_HOUSEHOLD
        val meals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        val soups = dao.getAllSoups().firstOrNull() ?: SeedData.SOUPS
        val swallows = dao.getAllSwallows().firstOrNull() ?: SeedData.SWALLOWS
        val proteins = dao.getAllProteins().firstOrNull() ?: SeedData.PROTEINS
        val drinks = dao.getAllDrinks().firstOrNull() ?: SeedData.DRINKS
        val prefs = dao.getAllPreferences().firstOrNull() ?: emptyList()
        val exclusions = dao.getAllExclusions().firstOrNull() ?: emptyList()
        val history = dao.getRecentHistoryOnce()
        val pantryItems = dao.getAvailablePantryItemsOnce()

        if (slot.mealPeriod == "DRINK") {
            val otherDrinks = drinks.filter { it.isActive && it.name != slot.drinkName }
            val newDrink = otherDrinks.randomOrNull() ?: drinks.randomOrNull()
            if (newDrink != null) {
                dao.updateMealSlot(slot.copy(mealName = newDrink.name, drinkName = newDrink.name))
            }
        } else {
            val candidate = RecommendationEngine.findAlternativeMeal(
                currentMealName = slot.mealName,
                period = slot.mealPeriod,
                household = household,
                allMeals = meals,
                allSoups = soups,
                allSwallows = swallows,
                allProteins = proteins,
                preferences = prefs,
                exclusions = exclusions,
                recentHistory = history,
                pantryItems = pantryItems
            )
            if (candidate != null) {
                dao.updateMealSlot(
                    slot.copy(
                        mealName = candidate.meal.name,
                        proteinName = candidate.selectedProtein,
                        soupName = candidate.selectedSoup,
                        swallowName = candidate.selectedSwallow
                    )
                )
            }
        }

        val updatedSlots = dao.getMealSlotsForPlanOnce(slot.planId)
        generateShoppingListFromSlots(slot.planId, updatedSlots, meals)
    }

    suspend fun assignMealToSlot(
        planId: String,
        dayOfWeek: Int,
        period: String,
        mealName: String,
        soupName: String? = null,
        drinkName: String? = null,
        proteinName: String? = null,
        swallowName: String? = null
    ) {
        val slots = dao.getMealSlotsForPlanOnce(planId)
        val targetSlot = slots.firstOrNull { it.dayOfWeek == dayOfWeek && it.mealPeriod == period }
        if (targetSlot != null) {
            dao.updateMealSlot(
                targetSlot.copy(
                    mealName = mealName,
                    soupName = soupName,
                    drinkName = drinkName,
                    proteinName = proteinName,
                    swallowName = swallowName,
                    isCompleted = false
                )
            )
        } else {
            dao.insertMealSlots(
                listOf(
                    MealSlotEntity(
                        planId = planId,
                        dayOfWeek = dayOfWeek,
                        mealPeriod = period,
                        mealName = mealName,
                        proteinName = proteinName,
                        soupName = soupName,
                        swallowName = swallowName,
                        drinkName = drinkName
                    )
                )
            )
        }
        val updatedSlots = dao.getMealSlotsForPlanOnce(planId)
        val allMeals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        generateShoppingListFromSlots(planId, updatedSlots, allMeals)
    }

    suspend fun toggleLockMeal(slotId: String) {
        val slot = dao.getSlotById(slotId) ?: return
        dao.updateMealSlot(slot.copy(isLocked = !slot.isLocked))
    }

    suspend fun markMealUnavailable(slotId: String) {
        val slot = dao.getSlotById(slotId) ?: return
        dao.insertExclusion(
            MealExclusionEntity(
                itemName = slot.mealName,
                reason = "Marked unavailable by user",
                isTemporaryUnavailable = true
            )
        )
        // Find replacement immediately
        changeSingleMeal(slotId)
    }

    suspend fun excludeMealForever(slotId: String) {
        val slot = dao.getSlotById(slotId) ?: return
        dao.insertExclusion(
            MealExclusionEntity(
                itemName = slot.mealName,
                reason = "Excluded by user (Don't suggest again)",
                isTemporaryUnavailable = false
            )
        )
        changeSingleMeal(slotId)
    }

    suspend fun markMealCompleted(slotId: String) {
        val slot = dao.getSlotById(slotId) ?: return
        val newStatus = !slot.isCompleted
        dao.updateMealSlot(slot.copy(isCompleted = newStatus))

        if (newStatus) {
            // Add to history
            val dayName = RecommendationEngine.DAY_NAMES.getOrElse(slot.dayOfWeek) { "Today" }
            val dateFormat = SimpleDateFormat("MMM d, yyyy", Locale.getDefault())
            dao.insertHistoryItem(
                MealHistoryEntity(
                    date = dateFormat.format(Date()),
                    dayName = dayName,
                    mealPeriod = slot.mealPeriod,
                    mealName = slot.mealName,
                    proteinName = slot.proteinName,
                    soupName = slot.soupName,
                    swallowName = slot.swallowName,
                    drinkName = slot.drinkName
                )
            )
        }
    }

    suspend fun generateShoppingListFromSlots(planId: String, slots: List<MealSlotEntity>, allMeals: List<MealEntity>) {
        val mealMap = allMeals.associateBy { it.name }
        val aggregatedIngredients = mutableMapOf<String, Int>()

        for (slot in slots) {
            if (slot.mealPeriod == "DRINK") {
                val drinkName = slot.drinkName ?: slot.mealName
                aggregatedIngredients[drinkName] = (aggregatedIngredients[drinkName] ?: 0) + 1
                continue
            }

            val meal = mealMap[slot.mealName]
            if (meal != null) {
                val items = meal.ingredients.split(",").map { it.trim() }
                for (item in items) {
                    if (item.isNotBlank()) {
                        aggregatedIngredients[item] = (aggregatedIngredients[item] ?: 0) + 1
                    }
                }
            } else {
                aggregatedIngredients[slot.mealName] = (aggregatedIngredients[slot.mealName] ?: 0) + 1
            }

            slot.proteinName?.let {
                aggregatedIngredients[it] = (aggregatedIngredients[it] ?: 0) + 1
            }
            slot.soupName?.let {
                aggregatedIngredients["$it condiments"] = (aggregatedIngredients["$it condiments"] ?: 0) + 1
            }
            slot.swallowName?.let {
                aggregatedIngredients[it] = (aggregatedIngredients[it] ?: 0) + 1
            }
        }

        // Keep checked state and prices for existing items if any
        val existingItems = dao.getShoppingListForPlanOnce(planId)
        val purchasedSet = existingItems.filter { it.isPurchased }.map { it.itemName.lowercase() }.toSet()
        val priceMap = existingItems.associate { it.itemName.lowercase() to it.price }
        val customItems = existingItems.filter { it.isCustom }

        dao.clearShoppingListForPlan(planId)

        val newItems = aggregatedIngredients.map { (name, count) ->
            val category = categorizeIngredient(name)
            val qty = if (count > 1) "$count portions" else "1 portion"
            val preservedPrice = priceMap[name.lowercase()] ?: 0.0
            ShoppingListItemEntity(
                planId = planId,
                category = category,
                itemName = name,
                quantity = qty,
                isPurchased = purchasedSet.contains(name.lowercase()),
                isCustom = false,
                price = preservedPrice
            )
        }.toMutableList()

        // Re-add custom items
        newItems.addAll(customItems)

        dao.insertShoppingItems(newItems)
    }

    suspend fun updateShoppingItemPrice(id: String, price: Double) {
        dao.updateShoppingItemPrice(id, price)
    }

    private fun categorizeIngredient(name: String): String {
        val lower = name.lowercase()
        return when {
            lower.contains("meat") || lower.contains("beef") || lower.contains("chicken") ||
            lower.contains("turkey") || lower.contains("fish") || lower.contains("egg") ||
            lower.contains("snail") || lower.contains("ponmo") || lower.contains("shaki") ||
            lower.contains("liver") || lower.contains("prawn") || lower.contains("crayfish") -> "Proteins & Seafood"

            lower.contains("pepper") || lower.contains("tomato") || lower.contains("onion") ||
            lower.contains("spinach") || lower.contains("leaves") || lower.contains("ugwu") ||
            lower.contains("shoko") || lower.contains("waterleaf") || lower.contains("okra") ||
            lower.contains("pumpkin") || lower.contains("ewedu") || lower.contains("bitterleaf") -> "Vegetables & Fresh Produce"

            lower.contains("rice") || lower.contains("bean") || lower.contains("yam") ||
            lower.contains("plantain") || lower.contains("corn") || lower.contains("garri") ||
            lower.contains("flour") || lower.contains("semovita") || lower.contains("bread") ||
            lower.contains("fufu") || lower.contains("starch") || lower.contains("millet") -> "Staples, Tubers & Grains"

            lower.contains("oil") || lower.contains("iru") || lower.contains("locust") ||
            lower.contains("seasoning") || lower.contains("thyme") || lower.contains("curry") ||
            lower.contains("salt") || lower.contains("ogiri") || lower.contains("cloves") ||
            lower.contains("ginger") || lower.contains("garlic") || lower.contains("spice") -> "Spices, Seasonings & Oils"

            lower.contains("zobo") || lower.contains("kunu") || lower.contains("juice") ||
            lower.contains("drink") || lower.contains("tea") || lower.contains("milk") ||
            lower.contains("coconut water") -> "Traditional Drinks & Beverages"

            else -> "Household & Other"
        }
    }

    suspend fun toggleShoppingItemPurchased(item: ShoppingListItemEntity) {
        dao.updateShoppingItem(item.copy(isPurchased = !item.isPurchased))
    }

    suspend fun addCustomShoppingItem(planId: String, name: String, category: String, quantity: String) {
        dao.insertShoppingItems(
            listOf(
                ShoppingListItemEntity(
                    planId = planId,
                    category = category,
                    itemName = name,
                    quantity = if (quantity.isBlank()) "1 item" else quantity,
                    isPurchased = false,
                    isCustom = true
                )
            )
        )
    }

    suspend fun deleteShoppingItem(id: String) {
        dao.deleteShoppingItem(id)
    }

    // Household & Preferences
    suspend fun updateHousehold(household: HouseholdEntity) {
        dao.updateHousehold(household)
    }

    suspend fun setPreference(category: String, itemName: String, level: String) {
        dao.insertPreference(
            UserPreferenceEntity(
                category = category,
                itemName = itemName,
                level = level
            )
        )
    }

    suspend fun removeExclusion(itemName: String) {
        dao.deleteExclusion(itemName)
    }

    // Admin CRUD operations
    suspend fun saveMeal(meal: MealEntity) {
        dao.insertMeal(meal)
    }

    suspend fun toggleMealActive(meal: MealEntity) {
        dao.updateMeal(meal.copy(isActive = !meal.isActive))
    }

    suspend fun saveSoup(soup: SoupEntity) {
        dao.insertSoup(soup)
    }

    suspend fun toggleSoupActive(soup: SoupEntity) {
        dao.updateSoup(soup.copy(isActive = !soup.isActive))
    }

    suspend fun saveSwallow(swallow: SwallowEntity) {
        dao.insertSwallow(swallow)
    }

    suspend fun toggleSwallowActive(swallow: SwallowEntity) {
        dao.updateSwallow(swallow.copy(isActive = !swallow.isActive))
    }

    suspend fun saveProtein(protein: ProteinEntity) {
        dao.insertProtein(protein)
    }

    suspend fun toggleProteinActive(protein: ProteinEntity) {
        dao.updateProtein(protein.copy(isActive = !protein.isActive))
    }

    suspend fun saveDrink(drink: DrinkEntity) {
        dao.insertDrink(drink)
    }

    suspend fun toggleDrinkActive(drink: DrinkEntity) {
        dao.updateDrink(drink.copy(isActive = !drink.isActive))
    }

    // Admin Config & Connections
    suspend fun saveAdminConfig(config: AdminConfigEntity) {
        dao.insertAdminConfig(config)
    }

    suspend fun testSupabaseConnection(url: String, key: String): Result<String> {
        val result = SupabaseService.testSupabaseConnection(url, key)
        val currentConfig = dao.getAdminConfigOnce() ?: AdminConfigEntity()
        val isConnected = result.isSuccess
        dao.insertAdminConfig(
            currentConfig.copy(
                supabaseUrl = url,
                supabaseAnonKey = key,
                isSupabaseConnected = isConnected,
                lastTested = System.currentTimeMillis()
            )
        )
        return result
    }

    suspend fun testGeminiConnection(key: String): Result<String> {
        val result = GeminiService.testGeminiConnection(key)
        val currentConfig = dao.getAdminConfigOnce() ?: AdminConfigEntity()
        val isConnected = result.isSuccess
        dao.insertAdminConfig(
            currentConfig.copy(
                geminiApiKey = key,
                isGeminiConnected = isConnected,
                lastTested = System.currentTimeMillis()
            )
        )
        return result
    }

    // Kitchen Foodstuff / Pantry Methods
    suspend fun addPantryItem(name: String, category: String, quantity: String) {
        val existing = dao.getAllPantryItemsOnce().firstOrNull { it.name.equals(name.trim(), ignoreCase = true) }
        if (existing != null) {
            dao.updatePantryItem(existing.copy(isAvailable = true, quantity = if (quantity.isNotBlank()) quantity else existing.quantity))
        } else {
            dao.insertPantryItem(
                PantryItemEntity(
                    name = name.trim(),
                    category = category.trim(),
                    quantity = if (quantity.isNotBlank()) quantity.trim() else "In Stock",
                    isAvailable = true
                )
            )
        }
    }

    suspend fun togglePantryItem(id: String, isAvailable: Boolean) {
        val items = dao.getAllPantryItemsOnce()
        val item = items.firstOrNull { it.id == id } ?: return
        dao.updatePantryItem(item.copy(isAvailable = isAvailable))
    }

    suspend fun deletePantryItem(id: String) {
        dao.deletePantryItem(id)
    }

    suspend fun addPantryStaples(names: List<String>, category: String) {
        val existing = dao.getAllPantryItemsOnce()
        val newItems = names.mapNotNull { name ->
            val found = existing.firstOrNull { it.name.equals(name, ignoreCase = true) }
            if (found != null) {
                if (!found.isAvailable) {
                    dao.updatePantryItem(found.copy(isAvailable = true))
                }
                null
            } else {
                PantryItemEntity(name = name, category = category, quantity = "In Stock")
            }
        }
        if (newItems.isNotEmpty()) {
            dao.insertPantryItems(newItems)
        }
    }

    suspend fun resetDefaultPantry() {
        dao.clearPantry()
        dao.insertPantryItems(SeedData.DEFAULT_PANTRY_ITEMS)
    }

    suspend fun clearPantry() {
        dao.clearPantry()
    }

    suspend fun generatePlanFromPantry(planId: String) {
        generateNewWeeklyPlan(title = "Pantry-Designed Meal Plan")
    }

    suspend fun addMissingIngredientsToShoppingList(planId: String, missing: List<String>, dishName: String) {
        val itemsToAdd = missing.map { missingItem ->
            ShoppingListItemEntity(
                planId = planId,
                category = "For $dishName",
                itemName = missingItem,
                quantity = "1 portion",
                isCustom = true
            )
        }
        dao.insertShoppingItems(itemsToAdd)
    }

    suspend fun applySyncPayload(payload: com.example.data.model.MenuSyncPayload) {
        val currentHh = dao.getCurrentHousehold().firstOrNull()
        if (currentHh != null) {
            dao.updateHousehold(
                currentHh.copy(
                    name = payload.householdName,
                    primaryCuisine = payload.primaryCuisine,
                    secondaryCuisine = payload.secondaryCuisine
                )
            )
        } else {
            dao.insertHousehold(
                com.example.data.model.HouseholdEntity(
                    name = payload.householdName,
                    primaryCuisine = payload.primaryCuisine,
                    secondaryCuisine = payload.secondaryCuisine
                )
            )
        }

        var activePlan = dao.getActiveWeeklyPlan().firstOrNull()
        if (activePlan == null) {
            val newPlan = com.example.data.model.WeeklyPlanEntity(
                title = payload.planTitle,
                startDate = payload.todayDateFormatted.ifEmpty { "Synced Week" },
                isActive = true
            )
            dao.insertWeeklyPlan(newPlan)
            activePlan = newPlan
        } else {
            dao.updateWeeklyPlan(activePlan.copy(title = payload.planTitle))
        }

        val targetPlanId = activePlan.id
        val newSlots = payload.slots.map { s ->
            com.example.data.model.MealSlotEntity(
                planId = targetPlanId,
                dayOfWeek = s.dayOfWeek,
                mealPeriod = s.period,
                mealName = s.mealName,
                soupName = s.soupName,
                swallowName = s.swallowName,
                proteinName = s.proteinName,
                drinkName = s.drinkName,
                isCompleted = s.isCompleted,
                isLocked = s.isLocked
            )
        }

        dao.deleteSlotsForPlan(targetPlanId)
        dao.insertMealSlots(newSlots)

        // Regenerate shopping list for synced meals
        val meals = dao.getAllMeals().firstOrNull() ?: SeedData.MEALS
        generateShoppingListFromSlots(targetPlanId, newSlots, meals)
    }
}
