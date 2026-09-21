package com.example.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class MealReminderReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return

        when (action) {
            MealReminderManager.ACTION_MORNING_MEAL_REMINDER -> {
                MealReminderManager.fireReminderNotification(context, ReminderType.MORNING_MENU)
                MealReminderManager.scheduleAllReminders(context)
            }
            MealReminderManager.ACTION_EVENING_MEAL_REMINDER -> {
                MealReminderManager.fireReminderNotification(context, ReminderType.EVENING_PREP)
                MealReminderManager.scheduleAllReminders(context)
            }
            MealReminderManager.ACTION_MARKET_DAY_REMINDER -> {
                MealReminderManager.fireReminderNotification(context, ReminderType.WEEKEND_MARKET)
                MealReminderManager.scheduleAllReminders(context)
            }
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED -> {
                MealReminderManager.scheduleAllReminders(context)
            }
        }
    }
}
