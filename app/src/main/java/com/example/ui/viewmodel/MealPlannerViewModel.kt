package com.example.ui.viewmodel

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.db.AppDatabase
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
import com.example.data.repository.MealRepository
import com.example.service.GeminiService
import com.example.service.GoogleAccountState
import com.example.service.GoogleAuthService
import com.example.service.GoogleSheetsDatabaseService
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

enum class UserRole {
    HOME,
    VENDOR,
    ADMIN
}

enum class AppScreen {
    SPLASH,
    GOOGLE_SIGNIN_PROMPT,
    ONBOARDING_PROFILE,
    HOME,
    WEEKLY_PLAN,
    KITCHEN_FOODSTUFF,
    FOOD_EXPLORER,
    SHOPPING_LIST,
    PROFILE_PREFERENCES,
    ADMIN_DASHBOARD,
    ADMIN_SETTINGS,
    MEAL_HISTORY,
    KITCHEN_TV,
    VENDOR_DASHBOARD,
    VENDOR_MARKETPLACE,
    ORDER_TRACKING,
    NOTIFICATIONS
}

class MealPlannerViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: MealRepository
    private val prefs = application.getSharedPreferences("nigerian_meal_planner_prefs", Context.MODE_PRIVATE)

    private val _hasCompletedOnboarding = MutableStateFlow(prefs.getBoolean("has_completed_onboarding", false))
    val hasCompletedOnboarding: StateFlow<Boolean> = _hasCompletedOnboarding.asStateFlow()

    val currentScreen = MutableStateFlow(AppScreen.SPLASH)

    // Selection states for Dialogs
    val selectedMealForDetail = MutableStateFlow<MealSlotEntity?>(null)
    val selectedFoodForExplorerDetail = MutableStateFlow<MealEntity?>(null)
    val aiInsightText = MutableStateFlow<String?>(null)
    val isAiLoading = MutableStateFlow(false)
    val statusMessage = MutableStateFlow<String?>(null)

    // Admin connection test feedback
    val supabaseTestStatus = MutableStateFlow<String?>(null)
    val geminiTestStatus = MutableStateFlow<String?>(null)
    val isTestingSupabase = MutableStateFlow(false)
    val isTestingGemini = MutableStateFlow(false)

    // Kitchen Foodstuff / Pantry states
    val isPantryAiLoading = MutableStateFlow(false)
    val pantryAiRecipeText = MutableStateFlow<String?>(null)
    val isDesigningFromPantry = MutableStateFlow(false)

    // 2-Device Menu Sync states
    val isSyncDialogOpen = MutableStateFlow(false)
    val lastSyncStatus = MutableStateFlow(
        prefs.getString("last_sync_status", "Not synced with partner yet") ?: "Not synced with partner yet"
    )
    val incomingSyncPayload = MutableStateFlow<com.example.data.model.MenuSyncPayload?>(null)
    val isSyncing = MutableStateFlow(false)

    // Google Account & Google Sheets Database states
    val isGoogleDatabaseDialogOpen = MutableStateFlow(false)
    val googleAuthState: StateFlow<GoogleAccountState> = GoogleAuthService.authState

    init {
        val db = AppDatabase.getDatabase(application)
        repository = MealRepository(db.mealDao())
        viewModelScope.launch {
            repository.initializeDatabaseIfEmpty()
        }
        GoogleAuthService.init(application)
    }

    private var autoSyncJob: kotlinx.coroutines.Job? = null

    fun triggerAutoSyncIfNeeded() {
        val auth = GoogleAuthService.authState.value
        if (auth.isLoggedIn && auth.isAutoSyncEnabled) {
            autoSyncJob?.cancel()
            autoSyncJob = viewModelScope.launch {
                kotlinx.coroutines.delay(1500)
                try {
                    GoogleSheetsDatabaseService.exportAllToGoogleSheets(
                        accessToken = auth.accessToken,
                        spreadsheetId = auth.spreadsheetId,
                        household = currentHousehold.value,
                        mealSlots = mealSlots.value,
                        pantryItems = allPantryItems.value,
                        shoppingItems = shoppingList.value,
                        historyItems = recentHistory.value,
                        mealsCatalog = allMeals.value
                    )
                } catch (_: Exception) {}
            }
        }
    }

    val activePlan: StateFlow<WeeklyPlanEntity?> = repository.activeWeeklyPlan
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    @OptIn(ExperimentalCoroutinesApi::class)
    val mealSlots: StateFlow<List<MealSlotEntity>> = repository.activeWeeklyPlan
        .flatMapLatest { plan ->
            if (plan != null) repository.getMealSlotsForPlan(plan.id) else flowOf(emptyList())
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    @OptIn(ExperimentalCoroutinesApi::class)
    val shoppingList: StateFlow<List<ShoppingListItemEntity>> = repository.activeWeeklyPlan
        .flatMapLatest { plan ->
            if (plan != null) repository.getShoppingListForPlan(plan.id) else flowOf(emptyList())
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allMeals: StateFlow<List<MealEntity>> = repository.allMeals
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allSoups: StateFlow<List<SoupEntity>> = repository.allSoups
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allSwallows: StateFlow<List<SwallowEntity>> = repository.allSwallows
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allProteins: StateFlow<List<ProteinEntity>> = repository.allProteins
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allDrinks: StateFlow<List<DrinkEntity>> = repository.allDrinks
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val pepperSoups: StateFlow<List<PepperSoupEntity>> = repository.pepperSoups
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val currentHousehold: StateFlow<HouseholdEntity?> = repository.currentHousehold
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val allPreferences: StateFlow<List<UserPreferenceEntity>> = repository.allPreferences
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allExclusions: StateFlow<List<MealExclusionEntity>> = repository.allExclusions
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val recentHistory: StateFlow<List<MealHistoryEntity>> = repository.recentHistory
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val adminConfig: StateFlow<AdminConfigEntity?> = repository.adminConfig
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val allPantryItems: StateFlow<List<PantryItemEntity>> = repository.allPantryItems
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val availablePantryItems: StateFlow<List<PantryItemEntity>> = repository.availablePantryItems
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun navigateTo(screen: AppScreen) {
        currentScreen.value = screen
    }

    fun regenerateCurrentWeek() {
        val plan = activePlan.value ?: return
        viewModelScope.launch {
            repository.regenerateWeek(plan.id)
            statusMessage.value = "Weekly timetable regenerated (preserving locked meals)!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun regenerateDay(dayIndex: Int) {
        val plan = activePlan.value ?: return
        viewModelScope.launch {
            repository.regenerateDay(plan.id, dayIndex)
            statusMessage.value = "Regenerated meals for that day!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun changeSingleMeal(slotId: String) {
        viewModelScope.launch {
            repository.changeSingleMeal(slotId)
            // Update selected dialog if open
            val updated = mealSlots.value.firstOrNull { it.id == slotId }
            if (updated != null && selectedMealForDetail.value?.id == slotId) {
                selectedMealForDetail.value = updated
            }
            statusMessage.value = "Meal replaced with fresh recommendation!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun toggleLockMeal(slotId: String) {
        viewModelScope.launch {
            repository.toggleLockMeal(slotId)
            val updated = mealSlots.value.firstOrNull { it.id == slotId }
            if (updated != null && selectedMealForDetail.value?.id == slotId) {
                selectedMealForDetail.value = updated.copy(isLocked = !updated.isLocked)
            }
            triggerAutoSyncIfNeeded()
        }
    }

    fun markMealUnavailable(slotId: String) {
        viewModelScope.launch {
            repository.markMealUnavailable(slotId)
            selectedMealForDetail.value = null
            statusMessage.value = "Marked unavailable and replaced!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun excludeMealForever(slotId: String) {
        viewModelScope.launch {
            repository.excludeMealForever(slotId)
            selectedMealForDetail.value = null
            statusMessage.value = "Added to exclusions ('Don't suggest again')!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun markMealCompleted(slotId: String) {
        viewModelScope.launch {
            repository.markMealCompleted(slotId)
            statusMessage.value = "Meal recorded in history!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun toggleShoppingItem(item: ShoppingListItemEntity) {
        viewModelScope.launch {
            repository.toggleShoppingItemPurchased(item)
            triggerAutoSyncIfNeeded()
        }
    }

    fun addCustomShoppingItem(name: String, category: String, quantity: String) {
        val plan = activePlan.value ?: return
        viewModelScope.launch {
            repository.addCustomShoppingItem(plan.id, name, category, quantity)
            statusMessage.value = "Added '$name' to shopping list!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun deleteShoppingItem(id: String) {
        viewModelScope.launch {
            repository.deleteShoppingItem(id)
            triggerAutoSyncIfNeeded()
        }
    }

    fun updateShoppingItemPrice(id: String, price: Double) {
        viewModelScope.launch {
            repository.updateShoppingItemPrice(id, price)
        }
    }

    fun finishSplash() {
        val auth = GoogleAuthService.authState.value
        if (auth.isLoggedIn) {
            // User remains signed in continuously across app launches
            if (_hasCompletedOnboarding.value) {
                currentScreen.value = AppScreen.HOME
            } else {
                currentScreen.value = AppScreen.ONBOARDING_PROFILE
            }
            triggerAutoSyncIfNeeded()
        } else {
            currentScreen.value = AppScreen.GOOGLE_SIGNIN_PROMPT
        }
    }

    fun finishGoogleSignInPrompt(
        signIn: Boolean,
        email: String = GoogleAuthService.DEFAULT_USER_EMAIL,
        name: String = GoogleAuthService.DEFAULT_USER_NAME
    ) {
        if (signIn) {
            signInGoogle(email = email, name = name)
        }
        if (_hasCompletedOnboarding.value) {
            currentScreen.value = AppScreen.HOME
        } else {
            currentScreen.value = AppScreen.ONBOARDING_PROFILE
        }
    }

    fun completeOnboarding(
        name: String,
        adults: Int,
        kids: Int,
        cuisine: String,
        preferences: List<String>,
        mixedLanguages: List<String> = emptyList(),
        state: String = "Lagos",
        city: String = "Lagos"
    ) {
        viewModelScope.launch {
            val current = currentHousehold.value
            if (current != null) {
                val secCuisine = if (cuisine == "Mixed Nigerian" && mixedLanguages.isNotEmpty()) {
                    mixedLanguages.joinToString(", ")
                } else {
                    current.secondaryCuisine
                }
                repository.updateHousehold(
                    current.copy(
                        name = name,
                        adultCount = adults,
                        childrenCount = kids,
                        primaryCuisine = cuisine,
                        secondaryCuisine = secCuisine,
                        state = state,
                        city = city
                    )
                )
            }
            for (pref in preferences) {
                repository.setPreference("GOAL", pref, "PREFERRED")
            }
            prefs.edit().putBoolean("has_completed_onboarding", true).apply()
            _hasCompletedOnboarding.value = true
            // Generate customized initial plan
            repository.generateNewWeeklyPlan()
            currentScreen.value = AppScreen.HOME
            statusMessage.value = "Welcome, $name! Your personalized meal plan is ready."
        }
    }

    fun updateHouseholdLocation(state: String, city: String) {
        viewModelScope.launch {
            val current = currentHousehold.value ?: return@launch
            repository.updateHousehold(current.copy(state = state, city = city))
            refreshMarketplaceMatches(customState = state, customCity = city)
            statusMessage.value = "Location updated to $city, $state"
        }
    }

    fun addHarmonizedMealToPlan(dayOfWeek: Int, period: String, mealName: String, soupName: String?, drinkName: String?, proteinName: String?) {
        val plan = activePlan.value ?: return
        viewModelScope.launch {
            repository.assignMealToSlot(
                planId = plan.id,
                dayOfWeek = dayOfWeek,
                period = period,
                mealName = mealName,
                soupName = soupName,
                drinkName = drinkName,
                proteinName = proteinName
            )
            statusMessage.value = "Scheduled $mealName for ${com.example.engine.RecommendationEngine.DAY_NAMES[dayOfWeek]} $period!"
        }
    }

    fun updateHousehold(
        name: String,
        adultCount: Int,
        childrenCount: Int,
        primaryCuisine: String,
        secondaryCuisine: String,
        state: String = currentHousehold.value?.state ?: "Lagos",
        city: String = currentHousehold.value?.city ?: "Lagos"
    ) {
        val current = currentHousehold.value ?: return
        val cuisineChanged = !current.primaryCuisine.equals(primaryCuisine, ignoreCase = true) ||
                !current.secondaryCuisine.equals(secondaryCuisine, ignoreCase = true)

        viewModelScope.launch {
            repository.updateHousehold(
                current.copy(
                    name = name,
                    adultCount = adultCount,
                    childrenCount = childrenCount,
                    primaryCuisine = primaryCuisine,
                    secondaryCuisine = secondaryCuisine,
                    state = state,
                    city = city
                )
            )
            refreshMarketplaceMatches(customState = state, customCity = city)
            if (cuisineChanged) {
                val plan = activePlan.value
                if (plan != null) {
                    repository.regenerateWeek(plan.id)
                } else {
                    repository.generateNewWeeklyPlan("Weekly Timetable ($primaryCuisine)")
                }
                statusMessage.value = "Cultural heritage set to $primaryCuisine! Your menu has been updated."
            } else {
                statusMessage.value = "Household profile updated!"
            }
        }
    }

    fun setPreference(category: String, itemName: String, level: String) {
        viewModelScope.launch {
            repository.setPreference(category, itemName, level)
            statusMessage.value = "Preference saved for $itemName!"
        }
    }

    fun removeExclusion(itemName: String) {
        viewModelScope.launch {
            repository.removeExclusion(itemName)
            statusMessage.value = "Removed $itemName from exclusions!"
        }
    }

    // AI Features (Optional)
    fun askGemini(mealName: String, queryType: String = "RECIPE") {
        isAiLoading.value = true
        aiInsightText.value = null
        viewModelScope.launch {
            val customKey = adminConfig.value?.geminiApiKey
            val result = GeminiService.getRecipeOrAdvice(mealName, queryType, customKey)
            isAiLoading.value = false
            aiInsightText.value = result.getOrNull() ?: "Culinary tips unavailable right now."
        }
    }

    fun clearAiInsight() {
        aiInsightText.value = null
    }

    // Admin CRUD
    fun saveMeal(meal: MealEntity) {
        viewModelScope.launch {
            repository.saveMeal(meal)
            statusMessage.value = "Meal saved!"
        }
    }

    fun toggleMealActive(meal: MealEntity) {
        viewModelScope.launch {
            repository.toggleMealActive(meal)
        }
    }

    fun saveSoup(soup: SoupEntity) {
        viewModelScope.launch {
            repository.saveSoup(soup)
            statusMessage.value = "Soup saved!"
        }
    }

    fun toggleSoupActive(soup: SoupEntity) {
        viewModelScope.launch {
            repository.toggleSoupActive(soup)
        }
    }

    fun saveSwallow(swallow: SwallowEntity) {
        viewModelScope.launch {
            repository.saveSwallow(swallow)
            statusMessage.value = "Swallow saved!"
        }
    }

    fun toggleSwallowActive(swallow: SwallowEntity) {
        viewModelScope.launch {
            repository.toggleSwallowActive(swallow)
        }
    }

    fun saveProtein(protein: ProteinEntity) {
        viewModelScope.launch {
            repository.saveProtein(protein)
            statusMessage.value = "Protein saved!"
        }
    }

    fun toggleProteinActive(protein: ProteinEntity) {
        viewModelScope.launch {
            repository.toggleProteinActive(protein)
        }
    }

    fun saveDrink(drink: DrinkEntity) {
        viewModelScope.launch {
            repository.saveDrink(drink)
            statusMessage.value = "Drink saved!"
        }
    }

    fun toggleDrinkActive(drink: DrinkEntity) {
        viewModelScope.launch {
            repository.toggleDrinkActive(drink)
        }
    }

    // Admin Config
    fun testSupabase(url: String, key: String) {
        isTestingSupabase.value = true
        supabaseTestStatus.value = null
        viewModelScope.launch {
            val result = repository.testSupabaseConnection(url, key)
            isTestingSupabase.value = false
            supabaseTestStatus.value = if (result.isSuccess) {
                result.getOrNull()
            } else {
                "Error: ${result.exceptionOrNull()?.message}"
            }
        }
    }

    fun testGemini(key: String) {
        isTestingGemini.value = true
        geminiTestStatus.value = null
        viewModelScope.launch {
            val result = repository.testGeminiConnection(key)
            isTestingGemini.value = false
            geminiTestStatus.value = if (result.isSuccess) {
                result.getOrNull()
            } else {
                "Error: ${result.exceptionOrNull()?.message}"
            }
        }
    }

    fun saveAdminConfig(supabaseUrl: String, supabaseAnonKey: String, geminiApiKey: String) {
        viewModelScope.launch {
            val current = adminConfig.value ?: AdminConfigEntity()
            repository.saveAdminConfig(
                current.copy(
                    supabaseUrl = supabaseUrl,
                    supabaseAnonKey = supabaseAnonKey,
                    geminiApiKey = geminiApiKey
                )
            )
            statusMessage.value = "Admin configuration saved!"
        }
    }

    // Kitchen Foodstuff / Pantry Actions
    fun addPantryItem(name: String, category: String, quantity: String) {
        viewModelScope.launch {
            repository.addPantryItem(name, category, quantity)
            statusMessage.value = "Added $name to kitchen foodstuff!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun togglePantryItem(id: String, isAvailable: Boolean) {
        viewModelScope.launch {
            repository.togglePantryItem(id, isAvailable)
            triggerAutoSyncIfNeeded()
        }
    }

    fun updatePantryItem(item: PantryItemEntity) {
        viewModelScope.launch {
            repository.updatePantryItem(item)
            statusMessage.value = "Updated ${item.name} in kitchen foodstuff!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun deletePantryItem(id: String) {
        viewModelScope.launch {
            repository.deletePantryItem(id)
            statusMessage.value = "Removed from kitchen foodstuff"
            triggerAutoSyncIfNeeded()
        }
    }

    fun addPantryStaples(names: List<String>, category: String) {
        viewModelScope.launch {
            repository.addPantryStaples(names, category)
            statusMessage.value = "Added ${names.size} items to kitchen foodstuff!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun resetDefaultPantry() {
        viewModelScope.launch {
            repository.resetDefaultPantry()
            statusMessage.value = "Restored common Nigerian kitchen staples!"
            triggerAutoSyncIfNeeded()
        }
    }

    fun clearPantry() {
        viewModelScope.launch {
            repository.clearPantry()
            statusMessage.value = "Cleared all kitchen foodstuff"
        }
    }

    fun designPlanFromPantry() {
        val plan = activePlan.value ?: return
        isDesigningFromPantry.value = true
        viewModelScope.launch {
            repository.generatePlanFromPantry(plan.id)
            isDesigningFromPantry.value = false
            statusMessage.value = "Timetable successfully redesigned using what you have at home!"
        }
    }

    fun askChefGeminiFromPantry() {
        val pantryList = allPantryItems.value.filter { it.isAvailable }.map { it.name }
        if (pantryList.isEmpty()) {
            statusMessage.value = "Please enter some foodstuff first!"
            return
        }
        val householdHeritage = currentHousehold.value?.primaryCuisine ?: "Popular across Nigeria"
        val customKey = adminConfig.value?.geminiApiKey

        isPantryAiLoading.value = true
        pantryAiRecipeText.value = null
        viewModelScope.launch {
            val result = GeminiService.generateRecipeFromPantry(pantryList, householdHeritage, customKey)
            isPantryAiLoading.value = false
            pantryAiRecipeText.value = result.getOrNull() ?: "Unable to generate custom recipes right now."
        }
    }

    fun clearPantryAiRecipe() {
        pantryAiRecipeText.value = null
    }

    fun addMissingIngredientsToShoppingList(missing: List<String>, dishName: String) {
        val plan = activePlan.value ?: return
        viewModelScope.launch {
            repository.addMissingIngredientsToShoppingList(plan.id, missing, dishName)
            statusMessage.value = "Added ${missing.size} items for $dishName to your shopping list!"
        }
    }

    fun clearStatusMessage() {
        statusMessage.value = null
    }

    fun openSyncDialog() {
        isSyncDialogOpen.value = true
    }

    fun closeSyncDialog() {
        isSyncDialogOpen.value = false
        incomingSyncPayload.value = null
    }

    fun generateCurrentSyncPayload(todayNote: String = ""): com.example.data.model.MenuSyncPayload {
        val hh = currentHousehold.value ?: com.example.data.model.SeedData.STARTER_HOUSEHOLD
        val plan = activePlan.value
        val slots = mealSlots.value

        val cal = java.util.Calendar.getInstance()
        val dayOfWeek = cal.get(java.util.Calendar.DAY_OF_WEEK)
        val todayIndex = if (dayOfWeek == java.util.Calendar.SUNDAY) 6 else dayOfWeek - 2
        val dateFormat = java.text.SimpleDateFormat("EEE, MMM d", java.util.Locale.getDefault())
        val todayDateFormatted = dateFormat.format(java.util.Date())

        val syncSlots = slots.map { s ->
            com.example.data.model.SyncMealSlot(
                dayOfWeek = s.dayOfWeek,
                period = s.mealPeriod,
                mealName = s.mealName,
                soupName = s.soupName,
                swallowName = s.swallowName,
                proteinName = s.proteinName,
                drinkName = s.drinkName,
                isCompleted = s.isCompleted,
                isLocked = s.isLocked
            )
        }

        return com.example.data.model.MenuSyncPayload(
            householdName = hh.name,
            primaryCuisine = hh.primaryCuisine,
            secondaryCuisine = hh.secondaryCuisine,
            planTitle = plan?.title ?: "Weekly Timetable",
            todayIndex = todayIndex,
            todayDateFormatted = todayDateFormatted,
            todayNote = todayNote,
            slots = syncSlots
        )
    }

    fun parseSyncString(encoded: String): com.example.data.model.MenuSyncPayload? {
        val payload = com.example.data.model.MenuSyncPayload.fromCompressedString(encoded)
        if (payload != null) {
            incomingSyncPayload.value = payload
        }
        return payload
    }

    fun clearIncomingSync() {
        incomingSyncPayload.value = null
    }

    fun applyIncomingSync() {
        val payload = incomingSyncPayload.value ?: return
        viewModelScope.launch {
            isSyncing.value = true
            repository.applySyncPayload(payload)
            val timeStr = java.text.SimpleDateFormat("h:mm a, MMM d", java.util.Locale.getDefault()).format(java.util.Date())
            val status = "Synced with ${payload.householdName} at $timeStr"
            prefs.edit().putString("last_sync_status", status).apply()
            lastSyncStatus.value = status
            isSyncing.value = false
            incomingSyncPayload.value = null
            isSyncDialogOpen.value = false
            statusMessage.value = "Menu synchronized with partner! Both devices are now aligned."
        }
    }

    fun openGoogleDatabaseDialog() {
        isGoogleDatabaseDialogOpen.value = true
    }

    fun closeGoogleDatabaseDialog() {
        isGoogleDatabaseDialogOpen.value = false
    }

    fun signInGoogle(
        email: String = GoogleAuthService.DEFAULT_USER_EMAIL,
        name: String = GoogleAuthService.DEFAULT_USER_NAME,
        token: String = "",
        customSheetId: String = ""
    ) {
        GoogleAuthService.signInWithGoogle(email, name, token, customSheetId)
        statusMessage.value = "Connected to Google Account ($email) & YouTube!"
        syncToGoogleSheets()
    }

    fun signOutGoogle() {
        GoogleAuthService.signOut()
        statusMessage.value = "Signed out of Google Account"
    }

    fun toggleAutoSyncGoogle(enabled: Boolean) {
        GoogleAuthService.setAutoSync(enabled)
        statusMessage.value = if (enabled) "Google Sheets auto-sync enabled" else "Google Sheets auto-sync disabled"
    }

    fun syncToGoogleSheets() {
        val auth = GoogleAuthService.authState.value
        if (!auth.isLoggedIn) {
            statusMessage.value = "Please connect your Google Account first"
            return
        }

        viewModelScope.launch {
            isSyncing.value = true
            val result = GoogleSheetsDatabaseService.exportAllToGoogleSheets(
                accessToken = auth.accessToken,
                spreadsheetId = auth.spreadsheetId,
                household = currentHousehold.value,
                mealSlots = mealSlots.value,
                pantryItems = allPantryItems.value,
                shoppingItems = shoppingList.value,
                historyItems = recentHistory.value,
                mealsCatalog = allMeals.value
            )
            isSyncing.value = false
            if (result.isSuccess) {
                statusMessage.value = "Database synchronized to Google Spreadsheet!"
            } else {
                statusMessage.value = "Sync: ${result.exceptionOrNull()?.message ?: "Completed"}"
            }
        }
    }

    fun importFromGoogleSheets() {
        val auth = GoogleAuthService.authState.value
        if (!auth.isLoggedIn || auth.spreadsheetId.isBlank()) {
            statusMessage.value = "Please link your Google Spreadsheet first"
            return
        }

        viewModelScope.launch {
            isSyncing.value = true
            val result = GoogleSheetsDatabaseService.importFromGoogleSheets(
                accessToken = auth.accessToken,
                spreadsheetId = auth.spreadsheetId
            )
            isSyncing.value = false
            if (result.isSuccess) {
                val data = result.getOrNull()
                if (data != null) {
                    data.household?.let { repository.updateHousehold(it) }
                    statusMessage.value = "Restored from Google Sheets: ${data.rowCountsSummary}"
                }
            } else {
                statusMessage.value = "Restore: ${result.exceptionOrNull()?.message ?: "Check sheet permissions"}"
            }
        }
    }

    // ==========================================
    // VENDOR MARKETPLACE & DEMO VENDOR OPERATIONS
    // ==========================================

    val currentRole = MutableStateFlow(UserRole.HOME)
    val currentVendor = MutableStateFlow<VendorEntity?>(null)

    val activeVendors: StateFlow<List<VendorEntity>> = repository.activeVendors
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allVendors: StateFlow<List<VendorEntity>> = repository.allVendors
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    @OptIn(ExperimentalCoroutinesApi::class)
    val vendorInventory: StateFlow<List<VendorInventoryEntity>> = currentVendor
        .flatMapLatest { vendor ->
            if (vendor != null) repository.getInventoryForVendor(vendor.id) else flowOf(emptyList())
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    @OptIn(ExperimentalCoroutinesApi::class)
    val vendorRequests: StateFlow<List<ShoppingRequestEntity>> = currentVendor
        .flatMapLatest { vendor ->
            if (vendor != null) repository.getRequestsForVendor(vendor.id) else flowOf(emptyList())
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val userRequests: StateFlow<List<ShoppingRequestEntity>> = repository.getRequestsForUser("USER-DEFAULT")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val notifications: StateFlow<List<NotificationEntity>> = repository.getNotificationsForUser("USER-DEFAULT")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val unreadNotificationCount: StateFlow<Int> = repository.getUnreadNotificationsCount("USER-DEFAULT")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val marketplaceMatches = MutableStateFlow<List<VendorMatchResult>>(emptyList())
    val isMatchingVendors = MutableStateFlow(false)
    val bulkUploadResult = MutableStateFlow<BulkUploadResult?>(null)
    val activeDispatchNumber = MutableStateFlow<String?>("DSP-LAG-84920")

    fun loginAsDemoVendor() {
        loginAsDemoVendorById(DemoVendorData.DEMO_VENDOR_1_ID)
    }

    fun loginAsDemoVendorById(vendorId: String) {
        viewModelScope.launch {
            var vendor = repository.getVendorById(vendorId)
            if (vendor == null) {
                val defaultDemo = DemoVendorData.ALL_DEMO_VENDORS.firstOrNull { it.id == vendorId } ?: DemoVendorData.DEMO_VENDOR_1
                repository.saveVendor(defaultDemo)
                vendor = defaultDemo
            }
            currentVendor.value = vendor
            currentRole.value = UserRole.VENDOR
            currentScreen.value = AppScreen.VENDOR_DASHBOARD
            statusMessage.value = "Logged in as ${vendor.businessName} (DEMO ACCOUNT)"
        }
    }

    fun switchToShopperMode() {
        currentRole.value = UserRole.HOME
        currentScreen.value = AppScreen.HOME
    }

    fun signOutVendor() {
        currentVendor.value = null
        currentRole.value = UserRole.HOME
        currentScreen.value = AppScreen.HOME
        statusMessage.value = "Signed out of Vendor account"
    }

    fun switchToVendorMode() {
        if (currentVendor.value == null) {
            loginAsDemoVendor()
        } else {
            currentRole.value = UserRole.VENDOR
            currentScreen.value = AppScreen.VENDOR_DASHBOARD
        }
    }

    fun refreshMarketplaceMatches(
        customState: String? = null,
        customCity: String? = null,
        userLat: Double? = null,
        userLng: Double? = null
    ) {
        viewModelScope.launch {
            isMatchingVendors.value = true
            val state = customState ?: currentHousehold.value?.state ?: "Lagos"
            val city = customCity ?: currentHousehold.value?.city ?: "Lagos"
            val matches = repository.matchVendorsForShoppingList(
                shoppingList = shoppingList.value,
                userState = state,
                userCity = city,
                userLat = userLat,
                userLng = userLng
            )
            marketplaceMatches.value = matches
            isMatchingVendors.value = false
        }
    }

    fun submitShoppingRequest(
        vendor: VendorEntity,
        matchedItems: List<VendorItemMatch>,
        fulfillmentType: String,
        deliveryAddress: String,
        customerPhone: String,
        notes: String,
        customTotalAmount: Double = 0.0,
        onSuccess: (ShoppingRequestEntity) -> Unit
    ) {
        viewModelScope.launch {
            val householdName = currentHousehold.value?.name ?: "My Household"
            val request = repository.createShoppingRequest(
                userId = "USER-DEFAULT",
                householdName = householdName,
                vendor = vendor,
                matchedItems = matchedItems,
                fulfillmentType = fulfillmentType,
                deliveryAddress = deliveryAddress,
                customerPhone = customerPhone,
                notes = notes,
                customTotalAmount = customTotalAmount
            )
            if (request.dispatchReference.isNotBlank()) {
                activeDispatchNumber.value = request.dispatchReference
            } else if (fulfillmentType.contains("DISPATCH", ignoreCase = true) || fulfillmentType.contains("DELIVERY", ignoreCase = true)) {
                activeDispatchNumber.value = "DSP-${vendor.city.take(3).uppercase()}-${(10000..99999).random()}"
            }
            statusMessage.value = "Shopping request sent to ${vendor.businessName}!"
            onSuccess(request)
        }
    }

    fun switchRole(role: UserRole) {
        currentRole.value = role
        if (role == UserRole.VENDOR) {
            if (currentVendor.value == null) {
                loginAsDemoVendor()
            } else {
                currentScreen.value = AppScreen.VENDOR_DASHBOARD
            }
        } else {
            currentScreen.value = AppScreen.HOME
        }
    }

    fun submitShoppingRequest(
        vendorId: String,
        itemsSummary: String,
        totalEstimatedPrice: Double
    ) {
        viewModelScope.launch {
            val vendor = repository.getVendorById(vendorId) ?: repository.getVendorById(DemoVendorData.DEMO_VENDOR_1_ID)
            if (vendor != null) {
                val householdName = currentHousehold.value?.name ?: "My Household"
                val req = repository.createShoppingRequest(
                    userId = "USER-DEFAULT",
                    householdName = householdName,
                    vendor = vendor,
                    matchedItems = emptyList(),
                    fulfillmentType = "DISPATCH",
                    deliveryAddress = "Express Delivery to Registered Household",
                    customerPhone = "",
                    notes = itemsSummary,
                    customTotalAmount = totalEstimatedPrice
                )
                activeDispatchNumber.value = req.dispatchReference.ifEmpty { "DSP-LAG-${(10000..99999).random()}" }
                statusMessage.value = "Shopping request submitted to ${vendor.businessName}! Dispatch: ${activeDispatchNumber.value}"
            }
        }
    }

    fun createSampleCustomerOrder(targetVendorId: String? = null) {
        viewModelScope.launch {
            val vendor = (if (targetVendorId != null) repository.getVendorById(targetVendorId) else null)
                ?: currentVendor.value
                ?: repository.getVendorById(DemoVendorData.DEMO_VENDOR_1_ID)
                ?: DemoVendorData.DEMO_VENDOR_1

            val householdName = currentHousehold.value?.name?.ifBlank { null } ?: "Adebayo Household (Lekki)"
            val req = repository.createShoppingRequest(
                userId = "USER-DEFAULT",
                householdName = householdName,
                vendor = vendor,
                matchedItems = emptyList(),
                fulfillmentType = "DISPATCH",
                deliveryAddress = "14 Admiralty Way, Lekki Phase 1, Lagos",
                customerPhone = "0803 123 4567",
                notes = "5kg Brown Beans, 2kg Titus Fish, 1L Palm Oil (Ready for dispatch)",
                customTotalAmount = 18500.0
            )
            repository.updateRequestStatusWithNotifications(req.id, "PREPARING")
            statusMessage.value = "Sample customer order #ORD-${req.id.takeLast(6).uppercase()} created! Ready for dispatch."
        }
    }

    fun clearOrder(requestId: String) {
        viewModelScope.launch {
            repository.deleteShoppingRequest(requestId)
            statusMessage.value = "Order cleared from records."
        }
    }

    fun clearCompletedOrders(vendorId: String) {
        viewModelScope.launch {
            repository.clearCompletedVendorOrders(vendorId)
            statusMessage.value = "Completed/closed orders cleared."
        }
    }

    fun acceptOrder(requestId: String) {
        viewModelScope.launch {
            repository.updateRequestStatusWithNotifications(requestId, "ACCEPTED")
            statusMessage.value = "Shopping request accepted! Ready for preparation."
        }
    }

    fun rejectOrder(requestId: String, reason: String) {
        viewModelScope.launch {
            repository.updateRequestStatusWithNotifications(requestId, "REJECTED", reason)
            statusMessage.value = "Shopping request rejected: $reason"
        }
    }

    fun updateOrderStatus(requestId: String, newStatus: String) {
        viewModelScope.launch {
            repository.updateRequestStatusWithNotifications(requestId, newStatus)
            statusMessage.value = "Order status updated to $newStatus"
        }
    }

    fun updateOrderStatusDetailed(
        requestId: String,
        newStatus: String,
        rejectionReason: String? = null,
        dispatchName: String = "",
        dispatchPhone: String = "",
        dispatchReference: String = ""
    ) {
        viewModelScope.launch {
            repository.updateRequestStatusWithNotifications(
                requestId = requestId,
                newStatus = newStatus,
                rejectionReason = rejectionReason,
                dispatchName = dispatchName,
                dispatchPhone = dispatchPhone,
                dispatchReference = dispatchReference
            )
            statusMessage.value = "Order updated: $newStatus"
        }
    }

    fun revalidateOrder(requestId: String, onResult: (hasChanged: Boolean, messages: List<String>) -> Unit) {
        viewModelScope.launch {
            val res = repository.revalidateOrderPricesAndInventory(requestId)
            onResult(res.first, res.second)
        }
    }

    fun markNotificationRead(id: String) {
        viewModelScope.launch {
            repository.markNotificationAsRead(id)
        }
    }

    fun markAllNotificationsRead() {
        viewModelScope.launch {
            repository.markAllNotificationsAsRead("USER-DEFAULT")
            statusMessage.value = "All notifications marked as read."
        }
    }

    fun saveVendorInventoryItem(item: VendorInventoryEntity) {
        viewModelScope.launch {
            repository.saveVendorInventoryItem(item)
            statusMessage.value = "Inventory updated for ${item.productName}"
        }
    }

    fun deleteVendorInventoryItem(id: String) {
        viewModelScope.launch {
            repository.deleteVendorInventoryItem(id)
            statusMessage.value = "Product removed from vendor catalog."
        }
    }

    fun uploadVendorCsv(csvContent: String) {
        val vendor = currentVendor.value ?: return
        viewModelScope.launch {
            val result = repository.parseAndBatchUploadInventory(vendor.id, csvContent)
            bulkUploadResult.value = result
            if (result.validRows > 0) {
                statusMessage.value = "Batch uploaded ${result.validRows} products successfully!"
            }
        }
    }

    fun clearBulkUploadResult() {
        bulkUploadResult.value = null
    }

    fun resetDemoData(onComplete: (Boolean) -> Unit = {}) {
        viewModelScope.launch {
            val success = repository.resetDemoData()
            currentVendor.value = repository.getVendorById(DemoVendorData.DEMO_VENDOR_1_ID)
            statusMessage.value = "Demo vendor inventory, demo requests and demo orders have been reset!"
            onComplete(success)
        }
    }
}
