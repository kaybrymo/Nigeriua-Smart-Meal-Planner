package com.example.data.repository

import com.example.data.db.MealDao
import com.example.data.model.AdminConfigEntity
import com.example.data.model.BulkUploadResult
import com.example.data.model.DemoVendorData
import com.example.data.model.DrinkEntity
import com.example.data.model.HouseholdEntity
import com.example.data.model.MealEntity
import com.example.data.model.MealExclusionEntity
import com.example.data.model.MealHistoryEntity
import com.example.data.model.MealSlotEntity
import com.example.data.model.NotificationEntity
import com.example.data.model.PantryItemEntity
import com.example.data.model.PepperSoupEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SeedData
import com.example.data.model.ShoppingListItemEntity
import com.example.data.model.ShoppingRequestEntity
import com.example.data.model.ShoppingRequestItemEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.data.model.UserPreferenceEntity
import com.example.data.model.VendorEntity
import com.example.data.model.VendorInventoryEntity
import com.example.data.model.VendorItemMatch
import com.example.data.model.VendorMatchResult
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
        seedDemoVendorIfMissing()
    }

    private suspend fun seedDemoVendorIfMissing() {
        val existingVendor = dao.getVendorById(DemoVendorData.DEMO_VENDOR_1_ID)
        if (existingVendor == null) {
            dao.insertVendors(DemoVendorData.ALL_DEMO_VENDORS)
            dao.insertVendorInventoryBatch(DemoVendorData.getInitialDemoInventory())
        } else {
            val existingInv = dao.getInventoryForVendorOnce(DemoVendorData.DEMO_VENDOR_1_ID)
            if (existingInv.isEmpty()) {
                dao.insertVendorInventoryBatch(DemoVendorData.getInitialDemoInventory())
            }
        }

        // Seed an active incoming dispatch order ready for "Assign Dispatch Rider & Send Out" testing
        val existingRequests = dao.getAllShoppingRequests().firstOrNull() ?: emptyList()
        if (existingRequests.isEmpty()) {
            val sampleOrderId = "ORD-DEMO-DISPATCH-001"
            val sampleOrder = ShoppingRequestEntity(
                id = sampleOrderId,
                userId = "USER-DEFAULT",
                householdName = "Adebayo Household (Lekki)",
                vendorId = DemoVendorData.DEMO_VENDOR_1_ID,
                vendorBusinessName = DemoVendorData.DEMO_VENDOR_1.businessName,
                totalEstimatedAmount = 18500.0,
                fulfillmentType = "DISPATCH",
                deliveryAddress = "14 Admiralty Way, Lekki Phase 1, Lagos",
                customerPhone = "0803 123 4567",
                notes = "5kg Brown Beans, 2kg Titus Fish, 1L Palm Oil (Ready for dispatch)",
                status = "PREPARING",
                vendorPhone = DemoVendorData.DEMO_VENDOR_1.phone,
                pickupLocation = DemoVendorData.DEMO_VENDOR_1.address,
                isDemo = true,
                createdAt = System.currentTimeMillis() - 15 * 60 * 1000L,
                acceptedAt = System.currentTimeMillis() - 10 * 60 * 1000L
            )
            dao.insertShoppingRequest(sampleOrder)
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
            val rawPrice = priceMap[name.lowercase()] ?: 0.0
            val preservedPrice = if (rawPrice > 0.0) rawPrice else com.example.data.model.estimateDefaultNigerianPrice(name)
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

    suspend fun updatePantryItem(item: PantryItemEntity) {
        dao.updatePantryItem(item)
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

    // ==========================================
    // VENDOR & MARKETPLACE OPERATIONS
    // ==========================================

    val activeVendors: Flow<List<VendorEntity>> = dao.getActiveVendors()
    val allVendors: Flow<List<VendorEntity>> = dao.getAllVendors()

    fun getInventoryForVendor(vendorId: String): Flow<List<VendorInventoryEntity>> =
        dao.getInventoryForVendor(vendorId)

    suspend fun getInventoryForVendorOnce(vendorId: String): List<VendorInventoryEntity> =
        dao.getInventoryForVendorOnce(vendorId)

    suspend fun getVendorById(vendorId: String): VendorEntity? =
        dao.getVendorById(vendorId)

    suspend fun getVendorByUserId(userId: String): VendorEntity? =
        dao.getVendorByUserId(userId)

    suspend fun saveVendor(vendor: VendorEntity) {
        dao.insertVendor(vendor)
    }

    suspend fun saveVendorInventoryItem(item: VendorInventoryEntity) {
        dao.insertVendorInventory(item)
    }

    suspend fun deleteVendorInventoryItem(id: String) {
        dao.deleteVendorInventory(id)
    }

    suspend fun parseAndBatchUploadInventory(
        vendorId: String,
        csvText: String
    ): BulkUploadResult {
        val lines = csvText.trim().lines().filter { it.isNotBlank() }
        if (lines.isEmpty()) {
            return BulkUploadResult(0, 0, 0, listOf("CSV content is empty"), emptyList(), emptyList())
        }

        val errors = mutableListOf<String>()
        val warnings = mutableListOf<String>()
        val validItems = mutableListOf<VendorInventoryEntity>()
        var dataRows = lines

        // Detect and skip header row if present
        val firstLineLower = lines.first().lowercase()
        if (firstLineLower.contains("product") || firstLineLower.contains("name") || firstLineLower.contains("price")) {
            dataRows = lines.drop(1)
        }

        dataRows.forEachIndexed { index, rawLine ->
            val rowNum = index + 1
            val cols = rawLine.split(",").map { it.trim().removeSurrounding("\"") }
            if (cols.isEmpty() || cols[0].isBlank()) {
                warnings.add("Row $rowNum skipped: Empty row")
                return@forEachIndexed
            }

            val productName = cols.getOrNull(0) ?: ""
            if (productName.isBlank()) {
                errors.add("Row $rowNum error: Missing product name")
                return@forEachIndexed
            }

            val category = cols.getOrNull(1)?.takeIf { it.isNotBlank() } ?: "Grains & Tubers"
            val unit = cols.getOrNull(2)?.takeIf { it.isNotBlank() } ?: "kg"
            val rawPrice = cols.getOrNull(3)?.replace("₦", "")?.replace(",", "")?.trim()
            val price = rawPrice?.toDoubleOrNull()
            if (price == null || price <= 0.0) {
                errors.add("Row $rowNum error: Invalid price '$rawPrice' for $productName (must be > 0)")
                return@forEachIndexed
            }

            val rawStock = cols.getOrNull(4)?.trim()
            val stock = rawStock?.toIntOrNull() ?: 50
            val moq = cols.getOrNull(5)?.trim()?.toIntOrNull() ?: 1
            val available = cols.getOrNull(6)?.trim()?.lowercase()?.let { it != "false" && it != "0" && it != "no" } ?: true
            val desc = cols.getOrNull(7) ?: ""

            validItems.add(
                VendorInventoryEntity(
                    vendorId = vendorId,
                    productName = productName,
                    category = category,
                    unit = unit,
                    price = price,
                    stockQuantity = stock,
                    minimumOrderQuantity = moq,
                    available = available,
                    description = desc,
                    isDemo = vendorId == DemoVendorData.DEMO_VENDOR_ID
                )
            )
        }

        if (validItems.isNotEmpty()) {
            dao.insertVendorInventoryBatch(validItems)
        }

        return BulkUploadResult(
            totalRows = dataRows.size,
            validRows = validItems.size,
            invalidRows = errors.size,
            errors = errors,
            warnings = warnings,
            importedItems = validItems
        )
    }

    /**
     * Matches shopping list against all active vendors.
     * Accurately distinguishes COMPLETE MATCH vs PARTIAL MATCH (Requirement #22).
     * Missing products are clearly listed, partial vendors are NEVER marked as cheapest for the complete list.
     */
    /**
     * Matches shopping list against all active vendors.
     * Accurately distinguishes COMPLETE MATCH vs PARTIAL MATCH.
     * Calculates available estimated price and assigns realistic distances.
     * Identifies Lowest Complete Price vs Lowest Partial Price.
     * Partial match vendors are NEVER labeled as "Cheapest Vendor" or "Best Complete Price".
     */
    suspend fun matchVendorsForShoppingList(
        shoppingList: List<ShoppingListItemEntity>,
        userState: String? = null,
        userCity: String? = null,
        userLat: Double? = null,
        userLng: Double? = null
    ): List<VendorMatchResult> {
        if (shoppingList.isEmpty()) return emptyList()

        val allActiveVendors = dao.getAllVendors().firstOrNull()?.filter { it.status == "ACTIVE" } ?: emptyList()
        val allInventory = dao.getAllAvailableInventoryOnce()

        // Filter by state if userState is provided and not "All"
        val stateFilteredVendors = if (!userState.isNullOrBlank() && !userState.equals("All", ignoreCase = true)) {
            val matchingState = allActiveVendors.filter { v ->
                v.state.contains(userState, ignoreCase = true) ||
                        userState.contains(v.state, ignoreCase = true) ||
                        (!userCity.isNullOrBlank() && v.city.contains(userCity, ignoreCase = true))
            }
            if (matchingState.isNotEmpty()) matchingState else allActiveVendors
        } else {
            allActiveVendors
        }

        val rawResults = mutableListOf<VendorMatchResult>()

        for (vendor in stateFilteredVendors) {
            val vendorItems = allInventory.filter { it.vendorId == vendor.id && it.available && it.stockQuantity > 0 }
            val matchedItems = mutableListOf<VendorItemMatch>()
            val missingItems = mutableListOf<ShoppingListItemEntity>()

            for (shopItem in shoppingList) {
                val match = vendorItems.firstOrNull { inv ->
                    val invLower = inv.productName.lowercase().trim()
                    val shopLower = shopItem.itemName.lowercase().trim()
                    invLower == shopLower ||
                            shopLower.contains(invLower) ||
                            invLower.contains(shopLower)
                }

                if (match != null && match.price > 0.0) {
                    matchedItems.add(
                        VendorItemMatch(
                            shoppingItem = shopItem,
                            inventoryItem = match,
                            calculatedPrice = match.price
                        )
                    )
                } else {
                    missingItems.add(shopItem)
                }
            }

            val availableEstimated = matchedItems.sumOf { it.calculatedPrice }
            val matchPercent = if (shoppingList.isNotEmpty()) {
                (matchedItems.size * 100) / shoppingList.size
            } else 0
            val isComplete = missingItems.isEmpty()

            // Dynamic distance calculation based on GPS or State
            val distance = if (userLat != null && userLng != null) {
                val vendorCoords = when (vendor.city.lowercase()) {
                    "lagos" -> Pair(6.5244, 3.3792)
                    "abuja" -> Pair(9.0765, 7.3986)
                    "ibadan" -> Pair(7.3775, 3.9470)
                    "port harcourt" -> Pair(4.8156, 7.0498)
                    else -> Pair(6.5244, 3.3792)
                }
                val dLat = Math.toRadians(vendorCoords.first - userLat)
                val dLng = Math.toRadians(vendorCoords.second - userLng)
                val a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                        Math.cos(Math.toRadians(userLat)) * Math.cos(Math.toRadians(vendorCoords.first)) *
                        Math.sin(dLng / 2) * Math.sin(dLng / 2)
                val c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
                val calculatedKm = 6371.0 * c
                val clamped = if (calculatedKm < 0.5) 0.8 else calculatedKm
                Math.round(clamped * 10.0) / 10.0
            } else {
                val sameState = userState.isNullOrBlank() || vendor.state.contains(userState, ignoreCase = true) || userState.contains(vendor.state, ignoreCase = true)
                if (sameState) {
                    when (vendor.id) {
                        DemoVendorData.DEMO_VENDOR_4_ID -> 1.2
                        DemoVendorData.DEMO_VENDOR_1_ID -> 2.4
                        DemoVendorData.DEMO_VENDOR_5_ID -> 3.5
                        DemoVendorData.DEMO_VENDOR_2_ID -> 5.8
                        DemoVendorData.DEMO_VENDOR_3_ID -> 7.2
                        DemoVendorData.DEMO_VENDOR_6_ID -> 2.1
                        DemoVendorData.DEMO_VENDOR_7_ID -> 1.9
                        DemoVendorData.DEMO_VENDOR_8_ID -> 2.8
                        else -> 3.0
                    }
                } else {
                    120.0
                }
            }

            rawResults.add(
                VendorMatchResult(
                    vendor = vendor,
                    matchedItems = matchedItems,
                    missingItems = missingItems,
                    totalEstimatedPrice = availableEstimated,
                    availableEstimatedPrice = availableEstimated,
                    matchPercentage = matchPercent,
                    isCompleteMatch = isComplete,
                    distanceKm = distance
                )
            )
        }

        // Find lowest price among complete matches
        val completeMatches = rawResults.filter { it.isCompleteMatch }
        val lowestCompletePrice = completeMatches.minOfOrNull { it.totalEstimatedPrice }

        // Find lowest price among partial matches
        val partialMatches = rawResults.filter { !it.isCompleteMatch && it.matchedItems.isNotEmpty() }
        val lowestPartialPrice = partialMatches.minOfOrNull { it.availableEstimatedPrice }

        val finalizedResults = rawResults.map { result ->
            val isLowestComplete = result.isCompleteMatch && lowestCompletePrice != null && result.totalEstimatedPrice == lowestCompletePrice
            val isLowestPartial = !result.isCompleteMatch && lowestPartialPrice != null && result.availableEstimatedPrice == lowestPartialPrice
            result.copy(
                isLowestCompletePrice = isLowestComplete,
                isLowestPartialPrice = isLowestPartial
            )
        }

        // Sort by Complete match first, then match count descending, then total price ascending
        return finalizedResults.sortedWith(
            compareByDescending<VendorMatchResult> { it.isCompleteMatch }
                .thenByDescending { it.matchPercentage }
                .thenBy { it.totalEstimatedPrice }
        )
    }

    // Shopping Requests & Orders
    fun getRequestsForVendor(vendorId: String): Flow<List<ShoppingRequestEntity>> =
        dao.getRequestsForVendor(vendorId)

    fun getRequestsForUser(userId: String): Flow<List<ShoppingRequestEntity>> =
        dao.getRequestsForUser(userId)

    fun getAllShoppingRequests(): Flow<List<ShoppingRequestEntity>> =
        dao.getAllShoppingRequests()

    suspend fun getRequestById(id: String): ShoppingRequestEntity? =
        dao.getShoppingRequestById(id)

    suspend fun getRequestItems(requestId: String): List<ShoppingRequestItemEntity> =
        dao.getItemsForRequest(requestId)

    fun getRequestItemsFlow(requestId: String): Flow<List<ShoppingRequestItemEntity>> =
        dao.getItemsForRequestFlow(requestId)

    suspend fun createShoppingRequest(
        userId: String,
        householdName: String,
        vendor: VendorEntity,
        matchedItems: List<VendorItemMatch>,
        fulfillmentType: String,
        deliveryAddress: String,
        customerPhone: String,
        notes: String,
        customTotalAmount: Double = 0.0
    ): ShoppingRequestEntity {
        val requestId = UUID.randomUUID().toString()
        val calculatedSum = matchedItems.sumOf { it.calculatedPrice }
        val totalAmount = if (calculatedSum > 0.0) calculatedSum else if (customTotalAmount > 0.0) customTotalAmount else 0.0
        val isDemo = vendor.isDemo
        val cityCode = if (vendor.city.length >= 3) vendor.city.take(3).uppercase() else "NGR"
        val dispatchRef = if (fulfillmentType.contains("DISPATCH", ignoreCase = true) || fulfillmentType.contains("DELIVERY", ignoreCase = true)) {
            "DSP-$cityCode-${(10000..99999).random()}"
        } else ""

        val request = ShoppingRequestEntity(
            id = requestId,
            userId = userId,
            householdName = householdName,
            vendorId = vendor.id,
            vendorBusinessName = vendor.businessName,
            totalEstimatedAmount = totalAmount,
            fulfillmentType = fulfillmentType,
            deliveryAddress = deliveryAddress,
            customerPhone = customerPhone,
            notes = notes,
            status = "PENDING_VENDOR_ACCEPTANCE",
            vendorPhone = vendor.phone,
            pickupLocation = "${vendor.address}, ${vendor.city}",
            dispatchReference = dispatchRef,
            finalTotal = totalAmount,
            isDemo = isDemo
        )

        dao.insertShoppingRequest(request)

        val items = matchedItems.map { match ->
            ShoppingRequestItemEntity(
                requestId = requestId,
                productName = match.shoppingItem.itemName,
                category = match.shoppingItem.category,
                quantityRequested = match.shoppingItem.quantity,
                unitPriceAtRequest = match.inventoryItem.price,
                totalPrice = match.calculatedPrice,
                isAvailableAtVendor = true,
                isDemo = isDemo
            )
        }

        dao.insertShoppingRequestItems(items)

        // Generate initial notification for customer
        val shortId = requestId.takeLast(6).uppercase()
        dao.insertNotification(
            NotificationEntity(
                userId = userId,
                type = "ORDER_STATUS",
                title = "Shopping Request Sent",
                message = "Your shopping list was submitted to ${vendor.businessName} (Order #ORD-$shortId). Total: ₦${String.format("%,.0f", totalAmount)}.",
                relatedOrderId = requestId,
                vendorName = vendor.businessName,
                vendorPhone = vendor.phone,
                pickupLocation = request.pickupLocation,
                orderStatus = "PENDING_VENDOR_ACCEPTANCE",
                isDemo = isDemo
            )
        )

        return request
    }

    /**
     * Revalidates order items against current vendor inventory.
     * Returns true if prices or availability have changed, with human-readable change messages.
     */
    suspend fun revalidateOrderPricesAndInventory(requestId: String): Pair<Boolean, List<String>> {
        val request = dao.getShoppingRequestById(requestId) ?: return Pair(false, emptyList())
        val items = dao.getItemsForRequest(requestId)
        val currentInventory = dao.getInventoryForVendorOnce(request.vendorId)

        val changes = mutableListOf<String>()
        var hasChanged = false

        for (item in items) {
            val liveItem = currentInventory.firstOrNull { it.productName.equals(item.productName, ignoreCase = true) }
            if (liveItem == null || !liveItem.available || liveItem.stockQuantity <= 0) {
                changes.add("${item.productName} is now OUT OF STOCK")
                hasChanged = true
            } else if (liveItem.price != item.unitPriceAtRequest) {
                changes.add("${item.productName} price changed from ₦${String.format("%,.0f", item.unitPriceAtRequest)} to ₦${String.format("%,.0f", liveItem.price)}")
                hasChanged = true
            }
        }

        return Pair(hasChanged, changes)
    }

    /**
     * Updates order status with full workflow progression and creates instant notifications.
     */
    suspend fun updateRequestStatusWithNotifications(
        requestId: String,
        newStatus: String,
        rejectionReason: String? = null,
        dispatchName: String = "",
        dispatchPhone: String = "",
        dispatchReference: String = ""
    ) {
        val req = dao.getShoppingRequestById(requestId) ?: return
        val now = System.currentTimeMillis()
        val shortId = req.id.takeLast(6).uppercase()

        val acceptedTime = if (newStatus in listOf("ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED")) {
            if (req.acceptedAt > 0L) req.acceptedAt else now
        } else req.acceptedAt

        val readyTime = if (newStatus in listOf("READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED")) {
            if (req.readyAt > 0L) req.readyAt else now
        } else req.readyAt

        val completedTime = if (newStatus in listOf("COMPLETED", "DELIVERED")) {
            if (req.completedAt > 0L) req.completedAt else now
        } else req.completedAt

        // Update database record
        dao.updateRequestStatusDetailed(
            requestId = requestId,
            newStatus = newStatus,
            reason = rejectionReason,
            acceptedAt = acceptedTime,
            readyAt = readyTime,
            completedAt = completedTime,
            timestamp = now
        )

        // If dispatch details provided or status is dispatch
        if (dispatchName.isNotBlank() || dispatchPhone.isNotBlank() || dispatchReference.isNotBlank() || newStatus in listOf("OUT_FOR_DELIVERY", "READY_FOR_DISPATCH")) {
            val defaultRider = if (dispatchReference.startsWith("OWN-") || dispatchReference.startsWith("INHOUSE-")) {
                "${req.vendorBusinessName} In-House Rider (Own Bike)"
            } else {
                "${req.vendorBusinessName} Dispatch Rider"
            }
            dao.updateOrderDispatch(
                requestId = requestId,
                dispatchName = dispatchName.ifEmpty { defaultRider },
                dispatchPhone = dispatchPhone.ifEmpty { req.vendorPhone.ifEmpty { "0800 123 4567" } },
                dispatchReference = dispatchReference.ifEmpty { "DSP-$shortId" },
                newStatus = newStatus
            )
        }

        // Generate customer notification based on status
        when (newStatus) {
            "ACCEPTED" -> {
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Order Accepted!",
                        message = "${req.vendorBusinessName} accepted your order #ORD-$shortId. Preparation has started.",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        pickupLocation = req.pickupLocation,
                        orderStatus = "ACCEPTED",
                        isDemo = req.isDemo
                    )
                )
            }
            "PREPARING" -> {
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Order Being Prepared",
                        message = "${req.vendorBusinessName} is currently packing your items for Order #ORD-$shortId.",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        pickupLocation = req.pickupLocation,
                        orderStatus = "PREPARING",
                        isDemo = req.isDemo
                    )
                )
            }
            "READY_FOR_PICKUP" -> {
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Ready for Pickup!",
                        message = "Your order #ORD-$shortId is ready for collection at ${req.pickupLocation}. Call ${req.vendorPhone} upon arrival.",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        pickupLocation = req.pickupLocation,
                        orderStatus = "READY_FOR_PICKUP",
                        isDemo = req.isDemo
                    )
                )
            }
            "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY" -> {
                val dName = dispatchName.ifEmpty { "Ahmed Express Delivery" }
                val dPhone = dispatchPhone.ifEmpty { "0800 123 4567" }
                val dRef = dispatchReference.ifEmpty { "DSP-$shortId" }
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Order Out for Delivery!",
                        message = "Order #ORD-$shortId is on the way! Dispatcher: $dName ($dPhone). Reference: $dRef.",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        dispatchName = dName,
                        dispatchPhone = dPhone,
                        dispatchReference = dRef,
                        orderStatus = "OUT_FOR_DELIVERY",
                        isDemo = req.isDemo
                    )
                )
            }
            "DELIVERED", "COMPLETED" -> {
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Order Completed",
                        message = "Order #ORD-$shortId has been completed. Thank you for shopping with ${req.vendorBusinessName}!",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        orderStatus = "COMPLETED",
                        isDemo = req.isDemo
                    )
                )
            }
            "REJECTED" -> {
                dao.insertNotification(
                    NotificationEntity(
                        userId = req.userId,
                        type = "ORDER_STATUS",
                        title = "Order Declined",
                        message = "${req.vendorBusinessName} was unable to accept Order #ORD-$shortId: ${rejectionReason ?: "Items unavailable"}.",
                        relatedOrderId = requestId,
                        vendorName = req.vendorBusinessName,
                        vendorPhone = req.vendorPhone,
                        orderStatus = "REJECTED",
                        isDemo = req.isDemo
                    )
                )
            }
        }
    }

    suspend fun saveShoppingRequest(request: ShoppingRequestEntity) {
        dao.insertShoppingRequest(request)
    }

    suspend fun deleteShoppingRequest(requestId: String) {
        dao.deleteShoppingRequestItems(requestId)
        dao.deleteShoppingRequest(requestId)
    }

    suspend fun clearCompletedVendorOrders(vendorId: String) {
        dao.clearCompletedVendorOrders(vendorId)
    }

    suspend fun updateRequestStatus(requestId: String, newStatus: String, rejectionReason: String? = null) {
        updateRequestStatusWithNotifications(requestId, newStatus, rejectionReason)
    }

    // Notifications
    fun getNotificationsForUser(userId: String): Flow<List<NotificationEntity>> =
        dao.getNotificationsForUser(userId)

    fun getUnreadNotificationsCount(userId: String): Flow<Int> =
        dao.getUnreadNotificationsCount(userId)

    suspend fun markNotificationAsRead(id: String) =
        dao.markNotificationAsRead(id)

    suspend fun markAllNotificationsAsRead(userId: String) =
        dao.markAllNotificationsAsRead(userId)

    /**
     * Admin & Development: RESET DEMO DATA
     * Safely resets all demo vendors (all 5 demo vendors), demo inventories, demo requests,
     * and demo notifications back to pristine state.
     * NEVER deletes or alters real user accounts, real vendors, real shopping lists or real households.
     */
    suspend fun resetDemoData(): Boolean {
        // 1. Delete all records marked as demo
        dao.deleteDemoNotifications()
        dao.deleteDemoRequestItems()
        dao.deleteDemoRequests()
        dao.deleteDemoInventory()
        dao.deleteDemoVendors()

        // 2. Re-insert all 5 pristine demo vendors and initial realistic Nigerian inventory
        dao.insertVendors(DemoVendorData.ALL_DEMO_VENDORS)
        dao.insertVendorInventoryBatch(DemoVendorData.getInitialDemoInventory())

        // 3. Seed an active incoming dispatch order ready for "Assign Dispatch Rider & Send Out" testing
        val sampleOrderId = "ORD-DEMO-DISPATCH-001"
        val sampleOrder = ShoppingRequestEntity(
            id = sampleOrderId,
            userId = "USER-DEFAULT",
            householdName = "Adebayo Household (Lekki)",
            vendorId = DemoVendorData.DEMO_VENDOR_1_ID,
            vendorBusinessName = DemoVendorData.DEMO_VENDOR_1.businessName,
            totalEstimatedAmount = 18500.0,
            fulfillmentType = "DISPATCH",
            deliveryAddress = "14 Admiralty Way, Lekki Phase 1, Lagos",
            customerPhone = "0803 123 4567",
            notes = "5kg Brown Beans, 2kg Titus Fish, 1L Palm Oil (Ready for dispatch)",
            status = "PREPARING",
            vendorPhone = DemoVendorData.DEMO_VENDOR_1.phone,
            pickupLocation = DemoVendorData.DEMO_VENDOR_1.address,
            isDemo = true,
            createdAt = System.currentTimeMillis() - 15 * 60 * 1000L,
            acceptedAt = System.currentTimeMillis() - 10 * 60 * 1000L
        )
        dao.insertShoppingRequest(sampleOrder)
        return true
    }
}
