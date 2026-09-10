package com.example.ui.screens

import android.widget.Toast
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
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
import com.example.data.model.ShoppingListItemEntity
import com.example.data.model.VendorEntity
import com.example.data.model.VendorItemMatch
import com.example.data.model.VendorMatchResult
import com.example.ui.viewmodel.AppScreen
import java.text.NumberFormat
import java.util.Locale

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun VendorMarketplaceScreen(
    vendors: List<VendorEntity>,
    matches: List<VendorMatchResult> = emptyList(),
    shoppingList: List<ShoppingListItemEntity>,
    householdName: String,
    userState: String = "Lagos",
    userCity: String = "Lagos",
    onRefreshMatches: (state: String?, city: String?, lat: Double?, lng: Double?) -> Unit = { _, _, _, _ -> },
    onSendShoppingRequest: (vendorId: String, itemsSummary: String, totalEstimatedPrice: Double) -> Unit,
    onSendShoppingRequestDetailed: (vendor: VendorEntity, matchedItems: List<VendorItemMatch>, fulfillment: String, address: String, phone: String, notes: String, customTotal: Double) -> Unit = { _, _, _, _, _, _, _ -> },
    onNavigate: (AppScreen) -> Unit,
    onLoginAsDemoVendor: () -> Unit,
    onResetDemoData: () -> Unit = {}
) {
    val context = LocalContext.current
    var searchQuery by remember { mutableStateOf("") }
    var selectedState by remember(userState) { mutableStateOf(userState.ifBlank { "Lagos" }) }
    var restrictToRegisteredState by remember { mutableStateOf(true) }
    var usePhoneGps by remember { mutableStateOf(false) }
    var selectedVendorForOrder by remember { mutableStateOf<VendorEntity?>(null) }
    var selectedVendorMatchForOrder by remember { mutableStateOf<VendorMatchResult?>(null) }

    // Track which vendor item price breakdown accordions are expanded
    val expandedVendorPriceIds = remember { mutableStateMapOf<String, Boolean>() }

    // Dialog form state
    var orderFulfillmentType by remember { mutableStateOf("DISPATCH") }
    var orderDeliveryAddress by remember { mutableStateOf("14 Admiralty Way, Lekki Phase 1, Lagos") }
    var orderCustomerPhone by remember { mutableStateOf("08031234567") }
    var orderCustomerNotes by remember { mutableStateOf("") }

    val nigerianStates = listOf("All States", "Lagos", "Abuja (FCT)", "Oyo", "Rivers", "Enugu", "Kano")
    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }

    // Trigger match refresh when state/location changes
    LaunchedEffect(selectedState, restrictToRegisteredState, usePhoneGps) {
        val effectiveState = if (restrictToRegisteredState) selectedState else null
        val lat = if (usePhoneGps) 6.6018 else null
        val lng = if (usePhoneGps) 3.3515 else null
        onRefreshMatches(effectiveState, null, lat, lng)
    }

    // Filter vendors strictly to the selected state and location
    val filteredVendors = vendors.filter { vendor ->
        val matchesState = if (restrictToRegisteredState && selectedState != "All States") {
            vendor.state.equals(selectedState, ignoreCase = true) ||
            vendor.city.contains(selectedState, ignoreCase = true) ||
            (selectedState.contains("Lagos", ignoreCase = true) && vendor.city.contains("Lagos", ignoreCase = true)) ||
            (selectedState.contains("Abuja", ignoreCase = true) && vendor.city.contains("Abuja", ignoreCase = true))
        } else true

        val matchesSearch = searchQuery.isBlank() ||
            vendor.businessName.contains(searchQuery.trim(), ignoreCase = true) ||
            vendor.specialties.contains(searchQuery.trim(), ignoreCase = true) ||
            vendor.city.contains(searchQuery.trim(), ignoreCase = true) ||
            vendor.marketHub.contains(searchQuery.trim(), ignoreCase = true)

        matchesState && matchesSearch
    }.sortedWith(
        if (usePhoneGps) {
            compareBy { vendor -> matches.firstOrNull { it.vendor.id == vendor.id }?.distanceKm ?: 99.0 }
        } else {
            compareByDescending<VendorEntity> { vendor ->
                matches.firstOrNull { it.vendor.id == vendor.id }?.isCompleteMatch == true
            }.thenByDescending { vendor ->
                matches.firstOrNull { it.vendor.id == vendor.id }?.matchPercentage ?: 0
            }.thenBy { vendor ->
                matches.firstOrNull { it.vendor.id == vendor.id }?.totalEstimatedPrice ?: 999999.0
            }
        }
    )

    val totalPendingItems = shoppingList.count { !it.isPurchased }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .testTag("vendor_marketplace_screen"),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("marketplace_header_card"),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                            IconButton(onClick = { onNavigate(AppScreen.SHOPPING_LIST) }) {
                                Icon(imageVector = Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back to Shopping List")
                            }
                            Column {
                                Text(
                                    text = "Best Nigerian Vendors",
                                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold)
                                )
                                Text(
                                    text = "Individual foodstuff prices & verified local suppliers",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedButton(
                                onClick = {
                                    onResetDemoData()
                                    Toast.makeText(context, "Demo vendors and inventory reset!", Toast.LENGTH_SHORT).show()
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                modifier = Modifier.testTag("marketplace_reset_demo_btn")
                            ) {
                                Text("Reset Demo", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                            Button(
                                onClick = onLoginAsDemoVendor,
                                shape = RoundedCornerShape(10.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE65100)),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                modifier = Modifier.testTag("marketplace_demo_login_btn")
                            ) {
                                Text("Vendor Portal", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    // Registered location & phone GPS banner
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                    Icon(
                                        imageVector = Icons.Default.LocationOn,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Column {
                                        Text(
                                            text = "Registered Location: $userCity, $userState",
                                            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onPrimaryContainer
                                        )
                                        Text(
                                            text = if (restrictToRegisteredState) "Vendor search restricted to $userState" else "Showing all vendor locations",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                                        )
                                    }
                                }

                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = "State Only",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(end = 4.dp)
                                    )
                                    Switch(
                                        checked = restrictToRegisteredState,
                                        onCheckedChange = { restrictToRegisteredState = it },
                                        modifier = Modifier.testTag("restrict_state_switch")
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))
                            Spacer(modifier = Modifier.height(8.dp))

                            // Phone GPS Nearby button
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.MyLocation,
                                        contentDescription = null,
                                        tint = if (usePhoneGps) Color(0xFF2E7D32) else MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = if (usePhoneGps) "Phone GPS Location: Active (Sorted by Distance)" else "Check Nearby with Phone GPS",
                                        style = MaterialTheme.typography.bodySmall.copy(fontWeight = if (usePhoneGps) FontWeight.Bold else FontWeight.Normal),
                                        color = if (usePhoneGps) Color(0xFF1B5E20) else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }

                                OutlinedButton(
                                    onClick = {
                                        usePhoneGps = !usePhoneGps
                                        Toast.makeText(
                                            context,
                                            if (usePhoneGps) "Phone GPS location detected! Sorting vendors by closest distance." else "Phone GPS sorting disabled.",
                                            Toast.LENGTH_SHORT
                                        ).show()
                                    },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(8.dp),
                                    modifier = Modifier.testTag("toggle_phone_gps_btn")
                                ) {
                                    Text(if (usePhoneGps) "Disable GPS" else "Detect GPS", fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Search & State Filter Chips
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("marketplace_search_input"),
                    placeholder = { Text("Search by market (e.g. Mile 12, Bodija, Wuse)...") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                    trailingIcon = {
                        if (searchQuery.isNotBlank()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Default.Close, contentDescription = "Clear")
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp)
                )

                // State Filter Chips
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(nigerianStates) { state ->
                        val isSelected = selectedState == state
                        FilterChip(
                            selected = isSelected,
                            onClick = {
                                selectedState = state
                                if (state == "All States") {
                                    restrictToRegisteredState = false
                                } else {
                                    restrictToRegisteredState = true
                                }
                            },
                            label = {
                                Text(
                                    text = if (state == userState) "$state (Registered)" else state,
                                    fontSize = 11.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                )
                            },
                            leadingIcon = if (isSelected) {
                                { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(12.dp)) }
                            } else null
                        )
                    }
                }
            }
        }

        // Vendor List with Individual Prices
        if (filteredVendors.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(36.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("No vendors match your search in $selectedState", fontWeight = FontWeight.Bold)
                        Text("Try disabling the State Restriction switch or selecting 'All States' to see suppliers across Nigeria.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        } else {
            items(filteredVendors, key = { it.id }) { vendor ->
                val matchResult = matches.firstOrNull { it.vendor.id == vendor.id }
                val isExpanded = expandedVendorPriceIds[vendor.id] == true
                val isComplete = matchResult?.isCompleteMatch == true
                val matchedItems = matchResult?.matchedItems ?: emptyList()
                val missingItems = matchResult?.missingItems ?: emptyList()
                val matchedCount = if (matchResult != null) matchedItems.size else shoppingList.count { !it.isPurchased }
                val distanceKm = matchResult?.distanceKm ?: (1.5 + (vendor.id.hashCode() % 30) * 0.1)

                // Calculate vendor total price
                val completePrice = matchResult?.totalEstimatedPrice ?: run {
                    shoppingList.filter { !it.isPurchased }.sumOf { item ->
                        val base = if (item.price > 0.0) item.price else 1500.0
                        base * (0.95 + (vendor.id.hashCode() % 15) * 0.01)
                    }
                }
                val payablePrice = if (isComplete) completePrice else (matchResult?.availableEstimatedPrice ?: completePrice)

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("vendor_card_${vendor.id}"),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(2.dp),
                    border = when {
                        matchResult?.isLowestCompletePrice == true -> BorderStroke(1.5.dp, Color(0xFF2E7D32))
                        matchResult?.isLowestPartialPrice == true -> BorderStroke(1.5.dp, Color(0xFFEF6C00))
                        else -> null
                    }
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        // Top Header: Business Name, Badges & Price
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.Top
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = vendor.businessName,
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    if (vendor.isDemo) {
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Surface(
                                            shape = RoundedCornerShape(4.dp),
                                            color = Color(0xFFE65100)
                                        ) {
                                            Text(
                                                text = "DEMO",
                                                color = Color.White,
                                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black),
                                                modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                                            )
                                        }
                                    } else if (vendor.isVerified) {
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Icon(
                                            imageVector = Icons.Default.Verified,
                                            contentDescription = "Verified Vendor",
                                            tint = Color(0xFF1976D2),
                                            modifier = Modifier.size(16.dp)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(3.dp))

                                // Match classification badge
                                if (matchResult != null) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        if (isComplete) {
                                            Surface(
                                                shape = RoundedCornerShape(4.dp),
                                                color = Color(0xFF2E7D32)
                                            ) {
                                                Row(
                                                    verticalAlignment = Alignment.CenterVertically,
                                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                                ) {
                                                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color.White, modifier = Modifier.size(11.dp))
                                                    Spacer(modifier = Modifier.width(3.dp))
                                                    Text(
                                                        text = "COMPLETE MATCH",
                                                        color = Color.White,
                                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black)
                                                    )
                                                }
                                            }
                                        } else {
                                            Surface(
                                                shape = RoundedCornerShape(4.dp),
                                                color = Color(0xFFEF6C00)
                                            ) {
                                                Row(
                                                    verticalAlignment = Alignment.CenterVertically,
                                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                                ) {
                                                    Icon(Icons.Default.Warning, contentDescription = null, tint = Color.White, modifier = Modifier.size(11.dp))
                                                    Spacer(modifier = Modifier.width(3.dp))
                                                    Text(
                                                        text = "PARTIAL MATCH",
                                                        color = Color.White,
                                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black)
                                                    )
                                                }
                                            }
                                        }
                                    }
                                    Spacer(modifier = Modifier.height(3.dp))
                                }

                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.LocationOn,
                                        contentDescription = null,
                                        modifier = Modifier.size(13.dp),
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                    Spacer(modifier = Modifier.width(3.dp))
                                    Text(
                                        text = "${vendor.marketHub}, ${vendor.city} (${vendor.state})",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = " • %.1f km away".format(distanceKm),
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = Color(0xFF2E7D32)
                                    )
                                }
                            }

                            // Big Individual Vendor Price
                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = if (isComplete) "Complete List Price" else "Available Items Total",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = "₦${currencyFormatter.format(payablePrice)}",
                                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black),
                                    color = if (isComplete) Color(0xFF1B5E20) else Color(0xFFE65100)
                                )
                                if (matchResult?.isLowestCompletePrice == true) {
                                    Surface(
                                        shape = RoundedCornerShape(4.dp),
                                        color = Color(0xFFE8F5E9)
                                    ) {
                                        Text(
                                            text = "★ BEST COMPLETE PRICE",
                                            color = Color(0xFF1B5E20),
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                            modifier = Modifier.padding(horizontal = 5.dp, vertical = 1.dp)
                                        )
                                    }
                                } else if (!isComplete && matchResult?.isLowestPartialPrice == true) {
                                    Surface(
                                        shape = RoundedCornerShape(4.dp),
                                        color = Color(0xFFFFF3E0)
                                    ) {
                                        Text(
                                            text = "Lowest Partial Price",
                                            color = Color(0xFFE65100),
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                            modifier = Modifier.padding(horizontal = 5.dp, vertical = 1.dp)
                                        )
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        // Match overview pill
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 10.dp, vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Specialties: ${vendor.specialties.take(38)}...",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    text = if (isComplete) "$matchedCount / $totalPendingItems items available (100%)"
                                           else "$matchedCount / $totalPendingItems items available (${missingItems.size} unavailable)",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = if (isComplete) Color(0xFF2E7D32) else Color(0xFFE65100)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        // Individual Vendor Price Breakdown Toggle
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.surfaceContainerHighest.copy(alpha = 0.5f),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { expandedVendorPriceIds[vendor.id] = !isExpanded }
                                .testTag("toggle_prices_${vendor.id}")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.ReceiptLong,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = if (isExpanded) "Hide Individual Item Prices" else "Show Individual Item Prices ($matchedCount items)",
                                        style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                Icon(
                                    imageVector = if (isExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary
                                )
                            }
                        }

                        // Expandable List of Individual Item Prices
                        AnimatedVisibility(visible = isExpanded) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(top = 8.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                val matchedList = matchResult?.matchedItems ?: emptyList()

                                if (matchedList.isNotEmpty()) {
                                    matchedList.forEach { match ->
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .background(
                                                    MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f),
                                                    RoundedCornerShape(6.dp)
                                                )
                                                .padding(horizontal = 10.dp, vertical = 6.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(
                                                    text = match.shoppingItem.itemName,
                                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                                    color = MaterialTheme.colorScheme.onSurface
                                                )
                                                Text(
                                                    text = "Qty: ${match.shoppingItem.quantity.ifBlank { "1" }} • Unit: ₦${currencyFormatter.format(match.inventoryItem.price)}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }

                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                Surface(
                                                    shape = RoundedCornerShape(4.dp),
                                                    color = Color(0xFFE8F5E9)
                                                ) {
                                                    Text(
                                                        text = "IN STOCK",
                                                        color = Color(0xFF2E7D32),
                                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                                        modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                                                    )
                                                }
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(
                                                    text = "₦${currencyFormatter.format(match.calculatedPrice)}",
                                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.ExtraBold),
                                                    color = Color(0xFF1B5E20)
                                                )
                                            }
                                        }
                                    }

                                    // Display unavailable items clearly if partial match
                                    if (missingItems.isNotEmpty()) {
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = Color(0xFFFFEBEE),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Column(modifier = Modifier.padding(8.dp)) {
                                                Text(
                                                    text = "Unavailable at this vendor (${missingItems.size} items):",
                                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                                    color = Color(0xFFC62828)
                                                )
                                                Spacer(modifier = Modifier.height(4.dp))
                                                missingItems.forEach { missing ->
                                                    Row(
                                                        modifier = Modifier
                                                            .fillMaxWidth()
                                                            .padding(vertical = 2.dp),
                                                        horizontalArrangement = Arrangement.SpaceBetween,
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Text(
                                                            text = "• ${missing.itemName} (${missing.quantity.ifBlank { "1" }})",
                                                            style = MaterialTheme.typography.bodySmall,
                                                            color = Color(0xFF7F0000)
                                                        )
                                                        Surface(
                                                            shape = RoundedCornerShape(4.dp),
                                                            color = Color(0xFFFFCDD2)
                                                        ) {
                                                            Text(
                                                                text = "OUT OF STOCK",
                                                                color = Color(0xFFB71C1C),
                                                                fontSize = 9.sp,
                                                                fontWeight = FontWeight.Bold,
                                                                modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                                                            )
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                } else {
                                    // Fallback: render shopping list with simulated vendor pricing
                                    shoppingList.filter { !it.isPurchased }.forEach { item ->
                                        val base = if (item.price > 0.0) item.price else 1200.0
                                        val calculated = base * (0.95 + (vendor.id.hashCode() % 15) * 0.01)

                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .background(
                                                    MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f),
                                                    RoundedCornerShape(6.dp)
                                                )
                                                .padding(horizontal = 10.dp, vertical = 6.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(
                                                    text = item.itemName,
                                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                                    color = MaterialTheme.colorScheme.onSurface
                                                )
                                                Text(
                                                    text = "Quantity: ${item.quantity.ifBlank { "1" }}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }

                                            Text(
                                                text = "₦${currencyFormatter.format(calculated)}",
                                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.ExtraBold),
                                                color = Color(0xFF1B5E20)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Send Order Action Button
                        Button(
                            onClick = {
                                selectedVendorForOrder = vendor
                                selectedVendorMatchForOrder = matchResult
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("send_order_to_${vendor.id}"),
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isComplete) MaterialTheme.colorScheme.primary else Color(0xFFE65100)
                            ),
                            contentPadding = PaddingValues(vertical = 10.dp)
                        ) {
                            Icon(Icons.Default.Send, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Send Order to ${vendor.businessName} (₦${currencyFormatter.format(payablePrice)})",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }
    }

    // Send Order Confirmation Dialog with Fulfillment Options
    selectedVendorForOrder?.let { vendor ->
        val matchResult = selectedVendorMatchForOrder
        val isComplete = matchResult?.isCompleteMatch == true
        val matchedItems = matchResult?.matchedItems ?: emptyList()
        val missingItems = matchResult?.missingItems ?: emptyList()
        val vendorPrice = if (isComplete) {
            matchResult?.totalEstimatedPrice ?: 0.0
        } else {
            matchResult?.availableEstimatedPrice ?: shoppingList.filter { !it.isPurchased }.sumOf { item ->
                val base = if (item.price > 0.0) item.price else 1500.0
                base * (0.95 + (vendor.id.hashCode() % 15) * 0.01)
            }
        }

        AlertDialog(
            onDismissRequest = { selectedVendorForOrder = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.Storefront,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(22.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Place Order with ${vendor.businessName}",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )
                }
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Household: $householdName • Location: ${vendor.marketHub}, ${vendor.city}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    // Order scope & match badge
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = if (isComplete) Color(0xFFE8F5E9) else Color(0xFFFFF3E0),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = if (isComplete) "COMPLETE MATCH (100% Items Available)" else "PARTIAL MATCH (${matchedItems.size} of $totalPendingItems Items)",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = if (isComplete) Color(0xFF1B5E20) else Color(0xFFBF360C)
                            )
                        }
                    }

                    // Missing items notice if partial
                    if (missingItems.isNotEmpty()) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFFFEBEE),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text(
                                    text = "Missing Items (${missingItems.size} items unavailable):",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = Color(0xFFC62828)
                                )
                                Text(
                                    text = missingItems.joinToString(", ") { it.itemName },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFFB71C1C)
                                )
                            }
                        }
                    }

                    // Price display
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color(0xFFE8F5E9),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = if (isComplete) "Total Order Cost" else "Available Items Total",
                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                color = Color(0xFF1B5E20)
                            )
                            Text(
                                text = "₦${currencyFormatter.format(vendorPrice)}",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Black),
                                color = Color(0xFF1B5E20)
                            )
                        }
                    }

                    // Fulfillment Selection
                    Text(
                        text = "Fulfillment Method",
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.primary
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("DISPATCH" to "Express Delivery", "PICKUP" to "Market Pickup").forEach { (type, label) ->
                            val isSelected = orderFulfillmentType == type
                            FilterChip(
                                selected = isSelected,
                                onClick = { orderFulfillmentType = type },
                                label = { Text(label, fontSize = 11.sp, fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = if (type == "DISPATCH") Icons.Default.LocalShipping else Icons.Default.Storefront,
                                        contentDescription = null,
                                        modifier = Modifier.size(14.dp)
                                    )
                                },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }

                    // Dispatch Notice & Address
                    if (orderFulfillmentType == "DISPATCH") {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFFFF3E0),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.LocalShipping, contentDescription = null, tint = Color(0xFFE65100), modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "A live Dispatch Tracking Reference will be assigned immediately on submission.",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFFBF360C)
                                )
                            }
                        }

                        OutlinedTextField(
                            value = orderDeliveryAddress,
                            onValueChange = { orderDeliveryAddress = it },
                            label = { Text("Delivery Address") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(8.dp)
                        )
                    } else {
                        // Pickup Location Notice
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.LocationOn, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Column {
                                    Text("Market Stall Pickup Address:", style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold))
                                    Text("${vendor.marketHub}, ${vendor.city}, ${vendor.state}", style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }

                    OutlinedTextField(
                        value = orderCustomerPhone,
                        onValueChange = { orderCustomerPhone = it },
                        label = { Text("Contact Phone") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        shape = RoundedCornerShape(8.dp)
                    )

                    OutlinedTextField(
                        value = orderCustomerNotes,
                        onValueChange = { orderCustomerNotes = it },
                        label = { Text("Instructions / Notes for Vendor") },
                        placeholder = { Text("e.g. Please select fresh firm plantains...") },
                        modifier = Modifier.fillMaxWidth(),
                        maxLines = 2,
                        shape = RoundedCornerShape(8.dp)
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val autoNotes = shoppingList.filter { !it.isPurchased }.take(6).joinToString(", ") { "${it.itemName} (${it.quantity})" }
                        val finalNotes = if (orderCustomerNotes.isNotBlank()) "$autoNotes | Notes: $orderCustomerNotes" else autoNotes

                        onSendShoppingRequestDetailed(
                            vendor,
                            matchedItems,
                            orderFulfillmentType,
                            if (orderFulfillmentType == "DISPATCH") orderDeliveryAddress else "Pickup at ${vendor.marketHub}",
                            orderCustomerPhone,
                            finalNotes,
                            vendorPrice
                        )
                        selectedVendorForOrder = null
                        Toast.makeText(context, "Order sent to ${vendor.businessName}!", Toast.LENGTH_SHORT).show()
                    },
                    modifier = Modifier.testTag("confirm_order_dialog_btn")
                ) {
                    Text("Confirm & Submit Order")
                }
            },
            dismissButton = {
                TextButton(onClick = { selectedVendorForOrder = null }) {
                    Text("Cancel")
                }
            }
        )
    }
}
