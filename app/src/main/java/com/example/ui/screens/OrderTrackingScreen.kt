package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.HourglassEmpty
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material.icons.filled.Warning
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
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.ui.theme.GlassCard
import com.example.ui.theme.GlassSurface
import com.example.data.model.ShoppingRequestEntity
import com.example.ui.viewmodel.AppScreen
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun OrderTrackingScreen(
    orders: List<ShoppingRequestEntity>,
    onNavigate: (AppScreen) -> Unit,
    onBack: () -> Unit,
    onUpdateOrderStatusDetailed: ((requestId: String, status: String, reason: String?, dName: String, dPhone: String, dRef: String) -> Unit)? = null,
    onSignOut: (() -> Unit)? = null
) {
    val context = LocalContext.current
    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }
    val timeFormatter = remember { SimpleDateFormat("MMM dd, yyyy • hh:mm a", Locale.getDefault()) }
    val shortTimeFormatter = remember { SimpleDateFormat("hh:mm a", Locale.getDefault()) }

    var dispatchingOrder by remember { mutableStateOf<ShoppingRequestEntity?>(null) }
    var isOwnBikeMode by remember { mutableStateOf(true) }
    var dispatchName by remember { mutableStateOf("") }
    var dispatchPhone by remember { mutableStateOf("") }
    var dispatchReference by remember { mutableStateOf("") }

    val openDispatchDialog: (ShoppingRequestEntity) -> Unit = { order ->
        dispatchingOrder = order
        val shortId = order.id.takeLast(6).uppercase()
        val vName = order.vendorBusinessName.ifBlank { "Store" }
        val vPhone = order.vendorPhone.ifBlank { "0801 234 5678" }

        if (order.dispatchName.isNotBlank() && order.dispatchName != "Ahmed Express Delivery") {
            dispatchName = order.dispatchName
            dispatchPhone = order.dispatchPhone.ifBlank { vPhone }
            dispatchReference = order.dispatchReference.ifBlank { "OWN-BIKE-$shortId" }
            isOwnBikeMode = order.dispatchReference.startsWith("OWN-") ||
                order.dispatchReference.startsWith("INHOUSE-") ||
                order.dispatchName.contains("In-House", ignoreCase = true) ||
                order.dispatchName.contains("Own Bike", ignoreCase = true)
        } else {
            // Default to vendor's own in-house rider
            isOwnBikeMode = true
            dispatchName = "$vName In-House Rider (Own Bike)"
            dispatchPhone = vPhone
            dispatchReference = "OWN-BIKE-$shortId"
        }
    }

    // Identify current active order (first non-completed, non-cancelled order, or latest order)
    val currentActiveOrderId = remember(orders) {
        orders.firstOrNull { it.status !in listOf("COMPLETED", "DELIVERED", "REJECTED", "CANCELLED") }?.id
            ?: orders.firstOrNull()?.id
    }

    // Only the current order is expanded by default; past/other orders are collapsed
    val expandedOrderMap = remember(orders) {
        mutableStateMapOf<String, Boolean>().apply {
            orders.forEach { order ->
                put(order.id, order.id == currentActiveOrderId)
            }
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent)
            .testTag("order_tracking_screen"),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 640.dp)
                .fillMaxSize()
        ) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Header
                item {
                    GlassCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("order_tracking_header_card"),
                        shape = RoundedCornerShape(22.dp),
                        containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.78f),
                        borderColor = Color.White.copy(alpha = 0.55f),
                        elevation = 4.dp,
                        contentPadding = PaddingValues(16.dp)
                    ) {
                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    IconButton(
                                        onClick = onBack,
                                        modifier = Modifier.testTag("order_tracking_back_btn")
                                    ) {
                                        Icon(
                                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                            contentDescription = "Back"
                                        )
                                    }
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Column {
                                        Text(
                                            text = "Order Tracking & History",
                                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = "Live status timeline for your market vendor orders",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }

                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = MaterialTheme.colorScheme.primaryContainer
                                    ) {
                                        Text(
                                            text = "${orders.size} Total",
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onPrimaryContainer
                                        )
                                    }

                                    if (onSignOut != null) {
                                        OutlinedButton(
                                            onClick = onSignOut,
                                            shape = RoundedCornerShape(10.dp),
                                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                            modifier = Modifier.testTag("order_tracking_sign_out_btn")
                                        ) {
                                            Icon(
                                                Icons.AutoMirrored.Filled.Logout,
                                                contentDescription = "Sign Out",
                                                tint = MaterialTheme.colorScheme.error,
                                                modifier = Modifier.size(13.dp)
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("Sign Out", fontSize = 11.sp, color = MaterialTheme.colorScheme.error)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                if (orders.isEmpty()) {
                    item {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("orders_empty_card"),
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                        ) {
                            Column(
                                modifier = Modifier.padding(32.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(
                                    imageVector = Icons.Default.ReceiptLong,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(48.dp)
                                )
                                Spacer(modifier = Modifier.height(12.dp))
                                Text(
                                    text = "No Orders Placed Yet",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "Send your weekly shopping list as a request to verified Nigerian market vendors to track preparation and dispatch.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Button(
                                    onClick = { onNavigate(AppScreen.SHOPPING_LIST) },
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Go to Shopping List")
                                }
                            }
                        }
                    }
                } else {
                    items(orders, key = { it.id }) { order ->
                        val shortId = order.id.takeLast(6).uppercase()
                        val isRejected = order.status == "REJECTED" || order.status == "CANCELLED"
                        val isCompleted = order.status == "COMPLETED" || order.status == "DELIVERED"
                        val isDelivery = order.fulfillmentType.equals("DISPATCH", ignoreCase = true) || order.fulfillmentType.equals("DELIVERY", ignoreCase = true)
                        val isCurrent = order.id == currentActiveOrderId
                        val isExpanded = expandedOrderMap[order.id] ?: isCurrent

                        val statusColor = when (order.status) {
                            "ACCEPTED" -> Color(0xFF1976D2)
                            "PREPARING" -> Color(0xFF0288D1)
                            "READY_FOR_PICKUP" -> Color(0xFF7B1FA2)
                            "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY" -> Color(0xFFE65100)
                            "COMPLETED", "DELIVERED" -> Color(0xFF2E7D32)
                            "REJECTED", "CANCELLED" -> Color(0xFFC62828)
                            else -> Color(0xFFE65100)
                        }

                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("order_card_$shortId"),
                            shape = RoundedCornerShape(18.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = if (isCurrent) MaterialTheme.colorScheme.surface else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)
                            ),
                            elevation = CardDefaults.cardElevation(if (isCurrent) 3.dp else 1.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                // Top row: Order ID, Current Badge, Status & Accordion Toggle
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { expandedOrderMap[order.id] = !isExpanded },
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text(
                                                text = "#ORD-$shortId",
                                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            if (isCurrent) {
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Surface(
                                                    shape = RoundedCornerShape(4.dp),
                                                    color = Color(0xFF1B5E20)
                                                ) {
                                                    Text(
                                                        text = "CURRENT ORDER",
                                                        color = Color.White,
                                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black),
                                                        modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                                                    )
                                                }
                                            } else if (order.isDemo) {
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
                                            }
                                        }
                                        Text(
                                            text = timeFormatter.format(Date(order.createdAt)),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }

                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = statusColor.copy(alpha = 0.15f)
                                        ) {
                                            Text(
                                                text = order.status.replace("_", " "),
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                                color = statusColor
                                            )
                                        }
                                        Spacer(modifier = Modifier.width(4.dp))
                                        IconButton(
                                            onClick = { expandedOrderMap[order.id] = !isExpanded },
                                            modifier = Modifier.size(32.dp)
                                        ) {
                                            Icon(
                                                imageVector = if (isExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                                                contentDescription = if (isExpanded) "Collapse" else "Expand",
                                                tint = MaterialTheme.colorScheme.primary
                                            )
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(10.dp))

                                // Vendor Name & Budget
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(
                                            imageVector = Icons.Default.Storefront,
                                            contentDescription = null,
                                            tint = MaterialTheme.colorScheme.primary,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = order.vendorBusinessName,
                                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                    }

                                    Text(
                                        text = "₦${currencyFormatter.format(order.totalEstimatedAmount)}",
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                                        color = Color(0xFF1B5E20)
                                    )
                                }

                                // Collapsed Summary Hint
                                if (!isExpanded) {
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable { expandedOrderMap[order.id] = true },
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = if (isDelivery) "Dispatch Delivery • ${order.dispatchReference.ifEmpty { "Pending ref" }}" else "Pickup • ${order.pickupLocation}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Text(
                                            text = "Tap to view timeline ▼",
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }

                                // Expanded Accordion Body
                                AnimatedVisibility(visible = isExpanded) {
                                    Column {
                                        Spacer(modifier = Modifier.height(8.dp))

                                        // Fulfillment Info
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Icon(
                                                imageVector = if (isDelivery) Icons.Default.LocalShipping else Icons.Default.LocationOn,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                                modifier = Modifier.size(14.dp)
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text(
                                                text = if (isDelivery) "Home Dispatch • ${order.deliveryAddress.ifEmpty { "Customer Address" }}" else "Market Stall Pickup • ${order.pickupLocation}",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }

                                        if (order.notes.isNotBlank()) {
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Surface(
                                                shape = RoundedCornerShape(8.dp),
                                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Text(
                                                    text = "Items requested: ${order.notes}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)
                                                )
                                            }
                                        }

                                        Spacer(modifier = Modifier.height(14.dp))
                                        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f))
                                        Spacer(modifier = Modifier.height(14.dp))

                                        // Status Timeline / Stepper
                                        Text(
                                            text = "Order Progress",
                                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Spacer(modifier = Modifier.height(10.dp))

                                if (isRejected) {
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFFFEBEE),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(12.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Warning,
                                                contentDescription = null,
                                                tint = Color(0xFFC62828),
                                                modifier = Modifier.size(20.dp)
                                            )
                                            Spacer(modifier = Modifier.width(8.dp))
                                            Column {
                                                Text(
                                                    text = "Request Declined by Vendor",
                                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                                    color = Color(0xFFC62828)
                                                )
                                                Text(
                                                    text = "Reason: ${order.rejectionReason ?: "Items out of stock or vendor unavailable"}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = Color(0xFFB71C1C)
                                                )
                                            }
                                        }
                                    }
                                } else {
                                    // 5-Step Stepper
                                    val step1Done = true // Submitted
                                    val step2Done = order.status in listOf("ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED")
                                    val step3Done = order.status in listOf("PREPARING", "READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED")
                                    val step4Done = order.status in listOf("READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED")
                                    val step5Done = isCompleted

                                    OrderTimelineStep(
                                        title = "Shopping Request Submitted",
                                        subtitle = "Awaiting vendor confirmation",
                                        time = shortTimeFormatter.format(Date(order.createdAt)),
                                        isDone = step1Done,
                                        isCurrent = order.status == "PENDING_VENDOR_ACCEPTANCE",
                                        icon = Icons.Default.ReceiptLong
                                    )

                                    OrderTimelineStep(
                                        title = "Vendor Confirmed & Accepted",
                                        subtitle = "${order.vendorBusinessName} confirmed order",
                                        time = if (order.acceptedAt > 0L) shortTimeFormatter.format(Date(order.acceptedAt)) else "",
                                        isDone = step2Done,
                                        isCurrent = order.status == "ACCEPTED",
                                        icon = Icons.Default.Check
                                    )

                                    OrderTimelineStep(
                                        title = "Packing & Preparing Foodstuff",
                                        subtitle = "Gathering fresh ingredients at the market",
                                        time = "",
                                        isDone = step3Done,
                                        isCurrent = order.status == "PREPARING",
                                        icon = Icons.Default.Restaurant
                                    )

                                    val isOwnBike = order.dispatchReference.startsWith("OWN-") ||
                                        order.dispatchReference.startsWith("INHOUSE-") ||
                                        order.dispatchName.contains("In-House", ignoreCase = true) ||
                                        order.dispatchName.contains("Own Bike", ignoreCase = true)

                                    OrderTimelineStep(
                                        title = if (isDelivery) {
                                            if (isOwnBike) "Out for Delivery (Store In-House Bike)" else "Out for Delivery"
                                        } else "Ready for Pickup",
                                        subtitle = if (isDelivery) {
                                            if (isOwnBike) {
                                                "Store Own Rider: ${order.dispatchName} • Ref: ${order.dispatchReference}"
                                            } else {
                                                "Dispatcher: ${order.dispatchName.ifEmpty { "Ahmed Express" }} • Ref: ${order.dispatchReference.ifEmpty { "DSP-$shortId" }}"
                                            }
                                        } else {
                                            "Collection at ${order.pickupLocation}"
                                        },
                                        time = if (order.readyAt > 0L) shortTimeFormatter.format(Date(order.readyAt)) else "",
                                        isDone = step4Done,
                                        isCurrent = order.status in listOf("READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY"),
                                        icon = if (isDelivery) Icons.Default.LocalShipping else Icons.Default.Storefront
                                    )

                                    OrderTimelineStep(
                                        title = "Order Completed",
                                        subtitle = "Handed over & finalized",
                                        time = if (order.completedAt > 0L) shortTimeFormatter.format(Date(order.completedAt)) else "",
                                        isDone = step5Done,
                                        isCurrent = order.status in listOf("COMPLETED", "DELIVERED"),
                                        icon = Icons.Default.CheckCircle,
                                        isLast = true
                                    )
                                }

                                // Interactive Contact / Action Buttons
                                val hasRiderCall = (order.status == "OUT_FOR_DELIVERY" || order.status == "READY_FOR_DISPATCH") && order.dispatchPhone.isNotBlank()
                                val hasVendorCall = order.vendorPhone.isNotBlank()

                                if (hasRiderCall || hasVendorCall) {
                                    Spacer(modifier = Modifier.height(14.dp))
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        if (hasRiderCall) {
                                            Button(
                                                onClick = {
                                                    val intent = Intent(Intent.ACTION_DIAL).apply {
                                                        data = Uri.parse("tel:${order.dispatchPhone}")
                                                    }
                                                    context.startActivity(intent)
                                                },
                                                modifier = Modifier.weight(1f),
                                                shape = RoundedCornerShape(10.dp),
                                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE65100))
                                            ) {
                                                Icon(Icons.Default.Phone, contentDescription = null, modifier = Modifier.size(15.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Call Rider (${order.dispatchPhone})", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            }
                                        }

                                        if (hasVendorCall && !isCompleted && !isRejected) {
                                            OutlinedButton(
                                                onClick = {
                                                    val intent = Intent(Intent.ACTION_DIAL).apply {
                                                        data = Uri.parse("tel:${order.vendorPhone}")
                                                    }
                                                    context.startActivity(intent)
                                                },
                                                modifier = if (hasRiderCall) Modifier.weight(1f) else Modifier.fillMaxWidth(),
                                                shape = RoundedCornerShape(10.dp)
                                            ) {
                                                Icon(Icons.Default.Phone, contentDescription = null, modifier = Modifier.size(15.dp))
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text("Call Vendor (${order.vendorPhone})", fontSize = 11.sp)
                                            }
                                        }
                                    }
                                }

                                if (onUpdateOrderStatusDetailed != null && !isCompleted && !isRejected && !order.fulfillmentType.equals("PICKUP", ignoreCase = true)) {
                                    Spacer(modifier = Modifier.height(10.dp))
                                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f))
                                    Spacer(modifier = Modifier.height(10.dp))

                                    val hasCustomRider = order.dispatchName.isNotBlank() && order.dispatchName != "Ahmed Express Delivery"
                                    val isOrderOwnBike = order.dispatchReference.startsWith("OWN-") ||
                                        order.dispatchReference.startsWith("INHOUSE-") ||
                                        order.dispatchName.contains("In-House", ignoreCase = true) ||
                                        order.dispatchName.contains("Own Bike", ignoreCase = true)

                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .background(
                                                if (isOrderOwnBike) Color(0xFFE8F5E9) else Color(0xFFFFF3E0),
                                                RoundedCornerShape(12.dp)
                                            )
                                            .border(
                                                1.dp,
                                                if (isOrderOwnBike) Color(0xFFA5D6A7) else Color(0xFFFFB74D),
                                                RoundedCornerShape(12.dp)
                                            )
                                            .padding(12.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                Icon(
                                                    imageVector = Icons.Default.LocalShipping,
                                                    contentDescription = null,
                                                    tint = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100),
                                                    modifier = Modifier.size(18.dp)
                                                )
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text(
                                                    text = if (isOrderOwnBike) "In-House Rider (Own Bike)" else "Express Delivery Dispatch",
                                                    style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                                    color = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100)
                                                )
                                            }

                                            if (order.status == "OUT_FOR_DELIVERY") {
                                                Surface(
                                                    shape = RoundedCornerShape(6.dp),
                                                    color = Color(0xFF2E7D32)
                                                ) {
                                                    Text(
                                                        text = "ON THE WAY",
                                                        color = Color.White,
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                                    )
                                                }
                                            }
                                        }

                                        Spacer(modifier = Modifier.height(6.dp))

                                        if (order.status == "OUT_FOR_DELIVERY" || hasCustomRider) {
                                            Text(
                                                text = "Assigned Rider: ${order.dispatchName.ifBlank { "Store Dispatch Rider" }}",
                                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            if (order.dispatchPhone.isNotBlank()) {
                                                Text(
                                                    text = "Phone: ${order.dispatchPhone}",
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                            if (order.dispatchReference.isNotBlank()) {
                                                Text(
                                                    text = "Waybill / Ref: ${order.dispatchReference}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        } else {
                                            Text(
                                                text = if (isOrderOwnBike) "Vendor will deliver using their own bike/rider. No 3rd-party courier used."
                                                else "Assign dispatch rider or send out with vendor's own motorcycle/courier partner.",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }

                                        Spacer(modifier = Modifier.height(8.dp))

                                        Button(
                                            onClick = { openDispatchDialog(order) },
                                            modifier = Modifier.fillMaxWidth().testTag("assign_dispatch_rider_tracking_btn"),
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = if (isOrderOwnBike) Color(0xFF2E7D32) else Color(0xFFE65100)
                                            ),
                                            shape = RoundedCornerShape(10.dp)
                                        ) {
                                            Icon(Icons.Default.LocalShipping, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text(
                                                text = if (order.status == "OUT_FOR_DELIVERY") "Reassign Rider / Change Waybill 🛵"
                                                else if (isOrderOwnBike) "Send Out with Own Rider 🛵"
                                                else "Assign Dispatch Rider & Send Out 🛵",
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 12.sp
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

        // Dispatch Assignment Dialog for Express Delivery
        if (dispatchingOrder != null) {
            val order = dispatchingOrder!!
            val shortId = order.id.takeLast(6).uppercase()
            val vendorStoreName = order.vendorBusinessName.ifBlank { "Store" }
            val vendorContactPhone = order.vendorPhone.ifBlank { "0801 234 5678" }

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

            Dialog(onDismissRequest = { dispatchingOrder = null }) {
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(8.dp)
                        .testTag("tracking_dispatch_dialog")
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(20.dp)
                    ) {
                        Text(
                            text = "Assign Dispatch & Send Out",
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "Order #ORD-$shortId • ${order.householdName.ifBlank { "Customer" }}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Spacer(modifier = Modifier.height(14.dp))

                        Text(
                            text = "Fulfillment Logistics Mode:",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface
                        )

                        Spacer(modifier = Modifier.height(6.dp))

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
                                label = { Text("🏍️ Own Bike / Rider", fontSize = 12.sp, fontWeight = if (isOwnBikeMode) FontWeight.Bold else FontWeight.Normal) },
                                modifier = Modifier.weight(1f).testTag("mode_own_bike_chip")
                            )

                            FilterChip(
                                selected = !isOwnBikeMode,
                                onClick = {
                                    isOwnBikeMode = false
                                    dispatchName = "Babatunde Alabi (Gokada)"
                                    dispatchPhone = "0803 456 7891"
                                    dispatchReference = "GOK-$shortId"
                                },
                                label = { Text("🚚 Courier Partner", fontSize = 12.sp, fontWeight = if (!isOwnBikeMode) FontWeight.Bold else FontWeight.Normal) },
                                modifier = Modifier.weight(1f).testTag("mode_courier_chip")
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        if (isOwnBikeMode) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFE8F5E9),
                                border = BorderStroke(1.dp, Color(0xFFA5D6A7)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(10.dp)) {
                                    Text(
                                        text = "✅ In-House Delivery (Vendor's Own Motorcycle)",
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = Color(0xFF2E7D32)
                                    )
                                    Text(
                                        text = "No courier commission. Store's own staff or personal bike completes the delivery.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFF1B5E20),
                                        fontSize = 11.sp
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            Text(
                                text = "Quick In-House Presets:",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Spacer(modifier = Modifier.height(4.dp))

                            LazyRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                items(ownRiderPresets) { (label, rName, rPhone) ->
                                    val isSelected = dispatchName == rName
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (isSelected) Color(0xFFC8E6C9) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                        border = BorderStroke(1.dp, if (isSelected) Color(0xFF2E7D32) else Color.Transparent),
                                        modifier = Modifier.clickable {
                                            dispatchName = rName
                                            dispatchPhone = rPhone
                                            dispatchReference = if (label.contains("Staff")) "INHOUSE-$shortId" else "OWN-BIKE-$shortId"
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
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFFF3E0),
                                border = BorderStroke(1.dp, Color(0xFFFFB74D)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(10.dp)) {
                                    Text(
                                        text = "🚚 3rd-Party Courier Partner",
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = Color(0xFFE65100)
                                    )
                                    Text(
                                        text = "Dispatched via logistics partner with waybill tracking number.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFFBF360C),
                                        fontSize = 11.sp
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
                                    onUpdateOrderStatusDetailed?.invoke(
                                        order.id,
                                        "OUT_FOR_DELIVERY",
                                        null,
                                        finalRider,
                                        finalPhone,
                                        finalRef
                                    )
                                    val message = if (isOwnBikeMode) {
                                        "Order sent out with in-house rider ($finalRider)! 🛵"
                                    } else {
                                        "Order sent out with courier ($finalRider)! 🛵"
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
    }
}

@Composable
private fun OrderTimelineStep(
    title: String,
    subtitle: String,
    time: String,
    isDone: Boolean,
    isCurrent: Boolean,
    icon: ImageVector,
    isLast: Boolean = false
) {
    val activeColor = when {
        isCurrent -> MaterialTheme.colorScheme.primary
        isDone -> Color(0xFF2E7D32)
        else -> MaterialTheme.colorScheme.outlineVariant
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                modifier = Modifier
                    .size(26.dp)
                    .clip(CircleShape)
                    .background(
                        if (isDone || isCurrent) activeColor else MaterialTheme.colorScheme.surfaceVariant
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isDone && !isCurrent) Icons.Default.Check else icon,
                    contentDescription = null,
                    tint = if (isDone || isCurrent) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(14.dp)
                )
            }

            if (!isLast) {
                Box(
                    modifier = Modifier
                        .width(2.dp)
                        .height(28.dp)
                        .background(if (isDone) Color(0xFF2E7D32) else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f))
                )
            }
        }

        Spacer(modifier = Modifier.width(12.dp))

        Column(modifier = Modifier.weight(1f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontWeight = if (isCurrent) FontWeight.Bold else if (isDone) FontWeight.SemiBold else FontWeight.Normal
                    ),
                    color = if (isCurrent) MaterialTheme.colorScheme.primary else if (isDone) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (time.isNotBlank()) {
                    Text(
                        text = time,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            if (subtitle.isNotBlank()) {
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 11.sp
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
        }
    }
}
