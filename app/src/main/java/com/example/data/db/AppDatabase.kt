package com.example.data.db

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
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

@Database(
    entities = [
        MealEntity::class,
        SoupEntity::class,
        SwallowEntity::class,
        ProteinEntity::class,
        PepperSoupEntity::class,
        DrinkEntity::class,
        HouseholdEntity::class,
        UserPreferenceEntity::class,
        MealExclusionEntity::class,
        WeeklyPlanEntity::class,
        MealSlotEntity::class,
        MealHistoryEntity::class,
        ShoppingListItemEntity::class,
        AdminConfigEntity::class,
        PantryItemEntity::class,
        VendorEntity::class,
        VendorInventoryEntity::class,
        ShoppingRequestEntity::class,
        ShoppingRequestItemEntity::class,
        NotificationEntity::class
    ],
    version = 5,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun mealDao(): MealDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "nigerian_meal_planner.db"
                ).fallbackToDestructiveMigration(dropAllTables = true).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
