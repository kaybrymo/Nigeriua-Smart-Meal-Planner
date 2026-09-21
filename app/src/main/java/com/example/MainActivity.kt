package com.example

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.example.data.model.BulkUploadResult
import com.example.data.model.ShoppingRequestEntity
import com.example.data.model.VendorEntity
import com.example.data.model.VendorInventoryEntity
import com.example.service.MealReminderManager
import com.example.ui.components.AppBottomNav
import com.example.ui.components.AppTopBar
import com.example.ui.components.GoogleDatabaseSyncDialog
import com.example.ui.components.MealDetailDialog
import com.example.ui.components.SyncMenuDialog
import com.example.ui.screens.AdminConfigScreen
import com.example.ui.screens.AdminDashboardScreen
import com.example.ui.screens.FoodExplorerScreen
import com.example.ui.screens.GoogleSignInPromptScreen
import com.example.ui.screens.HistoryScreen
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.NigerianKitchenTvScreen
import com.example.ui.screens.NotificationsScreen
import com.example.ui.screens.OnboardingProfileScreen
import com.example.ui.screens.OrderTrackingScreen
import com.example.ui.screens.PantryScreen
import com.example.ui.screens.ProfilePreferencesScreen
import com.example.ui.screens.ShoppingListScreen
import com.example.ui.screens.SplashScreen
import com.example.ui.screens.VendorDashboardScreen
import com.example.ui.screens.VendorMarketplaceScreen
import com.example.ui.screens.WeeklyPlanScreen
import androidx.compose.ui.graphics.Color
import com.example.ui.theme.GlassmorphicCanvasBackground
import com.example.ui.theme.MyApplicationTheme
import com.example.ui.viewmodel.AppScreen
import com.example.ui.viewmodel.MealPlannerViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: MealPlannerViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // Initialize notification channels and schedule local daily meal push reminders
        MealReminderManager.createNotificationChannels(this)
        MealReminderManager.scheduleAllReminders(this)

        handleNotificationDestination(intent)

        setContent {
            MyApplicationTheme {
                NigerianMealPlannerApp(viewModel)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleNotificationDestination(intent)
    }

    private fun handleNotificationDestination(intent: Intent?) {
        val dest = intent?.getStringExtra("destination") ?: return
        when (dest) {
            "WEEKLY_PLAN" -> viewModel.navigateTo(AppScreen.WEEKLY_PLAN)
            "SHOPPING_LIST" -> viewModel.navigateTo(AppScreen.SHOPPING_LIST)
            "NOTIFICATIONS" -> viewModel.navigateTo(AppScreen.NOTIFICATIONS)
        }
    }
}

