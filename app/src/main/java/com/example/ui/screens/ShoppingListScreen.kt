package com.example.ui.screens

import android.widget.Toast
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.PriceCheck
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.ShoppingListItemEntity
import com.example.service.PdfExportService
import java.text.NumberFormat
import java.util.Locale

@Composable
fun ShoppingListScreen(
    shoppingList: List<ShoppingListItemEntity>,
    householdName: String = "Nigerian Household",
    onToggleItem: (ShoppingListItemEntity) -> Unit,
    onUpdatePrice: (id: String, price: Double) -> Unit,
    onAddItem: (name: String, category: String, quantity: String) -> Unit,
    onDeleteItem: (String) -> Unit
) {
    val context = LocalContext.current
    var newItemName by remember { mutableStateOf("") }
    var newItemQuantity by remember { mutableStateOf("") }
    var newItemPrice by remember { mutableStateOf("") }
    var isAddingItem by remember { mutableStateOf(false) }
    var isGeneratingPdf by remember { mutableStateOf(false) }

    // Map of locally edited prices to make inputs responsive and smooth
    val localPrices = remember(shoppingList) {
        val map = mutableStateMapOf<String, String>()
        shoppingList.forEach { item ->
            if (item.price > 0.0) {
                map[item.id] = if (item.price % 1.0 == 0.0) item.price.toInt().toString() else item.price.toString()
            }
        }
        map
    }

    // Set of item IDs selected to be bought (defaults to items that are not marked as already purchased)
    val selectedItemIds = remember(shoppingList) {
        val set = mutableStateMapOf<String, Boolean>()
        shoppingList.forEach { item ->
            set[item.id] = !item.isPurchased
        }
        set
    }

    // Calculate total estimated budget from selected items
    val totalBudget = shoppingList
        .filter { selectedItemIds[it.id] == true }
        .sumOf { item ->
            val entered = localPrices[item.id]?.toDoubleOrNull()
            entered ?: item.price
        }

    val selectedCount = shoppingList.count { selectedItemIds[it.id] == true }
    val purchasedCount = shoppingList.count { it.isPurchased }
    val totalCount = shoppingList.size
    val progress = if (totalCount > 0) purchasedCount.toFloat() / totalCount.toFloat() else 0f

    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }

    // Group items by category
    val groupedItems = shoppingList.groupBy { it.category }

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
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(16.dp),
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

                            // Auto-Estimate Market Prices Button
                            OutlinedButton(
                                onClick = {
                                    shoppingList.forEach { item ->
                                        val estimated = estimateDefaultNigerianPrice(item.itemName)
                                        localPrices[item.id] = estimated.toInt().toString()
                                        onUpdatePrice(item.id, estimated)
                                    }
                                    Toast.makeText(context, "Market standard prices applied!", Toast.LENGTH_SHORT).show()
                                },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(vertical = 4.dp)
                            ) {
                                Icon(Icons.Default.PriceCheck, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Auto-Estimate Nigerian Market Prices", fontSize = 12.sp)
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

                item {
                    Spacer(modifier = Modifier.height(20.dp))
                }
            }

            // Bottom Sticky "Proceed: Generate PDF Shopping List" Container
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("generate_pdf_container"),
                shadowElevation = 12.dp,
                color = MaterialTheme.colorScheme.surface,
                tonalElevation = 4.dp
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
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
                                text = "$selectedCount items selected",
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

                    Spacer(modifier = Modifier.height(10.dp))

                    // The user's requested Next Button: Proceed & Generate PDF File
                    Button(
                        onClick = {
                            if (shoppingList.isEmpty()) {
                                Toast.makeText(context, "No items in shopping list to export.", Toast.LENGTH_SHORT).show()
                                return@Button
                            }

                            isGeneratingPdf = true

                            // Prepare items with their latest prices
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
                            .height(52.dp)
                            .testTag("generate_pdf_button"),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                        enabled = !isGeneratingPdf && shoppingList.isNotEmpty()
                    ) {
                        if (isGeneratingPdf) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                color = Color.White,
                                strokeWidth = 2.dp
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Generating PDF...")
                        } else {
                            Icon(
                                imageVector = Icons.Default.PictureAsPdf,
                                contentDescription = null,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Proceed & Generate PDF Shopping List",
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                            )
                        }
                    }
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
