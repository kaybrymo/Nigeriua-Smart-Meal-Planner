package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Folder
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuAnchorType
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.DrinkEntity
import com.example.data.model.HouseholdEntity
import com.example.data.model.MealEntity
import com.example.data.model.MealExclusionEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.data.model.UserPreferenceEntity
import com.example.service.GoogleAccountState
import com.example.service.GoogleAuthService
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.background
import com.example.ui.theme.*
import com.example.ui.viewmodel.AppScreen

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ProfilePreferencesScreen(
    household: HouseholdEntity?,
    preferences: List<UserPreferenceEntity>,
    exclusions: List<MealExclusionEntity>,
    meals: List<MealEntity>,
    soups: List<SoupEntity>,
    swallows: List<SwallowEntity>,
    proteins: List<ProteinEntity>,
    drinks: List<DrinkEntity>,
    googleAccount: GoogleAccountState? = null,
    onSignOutGoogle: () -> Unit = {},
    onSignInGoogle: (email: String, name: String) -> Unit = { _, _ -> },
    onSyncNow: () -> Unit = {},
    onOpenGoogleDatabase: () -> Unit = {},
    onUpdateHousehold: (name: String, adults: Int, kids: Int, primary: String, secondary: String, state: String, city: String) -> Unit,
    onSetPreference: (category: String, itemName: String, level: String) -> Unit,
    onRemoveExclusion: (String) -> Unit,
    onNavigate: (AppScreen) -> Unit
) {
    val context = LocalContext.current
    var showSignOutDialog by remember { mutableStateOf(false) }

    var householdName by remember(household) { mutableStateOf(household?.name ?: "") }
    var adultCount by remember(household) { mutableStateOf(household?.adultCount ?: 2) }
    var childrenCount by remember(household) { mutableStateOf(household?.childrenCount ?: 2) }
    var primaryCuisine by remember(household) { mutableStateOf(household?.primaryCuisine ?: "Yoruba") }
    var secondaryCuisine by remember(household) { mutableStateOf(household?.secondaryCuisine ?: "Igbo") }
    var userState by remember(household) { mutableStateOf(household?.state ?: "Lagos") }
    var userCity by remember(household) { mutableStateOf(household?.city ?: "Lagos") }

    var cuisineDropdownExpanded by remember { mutableStateOf(false) }
    var selectedPrefCategory by remember { mutableStateOf("MEAL") }

    val nigerianStates = listOf("Lagos", "Abuja (FCT)", "Oyo", "Rivers", "Enugu", "Kano", "Delta", "Kaduna", "Ogun", "Anambra")

    val cuisineOptions = listOf("Popular across Nigeria", "Yoruba", "Igbo", "Hausa/Fulani", "Efik/Ibibio", "Edo", "Urhobo/Isoko", "Mixed Nigerian")
    val prefCategories = listOf("MEAL", "PROTEIN", "SOUP", "SWALLOW", "DRINK")
    val prefLevels = listOf("FAVOURITE", "PREFERRED", "SOMETIMES", "AVOID", "NEVER")

    val nigerianLanguages = listOf(
        "Yoruba",
        "Urhobo / Isoko",
        "Igbo",
        "Hausa / Fulani",
        "Edo / Bini",
        "Efik / Ibibio",
        "Tiv",
        "Ijaw",
        "Kanuri",
        "Nupe",
        "Igala",
        "Ebira",
        "Idoma"
    )

    val selectedMixedLanguages = remember(household) {
        val initial = if (household?.primaryCuisine == "Mixed Nigerian" && !household.secondaryCuisine.isNullOrBlank()) {
            household.secondaryCuisine.split(",").map { it.trim() }.toSet()
        } else {
            setOf("Yoruba", "Urhobo / Isoko")
        }
        mutableStateOf(initial)
    }

    val prefMap = preferences.associate { "${it.category}:${it.itemName}" to it.level }

    val currentItems = when (selectedPrefCategory) {
        "MEAL" -> meals.map { it.name }
        "PROTEIN" -> proteins.map { it.name }
        "SOUP" -> soups.map { it.name }
        "SWALLOW" -> swallows.map { it.name }
        "DRINK" -> drinks.map { it.name }
        else -> emptyList()
    }

    if (showSignOutDialog) {
        AlertDialog(
            onDismissRequest = { showSignOutDialog = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Logout,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.error
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Sign Out of Google?")
                }
            },
            text = {
                Text(
                    "Your meal timetable, foodstuff inventory, and shopping lists are safely hosted in your Google Drive and Google Sheets database. If you sign out, cloud auto-sync will pause until you sign back in.",
                    style = MaterialTheme.typography.bodyMedium
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showSignOutDialog = false
                        onSignOutGoogle()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    modifier = Modifier.testTag("confirm_sign_out_button")
                ) {
                    Text("Sign Out")
                }
            },
            dismissButton = {
                OutlinedButton(onClick = { showSignOutDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
                .testTag("profile_preferences_screen"),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // iOS Large Title Header
            item {
                IosLargeTitle(
                    title = "Profile",
                    subtitle = "HOUSEHOLD & SETTINGS",
                    action = {
                        IosStatusBadge(
                            text = (household?.primaryCuisine ?: "Yoruba").uppercase(),
                            color = Color(0xFF007AFF)
                        )
                    }
                )
            }

            // GOOGLE ACCOUNT & LIVE BACKEND DATABASE (iOS Settings Style)
            item {
                IosSectionTitle(text = "ACCOUNT & CLOUD BACKEND")
            IosGroupedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("profile_google_account_card")
            ) {
                if (googleAccount != null && googleAccount.isLoggedIn) {
                    // Apple ID style User Profile Header
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = Color(0xFF1B5E20),
                                modifier = Modifier.size(48.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    val initial = googleAccount.userName.firstOrNull()?.uppercase() ?: "K"
                                    Text(
                                        text = initial,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 22.sp,
                                        color = Color.White
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.width(14.dp))
                            Column {
                                Text(
                                    text = googleAccount.userName.ifBlank { GoogleAuthService.DEFAULT_USER_NAME },
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold, fontSize = 17.sp),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = googleAccount.userEmail.ifBlank { GoogleAuthService.DEFAULT_USER_EMAIL },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        // Active Status Pill
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFE8F5E9)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = Color(0xFF2E7D32),
                                    modifier = Modifier.size(12.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "Connected",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF2E7D32)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))
                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.35f))
                    Spacer(modifier = Modifier.height(12.dp))

                    // Cloud Database Info Box
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.CloudDone,
                                    contentDescription = null,
                                    tint = Color(0xFF1B5E20),
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Google Drive & Sheets Database (Live)",
                                    style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                    color = Color(0xFF1B5E20)
                                )
                            }

                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = googleAccount.spreadsheetTitle.ifBlank { GoogleAuthService.DEFAULT_SPREADSHEET_NAME },
                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold)
                            )
                            if (googleAccount.spreadsheetId.isNotBlank()) {
                                Text(
                                    text = "File ID: ${googleAccount.spreadsheetId}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }

                            Spacer(modifier = Modifier.height(6.dp))
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.Sync,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "Last synced: ${googleAccount.lastSyncTime.ifBlank { "Live auto-sync active" }}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Drive / Sheets Action Row
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val sheetUrl = googleAccount.spreadsheetUrl.ifBlank {
                            if (googleAccount.spreadsheetId.isNotBlank()) "https://docs.google.com/spreadsheets/d/${googleAccount.spreadsheetId}/edit" else ""
                        }
                        val driveUrl = googleAccount.driveUrl.ifBlank {
                            if (googleAccount.spreadsheetId.isNotBlank()) "https://drive.google.com/file/d/${googleAccount.spreadsheetId}/view" else ""
                        }

                        if (sheetUrl.isNotBlank()) {
                            OutlinedButton(
                                onClick = {
                                    try {
                                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(sheetUrl))
                                        context.startActivity(intent)
                                    } catch (_: Exception) {}
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("profile_open_sheets_button"),
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.TableChart,
                                    contentDescription = null,
                                    modifier = Modifier.size(15.dp),
                                    tint = Color(0xFF1B5E20)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Sheets", fontSize = 12.sp)
                            }
                        }

                        if (driveUrl.isNotBlank()) {
                            OutlinedButton(
                                onClick = {
                                    try {
                                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(driveUrl))
                                        context.startActivity(intent)
                                    } catch (_: Exception) {}
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("profile_open_drive_button"),
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Folder,
                                    contentDescription = null,
                                    modifier = Modifier.size(15.dp),
                                    tint = Color(0xFF1976D2)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Drive", fontSize = 12.sp)
                            }
                        }

                        Button(
                            onClick = onSyncNow,
                            modifier = Modifier
                                .weight(1f)
                                .testTag("profile_sync_now_button"),
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                        ) {
                            Icon(
                                imageVector = Icons.Default.CloudUpload,
                                contentDescription = null,
                                modifier = Modifier.size(15.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Sync", fontSize = 12.sp)
                        }
                    }
                } else {
                    // Signed Out State
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f),
                            modifier = Modifier.size(44.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.AccountCircle,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(26.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Google Cloud Backend Database",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                            )
                            Text(
                                text = "Host your live database on Google Drive & Sheets",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Sign in with your Google Account so your weekly timetable, foodstuff inventory, and shopping lists are saved in real-time to Google Drive.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onSignInGoogle(GoogleAuthService.DEFAULT_USER_EMAIL, GoogleAuthService.DEFAULT_USER_NAME) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("profile_sign_in_button"),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                    ) {
                        Icon(
                            imageVector = Icons.Default.AccountCircle,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Sign In with Google",
                            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                        )
                    }
                }
            }
        }

        // Household Profile Section
        item {
            IosSectionTitle(text = "HOUSEHOLD & SERVING SIZE")
            IosGroupedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("household_editor_card")
            ) {
                OutlinedTextField(
                    value = householdName,
                    onValueChange = { householdName = it },
                    label = { Text("Household Name") },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("household_name_input"),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Adults & Kids counters with iOS Steppers
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(4.dp)
                    ) {
                        Text("Adults: $adultCount", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold))
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            OutlinedButton(
                                onClick = { if (adultCount > 1) adultCount-- },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp)
                            ) { Text("-", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
                            Spacer(modifier = Modifier.width(10.dp))
                            Text("$adultCount", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                            Spacer(modifier = Modifier.width(10.dp))
                            OutlinedButton(
                                onClick = { adultCount++ },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp)
                            ) { Text("+", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
                        }
                    }

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(4.dp)
                    ) {
                        Text("Children: $childrenCount", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold))
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            OutlinedButton(
                                onClick = { if (childrenCount > 0) childrenCount-- },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp)
                            ) { Text("-", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
                            Spacer(modifier = Modifier.width(10.dp))
                            Text("$childrenCount", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                            Spacer(modifier = Modifier.width(10.dp))
                            OutlinedButton(
                                onClick = { childrenCount++ },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp)
                            ) { Text("+", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
                        }
                    }
                }
            }
        }

        // Nigerian Cuisine Heritage Section
        item {
            IosSectionTitle(text = "NIGERIAN CUISINE HERITAGE")
            IosGroupedCard(
                modifier = Modifier.fillMaxWidth()
            ) {
                // Primary Cuisine Dropdown
                ExposedDropdownMenuBox(
                    expanded = cuisineDropdownExpanded,
                    onExpandedChange = { cuisineDropdownExpanded = !cuisineDropdownExpanded }
                ) {
                    OutlinedTextField(
                        value = primaryCuisine,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Primary Cuisine Heritage") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = cuisineDropdownExpanded) },
                        modifier = Modifier
                            .menuAnchor(MenuAnchorType.PrimaryNotEditable)
                            .fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    )
                    ExposedDropdownMenu(
                        expanded = cuisineDropdownExpanded,
                        onDismissRequest = { cuisineDropdownExpanded = false }
                    ) {
                        cuisineOptions.forEach { option ->
                            DropdownMenuItem(
                                text = { Text(option) },
                                onClick = {
                                    primaryCuisine = option
                                    cuisineDropdownExpanded = false
                                }
                            )
                        }
                    }
                }

                // Mixed Nigerian Multi-Language Heritage Selection
                if (primaryCuisine == "Mixed Nigerian") {
                    Spacer(modifier = Modifier.height(12.dp))
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.3f))
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(
                                text = "Select Household Culinary Languages:",
                                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = "Choose languages represented in your household (e.g. Yoruba, Urhobo, Igbo).",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                nigerianLanguages.forEach { lang ->
                                    val isChecked = selectedMixedLanguages.value.any { it.contains(lang.split(" ").first(), ignoreCase = true) }
                                    FilterChip(
                                        selected = isChecked,
                                        onClick = {
                                            val current = selectedMixedLanguages.value.toMutableSet()
                                            val matched = current.firstOrNull { it.contains(lang.split(" ").first(), ignoreCase = true) }
                                            if (matched != null) {
                                                if (current.size > 1) current.remove(matched)
                                            } else {
                                                current.add(lang)
                                            }
                                            selectedMixedLanguages.value = current
                                        },
                                        label = { Text(lang, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Text(
                    text = "Registered State & City (Vendor Matching)",
                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary
                )
                Spacer(modifier = Modifier.height(6.dp))

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    nigerianStates.forEach { st ->
                        val isSelected = userState.equals(st, ignoreCase = true)
                        FilterChip(
                            selected = isSelected,
                            onClick = {
                                userState = st
                                if (st == "Abuja (FCT)") userCity = "Abuja"
                                else if (st == "Lagos") userCity = "Lagos"
                                else userCity = st
                            },
                            label = { Text(st, fontSize = 11.sp, fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = userCity,
                    onValueChange = { userCity = it },
                    label = { Text("City / Town / Hub Area") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(10.dp)
                )

                Spacer(modifier = Modifier.height(10.dp))

                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.4f),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "💡 Changing your cuisine heritage instantly regenerates your weekly menu to feature authentic native recipes and matching soups/swallows.",
                        modifier = Modifier.padding(10.dp),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSecondaryContainer
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                Button(
                    onClick = {
                        val finalSecondary = if (primaryCuisine == "Mixed Nigerian") {
                            selectedMixedLanguages.value.joinToString(", ")
                        } else {
                            secondaryCuisine
                        }
                        onUpdateHousehold(householdName, adultCount, childrenCount, primaryCuisine, finalSecondary, userState, userCity)
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("save_household_button"),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                ) {
                    Icon(imageVector = Icons.Default.Save, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Save & Update Menu")
                }
            }
        }

        // Food & Ingredient Preferences Section
        item {
            IosSectionTitle(text = "FAMILY PREFERENCES & SCORING")

            // iOS Segmented Control for categories
            val currentCategoryIndex = prefCategories.indexOf(selectedPrefCategory).coerceAtLeast(0)
            IosSegmentedControl(
                items = prefCategories.map { it.replaceFirstChar { c -> c.uppercase() } },
                selectedIndex = currentCategoryIndex,
                onItemSelected = { index ->
                    if (index in prefCategories.indices) {
                        selectedPrefCategory = prefCategories[index]
                    }
                },
                modifier = Modifier.padding(bottom = 10.dp)
            )

            IosGroupedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("preferences_manager_card")
            ) {
                // Items in category
                currentItems.take(20).forEachIndexed { idx, itemName ->
                    val currentLevel = prefMap["$selectedPrefCategory:$itemName"] ?: "SOMETIMES"

                    Column(modifier = Modifier.padding(vertical = 4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = itemName,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold)
                            )

                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = when (currentLevel) {
                                    "FAVOURITE" -> Color(0xFFE8F5E9)
                                    "PREFERRED" -> Color(0xFFE0F2F1)
                                    "AVOID" -> Color(0xFFFFEBEE)
                                    "NEVER" -> Color(0xFFFFCDD2)
                                    else -> MaterialTheme.colorScheme.surfaceVariant
                                }
                            ) {
                                Text(
                                    text = currentLevel,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = when (currentLevel) {
                                        "FAVOURITE" -> Color(0xFF2E7D32)
                                        "PREFERRED" -> Color(0xFF00695C)
                                        "AVOID" -> Color(0xFFC62828)
                                        "NEVER" -> Color(0xFFB71C1C)
                                        else -> MaterialTheme.colorScheme.onSurfaceVariant
                                    }
                                )
                            }
                        }

                        // Level buttons
                        FlowRow(
                            modifier = Modifier.padding(top = 4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            prefLevels.forEach { level ->
                                val isSelected = (currentLevel == level)
                                OutlinedButton(
                                    onClick = { onSetPreference(selectedPrefCategory, itemName, level) },
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                                    shape = RoundedCornerShape(8.dp),
                                    colors = if (isSelected) ButtonDefaults.outlinedButtonColors(containerColor = MaterialTheme.colorScheme.primaryContainer) else ButtonDefaults.outlinedButtonColors()
                                ) {
                                    Text(level.take(3), fontSize = 10.sp)
                                }
                            }
                        }

                        if (idx < currentItems.take(20).lastIndex) {
                            HorizontalDivider(
                                color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.35f),
                                modifier = Modifier.padding(top = 8.dp)
                            )
                        }
                    }
                }
            }
        }

        // Exclusions & Restrictions Section
        if (exclusions.isNotEmpty()) {
            item {
                IosSectionTitle(text = "EXCLUSIONS & RESTRICTIONS")
                IosGroupedCard(
                    modifier = Modifier.fillMaxWidth()
                ) {
                    exclusions.forEachIndexed { idx, ex ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(text = ex.itemName, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                Text(text = ex.reason, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }

                            IconButton(onClick = { onRemoveExclusion(ex.itemName) }) {
                                Icon(imageVector = Icons.Default.Delete, contentDescription = "Remove Exclusion", tint = MaterialTheme.colorScheme.error)
                            }
                        }

                        if (idx < exclusions.lastIndex) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.35f))
                        }
                    }
                }
            }
        }

        // Account Actions (iOS Settings Sign Out Row)
        if (googleAccount != null && googleAccount.isLoggedIn) {
            item {
                IosSectionTitle(text = "ACCOUNT ACTIONS")
                IosGroupedCard(
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showSignOutDialog = true }
                            .padding(vertical = 6.dp)
                            .testTag("profile_sign_out_button"),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Logout,
                            contentDescription = "Sign Out",
                            modifier = Modifier.size(18.dp),
                            tint = MaterialTheme.colorScheme.error
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Sign Out",
                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.SemiBold),
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(28.dp))
        }
    }
    }
}
