package com.example.service

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.example.MainActivity
import com.example.R
import com.example.data.db.AppDatabase
import com.example.data.model.NotificationEntity
import com.example.engine.RecommendationEngine
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.util.Calendar
import java.util.UUID

enum class ReminderType {
    MORNING_MENU,
    EVENING_PREP,
    WEEKEND_MARKET
}

data class ReminderSettings(
    val morningEnabled: Boolean = true,
    val morningHour: Int = 7,
    val morningMinute: Int = 0,
    val eveningEnabled: Boolean = true,
    val eveningHour: Int = 20,
    val eveningMinute: Int = 0,
    val marketEnabled: Boolean = true,
    val marketHour: Int = 9,
    val marketMinute: Int = 30
)

object MealReminderManager {

    const val CHANNEL_DAILY_MEALS = "nigerian_meal_planner_daily_channel"
    const val CHANNEL_MARKET_ALERTS = "nigerian_meal_planner_market_channel"

    const val ACTION_MORNING_MEAL_REMINDER = "com.example.ACTION_MORNING_MEAL_REMINDER"
    const val ACTION_EVENING_MEAL_REMINDER = "com.example.ACTION_EVENING_MEAL_REMINDER"
    const val ACTION_MARKET_DAY_REMINDER = "com.example.ACTION_MARKET_DAY_REMINDER"

    private const val PREFS_NAME = "meal_reminder_preferences"
    private const val KEY_MORNING_ENABLED = "morning_enabled"
    private const val KEY_MORNING_HOUR = "morning_hour"
    private const val KEY_MORNING_MINUTE = "morning_minute"
    private const val KEY_EVENING_ENABLED = "evening_enabled"
    private const val KEY_EVENING_HOUR = "evening_hour"
    private const val KEY_EVENING_MINUTE = "evening_minute"
    private const val KEY_MARKET_ENABLED = "market_enabled"
    private const val KEY_MARKET_HOUR = "market_hour"
    private const val KEY_MARKET_MINUTE = "market_minute"

    private const val REQ_MORNING = 2001
    private const val REQ_EVENING = 2002
    private const val REQ_MARKET = 2003

    private const val NOTIF_ID_MORNING = 3001
    private const val NOTIF_ID_EVENING = 3002
    private const val NOTIF_ID_MARKET = 3003

    fun getPrefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    fun getSettings(context: Context): ReminderSettings {
        val prefs = getPrefs(context)
        return ReminderSettings(
            morningEnabled = prefs.getBoolean(KEY_MORNING_ENABLED, true),
            morningHour = prefs.getInt(KEY_MORNING_HOUR, 7),
            morningMinute = prefs.getInt(KEY_MORNING_MINUTE, 0),
            eveningEnabled = prefs.getBoolean(KEY_EVENING_ENABLED, true),
            eveningHour = prefs.getInt(KEY_EVENING_HOUR, 20),
            eveningMinute = prefs.getInt(KEY_EVENING_MINUTE, 0),
            marketEnabled = prefs.getBoolean(KEY_MARKET_ENABLED, true),
            marketHour = prefs.getInt(KEY_MARKET_HOUR, 9),
            marketMinute = prefs.getInt(KEY_MARKET_MINUTE, 30)
        )
    }

    fun updateSettings(context: Context, settings: ReminderSettings) {
        val prefs = getPrefs(context)
        prefs.edit()
            .putBoolean(KEY_MORNING_ENABLED, settings.morningEnabled)
            .putInt(KEY_MORNING_HOUR, settings.morningHour)
            .putInt(KEY_MORNING_MINUTE, settings.morningMinute)
            .putBoolean(KEY_EVENING_ENABLED, settings.eveningEnabled)
            .putInt(KEY_EVENING_HOUR, settings.eveningHour)
            .putInt(KEY_EVENING_MINUTE, settings.eveningMinute)
            .putBoolean(KEY_MARKET_ENABLED, settings.marketEnabled)
            .putInt(KEY_MARKET_HOUR, settings.marketHour)
            .putInt(KEY_MARKET_MINUTE, settings.marketMinute)
            .apply()

        scheduleAllReminders(context)
    }