@Composable
fun NigerianMealPlannerApp(viewModel: MealPlannerViewModel) {
    val currentScreen by viewModel.currentScreen.collectAsState()
    val household by viewModel.currentHousehold.collectAsState()
    val activePlan by viewModel.activePlan.collectAsState()
    val mealSlots by viewModel.mealSlots.collectAsState()
    val shoppingList by viewModel.shoppingList.collectAsState()
    val allMeals by viewModel.allMeals.collectAsState()
    val allSoups by viewModel.allSoups.collectAsState()
    val allSwallows by viewModel.allSwallows.collectAsState()
    val allProteins by viewModel.allProteins.collectAsState()
    val allDrinks by viewModel.allDrinks.collectAsState()
    val pepperSoups by viewModel.pepperSoups.collectAsState()
    val allPreferences by viewModel.allPreferences.collectAsState()
    val allExclusions by viewModel.allExclusions.collectAsState()
    val recentHistory by viewModel.recentHistory.collectAsState()
    val adminConfig by viewModel.adminConfig.collectAsState()
    val pantryItems by viewModel.allPantryItems.collectAsState()
    val isPantryAiLoading by viewModel.isPantryAiLoading.collectAsState()
    val pantryAiRecipeText by viewModel.pantryAiRecipeText.collectAsState()
    val isDesigningFromPantry by viewModel.isDesigningFromPantry.collectAsState()

    val selectedMealForDetail by viewModel.selectedMealForDetail.collectAsState()
    val isAiLoading by viewModel.isAiLoading.collectAsState()
    val aiInsightText by viewModel.aiInsightText.collectAsState()

    val isTestingSupabase by viewModel.isTestingSupabase.collectAsState()
    val supabaseStatus by viewModel.supabaseTestStatus.collectAsState()
    val isTestingGemini by viewModel.isTestingGemini.collectAsState()
    val geminiStatus by viewModel.geminiTestStatus.collectAsState()

    val context = LocalContext.current
    val isSyncDialogOpen by viewModel.isSyncDialogOpen.collectAsState()
    val lastSyncStatus by viewModel.lastSyncStatus.collectAsState()
    val incomingSyncPayload by viewModel.incomingSyncPayload.collectAsState()
    val isSyncing by viewModel.isSyncing.collectAsState()

    val isGoogleDatabaseDialogOpen by viewModel.isGoogleDatabaseDialogOpen.collectAsState()
    val googleAccount by viewModel.googleAuthState.collectAsState()

    val currentVendor: VendorEntity? by viewModel.currentVendor.collectAsState()
    val vendorInventory: List<VendorInventoryEntity> by viewModel.vendorInventory.collectAsState()
    val vendorRequests: List<ShoppingRequestEntity> by viewModel.vendorRequests.collectAsState()
    val allVendors: List<VendorEntity> by viewModel.activeVendors.collectAsState()
    val bulkUploadResult: BulkUploadResult? by viewModel.bulkUploadResult.collectAsState()

    val notifications by viewModel.notifications.collectAsState()
    val unreadNotificationCount by viewModel.unreadNotificationCount.collectAsState()
    val userRequests by viewModel.userRequests.collectAsState()
    val marketplaceMatches by viewModel.marketplaceMatches.collectAsState()
    val activeDispatchNumber by viewModel.activeDispatchNumber.collectAsState()

    val statusMessage by viewModel.statusMessage.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(statusMessage) {
        statusMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            viewModel.clearStatusMessage()
        }
    }

    val showChrome = currentScreen != AppScreen.SPLASH &&
                     currentScreen != AppScreen.GOOGLE_SIGNIN_PROMPT &&
                     currentScreen != AppScreen.ONBOARDING_PROFILE &&
                     currentScreen != AppScreen.VENDOR_DASHBOARD

    GlassmorphicCanvasBackground(modifier = Modifier.fillMaxSize()) {
        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = Color.Transparent,
        topBar = {
            if (showChrome) {
                AppTopBar(
                    currentScreen = currentScreen,
                    household = household,
                    onNavigate = { viewModel.navigateTo(it) },
                    onOpenSync = { viewModel.openSyncDialog() },
                    onOpenGoogleDatabase = { viewModel.openGoogleDatabaseDialog() },
                    unreadNotificationCount = unreadNotificationCount
                )
            }
        },
        bottomBar = {
            if (showChrome && currentScreen != AppScreen.ADMIN_SETTINGS && currentScreen != AppScreen.MEAL_HISTORY) {
                AppBottomNav(
                    currentScreen = currentScreen,
                    onSelectScreen = { viewModel.navigateTo(it) }
                )
            }
        },
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { innerPadding ->
        Modifier.padding(if (showChrome) innerPadding else androidx.compose.foundation.layout.PaddingValues(0.dp)).let { screenModifier ->
            androidx.compose.foundation.layout.Box(modifier = screenModifier.fillMaxSize()) {
                when (currentScreen) {
                    AppScreen.SPLASH -> {
                        SplashScreen(
                            onFinishSplash = { viewModel.finishSplash() }
                        )
                    }
                    AppScreen.GOOGLE_SIGNIN_PROMPT -> {
                        GoogleSignInPromptScreen(
                            onSignInAndContinue = { email, name ->
                                viewModel.finishGoogleSignInPrompt(signIn = true, email = email, name = name)
                            },
                            onSkipAndContinue = {
                                viewModel.finishGoogleSignInPrompt(signIn = false)
                            },
                            onLoginAsDemoVendor = {
                                viewModel.loginAsDemoVendor()
                            }
                        )
                    }
                    AppScreen.ONBOARDING_PROFILE -> {
                        OnboardingProfileScreen(
                            currentHousehold = household,
                            onSaveProfileAndStart = { name, adults, kids, cuisine, preferences, mixedLanguages, state, city ->
                                viewModel.completeOnboarding(name, adults, kids, cuisine, preferences, mixedLanguages, state, city)
                            }
                        )
                    }
                    AppScreen.HOME -> {
                        HomeScreen(
                            household = household,
                            mealSlots = mealSlots,
                            recentHistory = recentHistory,
                            onSelectMeal = { viewModel.selectedMealForDetail.value = it },
                            onChangeMeal = { viewModel.changeSingleMeal(it) },
                            onToggleLock = { viewModel.toggleLockMeal(it) },
                            onRegenerateDay = { viewModel.regenerateDay(it) },
                            onNavigate = { viewModel.navigateTo(it) },
                            onOpenSync = { viewModel.openSyncDialog() },
                            lastSyncStatus = lastSyncStatus,
                            googleAccount = googleAccount,
                            onOpenGoogleDatabase = { viewModel.openGoogleDatabaseDialog() },
                            onSyncGoogleSheets = { viewModel.syncToGoogleSheets() }
                        )
                    }
                    AppScreen.WEEKLY_PLAN -> {
                        WeeklyPlanScreen(
                            weeklyPlan = activePlan,
                            mealSlots = mealSlots,
                            onSelectMeal = { viewModel.selectedMealForDetail.value = it },
                            onChangeMeal = { viewModel.changeSingleMeal(it) },
                            onToggleLock = { viewModel.toggleLockMeal(it) },
                            onRegenerateDay = { viewModel.regenerateDay(it) },
                            onRegenerateWeek = { viewModel.regenerateCurrentWeek() },
                            onNavigateToPantry = { viewModel.navigateTo(AppScreen.KITCHEN_FOODSTUFF) }
                        )
                    }
                    AppScreen.KITCHEN_FOODSTUFF -> {
                        PantryScreen(
                            pantryItems = pantryItems,
                            meals = allMeals,
                            isAiLoading = isPantryAiLoading,
                            aiRecipeText = pantryAiRecipeText,
                            isDesigningPlan = isDesigningFromPantry,
                            onAddItem = { name, category, qty -> viewModel.addPantryItem(name, category, qty) },
                            onToggleItem = { id, avail -> viewModel.togglePantryItem(id, avail) },
                            onDeleteItem = { id -> viewModel.deletePantryItem(id) },
                            onAddStaples = { names, cat -> viewModel.addPantryStaples(names, cat) },
                            onResetDefaults = { viewModel.resetDefaultPantry() },
                            onClearPantry = { viewModel.clearPantry() },
                            onDesignPlan = { viewModel.designPlanFromPantry() },
                            onAskChefAi = { viewModel.askChefGeminiFromPantry() },
                            onClearAiRecipe = { viewModel.clearPantryAiRecipe() },
                            onAddMissingToShoppingList = { missing, dish -> viewModel.addMissingIngredientsToShoppingList(missing, dish) },
                            onUpdateItem = { viewModel.updatePantryItem(it) },
                            onNavigate = { viewModel.navigateTo(it) }
                        )
                    }
                    AppScreen.FOOD_EXPLORER -> {
                        FoodExplorerScreen(
                            meals = allMeals,
                            soups = allSoups,
                            swallows = allSwallows,
                            proteins = allProteins,
                            pepperSoups = pepperSoups,
                            drinks = allDrinks,
                            onSelectMeal = { meal ->
                                val dummySlot = com.example.data.model.MealSlotEntity(
                                    id = meal.id,
                                    planId = "",
                                    dayOfWeek = 0,
                                    mealPeriod = meal.mealPeriods.split(",").firstOrNull() ?: "LUNCH",
                                    mealName = meal.name,
                                    proteinName = meal.defaultProtein,
                                    soupName = meal.defaultSoup,
                                    swallowName = meal.defaultSwallow
                                )
                                viewModel.selectedMealForDetail.value = dummySlot
                            },
                            onAddHarmonizedMealToPlan = { day, period, meal, soup, drink, protein ->
                                viewModel.addHarmonizedMealToPlan(day, period, meal, soup, drink, protein)
                            }
                        )
                    }
                    AppScreen.SHOPPING_LIST -> {
                        ShoppingListScreen(
                            shoppingList = shoppingList,
                            householdName = household?.name ?: "Nigerian Household",
                            activeDispatchNumber = activeDispatchNumber,
                            onToggleItem = { viewModel.toggleShoppingItem(it) },
                            onUpdatePrice = { id, price -> viewModel.updateShoppingItemPrice(id, price) },
                            onAddItem = { name, category, qty -> viewModel.addCustomShoppingItem(name, category, qty) },
                            onDeleteItem = { viewModel.deleteShoppingItem(it) },
                            onNavigateToMarketplace = { viewModel.navigateTo(AppScreen.VENDOR_MARKETPLACE) }
                        )
                    }
                    AppScreen.PROFILE_PREFERENCES -> {
                        ProfilePreferencesScreen(
                            household = household,
                            preferences = allPreferences,
                            exclusions = allExclusions,
                            meals = allMeals,
                            soups = allSoups,
                            swallows = allSwallows,
                            proteins = allProteins,
                            drinks = allDrinks,
                            googleAccount = googleAccount,
                            onSignOutGoogle = { viewModel.signOutGoogle() },
                            onSignInGoogle = { email, name -> viewModel.signInGoogle(email, name) },
                            onSyncNow = { viewModel.syncToGoogleSheets() },
                            onOpenGoogleDatabase = { viewModel.openGoogleDatabaseDialog() },
                            onUpdateHousehold = { name, adults, kids, pri, sec, state, city ->
                                viewModel.updateHousehold(name, adults, kids, pri, sec, state, city)
                            },
                            onSetPreference = { cat, item, level -> viewModel.setPreference(cat, item, level) },
                            onRemoveExclusion = { viewModel.removeExclusion(it) },
                            onNavigate = { viewModel.navigateTo(it) }
                        )
                    }
                    AppScreen.ADMIN_DASHBOARD -> {
                        AdminDashboardScreen(
                            meals = allMeals,
                            soups = allSoups,
                            swallows = allSwallows,
                            proteins = allProteins,
                            drinks = allDrinks,
                            onSaveMeal = { viewModel.saveMeal(it) },
                            onToggleMealActive = { viewModel.toggleMealActive(it) },
                            onSaveSoup = { viewModel.saveSoup(it) },
                            onToggleSoupActive = { viewModel.toggleSoupActive(it) },
                            onSaveSwallow = { viewModel.saveSwallow(it) },
                            onToggleSwallowActive = { viewModel.toggleSwallowActive(it) },
                            onSaveProtein = { viewModel.saveProtein(it) },
                            onToggleProteinActive = { viewModel.toggleProteinActive(it) },
                            onSaveDrink = { viewModel.saveDrink(it) },
                            onToggleDrinkActive = { viewModel.toggleDrinkActive(it) },
                            onNavigate = { viewModel.navigateTo(it) },
                            onOpenGoogleDatabase = { viewModel.openGoogleDatabaseDialog() },
                            onLaunchKitchenTv = { viewModel.navigateTo(AppScreen.KITCHEN_TV) },
                            onResetDemoData = { viewModel.resetDemoData() }
                        )
                    }
                    AppScreen.ADMIN_SETTINGS -> {
                        AdminConfigScreen(
                            config = adminConfig,
                            isTestingSupabase = isTestingSupabase,
                            supabaseStatus = supabaseStatus,
                            isTestingGemini = isTestingGemini,
                            geminiStatus = geminiStatus,
                            onTestSupabase = { url, key -> viewModel.testSupabase(url, key) },
                            onTestGemini = { key -> viewModel.testGemini(key) },
                            onSaveConfig = { url, anon, gemini -> viewModel.saveAdminConfig(url, anon, gemini) },
                            onNavigate = { viewModel.navigateTo(it) },
                            onOpenGoogleDatabase = { viewModel.openGoogleDatabaseDialog() },
                            onLaunchKitchenTv = { viewModel.navigateTo(AppScreen.KITCHEN_TV) },
                            onSyncToGoogleSheets = { viewModel.syncToGoogleSheets() },
                            onToggleAutoSync = { viewModel.toggleAutoSyncGoogle(it) }
                        )
                    }
                    AppScreen.MEAL_HISTORY -> {
                        HistoryScreen(
                            historyList = recentHistory,
                            onNavigate = { viewModel.navigateTo(it) }
                        )
                    }
                    AppScreen.KITCHEN_TV -> {
                        NigerianKitchenTvScreen(
                            onBack = { viewModel.navigateTo(AppScreen.ADMIN_SETTINGS) }
                        )
                    }
                    AppScreen.VENDOR_DASHBOARD -> {
                        VendorDashboardScreen(
                            vendor = currentVendor,
                            inventory = vendorInventory,
                            incomingRequests = vendorRequests,
                            bulkUploadResult = bulkUploadResult,
                            onSaveItem = { viewModel.saveVendorInventoryItem(it) },
                            onDeleteItem = { viewModel.deleteVendorInventoryItem(it) },
                            onBulkUpload = { viewModel.uploadVendorCsv(it) },
                            onUpdateOrderStatus = { reqId, status -> viewModel.updateOrderStatus(reqId, status) },
                            onUpdateOrderStatusDetailed = { reqId, status, reason, dName, dPhone, dRef ->
                                viewModel.updateOrderStatusDetailed(reqId, status, reason, dName, dPhone, dRef)
                            },
                            onRevalidateOrder = { reqId, callback ->
                                viewModel.revalidateOrder(reqId, callback)
                            },
                            onSwitchDemoVendor = { vendorId ->
                                viewModel.loginAsDemoVendorById(vendorId)
                            },
                            onResetDemoData = { viewModel.resetDemoData() },
                            onCreateSampleOrder = { viewModel.createSampleCustomerOrder() },
                            onSwitchToShopper = { viewModel.switchToShopperMode() },
                            onBack = { viewModel.switchToShopperMode() }
                        )
                    }
                    AppScreen.VENDOR_MARKETPLACE -> {
                        VendorMarketplaceScreen(
                            vendors = allVendors,
                            matches = marketplaceMatches,
                            shoppingList = shoppingList,
                            householdName = household?.name ?: "Nigerian Household",
                            userState = household?.state ?: "Lagos",
                            userCity = household?.city ?: "Lagos",
                            onRefreshMatches = { state, city, lat, lng ->
                                viewModel.refreshMarketplaceMatches(state, city, lat, lng)
                            },
                            onSendShoppingRequest = { vendorId, summary, price ->
                                viewModel.submitShoppingRequest(vendorId, summary, price)
                            },
                            onSendShoppingRequestDetailed = { vendor, matchedItems, fulfillment, address, phone, notes, customTotal ->
                                viewModel.submitShoppingRequest(
                                    vendor = vendor,
                                    matchedItems = matchedItems,
                                    fulfillmentType = fulfillment,
                                    deliveryAddress = address,
                                    customerPhone = phone,
                                    notes = notes,
                                    customTotalAmount = customTotal,
                                    onSuccess = {
                                        viewModel.navigateTo(AppScreen.ORDER_TRACKING)
                                    }
                                )
                            },
                            onNavigate = { viewModel.navigateTo(it) },
                            onLoginAsDemoVendor = { viewModel.loginAsDemoVendor() },
                            onResetDemoData = { viewModel.resetDemoData() }
                        )
                    }
                    AppScreen.ORDER_TRACKING -> {
                        OrderTrackingScreen(
                            orders = userRequests,
                            onNavigate = { viewModel.navigateTo(it) },
                            onBack = { viewModel.navigateTo(AppScreen.SHOPPING_LIST) },
                            onUpdateOrderStatusDetailed = { reqId, status, reason, dName, dPhone, dRef ->
                                viewModel.updateOrderStatusDetailed(reqId, status, reason, dName, dPhone, dRef)
                            },
                            onSignOut = {
                                viewModel.navigateTo(AppScreen.SHOPPING_LIST)
                            }
                        )
                    }
                    AppScreen.NOTIFICATIONS -> {
                        NotificationsScreen(
                            notifications = notifications,
                            onMarkRead = { viewModel.markNotificationRead(it) },
                            onMarkAllRead = { viewModel.markAllNotificationsRead() },
                            onNavigateToOrderTracking = { viewModel.navigateTo(AppScreen.ORDER_TRACKING) },
                            onBack = { viewModel.navigateTo(AppScreen.SHOPPING_LIST) }
                        )
                    }
                }
            }
        }
    }

    // Interactive Meal Details Dialog
    selectedMealForDetail?.let { slot ->
        val mealData = allMeals.firstOrNull { it.name.equals(slot.mealName, ignoreCase = true) }
        MealDetailDialog(
            slot = slot,
            mealData = mealData,
            household = household,
            isAiLoading = isAiLoading,
            aiInsightText = aiInsightText,
            onDismiss = {
                viewModel.selectedMealForDetail.value = null
                viewModel.clearAiInsight()
            },
            onChangeMeal = { viewModel.changeSingleMeal(slot.id) },
            onAnotherOption = { viewModel.changeSingleMeal(slot.id) },
            onToggleLock = { viewModel.toggleLockMeal(slot.id) },
            onMarkUnavailable = { viewModel.markMealUnavailable(slot.id) },
            onDontSuggestAgain = { viewModel.excludeMealForever(slot.id) },
            onMarkCompleted = { viewModel.markMealCompleted(slot.id) },
            onAskAi = { queryType -> viewModel.askGemini(slot.mealName, queryType) }
        )
    }

    // 2-Device Menu Sync (QR) Dialog
    if (isSyncDialogOpen) {
        val currentPayload = remember(household, activePlan, mealSlots) {
            viewModel.generateCurrentSyncPayload()
        }
        SyncMenuDialog(
            isOpen = isSyncDialogOpen,
            currentPayload = currentPayload,
            incomingPayload = incomingSyncPayload,
            isSyncing = isSyncing,
            onDismiss = { viewModel.closeSyncDialog() },
            onScannedString = { str ->
                val parsed = viewModel.parseSyncString(str)
                if (parsed == null) {
                    Toast.makeText(context, "Invalid QR code format for Nigerian Meal Sync", Toast.LENGTH_SHORT).show()
                }
            },
            onApplyIncomingSync = { viewModel.applyIncomingSync() },
            onClearIncoming = { viewModel.clearIncomingSync() }
        )
    }

    // Google Account & Spreadsheet Database Dialog
    if (isGoogleDatabaseDialogOpen) {
        GoogleDatabaseSyncDialog(
            isOpen = isGoogleDatabaseDialogOpen,
            authState = googleAccount,
            isSyncing = isSyncing,
            onDismiss = { viewModel.closeGoogleDatabaseDialog() },
            onSignInGoogle = { email, name, token, sheetId ->
                viewModel.signInGoogle(email, name, token, sheetId)
            },
            onSignOutGoogle = { viewModel.signOutGoogle() },
            onSyncToGoogleSheets = { viewModel.syncToGoogleSheets() },
            onImportFromGoogleSheets = { viewModel.importFromGoogleSheets() },
            onToggleAutoSync = { viewModel.toggleAutoSyncGoogle(it) }
        )
    }
    }
}
