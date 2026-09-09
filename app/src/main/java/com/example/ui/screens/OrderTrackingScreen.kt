package com.example.ui.screens

import android.content.Intent
import android.net.Uri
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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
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
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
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
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val currencyFormatter = remember { NumberFormat.getNumberInstance(Locale.US) }
    val timeFormatter = remember { SimpleDateFormat("MMM dd, yyyy • hh:mm a", Locale.getDefault()) }
    val shortTimeFormatter = remember { SimpleDateFormat("hh:mm a", Locale.getDefault()) }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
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
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("order_tracking_header_card"),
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
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            elevation = CardDefaults.cardElevation(3.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                // Top row: Order ID & Status Badge
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text(
                                                text = "#ORD-$shortId",
                                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            if (order.isDemo) {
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

                                Spacer(modifier = Modifier.height(6.dp))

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

                                    OrderTimelineStep(
                                        title = if (isDelivery) "Out for Delivery" else "Ready for Pickup",
                                        subtitle = if (isDelivery) {
                                            "Dispatcher: ${order.dispatchName.ifEmpty { "Ahmed Express" }} • Ref: ${order.dispatchReference.ifEmpty { "DSP-$shortId" }}"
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
