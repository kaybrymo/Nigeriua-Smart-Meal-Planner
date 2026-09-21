package com.example.ui.screens

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Done
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Inventory
import androidx.compose.material.icons.filled.ListAlt
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Place
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.filled.Store
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledTonalButton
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.data.model.BulkUploadResult
import com.example.data.model.DemoVendorData
import com.example.data.model.ShoppingRequestEntity
import com.example.data.model.VendorEntity
import com.example.data.model.VendorInventoryEntity
import java.text.NumberFormat
import java.util.Locale

@Composable
fun VendorDashboardScreen(
    vendor: VendorEntity?,
    inventory: List<VendorInventoryEntity>,
    incomingRequests: List<ShoppingRequestEntity>,
    bulkUploadResult: BulkUploadResult?,
    onSaveItem: (VendorInventoryEntity) -> Unit,
    onDeleteItem: (String) -> Unit,
    onBulkUpload: (String) -> Unit,
    onUpdateOrderStatus: (requestId: String, newStatus: String) -> Unit,
    onUpdateOrderStatusDetailed: ((requestId: String, newStatus: String, rejectionReason: String?, dispatchName: String, dispatchPhone: String, dispatchReference: String) -> Unit)? = null,
    onRevalidateOrder: ((requestId: String, onResult: (Boolean, List<String>) -> Unit) -> Unit)? = null,
    onSwitchDemoVendor: ((String) -> Unit)? = null,
    onResetDemoData: () -> Unit,
    onCreateSampleOrder: (() -> Unit)? = null,
    onSwitchToShopper: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    var currentTab by remember { mutableStateOf("INVENTORY") } // INVENTORY, ORDERS, PROFILE, BULK
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("ALL") }
    var editingItem by remember { mutableStateOf<VendorInventoryEntity?>(null) }
    var isAddingItem by remember { mutableStateOf(false) }
    var csvInputText by remember { mutableStateOf("") }
    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }

    var decliningOrderId by remember { mutableStateOf<String?>(null) }
    var declineReason by remember { mutableStateOf("Items out of stock") }
    var dispatchingOrder by remember { mutableStateOf<ShoppingRequestEntity?>(null) }
    var isOwnBikeMode by remember { mutableStateOf(true) }
    var dispatchName by remember { mutableStateOf("") }
    var dispatchPhone by remember { mutableStateOf("") }
    var dispatchReference by remember { mutableStateOf("") }
    var revalidateDialogInfo by remember { mutableStateOf<Pair<String, List<String>>?>(null) }

    val openDispatchDialogWithMode: (ShoppingRequestEntity, Boolean) -> Unit = { req, ownBike ->
        dispatchingOrder = req
        isOwnBikeMode = ownBike
        val shortId = req.id.takeLast(6).uppercase()
        val vName = vendor?.businessName ?: "Store"
        val vPhone = vendor?.phone?.ifBlank { "0801 234 5678" } ?: "0801 234 5678"

        if (ownBike) {
            dispatchName = if (req.dispatchName.isNotBlank() && (req.dispatchName.contains("In-House") || req.dispatchName.contains("Own Bike") || req.dispatchName.contains("Store"))) {
                req.dispatchName
            } else {
                "$vName In-House Rider (Own Bike)"
            }
            dispatchPhone = req.dispatchPhone.ifBlank { vPhone }
            dispatchReference = if (req.dispatchReference.startsWith("OWN-") || req.dispatchReference.startsWith("INHOUSE-")) {
                req.dispatchReference
            } else {
                "OWN-BIKE-$shortId"
            }
        } else {
            dispatchName = if (req.dispatchName.isNotBlank() && !req.dispatchName.contains("In-House") && !req.dispatchName.contains("Own Bike")) {
                req.dispatchName
            } else {
                "Babatunde Alabi (Gokada)"
            }
            dispatchPhone = if (req.dispatchPhone.isNotBlank() && req.dispatchPhone != vPhone) req.dispatchPhone else "0803 456 7891"
            dispatchReference = if (req.dispatchReference.isNotBlank() && !req.dispatchReference.startsWith("OWN-") && !req.dispatchReference.startsWith("INHOUSE-")) {
                req.dispatchReference
            } else {
                "GOK-$shortId"
            }
        }
    }

    val openDispatchDialog: (ShoppingRequestEntity) -> Unit = { req ->
        val hasOwnRef = req.dispatchReference.startsWith("OWN-") ||
            req.dispatchReference.startsWith("INHOUSE-") ||
            req.dispatchName.contains("In-House", ignoreCase = true) ||
            req.dispatchName.contains("Own Bike", ignoreCase = true)
        openDispatchDialogWithMode(req, if (req.dispatchReference.isNotBlank() || req.dispatchName.isNotBlank()) hasOwnRef else true)
    }

    val updateStatus = { reqId: String, newStatus: String, reason: String?, dName: String, dPhone: String, dRef: String ->
        if (onUpdateOrderStatusDetailed != null) {
            onUpdateOrderStatusDetailed(reqId, newStatus, reason, dName, dPhone, dRef)
        } else {
            onUpdateOrderStatus(reqId, newStatus)
        }
    }

    val categories = listOf("ALL", "Grains & Tubers", "Vegetables & Peppers", "Vegetables & Greens", "Proteins", "Oils & Condiments", "Spices & Aromatics")

    val filteredInventory = inventory.filter { item ->
        val matchesCat = selectedCategory == "ALL" || item.category.equals(selectedCategory, ignoreCase = true)
        val matchesQuery = searchQuery.isBlank() || item.productName.contains(searchQuery, ignoreCase = true)
        matchesCat && matchesQuery
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .testTag("vendor_dashboard_screen"),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                contentPadding = PaddingValues(top = 16.dp, bottom = 32.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Top Header Card with Demo Vendor Banner
                item {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("vendor_header_card"),
                        shape = RoundedCornerShape(20.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        elevation = CardDefaults.cardElevation(2.dp)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            // Demo Vendor Banner Callout
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFFF3E0),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Warning,
                                        contentDescription = "Demo Badge",
                                        tint = Color(0xFFE65100),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "DEMO ACCOUNT — For Development & Testing Only",
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = Color(0xFFE65100)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            // Store Identity Row
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                IconButton(
                                    onClick = onBack,
                                    modifier = Modifier.testTag("vendor_dashboard_back_button")
                                ) {
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                        contentDescription = "Back"
                                    )
                                }
                                Spacer(modifier = Modifier.width(4.dp))
                                Surface(
                                    shape = CircleShape,
                                    color = MaterialTheme.colorScheme.primaryContainer,
                                    modifier = Modifier.size(42.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Icon(
                                            imageVector = Icons.Default.Store,
                                            contentDescription = null,
                                            tint = MaterialTheme.colorScheme.primary,
                                            modifier = Modifier.size(22.dp)
                                        )
                                    }
                                }
                                Spacer(modifier = Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(
                                            text = vendor?.businessName ?: DemoVendorData.DEMO_VENDOR_1.businessName,
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Surface(
                                            shape = RoundedCornerShape(4.dp),
                                            color = Color(0xFFE8F5E9)
                                        ) {
                                            Text(
                                                text = "VERIFIED",
                                                color = Color(0xFF2E7D32),
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                modifier = Modifier.padding(horizontal = 5.dp, vertical = 1.dp)
                                            )
                                        }
                                    }
                                    Text(
                                        text = "${vendor?.marketHub ?: "Market"} • ${vendor?.city ?: "Lagos"} • ID: ${vendor?.id ?: DemoVendorData.DEMO_VENDOR_1_ID}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            // Quick Action Buttons Row (Evenly spaced & balanced)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                OutlinedButton(
                                    onClick = {
                                        onResetDemoData()
                                        Toast.makeText(context, "Demo vendors and inventory reset!", Toast.LENGTH_SHORT).show()
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 6.dp),
                                    modifier = Modifier.weight(1f).testTag("vendor_reset_demo_btn")
                                ) {
                                    Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Reset Demo", fontSize = 11.sp)
                                }

                                OutlinedButton(
                                    onClick = onSwitchToShopper,
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 6.dp),
                                    modifier = Modifier.weight(1f).testTag("switch_to_shopper_button")
                                ) {
                                    Icon(Icons.Default.ShoppingBag, contentDescription = null, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Shopper Mode", fontSize = 11.sp)
                                }

                                FilledTonalButton(
                                    onClick = {
                                        onSwitchToShopper()
                                        Toast.makeText(context, "Signed out of Vendor Dashboard", Toast.LENGTH_SHORT).show()
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.filledTonalButtonColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 6.dp),
                                    modifier = Modifier.weight(1f).testTag("vendor_sign_out_button")
                                ) {
                                    Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, tint = MaterialTheme.colorScheme.error, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Sign Out", fontSize = 11.sp, color = MaterialTheme.colorScheme.error)
                                }
                            }

                            if (onSwitchDemoVendor != null) {
                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = "Switch Demo Stall Profile:",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                LazyRow(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    items(DemoVendorData.ALL_DEMO_VENDORS) { demoVendor ->
                                        val isSelected = (vendor?.id ?: DemoVendorData.DEMO_VENDOR_1_ID) == demoVendor.id
                                        FilterChip(
                                            selected = isSelected,
                                            onClick = { onSwitchDemoVendor(demoVendor.id) },
                                            label = {
                                                Text(
                                                    text = demoVendor.businessName.replace(" — DEMO", ""),
                                                    fontSize = 11.sp,
                                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                                )
                                            },
                                            leadingIcon = if (isSelected) {
                                                { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(14.dp)) }
                                            } else null
                                        )
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            // Dashboard Quick Metric Summary Row (iOS Glass-Card Feel)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                val activeOrdersCount = incomingRequests.count { it.status != "COMPLETED" && it.status != "REJECTED" && it.status != "CANCELLED" }
                                Surface(
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)
                                ) {
                                    Column(
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text(
                                            text = "${inventory.size}",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                        Text(
                                            text = "Catalog Items",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }

                                Surface(
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (activeOrdersCount > 0) Color(0xFFFFF3E0) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)
                                ) {
                                    Column(
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text(
                                            text = "$activeOrdersCount",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = if (activeOrdersCount > 0) Color(0xFFE65100) else MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Text(
                                            text = "Active Orders",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }

                                Surface(
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFE8F5E9)
                                ) {
                                    Column(
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text(
                                            text = "🏍️ + 🚚",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = Color(0xFF2E7D32)
                                        )
                                        Text(
                                            text = "Own & Courier",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = Color(0xFF2E7D32),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            // Tab Switcher (iOS Segmented Style, responsive to screen width)
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    val tabList = listOf(
                                        Triple("INVENTORY", "Inventory", inventory.size),
                                        Triple("ORDERS", "Orders", incomingRequests.size),
                                        Triple("BULK", "Bulk CSV", null),
                                        Triple("PROFILE", "Profile", null)
                                    )
                                    tabList.forEach { (tabId, tabLabel, count) ->
                                        val isSelected = currentTab == tabId
                                        Surface(
                                            selected = isSelected,
                                            onClick = { currentTab = tabId },
                                            shape = RoundedCornerShape(10.dp),
                                            color = if (isSelected) MaterialTheme.colorScheme.surface else Color.Transparent,
                                            shadowElevation = if (isSelected) 2.dp else 0.dp,
                                            modifier = Modifier
                                                .weight(1f)
                                                .testTag("vendor_tab_$tabId")
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(vertical = 8.dp, horizontal = 2.dp),
                                                horizontalAlignment = Alignment.CenterHorizontally
                                            ) {
                                                Text(
                                                    text = if (count != null) "$tabLabel ($count)" else tabLabel,
                                                    fontSize = 11.sp,
                                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                                    color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Tab Content
                when (currentTab) {
                    "INVENTORY" -> {
                        item {
                            // Search and Add Bar
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                OutlinedTextField(
                                    value = searchQuery,
                                    onValueChange = { searchQuery = it },
                                    placeholder = { Text("Search inventory...") },
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("vendor_inventory_search"),
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp)
                                )

                                Button(
                                    onClick = { isAddingItem = true },
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.testTag("vendor_add_item_button")
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = "Add Item")
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Add")
                                }
                            }
                        }

                        // Category chips
                        item {
                            LazyRow(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                items(categories) { cat ->
                                    FilterChip(
                                        selected = selectedCategory == cat,
                                        onClick = { selectedCategory = cat },
                                        label = { Text(cat, fontSize = 12.sp) }
                                    )
                                }
                            }
                        }

                        if (filteredInventory.isEmpty()) {
                            item {
                                Card(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(16.dp),
                                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                                ) {
                                    Column(
                                        modifier = Modifier.padding(24.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text("No inventory items found", fontWeight = FontWeight.Bold)
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Text("Tap 'Add' to list a new Nigerian market product or restore demo inventory.", style = MaterialTheme.typography.bodySmall)
                                        Spacer(modifier = Modifier.height(10.dp))
                                        OutlinedButton(onClick = onResetDemoData) {
                                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Reload 30 Demo Items")
                                        }
                                    }
                                }
                            }
                        }

                        items(filteredInventory) { item ->
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("vendor_inv_item_${item.id}"),
                                shape = RoundedCornerShape(14.dp),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                elevation = CardDefaults.cardElevation(1.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(14.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = item.productName,
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                        )
                                        Text(
                                            text = "${item.category} • Unit: ${item.unit} • Stock: ${item.stockQuantity}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Text(
                                            text = "₦${currencyFormatter.format(item.price)} / ${item.unit}",
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.ExtraBold),
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }

                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Switch(
                                            checked = item.available,
                                            onCheckedChange = { isAvail ->
                                                onSaveItem(item.copy(available = isAvail))
                                            },
                                            modifier = Modifier.testTag("toggle_available_${item.id}")
                                        )

                                        IconButton(
                                            onClick = { editingItem = item },
                                            modifier = Modifier.testTag("edit_item_${item.id}")
                                        ) {
                                            Icon(Icons.Default.Edit, contentDescription = "Edit Item", tint = MaterialTheme.colorScheme.primary)
                                        }

                                        IconButton(
                                            onClick = { onDeleteItem(item.id) },
                                            modifier = Modifier.testTag("delete_item_${item.id}")
                                        ) {
                                            Icon(Icons.Default.Delete, contentDescription = "Delete Item", tint = MaterialTheme.colorScheme.error)
                                        }
                                    }
                                }
                            }
                        }
                    }

                    "ORDERS" -> {
                        if (incomingRequests.isEmpty()) {
                            item {
                                Card(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(16.dp),
                                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                                ) {
                                    Column(
                                        modifier = Modifier.padding(28.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Icon(Icons.Default.ListAlt, contentDescription = null, modifier = Modifier.size(36.dp), tint = MaterialTheme.colorScheme.primary)
                                        Spacer(modifier = Modifier.height(8.dp))
                                        Text("No incoming customer orders yet", fontWeight = FontWeight.Bold)
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Text("Orders placed by households from their 7-day shopping list appear here.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        if (onCreateSampleOrder != null) {
                                            Spacer(modifier = Modifier.height(16.dp))
                                            Button(
                                                onClick = onCreateSampleOrder,
                                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE65100)),
                                                shape = RoundedCornerShape(10.dp)
                                            ) {
                                                Icon(Icons.Default.LocalShipping, contentDescription = null, modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Create Sample Order to Test Dispatch", fontWeight = FontWeight.Bold)
                                            }
                                        }
                                    }
                                }
                            }
                        } else {
                            item {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Active & Incoming Orders (${incomingRequests.size})",
                                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    if (onCreateSampleOrder != null) {
                                        TextButton(onClick = onCreateSampleOrder) {
                                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(14.dp))
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("Add Demo Order", fontSize = 11.sp)
                                        }
                                    }
                                }
                            }
                        }

                        items(incomingRequests) { req ->
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("vendor_order_${req.id}"),
                                shape = RoundedCornerShape(16.dp),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                elevation = CardDefaults.cardElevation(2.dp)
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(
                                                text = req.householdName,
                                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                            )
                                            Text(
                                                text = "Fulfillment: ${req.fulfillmentType} • ${req.createdAt}",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }

                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = when (req.status) {
                                                "COMPLETED" -> Color(0xFFE8F5E9)
                                                "ACCEPTED", "PREPARING" -> Color(0xFFE3F2FD)
                                                "REJECTED", "CANCELLED" -> Color(0xFFFFEBEE)
                                                else -> Color(0xFFFFF3E0)
                                            }
                                        ) {
                                            Text(
                                                text = req.status.replace("_", " "),
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                                color = when (req.status) {
                                                    "COMPLETED" -> Color(0xFF2E7D32)
                                                    "ACCEPTED", "PREPARING" -> Color(0xFF1976D2)
                                                    "REJECTED", "CANCELLED" -> Color(0xFFC62828)
                                                    else -> Color(0xFFE65100)
                                                }
                                            )
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(10.dp))

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "Estimated: ₦${currencyFormatter.format(req.totalEstimatedAmount)}",
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.ExtraBold),
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                        Text(
                                            text = "Phone: ${req.customerPhone}",
                                            style = MaterialTheme.typography.bodySmall
                                        )
                                    }

                                    if (req.notes.isNotBlank()) {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Text(
                                            text = "Customer note: \"${req.notes}\"",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }

                                    if (req.deliveryAddress.isNotBlank()) {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Icon(Icons.Default.Place, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(14.dp))
                                                Spacer(modifier = Modifier.width(4.dp))
                                                Text(
                                                    text = "Deliver to: ${req.deliveryAddress}",
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(10.dp))

                                    // Revalidate stock & prices button
                                    if (req.status == "PENDING_VENDOR_ACCEPTANCE" || req.status == "ACCEPTED") {
                                        OutlinedButton(
                                            onClick = {
                                                if (onRevalidateOrder != null) {
                                                    onRevalidateOrder(req.id) { hasChanged, messages ->
                                                        revalidateDialogInfo = Pair(req.id, messages)
                                                    }
                                                } else {
                                                    Toast.makeText(context, "All items match active catalog inventory", Toast.LENGTH_SHORT).show()
                                                }
                                            },
                                            modifier = Modifier.fillMaxWidth(),
                                            shape = RoundedCornerShape(10.dp),
                                            contentPadding = PaddingValues(vertical = 6.dp)
                                        ) {
                                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(14.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Verify Item Prices & Stock Availability", fontSize = 11.sp)
                                        }
                                        Spacer(modifier = Modifier.height(10.dp))
                                    }

                                    val isOrderOwnBike = req.dispatchReference.startsWith("OWN-") ||
                                        req.dispatchReference.startsWith("INHOUSE-") ||
                                        req.dispatchName.contains("In-House", ignoreCase = true) ||
                                        req.dispatchName.contains("Own Bike", ignoreCase = true)
                                    val hasAssignedRider = req.status == "OUT_FOR_DELIVERY" || req.dispatchName.isNotBlank()
                                    val isDeliveryOrder = !req.fulfillmentType.equals("PICKUP", ignoreCase = true)

                                    // Dedicated Logistics Section (mirrors customer tracking screen)
                                    if (isDeliveryOrder && req.status != "COMPLETED" && req.status != "REJECTED" && req.status != "CANCELLED") {
                                        Surface(
                                            shape = RoundedCornerShape(12.dp),
                                            color = if (isOrderOwnBike) Color(0xFFF1F8E9) else Color(0xFFFFF3E0),
                                            border = BorderStroke(1.dp, if (isOrderOwnBike) Color(0xFFA5D6A7) else Color(0xFFFFB74D)),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Column(modifier = Modifier.padding(12.dp)) {
                                                Row(
                                                    modifier = Modifier.fillMaxWidth(),
                                                    horizontalArrangement = Arrangement.SpaceBetween,
                                                    verticalAlignment = Alignment.CenterVertically
                                                ) {
                                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(
                                                            Icons.Default.LocalShipping,
                                                            contentDescription = null,
                                                            tint = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100),
                                                            modifier = Modifier.size(18.dp)
                                                        )
                                                        Spacer(modifier = Modifier.width(6.dp))
                                                        Text(
                                                            text = if (isOrderOwnBike) "Personal Rider (Store Bike)" else "Send from Dispatch (Courier)",
                                                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                                            color = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100)
                                                        )
                                                    }

                                                    if (req.status == "OUT_FOR_DELIVERY") {
                                                        Surface(
                                                            shape = RoundedCornerShape(6.dp),
                                                            color = Color(0xFFE65100)
                                                        ) {
                                                            Text(
                                                                text = "ON THE WAY 🛵",
                                                                color = Color.White,
                                                                fontSize = 9.sp,
                                                                fontWeight = FontWeight.Bold,
                                                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                                            )
                                                        }
                                                    }
                                                }

                                                Spacer(modifier = Modifier.height(6.dp))

                                                // Mode Switcher Chips (Clicking immediately opens dispatch dialog in that mode)
                                                Row(
                                                    modifier = Modifier.fillMaxWidth(),
                                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                                ) {
                                                    FilterChip(
                                                        selected = isOrderOwnBike,
                                                        onClick = { openDispatchDialogWithMode(req, true) },
                                                        label = { Text("🏍️ Personal Rider", fontSize = 11.sp, fontWeight = if (isOrderOwnBike) FontWeight.Bold else FontWeight.Normal) },
                                                        modifier = Modifier.weight(1f)
                                                    )
                                                    FilterChip(
                                                        selected = !isOrderOwnBike,
                                                        onClick = { openDispatchDialogWithMode(req, false) },
                                                        label = { Text("🚚 Send from Dispatch", fontSize = 11.sp, fontWeight = if (!isOrderOwnBike) FontWeight.Bold else FontWeight.Normal) },
                                                        modifier = Modifier.weight(1f)
                                                    )
                                                }

                                                Spacer(modifier = Modifier.height(6.dp))

                                                if (hasAssignedRider) {
                                                    Text(
                                                        text = "Rider: ${req.dispatchName.ifBlank { "Assigned Dispatcher" }}",
                                                        style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                                                        color = MaterialTheme.colorScheme.onSurface
                                                    )
                                                    if (req.dispatchPhone.isNotBlank()) {
                                                        Text(
                                                            text = "Phone: ${req.dispatchPhone}",
                                                            style = MaterialTheme.typography.bodySmall,
                                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                                        )
                                                    }
                                                    if (req.dispatchReference.isNotBlank()) {
                                                        Text(
                                                            text = "Waybill / Ref: ${req.dispatchReference}",
                                                            style = MaterialTheme.typography.labelSmall,
                                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                                        )
                                                    }
                                                } else {
                                                    Text(
                                                        text = if (isOrderOwnBike) "Deliver directly using your store's in-house motorcycle. Zero courier commission."
                                                        else "Commercial logistics partner (Gokada/Kwik/MAX/Chowdeck) assigned for pickup.",
                                                        style = MaterialTheme.typography.bodySmall,
                                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                                    )
                                                }

                                                Spacer(modifier = Modifier.height(8.dp))

                                                Button(
                                                    onClick = { openDispatchDialogWithMode(req, isOrderOwnBike) },
                                                    modifier = Modifier.fillMaxWidth().testTag("assign_dispatch_rider_button"),
                                                    colors = ButtonDefaults.buttonColors(
                                                        containerColor = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100)
                                                    ),
                                                    shape = RoundedCornerShape(10.dp)
                                                ) {
                                                    Icon(Icons.Default.LocalShipping, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text(
                                                        text = if (req.status == "OUT_FOR_DELIVERY") "Reassign Rider / Change Waybill 🛵"
                                                        else if (isOrderOwnBike) "Send Out with Personal Rider 🛵"
                                                        else "Assign Dispatch & Send Out 🛵",
                                                        fontWeight = FontWeight.Bold,
                                                        fontSize = 12.sp
                                                    )
                                                }
                                            }
                                        }

                                        Spacer(modifier = Modifier.height(10.dp))
                                    }

                                    // Action buttons for order lifecycle
                                    when (req.status) {
                                        "PENDING_VENDOR_ACCEPTANCE" -> {
                                            Row(
                                                modifier = Modifier.fillMaxWidth(),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                                            ) {
                                                Button(
                                                    onClick = { updateStatus(req.id, "ACCEPTED", null, "", "", "") },
                                                    modifier = Modifier.weight(1f),
                                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2E7D32)),
                                                    shape = RoundedCornerShape(10.dp)
                                                ) {
                                                    Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(4.dp))
                                                    Text("Accept")
                                                }

                                                OutlinedButton(
                                                    onClick = {
                                                        decliningOrderId = req.id
                                                        declineReason = "Items out of stock"
                                                    },
                                                    modifier = Modifier.weight(1f),
                                                    shape = RoundedCornerShape(10.dp)
                                                ) {
                                                    Icon(Icons.Default.Close, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(4.dp))
                                                    Text("Decline")
                                                }
                                            }
                                        }

                                        "ACCEPTED" -> {
                                            OutlinedButton(
                                                onClick = { updateStatus(req.id, "PREPARING", null, "", "", "") },
                                                modifier = Modifier.fillMaxWidth(),
                                                shape = RoundedCornerShape(10.dp)
                                            ) {
                                                Icon(Icons.Default.Inventory, contentDescription = null, modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Start Packing (Set Preparing)")
                                            }
                                        }

                                        "PREPARING" -> {
                                            if (req.fulfillmentType.equals("PICKUP", ignoreCase = true)) {
                                                Button(
                                                    onClick = { updateStatus(req.id, "READY_FOR_PICKUP", null, "", "", "") },
                                                    modifier = Modifier.fillMaxWidth(),
                                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7B1FA2)),
                                                    shape = RoundedCornerShape(10.dp)
                                                ) {
                                                    Icon(Icons.Default.Store, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text("Mark Ready for Market Stall Pickup")
                                                }
                                            }
                                        }

                                        "READY_FOR_PICKUP" -> {
                                            Button(
                                                onClick = { updateStatus(req.id, "COMPLETED", null, "", "", "") },
                                                modifier = Modifier.fillMaxWidth(),
                                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2E7D32)),
                                                shape = RoundedCornerShape(10.dp)
                                            ) {
                                                Icon(Icons.Default.Done, contentDescription = null, modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Customer Collected — Complete Order")
                                            }
                                        }

                                        "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY" -> {
                                            Button(
                                                onClick = { updateStatus(req.id, "COMPLETED", null, "", "", "") },
                                                modifier = Modifier.fillMaxWidth(),
                                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2E7D32)),
                                                shape = RoundedCornerShape(10.dp)
                                            ) {
                                                Icon(Icons.Default.Done, contentDescription = null, modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Mark Delivered & Complete Order ✅", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                            }
                                        }

                                        "COMPLETED" -> {
                                            Surface(
                                                shape = RoundedCornerShape(8.dp),
                                                color = Color(0xFFE8F5E9),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Row(
                                                    modifier = Modifier.padding(10.dp),
                                                    verticalAlignment = Alignment.CenterVertically
                                                ) {
                                                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF2E7D32), modifier = Modifier.size(18.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text("Order finalized and marked complete", color = Color(0xFF2E7D32), style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold))
                                                }
                                            }
                                        }

                                        "REJECTED" -> {
                                            Surface(
                                                shape = RoundedCornerShape(8.dp),
                                                color = Color(0xFFFFEBEE),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Row(
                                                    modifier = Modifier.padding(10.dp),
                                                    verticalAlignment = Alignment.CenterVertically
                                                ) {
                                                    Icon(Icons.Default.Warning, contentDescription = null, tint = Color(0xFFC62828), modifier = Modifier.size(18.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text("Declined: ${req.rejectionReason ?: "Unavailable"}", color = Color(0xFFC62828), style = MaterialTheme.typography.bodySmall)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    "BULK" -> {
                        item {
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("vendor_bulk_upload_card"),
                                shape = RoundedCornerShape(18.dp),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                elevation = CardDefaults.cardElevation(2.dp)
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = "Bulk CSV Inventory Upload",
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                    )
                                    Text(
                                        text = "Format: ProductName,Category,Unit,Price,Stock,MOQ,Available,Description",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )

                                    Spacer(modifier = Modifier.height(12.dp))

                                    OutlinedTextField(
                                        value = csvInputText,
                                        onValueChange = { csvInputText = it },
                                        placeholder = {
                                            Text("Rice,Grains & Tubers,kg,2800,100,1,true,Fresh Nigerian rice\nYam,Grains & Tubers,tuber,2500,50,1,true,Abakaliki Yam")
                                        },
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(180.dp)
                                            .testTag("csv_input_field"),
                                        shape = RoundedCornerShape(10.dp)
                                    )

                                    Spacer(modifier = Modifier.height(12.dp))

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        OutlinedButton(
                                            onClick = {
                                                csvInputText = "ProductName,Category,Unit,Price,Stock,MOQ,Available,Description\n" +
                                                        "Brown Beans,Grains & Tubers,kg,1900,80,1,true,Grade A Oloyin beans\n" +
                                                        "Titus Fish,Proteins,kg,2600,40,1,true,Fresh cold room mackerel\n" +
                                                        "Ugu Leaves,Vegetables & Greens,bunch,600,50,1,true,Fresh harvest pumpkin leaves"
                                            },
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("Sample CSV", fontSize = 11.sp)
                                        }

                                        Button(
                                            onClick = {
                                                if (csvInputText.isNotBlank()) {
                                                    onBulkUpload(csvInputText)
                                                    Toast.makeText(context, "Processing CSV batch...", Toast.LENGTH_SHORT).show()
                                                }
                                            },
                                            modifier = Modifier
                                                .weight(1f)
                                                .testTag("submit_bulk_upload_button"),
                                            enabled = csvInputText.isNotBlank()
                                        ) {
                                            Text("Upload CSV")
                                        }
                                    }

                                    bulkUploadResult?.let { result ->
                                        Spacer(modifier = Modifier.height(12.dp))
                                        Surface(
                                            shape = RoundedCornerShape(10.dp),
                                            color = if (result.invalidRows == 0) Color(0xFFE8F5E9) else Color(0xFFFFF3E0),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Column(modifier = Modifier.padding(12.dp)) {
                                                Text(
                                                    text = "Upload Summary: ${result.validRows} added, ${result.invalidRows} errors",
                                                    fontWeight = FontWeight.Bold,
                                                    color = if (result.invalidRows == 0) Color(0xFF2E7D32) else Color(0xFFE65100)
                                                )
                                                result.errors.take(3).forEach { err ->
                                                    Text(text = "• $err", style = MaterialTheme.typography.bodySmall, color = Color(0xFFC62828))
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    "PROFILE" -> {
                        item {
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("vendor_profile_details_card"),
                                shape = RoundedCornerShape(18.dp),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                elevation = CardDefaults.cardElevation(2.dp)
                            ) {
                                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Text(
                                        text = "Demo Vendor Credentials",
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                    )

                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFFFF3E0),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Column(modifier = Modifier.padding(12.dp)) {
                                            Text("DEMO ACCOUNT DETAILS", fontWeight = FontWeight.ExtraBold, color = Color(0xFFE65100), fontSize = 11.sp)
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Text("Vendor ID: ${vendor?.id ?: DemoVendorData.DEMO_VENDOR_1_ID}", style = MaterialTheme.typography.bodySmall)
                                            Text("User ID: ${vendor?.userId ?: DemoVendorData.DEMO_USER_1_ID}", style = MaterialTheme.typography.bodySmall)
                                            Text("Email: ${vendor?.email ?: DemoVendorData.DEMO_VENDOR_1.email}", style = MaterialTheme.typography.bodySmall)
                                            Text("Password: ${DemoVendorData.DEMO_PASSWORD}", style = MaterialTheme.typography.bodySmall)
                                        }
                                    }

                                    HorizontalDivider()

                                    Text(
                                        text = "Business Profile",
                                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                    )
                                    Text("Business Name: ${vendor?.businessName ?: DemoVendorData.DEMO_VENDOR_1.businessName}", style = MaterialTheme.typography.bodyMedium)
                                    Text("Contact Person: ${vendor?.contactName ?: DemoVendorData.DEMO_VENDOR_1.contactName}", style = MaterialTheme.typography.bodyMedium)
                                    Text("Phone: ${vendor?.phone ?: DemoVendorData.DEMO_VENDOR_1.phone}", style = MaterialTheme.typography.bodyMedium)
                                    Text("Address: ${vendor?.address ?: DemoVendorData.DEMO_VENDOR_1.address}", style = MaterialTheme.typography.bodyMedium)
                                    Text("Market: ${vendor?.marketHub ?: DemoVendorData.DEMO_VENDOR_1.marketHub}", style = MaterialTheme.typography.bodyMedium)
                                    Text("City / State: ${vendor?.city ?: DemoVendorData.DEMO_VENDOR_1.city}, ${vendor?.state ?: DemoVendorData.DEMO_VENDOR_1.state}", style = MaterialTheme.typography.bodyMedium)
                                    Text("Status: ${vendor?.status ?: "ACTIVE"}", fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32))

                                    Spacer(modifier = Modifier.height(6.dp))

                                    OutlinedButton(
                                        onClick = {
                                            onResetDemoData()
                                            Toast.makeText(context, "Demo vendors and inventory reset!", Toast.LENGTH_SHORT).show()
                                        },
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(10.dp)
                                    ) {
                                        Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Reset Demo Inventory (30 Nigerian Foodstuffs)")
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Add or Edit Item Dialog
    if (isAddingItem || editingItem != null) {
        val isEdit = editingItem != null
        var name by remember { mutableStateOf(editingItem?.productName ?: "") }
        var category by remember { mutableStateOf(editingItem?.category ?: "Grains & Tubers") }
        var unit by remember { mutableStateOf(editingItem?.unit ?: "kg") }
        var priceStr by remember { mutableStateOf(editingItem?.price?.toInt()?.toString() ?: "") }
        var stockStr by remember { mutableStateOf(editingItem?.stockQuantity?.toString() ?: "50") }

        Dialog(onDismissRequest = {
            isAddingItem = false
            editingItem = null
        }) {
            Card(
                shape = RoundedCornerShape(18.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(8.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = if (isEdit) "Edit Inventory Item" else "Add New Inventory Item",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )

                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text("Product Name (e.g. Egusi, Titus Fish)") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )

                    OutlinedTextField(
                        value = category,
                        onValueChange = { category = it },
                        label = { Text("Category (e.g. Grains & Tubers, Proteins)") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = unit,
                            onValueChange = { unit = it },
                            label = { Text("Unit (kg, tuber)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )

                        OutlinedTextField(
                            value = priceStr,
                            onValueChange = { priceStr = it },
                            label = { Text("Price (₦)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )
                    }

                    OutlinedTextField(
                        value = stockStr,
                        onValueChange = { stockStr = it },
                        label = { Text("Stock Quantity") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.End
                    ) {
                        TextButton(onClick = {
                            isAddingItem = false
                            editingItem = null
                        }) {
                            Text("Cancel")
                        }

                        Spacer(modifier = Modifier.width(8.dp))

                        Button(
                            onClick = {
                                val price = priceStr.toDoubleOrNull() ?: 1000.0
                                val stock = stockStr.toIntOrNull() ?: 50
                                val itemToSave = editingItem?.copy(
                                    productName = name,
                                    category = category,
                                    unit = unit,
                                    price = price,
                                    stockQuantity = stock
                                ) ?: VendorInventoryEntity(
                                    vendorId = vendor?.id ?: DemoVendorData.DEMO_VENDOR_ID,
                                    productName = name,
                                    category = category,
                                    unit = unit,
                                    price = price,
                                    stockQuantity = stock,
                                    isDemo = true
                                )
                                onSaveItem(itemToSave)
                                isAddingItem = false
                                editingItem = null
                            },
                            enabled = name.isNotBlank()
                        ) {
                            Text("Save Item")
                        }
                    }
                }
            }
        }
    }

    // 1. Decline Reason Dialog
        if (decliningOrderId != null) {
            val reqId = decliningOrderId!!
            Dialog(onDismissRequest = { decliningOrderId = null }) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Text(
                            text = "Decline Shopping Request",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.error
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Specify a reason so the customer receives an instant notification with details:",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(12.dp))

                        val quickReasons = listOf(
                            "Items out of stock",
                            "Market stall closed early",
                            "Bulk order too large for today",
                            "Delivery address outside delivery zone"
                        )

                        quickReasons.forEach { reason ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                FilterChip(
                                    selected = declineReason == reason,
                                    onClick = { declineReason = reason },
                                    label = { Text(reason, fontSize = 11.sp) }
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(8.dp))
                        OutlinedTextField(
                            value = declineReason,
                            onValueChange = { declineReason = it },
                            label = { Text("Custom Reason") },
                            modifier = Modifier.fillMaxWidth()
                        )

                        Spacer(modifier = Modifier.height(16.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            TextButton(onClick = { decliningOrderId = null }) {
                                Text("Cancel")
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Button(
                                onClick = {
                                    updateStatus(reqId, "REJECTED", declineReason, "", "", "")
                                    decliningOrderId = null
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                            ) {
                                Text("Confirm Decline")
                            }
                        }
                    }
                }
            }
        }

        // 2. Dispatch Rider Dialog
        if (dispatchingOrder != null) {
            val currentReq = dispatchingOrder!!
            val reqId = currentReq.id
            val shortId = reqId.takeLast(6).uppercase()
            val vendorStoreName = vendor?.businessName ?: "Store"
            val vendorContactPhone = vendor?.phone?.ifBlank { "0801 234 5678" } ?: "0801 234 5678"

            val ownRiderPresets: List<Triple<String, String, String>> = listOf(
                Triple("🏍️ My Own Bike", "$vendorStoreName Rider (In-House Bike)", vendorContactPhone),
                Triple("🏪 Store Staff", "$vendorStoreName Staff Drop-off", vendorContactPhone),
                Triple("👨 Store Errand Boy", "Musa (Store Rider)", vendorContactPhone)
            )

            val courierPresets: List<Triple<String, String, String>> = listOf(
                Triple("Gokada", "Babatunde Alabi (Gokada)", "0803 456 7891"),
                Triple("Kwik Delivery", "Emeka Okonkwo (Kwik)", "0812 345 6789"),
                Triple("MAX.ng Logistics", "Ibrahim Danladi (MAX.ng)", "0809 876 5432"),
                Triple("Chowdeck Fleet", "Tunde Bakare (Chowdeck)", "0701 234 5678"),
                Triple("Ahmed Express", "Ahmed Musa (Ahmed Express)", "0800 123 4567")
            )

            Dialog(
                onDismissRequest = { dispatchingOrder = null },
                properties = DialogProperties(usePlatformDefaultWidth = false)
            ) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth(0.94f)
                        .padding(vertical = 16.dp),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(6.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .padding(20.dp)
                            .verticalScroll(rememberScrollState())
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                shape = CircleShape,
                                color = Color(0xFFFFF3E0),
                                modifier = Modifier.size(36.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        Icons.Default.LocalShipping,
                                        contentDescription = null,
                                        tint = Color(0xFFE65100),
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Assign Dispatch Rider & Send Out",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = Color(0xFFE65100)
                                )
                                Text(
                                    text = "Order #ORD-$shortId • ${currentReq?.householdName ?: "Customer"}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        if (currentReq != null && currentReq.deliveryAddress.isNotBlank()) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = "📍 Deliver to: ${currentReq.deliveryAddress}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Mode Selector: Own In-House Rider vs 3rd-Party Courier
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            FilterChip(
                                selected = isOwnBikeMode,
                                onClick = {
                                    isOwnBikeMode = true
                                    dispatchName = "$vendorStoreName Rider (In-House Bike)"
                                    dispatchPhone = vendorContactPhone
                                    dispatchReference = "OWN-BIKE-$shortId"
                                },
                                label = {
                                    Text("🏍️ Own Bike / Rider", fontWeight = if (isOwnBikeMode) FontWeight.Bold else FontWeight.Normal, fontSize = 12.sp)
                                },
                                modifier = Modifier.weight(1f).testTag("own_rider_tab")
                            )

                            FilterChip(
                                selected = !isOwnBikeMode,
                                onClick = {
                                    isOwnBikeMode = false
                                    dispatchName = "Babatunde Alabi (Gokada)"
                                    dispatchPhone = "0803 456 7891"
                                    dispatchReference = "GOK-$shortId"
                                },
                                label = {
                                    Text("🚚 Courier Partner", fontWeight = if (!isOwnBikeMode) FontWeight.Bold else FontWeight.Normal, fontSize = 12.sp)
                                },
                                modifier = Modifier.weight(1f).testTag("courier_partner_tab")
                            )
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        if (isOwnBikeMode) {
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Color(0xFFE8F5E9),
                                border = BorderStroke(1.dp, Color(0xFFA5D6A7)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        Icons.Default.CheckCircle,
                                        contentDescription = null,
                                        tint = Color(0xFF2E7D32),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "In-House Delivery: Delivering with your own store motorcycle. No 3rd-party courier fees or commission.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFF2E7D32)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Select In-House Option:",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            LazyRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                items(ownRiderPresets) { (label, rider, phone) ->
                                    val isSelected = dispatchName == rider
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (isSelected) Color(0xFFC8E6C9) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                        border = BorderStroke(1.dp, if (isSelected) Color(0xFF2E7D32) else Color.Transparent),
                                        modifier = Modifier.clickable {
                                            dispatchName = rider
                                            dispatchPhone = phone
                                            val refCode = if (label.contains("Staff")) "INHOUSE" else "OWN-BIKE"
                                            dispatchReference = "$refCode-$shortId"
                                        }
                                    ) {
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal),
                                            color = if (isSelected) Color(0xFF1B5E20) else MaterialTheme.colorScheme.onSurface,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                        )
                                    }
                                }
                            }
                        } else {
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Color(0xFFFFF3E0),
                                border = BorderStroke(1.dp, Color(0xFFFFB74D)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        Icons.Default.LocalShipping,
                                        contentDescription = null,
                                        tint = Color(0xFFE65100),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "3rd-Party Courier: Commercial logistics partner assigned for pickup from stall.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFFBF360C)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Select Courier Partner:",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            LazyRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                items(courierPresets) { (partner, rider, phone) ->
                                    val isSelected = dispatchName == rider
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (isSelected) Color(0xFFFFE0B2) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                        border = BorderStroke(1.dp, if (isSelected) Color(0xFFE65100) else Color.Transparent),
                                        modifier = Modifier.clickable {
                                            dispatchName = rider
                                            dispatchPhone = phone
                                            val prefix = partner.take(3).uppercase()
                                            dispatchReference = "$prefix-$shortId"
                                        }
                                    ) {
                                        Text(
                                            text = partner,
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal),
                                            color = if (isSelected) Color(0xFFE65100) else MaterialTheme.colorScheme.onSurface,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                        )
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        OutlinedTextField(
                            value = dispatchName,
                            onValueChange = { dispatchName = it },
                            label = { Text(if (isOwnBikeMode) "Rider Name (Store In-House)" else "Courier Company / Rider Name") },
                            modifier = Modifier.fillMaxWidth().testTag("dispatch_name_field"),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        OutlinedTextField(
                            value = dispatchPhone,
                            onValueChange = { dispatchPhone = it },
                            label = { Text("Rider Phone Number") },
                            modifier = Modifier.fillMaxWidth().testTag("dispatch_phone_field"),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        OutlinedTextField(
                            value = dispatchReference,
                            onValueChange = { dispatchReference = it },
                            label = { Text("Waybill / Tracking Reference") },
                            modifier = Modifier.fillMaxWidth().testTag("dispatch_ref_field"),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(16.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            TextButton(onClick = { dispatchingOrder = null }) {
                                Text("Cancel")
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Button(
                                onClick = {
                                    val defaultRider = if (isOwnBikeMode) "$vendorStoreName Rider (In-House Bike)" else "Ahmed Musa (Ahmed Express)"
                                    val finalRider = dispatchName.ifBlank { defaultRider }
                                    val finalPhone = dispatchPhone.ifBlank { vendorContactPhone }
                                    val defaultRef = if (isOwnBikeMode) "OWN-BIKE-$shortId" else "DSP-$shortId"
                                    val finalRef = dispatchReference.ifBlank { defaultRef }
                                    updateStatus(
                                        reqId,
                                        "OUT_FOR_DELIVERY",
                                        null,
                                        finalRider,
                                        finalPhone,
                                        finalRef
                                    )
                                    val message = if (isOwnBikeMode) {
                                        "Order sent out with in-house rider ($finalRider)! Customer has been alerted 🛵"
                                    } else {
                                        "Order sent out with courier ($finalRider)! Customer has been alerted 🛵"
                                    }
                                    Toast.makeText(context, message, Toast.LENGTH_LONG).show()
                                    dispatchingOrder = null
                                },
                                modifier = Modifier.testTag("confirm_dispatch_send_out_button"),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (isOwnBikeMode) Color(0xFF2E7D32) else Color(0xFFE65100)
                                ),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Icon(Icons.Default.LocalShipping, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = if (isOwnBikeMode) "Send Out with Own Rider 🛵" else "Assign Rider & Send Out 🛵",
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }

        // 3. Revalidation Check Result Dialog
        if (revalidateDialogInfo != null) {
            val (_, messages) = revalidateDialogInfo!!
            Dialog(onDismissRequest = { revalidateDialogInfo = null }) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = if (messages.isEmpty()) Icons.Default.CheckCircle else Icons.Default.Warning,
                                contentDescription = null,
                                tint = if (messages.isEmpty()) Color(0xFF2E7D32) else Color(0xFFE65100),
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = if (messages.isEmpty()) "Prices & Stock Match" else "Inventory Changes Detected",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        if (messages.isEmpty()) {
                            Text(
                                text = "All items in this customer request perfectly match your current live catalog prices and stock availability.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        } else {
                            Text(
                                text = "The following differences were found compared to when the customer submitted this order:",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            messages.forEach { msg ->
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = Color(0xFFFFF3E0),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 2.dp)
                                ) {
                                    Text(
                                        text = "• $msg",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFFE65100),
                                        modifier = Modifier.padding(8.dp)
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            Button(onClick = { revalidateDialogInfo = null }) {
                                Text("Close")
                            }
                        }
                    }
                }
            }
        }
    }