    fun createNotificationChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val dailyMealsChannel = NotificationChannel(
                CHANNEL_DAILY_MEALS,
                "Daily Nigerian Meal Reminders",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Morning breakfast & lunch reminders, and evening next-day kitchen prep alerts."
                enableLights(true)
                enableVibration(true)
                setShowBadge(true)
            }

            val marketChannel = NotificationChannel(
                CHANNEL_MARKET_ALERTS,
                "Market & Shopping Alerts",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Weekend foodstuff shopping and pantry restock alerts."
                enableLights(true)
                enableVibration(true)
                setShowBadge(true)
            }

            notificationManager.createNotificationChannel(dailyMealsChannel)
            notificationManager.createNotificationChannel(marketChannel)
        }
    }

    fun scheduleAllReminders(context: Context) {
        createNotificationChannels(context)
        val settings = getSettings(context)

        if (settings.morningEnabled) {
            scheduleDailyAlarm(context, ACTION_MORNING_MEAL_REMINDER, REQ_MORNING, settings.morningHour, settings.morningMinute)
        } else {
            cancelAlarm(context, ACTION_MORNING_MEAL_REMINDER, REQ_MORNING)
        }

        if (settings.eveningEnabled) {
            scheduleDailyAlarm(context, ACTION_EVENING_MEAL_REMINDER, REQ_EVENING, settings.eveningHour, settings.eveningMinute)
        } else {
            cancelAlarm(context, ACTION_EVENING_MEAL_REMINDER, REQ_EVENING)
        }

        if (settings.marketEnabled) {
            scheduleWeeklyAlarm(context, ACTION_MARKET_DAY_REMINDER, REQ_MARKET, Calendar.SATURDAY, settings.marketHour, settings.marketMinute)
        } else {
            cancelAlarm(context, ACTION_MARKET_DAY_REMINDER, REQ_MARKET)
        }
    }

    private fun scheduleDailyAlarm(context: Context, action: String, requestCode: Int, hour: Int, minute: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return

        val intent = Intent(context, MealReminderReceiver::class.java).apply {
            this.action = action
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val calendar = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (before(Calendar.getInstance())) {
                add(Calendar.DATE, 1)
            }
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (alarmManager.canScheduleExactAlarms()) {
                        alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                    } else {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                    }
                } else {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                }
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
            }
        } catch (_: SecurityException) {
            alarmManager.set(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
        }
    }

    private fun scheduleWeeklyAlarm(context: Context, action: String, requestCode: Int, dayOfWeek: Int, hour: Int, minute: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return

        val intent = Intent(context, MealReminderReceiver::class.java).apply {
            this.action = action
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val calendar = Calendar.getInstance().apply {
            set(Calendar.DAY_OF_WEEK, dayOfWeek)
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (before(Calendar.getInstance())) {
                add(Calendar.WEEK_OF_YEAR, 1)
            }
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (alarmManager.canScheduleExactAlarms()) {
                        alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                    } else {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                    }
                } else {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                }
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
            }
        } catch (_: SecurityException) {
            alarmManager.set(AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
        }
    }

    private fun cancelAlarm(context: Context, action: String, requestCode: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val intent = Intent(context, MealReminderReceiver::class.java).apply {
            this.action = action
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pendingIntent != null) {
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()
        }
    }

    fun fireReminderNotification(context: Context, type: ReminderType, isTest: Boolean = false) {
        createNotificationChannels(context)

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val db = AppDatabase.getDatabase(context)
                val mealDao = db.mealDao()
                val activePlan = mealDao.getActiveWeeklyPlanOnce()

                val calendar = Calendar.getInstance()
                val currentPlannerDay = when (calendar.get(Calendar.DAY_OF_WEEK)) {
                    Calendar.MONDAY -> 0
                    Calendar.TUESDAY -> 1
                    Calendar.WEDNESDAY -> 2
                    Calendar.THURSDAY -> 3
                    Calendar.FRIDAY -> 4
                    Calendar.SATURDAY -> 5
                    Calendar.SUNDAY -> 6
                    else -> 0
                }
                val tomorrowPlannerDay = (currentPlannerDay + 1) % 7
                val todayName = RecommendationEngine.DAY_NAMES.getOrNull(currentPlannerDay) ?: "Today"
                val tomorrowName = RecommendationEngine.DAY_NAMES.getOrNull(tomorrowPlannerDay) ?: "Tomorrow"

                val todaySlots = if (activePlan != null) {
                    mealDao.getSlotsForDay(activePlan.id, currentPlannerDay)
                } else emptyList()

                val tomorrowSlots = if (activePlan != null) {
                    mealDao.getSlotsForDay(activePlan.id, tomorrowPlannerDay)
                } else emptyList()

                when (type) {
                    ReminderType.MORNING_MENU -> {
                        val breakfast = todaySlots.firstOrNull { it.mealPeriod == "BREAKFAST" }?.mealName ?: "Akara & Pap / Bread"
                        val lunch = todaySlots.firstOrNull { it.mealPeriod == "LUNCH" }?.mealName ?: "Jollof Rice & Fried Chicken"
                        val dinnerSlot = todaySlots.firstOrNull { it.mealPeriod == "DINNER" }
                        val dinner = dinnerSlot?.let {
                            if (!it.swallowName.isNullOrBlank() && !it.soupName.isNullOrBlank()) {
                                "${it.swallowName} with ${it.soupName}"
                            } else {
                                it.mealName
                            }
                        } ?: "Eba & Egusi Soup"

                        val title = if (isTest) "🍳 [Test] Good Morning! Today's Nigerian Menu" else "🍳 Good Morning! $todayName's Menu"
                        val summaryText = "Breakfast: $breakfast • Lunch: $lunch"
                        val bigText = buildString {
                            append("Good morning! Here is what's cooking today in your kitchen:\n\n")
                            append("• Breakfast: $breakfast\n")
                            append("• Lunch: $lunch\n")
                            append("• Dinner: $dinner\n\n")
                            append("Wishing you and your household a productive and blessed day!")
                        }

                        dispatchNotification(
                            context = context,
                            notificationId = NOTIF_ID_MORNING,
                            channelId = CHANNEL_DAILY_MEALS,
                            title = title,
                            summaryText = summaryText,
                            bigText = bigText,
                            destination = "WEEKLY_PLAN"
                        )

                        // Also record in in-app Notifications database
                        mealDao.insertNotification(
                            NotificationEntity(
                                id = UUID.randomUUID().toString(),
                                userId = "household_user",
                                type = "MEAL_REMINDER",
                                title = title,
                                message = summaryText,
                                orderStatus = "TODAY_MENU",
                                isRead = false,
                                createdAt = System.currentTimeMillis()
                            )
                        )
                    }

                    ReminderType.EVENING_PREP -> {
                        val tomorrowBreakfast = tomorrowSlots.firstOrNull { it.mealPeriod == "BREAKFAST" }?.mealName ?: "Moi-Moi & Custard"
                        val tomorrowDinnerSlot = tomorrowSlots.firstOrNull { it.mealPeriod == "DINNER" }
                        val tomorrowDinner = tomorrowDinnerSlot?.let {
                            if (!it.swallowName.isNullOrBlank() && !it.soupName.isNullOrBlank()) {
                                "${it.swallowName} with ${it.soupName}"
                            } else {
                                it.mealName
                            }
                        } ?: "Pounded Yam with Vegetable / Efo Riro"

                        val prepTip = generatePrepTip(tomorrowBreakfast, tomorrowDinner)
                        val title = if (isTest) "🌙 [Test] Tomorrow's Kitchen Prep Alert" else "🌙 Kitchen Prep for $tomorrowName"
                        val summaryText = "Tomorrow's Breakfast: $tomorrowBreakfast. $prepTip"
                        val bigText = buildString {
                            append("Good evening! Prepare tonight for a stress-free morning:\n\n")
                            append("• Tomorrow's Breakfast: $tomorrowBreakfast\n")
                            append("• Tomorrow's Dinner: $tomorrowDinner\n\n")
                            append("💡 Nigerian Kitchen Tip: $prepTip\n")
                            append("Have a peaceful and restful night!")
                        }

                        dispatchNotification(
                            context = context,
                            notificationId = NOTIF_ID_EVENING,
                            channelId = CHANNEL_DAILY_MEALS,
                            title = title,
                            summaryText = summaryText,
                            bigText = bigText,
                            destination = "WEEKLY_PLAN"
                        )

                        mealDao.insertNotification(
                            NotificationEntity(
                                id = UUID.randomUUID().toString(),
                                userId = "household_user",
                                type = "PREP_ALERT",
                                title = title,
                                message = summaryText,
                                orderStatus = "EVENING_PREP",
                                isRead = false,
                                createdAt = System.currentTimeMillis()
                            )
                        )
                    }

                    ReminderType.WEEKEND_MARKET -> {
                        val unboughtItems = if (activePlan != null) {
                            mealDao.getShoppingListForPlanOnce(activePlan.id).filter { !it.isPurchased }
                        } else emptyList()

                        val title = if (isTest) "🛒 [Test] Weekend Market Run Alert" else "🛒 Saturday Market Day Reminder"
                        val summaryText = if (unboughtItems.isNotEmpty()) {
                            "${unboughtItems.size} foodstuff items on your shopping list! Check Naira prices now."
                        } else {
                            "Time for weekend market run! Review your pantry and shopping list."
                        }

                        val bigText = buildString {
                            append("Planning your open-market trip today (Mile 12, Bodija, Wuse, Oil Mill)?\n\n")
                            if (unboughtItems.isNotEmpty()) {
                                append("You have ${unboughtItems.size} items pending on your Shopping List:\n")
                                unboughtItems.take(4).forEach { item ->
                                    append("• ${item.itemName} (${item.quantity})\n")
                                }
                                if (unboughtItems.size > 4) {
                                    append("• ...and ${unboughtItems.size - 4} more items\n")
                                }
                            } else {
                                append("Check your kitchen pantry to see what tubers, palm oil, or proteins need restocking.\n")
                            }
                            append("\nOpen your Shopping List to view price estimates and generate your printable PDF summary!")
                        }

                        dispatchNotification(
                            context = context,
                            notificationId = NOTIF_ID_MARKET,
                            channelId = CHANNEL_MARKET_ALERTS,
                            title = title,
                            summaryText = summaryText,
                            bigText = bigText,
                            destination = "SHOPPING_LIST"
                        )

                        mealDao.insertNotification(
                            NotificationEntity(
                                id = UUID.randomUUID().toString(),
                                userId = "household_user",
                                type = "MARKET_ALERT",
                                title = title,
                                message = summaryText,
                                orderStatus = "MARKET_DAY",
                                isRead = false,
                                createdAt = System.currentTimeMillis()
                            )
                        )
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun generatePrepTip(breakfast: String, dinner: String): String {
        val bLower = breakfast.lowercase()
        val dLower = dinner.lowercase()
        return when {
            bLower.contains("akara") || bLower.contains("moi-moi") || bLower.contains("beans") ->
                "Remember to soak or peel your beans tonight so morning blending takes under 5 minutes!"
            bLower.contains("yam") && bLower.contains("sauce") ->
                "Slice and peel yam portions tonight or check your egg & tomato basket."
            dLower.contains("egusi") || dLower.contains("efo") || dLower.contains("soup") ->
                "Take out goat meat, assorted meats, or dried stockfish from the freezer to thaw safely in the fridge."
            bLower.contains("pancake") || bLower.contains("bread") ->
                "Check that eggs and butter/margarine are at room temperature."
            else ->
                "Check your kitchen gas cylinder, drinking water, and ingredients before turning in!"
        }
    }

    private fun dispatchNotification(
        context: Context,
        notificationId: Int,
        channelId: String,
        title: String,
        summaryText: String,
        bigText: String,
        destination: String
    ) {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("destination", destination)
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_meal_notification)
            .setContentTitle(title)
            .setContentText(summaryText)
            .setStyle(NotificationCompat.BigTextStyle().bigText(bigText))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .build()

        try {
            NotificationManagerCompat.from(context).notify(notificationId, notification)
        } catch (_: SecurityException) {
            // Android 13 permission may be pending
        }
    }
}
