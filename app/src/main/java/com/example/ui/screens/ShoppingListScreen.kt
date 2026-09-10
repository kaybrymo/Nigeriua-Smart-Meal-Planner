package com.example.ui.screens

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.PriceCheck
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.ShoppingListItemEntity
import com.example.service.PdfExportService
import java.text.NumberFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ShoppingListScreen(
    shoppingList: List<ShoppingListItemEntity>,
    householdName: String = "Nigerian Household",
    activeDispatchNumber: String? = null,
    onToggleItem: (ShoppingListItemEntity) -> Unit,
    onUpdatePrice: (id: String, price: Double) -> Unit,
    onAddItem: (name: String, category: String, quantity: String) -> Unit,
    onDeleteItem: (String) -> Unit,
    onNavigateToMarketplace: () -> Unit = {}
) {
    val context = LocalContext.current
    var newItemName by remember { mutableStateOf("") }
    var newItemQuantity by remember { mutableStateOf("") }
    var newItemPrice by remember { mutableStateOf("") }
    var isAddingItem by remember { mutableStateOf(false) }
    var isGeneratingPdf by remember { mutableStateOf(false) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedFulfillmentOption by remember { mutableStateOf("Express Dispatch Delivery") }
    var currentDispatchNumber by remember(activeDispatchNumber) {
        mutableStateOf(activeDispatchNumber ?: "DSP-LAG-84920")
    }
    var showProcessSheet by remember { mutableStateOf(false) }
    var selectedProcessTab by remember { mutableStateOf(0) }

    // Map of locally edited prices to make inputs responsive and smooth without resetting
    val localPrices = remember { mutableStateMapOf<String, String>() }
    val selectedItemIds = remember { mutableStateMapOf<String, Boolean>() }

    // Synchronize items smoothly without clobbering existing user inputs or unselecting items
    LaunchedEffect(shoppingList) {
        shoppingList.forEach { item ->
            if (!localPrices.containsKey(item.id)) {
                val effectivePrice = if (item.price > 0.0) item.price else estimateDefaultNigerianPrice(item.itemName)
                localPrices[item.id] = if (effectivePrice % 1.0 == 0.0) effectivePrice.toInt().toString() else effectivePrice.toString()
            }
            if (!selectedItemIds.containsKey(item.id)) {
                selectedItemIds[item.id] = !item.isPurchased
            }
        }
    }

    // Calculate total estimated budget dynamically from selected items - never zero out!
    val totalBudget by remember(shoppingList, localPrices, selectedItemIds) {
        derivedStateOf<Double> {
            val validItems = shoppingList.filter { selectedItemIds[it.id] != false }
            if (validItems.isEmpty()) {
                // If all toggled off, estimate from entire list so user never sees zero
                shoppingList.sumOf { item ->
                    val entered = localPrices[item.id]?.toDoubleOrNull()
                    if (entered != null && entered > 0.0) entered else if (item.price > 0.0) item.price else estimateDefaultNigerianPrice(item.itemName)
                }
            } else {
                validItems.sumOf { item ->
                    val entered = localPrices[item.id]?.toDoubleOrNull()
                    if (entered != null && entered > 0.0) {
                        entered
                    } else if (item.price > 0.0) {
                        item.price
                    } else {
                        estimateDefaultNigerianPrice(item.itemName)
                    }
                }
            }
        }
    }

    val selectedCount by remember(shoppingList, selectedItemIds) {
        derivedStateOf<Int> {
            val count = shoppingList.count { selectedItemIds[it.id] != false }
            if (count > 0) count else shoppingList.size
        }
    }
    val purchasedCount = shoppingList.count { it.isPurchased }
    val totalCount = shoppingList.size
    val progress = if (totalCount > 0) purchasedCount.toFloat() / totalCount.toFloat() else 0f

    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }

    // Filter items by search query
    val filteredShoppingList = shoppingList.filter { item ->
        searchQuery.isBlank() ||
            item.itemName.contains(searchQuery.trim(), ignoreCase = true) ||
            item.category.contains(searchQuery.trim(), ignoreCase = true) ||
            item.quantity.contains(searchQuery.trim(), ignoreCase = true)
    }

    // Group filtered items by category
    val groupedItems = filteredShoppingList.groupBy { it.category }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .testTag("shopping_list_screen"),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize(),
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 96.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Header Card: Summary & Budget Overview
                item {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("shopping_list_progress_card"),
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
                                Column {
                                    Text(
                                        text = "Market Shopping List",
                                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = "$householdName • 7-Day Plan Aggregation",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }

                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer
                                ) {
                                    Text(
                                        text = "$purchasedCount of $totalCount bought",
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            LinearProgressIndicator(
                                progress = { progress },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp),
                                color = MaterialTheme.colorScheme.primary,
                                trackColor = MaterialTheme.colorScheme.surfaceVariant
                            )

                            Spacer(modifier = Modifier.height(12.dp))

                            // Budget & Selection Stat Pills
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.5f),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text(
                                            text = "Selected to Buy",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSecondaryContainer
                                        )
                                        Text(
                                            text = "$selectedCount items",
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onSecondaryContainer
                                        )
                                    }
                                }

                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFE8F5E9),
                                    modifier = Modifier.weight(1.2f)
                                ) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text(
                                            text = "Estimated Budget",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = Color(0xFF2E7D32)
                                        )
                                        Text(
                                            text = "₦${currencyFormatter.format(totalBudget)}",
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.ExtraBold),
                                            color = Color(0xFF1B5E20)
                                        )
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            // Action Buttons: Market Vendors & Auto-Estimate Prices
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                OutlinedButton(
                                    onClick = {
                                        shoppingList.forEach { item ->
                                            val estimated = estimateDefaultNigerianPrice(item.itemName)
                                            localPrices[item.id] = estimated.toInt().toString()
                                            onUpdatePrice(item.id, estimated)
                                        }
                                        Toast.makeText(context, "Market standard prices applied!", Toast.LENGTH_SHORT).show()
                                    },
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(vertical = 4.dp, horizontal = 6.dp)
                                ) {
                                    Icon(Icons.Default.PriceCheck, contentDescription = null, modifier = Modifier.size(15.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Auto-Estimate Prices", fontSize = 11.sp)
                                }

                                Button(
                                    onClick = { onNavigateToMarketplace() },
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("match_vendors_button"),
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.tertiary),
                                    contentPadding = PaddingValues(vertical = 4.dp, horizontal = 6.dp)
                                ) {
                                    Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(15.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Find Vendors", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                // ============================================================
                // SEARCH & QUICK-UPDATE SHOPPING BAR (Immediate Access)
                // ============================================================
                item {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("shopping_list_search_card"),
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        elevation = CardDefaults.cardElevation(2.dp)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.Search,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(
                                        text = "Search & Update Shopping List",
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                }

                                if (searchQuery.isNotBlank()) {
                                    TextButton(
                                        onClick = { searchQuery = "" },
                                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                                    ) {
                                        Text("Clear", fontSize = 12.sp)
                                    }
                                }
                            }

                            Text(
                                text = "Search to instantly check items off, update unit prices, or add new market items.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Spacer(modifier = Modifier.height(10.dp))

                            OutlinedTextField(
                                value = searchQuery,
                                onValueChange = { searchQuery = it },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("shopping_list_search_input"),
                                placeholder = { Text("Search (e.g. Titus Fish, Egusi, Yam, Pepper)...") },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Default.Search,
                                        contentDescription = "Search items",
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                },
                                trailingIcon = {
                                    if (searchQuery.isNotBlank()) {
                                        IconButton(
                                            onClick = { searchQuery = "" },
                                            modifier = Modifier.testTag("shopping_list_clear_search_btn")
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Close,
                                                contentDescription = "Clear search",
                                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp)
                            )

                            // Quick Nigerian Market Search Suggestion Chips
                            Spacer(modifier = Modifier.height(8.dp))
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                listOf("Titus", "Catfish", "Yam", "Egusi", "Palm Oil", "Beans", "Ugwu", "Beef", "Rodo").forEach { tag ->
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (searchQuery.equals(tag, ignoreCase = true))
                                            MaterialTheme.colorScheme.primaryContainer
                                        else
                                            MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                                        modifier = Modifier.clickable {
                                            searchQuery = if (searchQuery.equals(tag, ignoreCase = true)) "" else tag
                                        }
                                    ) {
                                        Text(
                                            text = tag,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Medium),
                                            color = if (searchQuery.equals(tag, ignoreCase = true))
                                                MaterialTheme.colorScheme.onPrimaryContainer
                                            else
                                                MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }

                            // If searching and item is NOT found: Offer 1-tap quick add!
                            if (searchQuery.isNotBlank() && filteredShoppingList.isEmpty()) {
                                Spacer(modifier = Modifier.height(10.dp))
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(
                                        modifier = Modifier.padding(12.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text(
                                            text = "'$searchQuery' is not in your current shopping list.",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Spacer(modifier = Modifier.height(8.dp))
                                        val estimatedPrice = estimateDefaultNigerianPrice(searchQuery)
                                        Button(
                                            onClick = {
                                                onAddItem(searchQuery.trim(), "Custom Market Items", "1 portion")
                                                searchQuery = ""
                                            },
                                            shape = RoundedCornerShape(10.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                                            modifier = Modifier.testTag("shopping_quick_add_searched_item")
                                        ) {
                                            Icon(imageVector = Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Quick Add '$searchQuery' (~₦${estimatedPrice.toInt()})", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                    }
                                }
                            } else if (searchQuery.isNotBlank()) {
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "Showing ${filteredShoppingList.size} matching items below",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }
                }

                // Add Custom Item Form
                item {
                    if (isAddingItem) {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(
                                    text = "Add Item to Market List",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                )

                                Spacer(modifier = Modifier.height(8.dp))

                                OutlinedTextField(
                                    value = newItemName,
                                    onValueChange = { newItemName = it },
                                    label = { Text("Item Name (e.g., Scotch Bonnets / Rodo)") },
                                    modifier = Modifier.fillMaxWidth(),
                                    singleLine = true,
                                    shape = RoundedCornerShape(10.dp)
                                )

                                Spacer(modifier = Modifier.height(8.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    OutlinedTextField(
                                        value = newItemQuantity,
                                        onValueChange = { newItemQuantity = it },
                                        label = { Text("Quantity") },
                                        placeholder = { Text("e.g. 2 tubers, 1 painter") },
                                        modifier = Modifier.weight(1f),
                                        singleLine = true,
                                        shape = RoundedCornerShape(10.dp)
                                    )

                                    OutlinedTextField(
                                        value = newItemPrice,
                                        onValueChange = { newItemPrice = it },
                                        label = { Text("Price (₦)") },
                                        placeholder = { Text("1500") },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        modifier = Modifier.weight(1f),
                                        singleLine = true,
                                        shape = RoundedCornerShape(10.dp)
                                    )
                                }

                                Spacer(modifier = Modifier.height(10.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.End
                                ) {
                                    OutlinedButton(
                                        onClick = { isAddingItem = false },
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Text("Cancel")
                                    }

                                    Spacer(modifier = Modifier.width(8.dp))

                                    Button(
                                        onClick = {
                                            if (newItemName.isNotBlank()) {
                                                onAddItem(
                                                    newItemName.trim(),
                                                    "Custom Market Items",
                                                    if (newItemQuantity.isBlank()) "1 portion" else newItemQuantity.trim()
                                                )
                                                val priceVal = newItemPrice.toDoubleOrNull() ?: 0.0
                                                // If price entered, it will be updated once inserted
                                                newItemName = ""
                                                newItemQuantity = ""
                                                newItemPrice = ""
                                                isAddingItem = false
                                            }
                                        },
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Text("Add")
                                    }
                                }
                            }
                        }
                    } else {
                        OutlinedButton(
                            onClick = { isAddingItem = true },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("add_custom_item_button"),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(imageVector = Icons.Default.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Add Custom Item to Market List")
                        }
                    }
                }

                // Empty state
                if (shoppingList.isEmpty()) {
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(
                                modifier = Modifier.padding(24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(
                                    imageVector = Icons.Default.ShoppingCart,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(36.dp)
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = "No shopping list items available. Generate a weekly plan first!",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else if (filteredShoppingList.isEmpty()) {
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
                                Icon(
                                    imageVector = Icons.Default.Search,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(36.dp)
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = "No items match \"$searchQuery\"",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.SemiBold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                OutlinedButton(
                                    onClick = { searchQuery = "" },
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text("Clear Search")
                                }
                            }
                        }
                    }
                } else {
                    // Grouped Items by Category
                    groupedItems.forEach { (category, items) ->
                        item {
                            Text(
                                text = category,
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.padding(top = 6.dp)
                            )
                        }

                        items(items) { item ->
                            val isSelected = selectedItemIds[item.id] ?: true
                            val currentPriceText = localPrices[item.id] ?: if (item.price > 0.0) {
                                if (item.price % 1.0 == 0.0) item.price.toInt().toString() else item.price.toString()
                            } else ""

                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("shopping_item_${item.itemName.lowercase().replace(" ", "_")}"),
                                shape = RoundedCornerShape(12.dp),
                                colors = CardDefaults.cardColors(
                                    containerColor = if (item.isPurchased) Color(0xFFF1F8E9) else MaterialTheme.colorScheme.surface
                                ),
                                elevation = CardDefaults.cardElevation(1.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 8.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    // Checkbox for selection
                                    Checkbox(
                                        checked = isSelected,
                                        onCheckedChange = { checked ->
                                            selectedItemIds[item.id] = checked
                                        },
                                        colors = CheckboxDefaults.colors(checkedColor = MaterialTheme.colorScheme.primary),
                                        modifier = Modifier.testTag("select_item_${item.id}")
                                    )

                                    // Item Details
                                    Column(
                                        modifier = Modifier
                                            .weight(1f)
                                            .padding(end = 8.dp)
                                    ) {
                                        Text(
                                            text = item.itemName,
                                            style = MaterialTheme.typography.bodyMedium.copy(
                                                fontWeight = if (item.isPurchased) FontWeight.Normal else FontWeight.SemiBold,
                                                textDecoration = if (item.isPurchased) TextDecoration.LineThrough else TextDecoration.None
                                            ),
                                            color = if (item.isPurchased) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface,
                                            maxLines = 1
                                        )
                                        Text(
                                            text = item.quantity,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }

                                    // Price Input Field (₦)
                                    OutlinedTextField(
                                        value = currentPriceText,
                                        onValueChange = { input ->
                                            val filtered = input.filter { c -> c.isDigit() || c == '.' }
                                            localPrices[item.id] = filtered
                                            val numeric = filtered.toDoubleOrNull() ?: 0.0
                                            onUpdatePrice(item.id, numeric)
                                        },
                                        placeholder = { Text("₦ 0", fontSize = 11.sp) },
                                        leadingIcon = {
                                            Text("₦", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                                        },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        modifier = Modifier
                                            .width(115.dp)
                                            .testTag("price_input_${item.id}"),
                                        singleLine = true,
                                        shape = RoundedCornerShape(8.dp)
                                    )

                                    // Action buttons (Bought toggle / delete)
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        IconButton(
                                            onClick = { onToggleItem(item) },
                                            modifier = Modifier.size(32.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Check,
                                                contentDescription = "Mark Bought",
                                                tint = if (item.isPurchased) Color(0xFF2E7D32) else MaterialTheme.colorScheme.outlineVariant,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }

                                        if (item.isCustom) {
                                            IconButton(
                                                onClick = { onDeleteItem(item.id) },
                                                modifier = Modifier.size(32.dp)
                                            ) {
                                                Icon(
                                                    imageVector = Icons.Default.Delete,
                                                    contentDescription = "Delete",
                                                    tint = MaterialTheme.colorScheme.error,
                                                    modifier = Modifier.size(16.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Dedicated Process & Tabs Card placed right before summary
                item {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .testTag("process_shopping_list_card"),
                        shape = RoundedCornerShape(18.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                        elevation = CardDefaults.cardElevation(2.dp)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Surface(
                                        shape = CircleShape,
                                        color = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(42.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = Icons.Default.ReceiptLong,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.onPrimary,
                                                modifier = Modifier.size(22.dp)
                                            )
                                        }
                                    }
                                    Spacer(modifier = Modifier.width(12.dp))
                                    Column {
                                        Text(
                                            text = "Ready to Process?",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onPrimaryContainer
                                        )
                                        Text(
                                            text = "$selectedCount items selected • Est. ₦${currencyFormatter.format(totalBudget)}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.85f)
                                        )
                                    }
                                }

                                Button(
                                    onClick = {
                                        selectedProcessTab = 0
                                        showProcessSheet = true
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                                    modifier = Modifier.testTag("process_button_before_summary")
                                ) {
                                    Text("Process", fontWeight = FontWeight.Bold)
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            // Process & Find Vendor Tabs triggers
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Button(
                                    onClick = {
                                        selectedProcessTab = 0
                                        showProcessSheet = true
                                    },
                                    modifier = Modifier
                                        .weight(1.1f)
                                        .testTag("process_and_find_vendor_tab_button"),
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                                ) {
                                    Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Find Vendor Tab", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                }

                                OutlinedButton(
                                    onClick = {
                                        selectedProcessTab = 1
                                        showProcessSheet = true
                                    },
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("process_generate_pdf_tab_button"),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Summary & PDF", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                }

                item {
                    Spacer(modifier = Modifier.height(20.dp))
                }
            }
        }

        // Floating Process Button for convenient access at any scroll position
        ExtendedFloatingActionButton(
            onClick = { showProcessSheet = true },
            icon = {
                Icon(
                    imageVector = Icons.Default.ReceiptLong,
                    contentDescription = "Process shopping list"
                )
            },
            text = {
                Text(
                    text = "Process ($selectedCount • ₦${currencyFormatter.format(totalBudget)})",
                    fontWeight = FontWeight.Bold
                )
            },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = 20.dp)
                .testTag("floating_process_button"),
            containerColor = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary
        )

        // ModalBottomSheet: The Process and Find Vendor section comes out dynamically!
        if (showProcessSheet) {
            ModalBottomSheet(
                onDismissRequest = { showProcessSheet = false },
                sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
                containerColor = MaterialTheme.colorScheme.surface,
                shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 8.dp)
                        .navigationBarsPadding()
                ) {
                    // Header
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                shape = CircleShape,
                                color = MaterialTheme.colorScheme.primaryContainer,
                                modifier = Modifier.size(38.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        imageVector = Icons.Default.ReceiptLong,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Process Market List",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "$householdName • $selectedCount items selected",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        IconButton(
                            onClick = { showProcessSheet = false }
                        ) {
                            Icon(Icons.Default.Close, contentDescription = "Close")
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Process and Find Vendor Tabs
                    TabRow(
                        selectedTabIndex = selectedProcessTab,
                        containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                        contentColor = MaterialTheme.colorScheme.primary,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .testTag("process_tabs_row")
                    ) {
                        Tab(
                            selected = selectedProcessTab == 0,
                            onClick = { selectedProcessTab = 0 },
                            text = { Text("Find Best Vendor", fontWeight = FontWeight.Bold, fontSize = 13.sp) },
                            icon = { Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(18.dp)) },
                            modifier = Modifier.testTag("tab_find_vendor")
                        )
                        Tab(
                            selected = selectedProcessTab == 1,
                            onClick = { selectedProcessTab = 1 },
                            text = { Text("Summary & PDF", fontWeight = FontWeight.Bold, fontSize = 13.sp) },
                            icon = { Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(18.dp)) },
                            modifier = Modifier.testTag("tab_summary_pdf")
                        )
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Market List Summary Box
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Market List Summary",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = "$selectedCount items ready",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }

                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = "Total Estimated Budget",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = "₦${currencyFormatter.format(totalBudget)}",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                                    color = Color(0xFF1B5E20)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Tab 0 Content: Find Best Vendor
                    if (selectedProcessTab == 0) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFE8F5E9),
                            border = BorderStroke(1.dp, Color(0xFFA5D6A7)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Default.PriceCheck,
                                    contentDescription = null,
                                    tint = Color(0xFF2E7D32),
                                    modifier = Modifier.size(24.dp)
                                )
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text(
                                        text = "Compare Local Nigerian Vendors",
                                        style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                        color = Color(0xFF2E7D32)
                                    )
                                    Text(
                                        text = "Search across verified markets in Lagos, Abuja, Ibadan & more. Distinguishes Complete Matches vs Partial Matches with direct dispatch delivery.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFF1B5E20)
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        Button(
                            onClick = {
                                showProcessSheet = false
                                onNavigateToMarketplace()
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp)
                                .testTag("find_best_vendor_price_button"),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                            enabled = shoppingList.isNotEmpty()
                        ) {
                            Icon(
                                imageVector = Icons.Default.Storefront,
                                contentDescription = null,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Find Best Vendor Price",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    } else {
                        // Tab 1 Content: Summary & Generate PDF
                        Text(
                            text = "Choose Fulfillment Method:",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(6.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf("Express Dispatch Delivery", "Market Stall Pickup").forEach { option ->
                                val isSelected = selectedFulfillmentOption == option
                                FilterChip(
                                    selected = isSelected,
                                    onClick = {
                                        selectedFulfillmentOption = option
                                        if (option.contains("Dispatch", ignoreCase = true)) {
                                            currentDispatchNumber = activeDispatchNumber ?: "DSP-LAG-${(10000..99999).random()}"
                                        }
                                    },
                                    label = {
                                        Text(
                                            text = option,
                                            fontSize = 11.sp,
                                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                        )
                                    },
                                    leadingIcon = {
                                        if (isSelected) {
                                            Icon(
                                                imageVector = if (option.contains("Dispatch", ignoreCase = true)) Icons.Default.LocalShipping else Icons.Default.Storefront,
                                                contentDescription = null,
                                                modifier = Modifier.size(14.dp)
                                            )
                                        }
                                    },
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }

                        // Dispatch Number Badge
                        if (selectedFulfillmentOption.contains("Dispatch", ignoreCase = true)) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFFF3E0),
                                border = BorderStroke(1.dp, Color(0xFFFFB74D)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("dispatch_number_badge")
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(
                                            imageVector = Icons.Default.LocalShipping,
                                            contentDescription = null,
                                            tint = Color(0xFFE65100),
                                            modifier = Modifier.size(20.dp)
                                        )
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Column {
                                            Text(
                                                text = "Assigned Dispatch Number",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = Color(0xFFE65100),
                                                fontWeight = FontWeight.SemiBold
                                            )
                                            Text(
                                                text = currentDispatchNumber,
                                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.ExtraBold),
                                                color = Color(0xFFBF360C)
                                            )
                                        }
                                    }
                                    Surface(
                                        shape = RoundedCornerShape(6.dp),
                                        color = Color(0xFFE65100)
                                    ) {
                                        Text(
                                            text = "LIVE DISPATCH",
                                            color = Color.White,
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black),
                                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                        )
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Option A: Proceed & Generate PDF
                        Button(
                            onClick = {
                                if (shoppingList.isEmpty()) {
                                    Toast.makeText(context, "No items in shopping list to export.", Toast.LENGTH_SHORT).show()
                                    return@Button
                                }

                                isGeneratingPdf = true

                                val itemsToExport = shoppingList
                                    .filter { selectedItemIds[it.id] == true }
                                    .map { item ->
                                        val localPrice = localPrices[item.id]?.toDoubleOrNull() ?: item.price
                                        item.copy(price = localPrice)
                                    }

                                val exportList = if (itemsToExport.isNotEmpty()) itemsToExport else shoppingList

                                val pdfResult = PdfExportService.generateShoppingListPdf(
                                    context = context,
                                    householdName = householdName,
                                    items = exportList
                                )

                                isGeneratingPdf = false

                                pdfResult.onSuccess { pdfFile ->
                                    Toast.makeText(context, "PDF generated successfully! Opening share...", Toast.LENGTH_SHORT).show()
                                    PdfExportService.shareOrOpenPdf(context, pdfFile)
                                }.onFailure { error ->
                                    Toast.makeText(context, "Failed to generate PDF: ${error.localizedMessage}", Toast.LENGTH_LONG).show()
                                }
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp)
                                .testTag("generate_pdf_button"),
                            shape = RoundedCornerShape(14.dp),
                            enabled = !isGeneratingPdf && shoppingList.isNotEmpty()
                        ) {
                            if (isGeneratingPdf) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(20.dp),
                                    strokeWidth = 2.dp,
                                    color = MaterialTheme.colorScheme.onPrimary
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("Generating PDF...", fontSize = 14.sp)
                            } else {
                                Icon(
                                    imageVector = Icons.Default.PictureAsPdf,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Proceed & Generate PDF",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))
                }
            }
        }
    }
}

private fun estimateDefaultNigerianPrice(itemName: String): Double {
    val lower = itemName.lowercase()
    return when {
        lower.contains("meat") || lower.contains("beef") -> 3500.0
        lower.contains("goat") -> 4500.0
        lower.contains("chicken") || lower.contains("turkey") -> 3000.0
        lower.contains("fish") || lower.contains("catfish") || lower.contains("titus") -> 2200.0
        lower.contains("snail") -> 4000.0
        lower.contains("yam") -> 2500.0
        lower.contains("plantain") -> 1200.0
        lower.contains("rice") -> 2800.0
        lower.contains("bean") -> 1500.0
        lower.contains("garri") || lower.contains("eba") -> 800.0
        lower.contains("egusi") -> 1000.0
        lower.contains("ogbono") -> 1500.0
        lower.contains("palm oil") || lower.contains("oil") -> 1400.0
        lower.contains("tomato") || lower.contains("pepper") || lower.contains("rodo") -> 800.0
        lower.contains("onion") -> 600.0
        lower.contains("spinach") || lower.contains("ugu") || lower.contains("leaf") || lower.contains("ewedu") -> 400.0
        lower.contains("crayfish") -> 700.0
        lower.contains("iru") || lower.contains("locust") -> 300.0
        lower.contains("egg") -> 1500.0
        lower.contains("garden egg") -> 500.0
        lower.contains("soy milk") || lower.contains("drink") || lower.contains("zobo") -> 600.0
        else -> 750.0
    }
}
