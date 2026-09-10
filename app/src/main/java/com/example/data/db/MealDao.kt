package com.example.data.db

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.example.data.model.AdminConfigEntity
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
import com.example.data.model.WeeklyPlanEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface MealDao {

    // Meals
    @Query("SELECT * FROM meals WHERE isActive = 1 ORDER BY name ASC")
    fun getActiveMeals(): Flow<List<MealEntity>>

    @Query("SELECT * FROM meals ORDER BY name ASC")
    fun getAllMeals(): Flow<List<MealEntity>>

    @Query("SELECT * FROM meals ORDER BY name ASC")
    suspend fun getAllMealsOnce(): List<MealEntity>

    @Query("SELECT * FROM meals WHERE id = :id LIMIT 1")
    suspend fun getMealById(id: String): MealEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMeal(meal: MealEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMeals(meals: List<MealEntity>)

    @Update
    suspend fun updateMeal(meal: MealEntity)

    @Query("DELETE FROM meals WHERE id = :id")
    suspend fun deleteMeal(id: String)

    // Soups
    @Query("SELECT * FROM soups WHERE isActive = 1 ORDER BY name ASC")
    fun getActiveSoups(): Flow<List<SoupEntity>>

    @Query("SELECT * FROM soups ORDER BY name ASC")
    fun getAllSoups(): Flow<List<SoupEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSoups(soups: List<SoupEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSoup(soup: SoupEntity)

    @Update
    suspend fun updateSoup(soup: SoupEntity)

    // Swallows
    @Query("SELECT * FROM swallows WHERE isActive = 1 ORDER BY name ASC")
    fun getActiveSwallows(): Flow<List<SwallowEntity>>

    @Query("SELECT * FROM swallows ORDER BY name ASC")
    fun getAllSwallows(): Flow<List<SwallowEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSwallows(swallows: List<SwallowEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSwallow(swallow: SwallowEntity)

    @Update
    suspend fun updateSwallow(swallow: SwallowEntity)

    // Proteins
    @Query("SELECT * FROM proteins WHERE isActive = 1 ORDER BY name ASC")
    fun getActiveProteins(): Flow<List<ProteinEntity>>

    @Query("SELECT * FROM proteins ORDER BY name ASC")
    fun getAllProteins(): Flow<List<ProteinEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProteins(proteins: List<ProteinEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProtein(protein: ProteinEntity)

    @Update
    suspend fun updateProtein(protein: ProteinEntity)

    // Pepper Soups
    @Query("SELECT * FROM pepper_soups WHERE isActive = 1 ORDER BY name ASC")
    fun getActivePepperSoups(): Flow<List<PepperSoupEntity>>

    @Query("SELECT * FROM pepper_soups ORDER BY name ASC")
    fun getAllPepperSoups(): Flow<List<PepperSoupEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPepperSoups(items: List<PepperSoupEntity>)

    // Drinks
    @Query("SELECT * FROM drinks WHERE isActive = 1 ORDER BY name ASC")
    fun getActiveDrinks(): Flow<List<DrinkEntity>>

    @Query("SELECT * FROM drinks ORDER BY name ASC")
    fun getAllDrinks(): Flow<List<DrinkEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDrinks(drinks: List<DrinkEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDrink(drink: DrinkEntity)

    @Update
    suspend fun updateDrink(drink: DrinkEntity)

    // Households
    @Query("SELECT * FROM households ORDER BY createdAt DESC")
    fun getAllHouseholds(): Flow<List<HouseholdEntity>>

    @Query("SELECT * FROM households WHERE isCurrent = 1 LIMIT 1")
    fun getCurrentHousehold(): Flow<HouseholdEntity?>

    @Query("SELECT * FROM households WHERE isCurrent = 1 LIMIT 1")
    suspend fun getCurrentHouseholdOnce(): HouseholdEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertHousehold(household: HouseholdEntity)

    @Update
    suspend fun updateHousehold(household: HouseholdEntity)

    // Preferences
    @Query("SELECT * FROM user_preferences")
    fun getAllPreferences(): Flow<List<UserPreferenceEntity>>

    @Query("SELECT * FROM user_preferences")
    suspend fun getAllPreferencesOnce(): List<UserPreferenceEntity>

    @Query("SELECT * FROM user_preferences WHERE category = :category")
    fun getPreferencesByCategory(category: String): Flow<List<UserPreferenceEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPreference(pref: UserPreferenceEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPreferences(prefs: List<UserPreferenceEntity>)

    @Query("DELETE FROM user_preferences WHERE itemName = :itemName AND category = :category")
    suspend fun deletePreference(itemName: String, category: String)

    // Exclusions
    @Query("SELECT * FROM meal_exclusions ORDER BY timestamp DESC")
    fun getAllExclusions(): Flow<List<MealExclusionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertExclusion(exclusion: MealExclusionEntity)

    @Query("DELETE FROM meal_exclusions WHERE itemName = :itemName")
    suspend fun deleteExclusion(itemName: String)

    // Weekly Plans
    @Query("SELECT * FROM weekly_plans WHERE isActive = 1 LIMIT 1")
    fun getActiveWeeklyPlan(): Flow<WeeklyPlanEntity?>

    @Query("SELECT * FROM weekly_plans WHERE isActive = 1 LIMIT 1")
    suspend fun getActiveWeeklyPlanOnce(): WeeklyPlanEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertWeeklyPlan(plan: WeeklyPlanEntity)

    @Update
    suspend fun updateWeeklyPlan(plan: WeeklyPlanEntity)

    // Meal Slots
    @Query("SELECT * FROM meal_slots WHERE planId = :planId ORDER BY dayOfWeek ASC, CASE mealPeriod WHEN 'BREAKFAST' THEN 1 WHEN 'LUNCH' THEN 2 WHEN 'DINNER' THEN 3 WHEN 'DRINK' THEN 4 ELSE 5 END")
    fun getMealSlotsForPlan(planId: String): Flow<List<MealSlotEntity>>

    @Query("SELECT * FROM meal_slots WHERE planId = :planId ORDER BY dayOfWeek ASC, CASE mealPeriod WHEN 'BREAKFAST' THEN 1 WHEN 'LUNCH' THEN 2 WHEN 'DINNER' THEN 3 WHEN 'DRINK' THEN 4 ELSE 5 END")
    suspend fun getMealSlotsForPlanOnce(planId: String): List<MealSlotEntity>

    @Query("SELECT * FROM meal_slots WHERE planId = :planId AND dayOfWeek = :dayOfWeek")
    suspend fun getSlotsForDay(planId: String, dayOfWeek: Int): List<MealSlotEntity>

    @Query("SELECT * FROM meal_slots WHERE id = :slotId LIMIT 1")
    suspend fun getSlotById(slotId: String): MealSlotEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMealSlots(slots: List<MealSlotEntity>)

    @Update
    suspend fun updateMealSlot(slot: MealSlotEntity)

    @Query("DELETE FROM meal_slots WHERE planId = :planId")
    suspend fun deleteSlotsForPlan(planId: String)

    // Meal History
    @Query("SELECT * FROM meal_history ORDER BY timestamp DESC LIMIT 60")
    fun getRecentHistory(): Flow<List<MealHistoryEntity>>

    @Query("SELECT * FROM meal_history ORDER BY timestamp DESC LIMIT 30")
    suspend fun getRecentHistoryOnce(): List<MealHistoryEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertHistoryItem(item: MealHistoryEntity)

    @Query("DELETE FROM meal_history")
    suspend fun clearHistory()

    // Shopping List
    @Query("SELECT * FROM shopping_list_items WHERE planId = :planId ORDER BY category ASC, itemName ASC")
    fun getShoppingListForPlan(planId: String): Flow<List<ShoppingListItemEntity>>

    @Query("SELECT * FROM shopping_list_items WHERE planId = :planId")
    suspend fun getShoppingListForPlanOnce(planId: String): List<ShoppingListItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertShoppingItems(items: List<ShoppingListItemEntity>)

    @Update
    suspend fun updateShoppingItem(item: ShoppingListItemEntity)

    @Query("UPDATE shopping_list_items SET price = :price WHERE id = :id")
    suspend fun updateShoppingItemPrice(id: String, price: Double)

    @Query("DELETE FROM shopping_list_items WHERE id = :id")
    suspend fun deleteShoppingItem(id: String)

    @Query("DELETE FROM shopping_list_items WHERE planId = :planId")
    suspend fun clearShoppingListForPlan(planId: String)

    // Admin Config
    @Query("SELECT * FROM admin_config WHERE id = 1 LIMIT 1")
    fun getAdminConfig(): Flow<AdminConfigEntity?>

    @Query("SELECT * FROM admin_config WHERE id = 1 LIMIT 1")
    suspend fun getAdminConfigOnce(): AdminConfigEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAdminConfig(config: AdminConfigEntity)

    // Kitchen Foodstuff / Pantry
    @Query("SELECT * FROM pantry_foodstuff WHERE isAvailable = 1 ORDER BY category ASC, name ASC")
    fun getAvailablePantryItems(): Flow<List<PantryItemEntity>>

    @Query("SELECT * FROM pantry_foodstuff ORDER BY category ASC, name ASC")
    fun getAllPantryItems(): Flow<List<PantryItemEntity>>

    @Query("SELECT * FROM pantry_foodstuff WHERE isAvailable = 1")
    suspend fun getAvailablePantryItemsOnce(): List<PantryItemEntity>

    @Query("SELECT * FROM pantry_foodstuff")
    suspend fun getAllPantryItemsOnce(): List<PantryItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPantryItem(item: PantryItemEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPantryItems(items: List<PantryItemEntity>)

    @Update
    suspend fun updatePantryItem(item: PantryItemEntity)

    @Query("DELETE FROM pantry_foodstuff WHERE id = :id")
    suspend fun deletePantryItem(id: String)

    @Query("DELETE FROM pantry_foodstuff")
    suspend fun clearPantry()

    // Vendors
    @Query("SELECT * FROM vendors WHERE status = 'ACTIVE' ORDER BY businessName ASC")
    fun getActiveVendors(): Flow<List<VendorEntity>>

    @Query("SELECT * FROM vendors ORDER BY businessName ASC")
    fun getAllVendors(): Flow<List<VendorEntity>>

    @Query("SELECT * FROM vendors WHERE id = :vendorId LIMIT 1")
    suspend fun getVendorById(vendorId: String): VendorEntity?

    @Query("SELECT * FROM vendors WHERE userId = :userId LIMIT 1")
    suspend fun getVendorByUserId(userId: String): VendorEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVendor(vendor: VendorEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVendors(vendors: List<VendorEntity>)

    @Update
    suspend fun updateVendor(vendor: VendorEntity)

    // Vendor Inventory
    @Query("SELECT * FROM vendor_inventory WHERE vendorId = :vendorId ORDER BY category ASC, productName ASC")
    fun getInventoryForVendor(vendorId: String): Flow<List<VendorInventoryEntity>>

    @Query("SELECT * FROM vendor_inventory WHERE vendorId = :vendorId")
    suspend fun getInventoryForVendorOnce(vendorId: String): List<VendorInventoryEntity>

    @Query("SELECT * FROM vendor_inventory WHERE available = 1")
    suspend fun getAllAvailableInventoryOnce(): List<VendorInventoryEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVendorInventory(item: VendorInventoryEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVendorInventoryBatch(items: List<VendorInventoryEntity>)

    @Update
    suspend fun updateVendorInventory(item: VendorInventoryEntity)

    @Query("DELETE FROM vendor_inventory WHERE id = :id")
    suspend fun deleteVendorInventory(id: String)

    // Shopping Requests & Orders
    @Query("SELECT * FROM shopping_requests WHERE vendorId = :vendorId ORDER BY createdAt DESC")
    fun getRequestsForVendor(vendorId: String): Flow<List<ShoppingRequestEntity>>

    @Query("SELECT * FROM shopping_requests WHERE userId = :userId ORDER BY createdAt DESC")
    fun getRequestsForUser(userId: String): Flow<List<ShoppingRequestEntity>>

    @Query("SELECT * FROM shopping_requests ORDER BY createdAt DESC")
    fun getAllShoppingRequests(): Flow<List<ShoppingRequestEntity>>

    @Query("SELECT * FROM shopping_requests WHERE id = :id LIMIT 1")
    suspend fun getShoppingRequestById(id: String): ShoppingRequestEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertShoppingRequest(request: ShoppingRequestEntity)

    @Update
    suspend fun updateShoppingRequest(request: ShoppingRequestEntity)

    @Query("UPDATE shopping_requests SET status = :newStatus, rejectionReason = :reason, updatedAt = :timestamp WHERE id = :requestId")
    suspend fun updateRequestStatus(requestId: String, newStatus: String, reason: String? = null, timestamp: Long = System.currentTimeMillis())

    @Query("UPDATE shopping_requests SET status = :newStatus, rejectionReason = :reason, acceptedAt = CASE WHEN :acceptedAt > 0 THEN :acceptedAt ELSE acceptedAt END, readyAt = CASE WHEN :readyAt > 0 THEN :readyAt ELSE readyAt END, completedAt = CASE WHEN :completedAt > 0 THEN :completedAt ELSE completedAt END, updatedAt = :timestamp WHERE id = :requestId")
    suspend fun updateRequestStatusDetailed(
        requestId: String,
        newStatus: String,
        reason: String? = null,
        acceptedAt: Long = 0L,
        readyAt: Long = 0L,
        completedAt: Long = 0L,
        timestamp: Long = System.currentTimeMillis()
    )

    @Query("UPDATE shopping_requests SET status = :newStatus, dispatchName = :dispatchName, dispatchPhone = :dispatchPhone, dispatchReference = :dispatchReference, updatedAt = :timestamp WHERE id = :requestId")
    suspend fun updateOrderDispatch(
        requestId: String,
        dispatchName: String,
        dispatchPhone: String,
        dispatchReference: String,
        newStatus: String = "OUT_FOR_DELIVERY",
        timestamp: Long = System.currentTimeMillis()
    )

    @Query("DELETE FROM shopping_requests WHERE id = :id")
    suspend fun deleteShoppingRequest(id: String)

    @Query("DELETE FROM shopping_request_items WHERE requestId = :requestId")
    suspend fun deleteShoppingRequestItems(requestId: String)

    @Query("DELETE FROM shopping_requests WHERE vendorId = :vendorId AND status IN ('COMPLETED', 'REJECTED', 'CANCELLED')")
    suspend fun clearCompletedVendorOrders(vendorId: String)

    // Shopping Request Items
    @Query("SELECT * FROM shopping_request_items WHERE requestId = :requestId")
    suspend fun getItemsForRequest(requestId: String): List<ShoppingRequestItemEntity>

    @Query("SELECT * FROM shopping_request_items WHERE requestId = :requestId")
    fun getItemsForRequestFlow(requestId: String): Flow<List<ShoppingRequestItemEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertShoppingRequestItems(items: List<ShoppingRequestItemEntity>)

    @Update
    suspend fun updateShoppingRequestItems(items: List<ShoppingRequestItemEntity>)

    // Notifications
    @Query("SELECT * FROM notifications WHERE userId = :userId ORDER BY createdAt DESC")
    fun getNotificationsForUser(userId: String): Flow<List<NotificationEntity>>

    @Query("SELECT COUNT(*) FROM notifications WHERE userId = :userId AND isRead = 0")
    fun getUnreadNotificationsCount(userId: String): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertNotification(notification: NotificationEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertNotifications(notifications: List<NotificationEntity>)

    @Query("UPDATE notifications SET isRead = 1 WHERE id = :id")
    suspend fun markNotificationAsRead(id: String)

    @Query("UPDATE notifications SET isRead = 1 WHERE userId = :userId")
    suspend fun markAllNotificationsAsRead(userId: String)

    // Demo Data Management & Reset
    @Query("DELETE FROM vendor_inventory WHERE isDemo = 1")
    suspend fun deleteDemoInventory()

    @Query("DELETE FROM shopping_requests WHERE isDemo = 1")
    suspend fun deleteDemoRequests()

    @Query("DELETE FROM shopping_request_items WHERE isDemo = 1")
    suspend fun deleteDemoRequestItems()

    @Query("DELETE FROM vendors WHERE isDemo = 1")
    suspend fun deleteDemoVendors()

    @Query("DELETE FROM notifications WHERE isDemo = 1")
    suspend fun deleteDemoNotifications()
}
