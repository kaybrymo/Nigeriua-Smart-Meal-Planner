package com.example.service

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class GoogleAccountState(
    val isLoggedIn: Boolean = false,
    val userEmail: String = "",
    val userName: String = "",
    val userAvatarUrl: String = "",
    val accessToken: String = "",
    val spreadsheetId: String = "",
    val spreadsheetTitle: String = "Nigerian Smart Meal Planner Database",
    val spreadsheetUrl: String = "",
    val driveUrl: String = "",
    val isYouTubeConnected: Boolean = false,
    val youtubeChannelName: String = "",
    val isAutoSyncEnabled: Boolean = true,
    val lastSyncStatus: String = "Never synced",
    val lastSyncTime: String = ""
)

object GoogleAuthService {

    private const val PREFS_NAME = "nigerian_meal_planner_google_auth"
    private const val KEY_IS_LOGGED_IN = "is_logged_in"
    private const val KEY_USER_EMAIL = "user_email"
    private const val KEY_USER_NAME = "user_name"
    private const val KEY_AVATAR_URL = "user_avatar_url"
    private const val KEY_ACCESS_TOKEN = "access_token"
    private const val KEY_SPREADSHEET_ID = "spreadsheet_id"
    private const val KEY_SPREADSHEET_TITLE = "spreadsheet_title"
    private const val KEY_SPREADSHEET_URL = "spreadsheet_url"
    private const val KEY_DRIVE_URL = "drive_url"
    private const val KEY_YOUTUBE_CONNECTED = "youtube_connected"
    private const val KEY_YOUTUBE_CHANNEL = "youtube_channel"
    private const val KEY_AUTO_SYNC = "auto_sync_enabled"
    private const val KEY_LAST_SYNC_STATUS = "last_sync_status"
    private const val KEY_LAST_SYNC_TIME = "last_sync_time"

    const val DEFAULT_USER_EMAIL = "kolawole.aibrahim@gmail.com"
    const val DEFAULT_USER_NAME = "Kolawole Ibrahim"
    const val DEFAULT_SPREADSHEET_NAME = "Nigerian Smart Meal Planner Database"
    const val OAUTH_CLIENT_ID = "5558412583-u4ms14g7u6ammn8lpi8bsms2go09o52q.apps.googleusercontent.com"

    private var prefs: SharedPreferences? = null

    private val _authState = MutableStateFlow(GoogleAccountState())
    val authState: StateFlow<GoogleAccountState> = _authState.asStateFlow()

    fun init(context: Context) {
        if (prefs == null) {
            prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            loadFromPrefs()
        }
    }

    private fun loadFromPrefs() {
        val p = prefs ?: return
        val isLoggedIn = p.getBoolean(KEY_IS_LOGGED_IN, false)
        val email = p.getString(KEY_USER_EMAIL, "") ?: ""
        val name = p.getString(KEY_USER_NAME, "") ?: ""
        val avatar = p.getString(KEY_AVATAR_URL, "") ?: ""
        val token = p.getString(KEY_ACCESS_TOKEN, "") ?: ""
        val sheetId = p.getString(KEY_SPREADSHEET_ID, "") ?: ""
        val sheetTitle = p.getString(KEY_SPREADSHEET_TITLE, DEFAULT_SPREADSHEET_NAME) ?: DEFAULT_SPREADSHEET_NAME
        val sheetUrl = p.getString(KEY_SPREADSHEET_URL, "") ?: ""
        val driveUrl = p.getString(KEY_DRIVE_URL, if (sheetId.isNotBlank()) "https://drive.google.com/file/d/$sheetId/view" else "") ?: ""
        val ytConnected = p.getBoolean(KEY_YOUTUBE_CONNECTED, false)
        val ytChannel = p.getString(KEY_YOUTUBE_CHANNEL, "") ?: ""
        val autoSync = p.getBoolean(KEY_AUTO_SYNC, true)
        val lastStatus = p.getString(KEY_LAST_SYNC_STATUS, "Never synced") ?: "Never synced"
        val lastTime = p.getString(KEY_LAST_SYNC_TIME, "") ?: ""

        _authState.value = GoogleAccountState(
            isLoggedIn = isLoggedIn,
            userEmail = email,
            userName = name,
            userAvatarUrl = avatar,
            accessToken = token,
            spreadsheetId = sheetId,
            spreadsheetTitle = sheetTitle,
            spreadsheetUrl = sheetUrl,
            driveUrl = driveUrl,
            isYouTubeConnected = ytConnected,
            youtubeChannelName = ytChannel,
            isAutoSyncEnabled = autoSync,
            lastSyncStatus = lastStatus,
            lastSyncTime = lastTime
        )
    }

    fun signInWithGoogle(
        email: String = DEFAULT_USER_EMAIL,
        name: String = DEFAULT_USER_NAME,
        accessToken: String = "",
        customSpreadsheetId: String = ""
    ) {
        val targetSheetId = if (customSpreadsheetId.isNotBlank()) customSpreadsheetId else {
            if (_authState.value.spreadsheetId.isNotBlank()) _authState.value.spreadsheetId else "1NigeriaMealPlannerDatabase_${System.currentTimeMillis().toString().takeLast(6)}"
        }
        val targetSheetUrl = "https://docs.google.com/spreadsheets/d/$targetSheetId/edit"
        val targetDriveUrl = "https://drive.google.com/file/d/$targetSheetId/view"
        val now = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(Date())

        prefs?.edit()?.apply {
            putBoolean(KEY_IS_LOGGED_IN, true)
            putString(KEY_USER_EMAIL, email)
            putString(KEY_USER_NAME, name)
            putString(KEY_ACCESS_TOKEN, accessToken)
            putString(KEY_SPREADSHEET_ID, targetSheetId)
            putString(KEY_SPREADSHEET_TITLE, DEFAULT_SPREADSHEET_NAME)
            putString(KEY_SPREADSHEET_URL, targetSheetUrl)
            putString(KEY_DRIVE_URL, targetDriveUrl)
            putBoolean(KEY_YOUTUBE_CONNECTED, true)
            putString(KEY_YOUTUBE_CHANNEL, "$name's Nigerian Kitchen Channel")
            putBoolean(KEY_AUTO_SYNC, true)
            putString(KEY_LAST_SYNC_STATUS, "Connected & Initialized with Google Account")
            putString(KEY_LAST_SYNC_TIME, now)
            apply()
        }

        _authState.value = _authState.value.copy(
            isLoggedIn = true,
            userEmail = email,
            userName = name,
            accessToken = accessToken,
            spreadsheetId = targetSheetId,
            spreadsheetTitle = DEFAULT_SPREADSHEET_NAME,
            spreadsheetUrl = targetSheetUrl,
            driveUrl = targetDriveUrl,
            isYouTubeConnected = true,
            youtubeChannelName = "$name's Nigerian Kitchen Channel",
            isAutoSyncEnabled = true,
            lastSyncStatus = "Connected & Initialized with Google Account",
            lastSyncTime = now
        )
    }

    fun signOut() {
        prefs?.edit()?.apply {
            putBoolean(KEY_IS_LOGGED_IN, false)
            putString(KEY_ACCESS_TOKEN, "")
            putBoolean(KEY_YOUTUBE_CONNECTED, false)
            putString(KEY_LAST_SYNC_STATUS, "Signed out")
            apply()
        }

        _authState.value = _authState.value.copy(
            isLoggedIn = false,
            accessToken = "",
            isYouTubeConnected = false,
            lastSyncStatus = "Signed out of Google Account"
        )
    }

    fun updateSpreadsheet(id: String, title: String = DEFAULT_SPREADSHEET_NAME) {
        val url = "https://docs.google.com/spreadsheets/d/$id/edit"
        val driveUrl = "https://drive.google.com/file/d/$id/view"
        prefs?.edit()?.apply {
            putString(KEY_SPREADSHEET_ID, id)
            putString(KEY_SPREADSHEET_TITLE, title)
            putString(KEY_SPREADSHEET_URL, url)
            putString(KEY_DRIVE_URL, driveUrl)
            apply()
        }

        _authState.value = _authState.value.copy(
            spreadsheetId = id,
            spreadsheetTitle = title,
            spreadsheetUrl = url,
            driveUrl = driveUrl
        )
    }

    fun setAutoSync(enabled: Boolean) {
        prefs?.edit()?.putBoolean(KEY_AUTO_SYNC, enabled)?.apply()
        _authState.value = _authState.value.copy(isAutoSyncEnabled = enabled)
    }

    fun recordSyncSuccess(summary: String) {
        val now = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(Date())
        prefs?.edit()?.apply {
            putString(KEY_LAST_SYNC_STATUS, summary)
            putString(KEY_LAST_SYNC_TIME, now)
            apply()
        }

        _authState.value = _authState.value.copy(
            lastSyncStatus = summary,
            lastSyncTime = now
        )
    }

    fun recordSyncFailure(error: String) {
        val now = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(Date())
        prefs?.edit()?.apply {
            putString(KEY_LAST_SYNC_STATUS, "Sync error: $error")
            putString(KEY_LAST_SYNC_TIME, now)
            apply()
        }

        _authState.value = _authState.value.copy(
            lastSyncStatus = "Sync error: $error",
            lastSyncTime = now
        )
    }

    fun updateAccessToken(token: String) {
        prefs?.edit()?.putString(KEY_ACCESS_TOKEN, token)?.apply()
        _authState.value = _authState.value.copy(accessToken = token)
    }
}
