package com.example.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

@Entity(tableName = "vendors")
data class VendorEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val userId: String,
    val businessName: String,
    val contactName: String,
    val phone: String,
    val email: String,
    val address: String,
    val marketHub: String = "Demo Market Hub",
    val city: String = "Lagos",
    val state: String = "Lagos",
    val pickupAvailable: Boolean = true,
    val dispatchAvailable: Boolean = true,
    val description: String = "",
    val specialties: String = "Grains, Tubers, Seafood, Palm Oil & Fresh Nigerian Foodstuff",
    val isVerified: Boolean = true,
    val status: String = "ACTIVE", // PENDING, ACTIVE, SUSPENDED, REJECTED
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "vendor_inventory")
data class VendorInventoryEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val vendorId: String,
    val productName: String,
    val category: String, // Grains & Tubers, Vegetables & Peppers, Proteins, Spices & Aromatics, Oils & Condiments, Other
    val unit: String = "kg", // kg, tuber, bunch, basket, bottle, cup, portion, pack
    val price: Double,
    val stockQuantity: Int = 50,
    val minimumOrderQuantity: Int = 1,
    val available: Boolean = true,
    val description: String = "",
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "shopping_requests")
data class ShoppingRequestEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val userId: String,
    val householdName: String,
    val vendorId: String,
    val vendorBusinessName: String,
    val totalEstimatedAmount: Double,
    val fulfillmentType: String = "PICKUP", // PICKUP or DISPATCH
    val deliveryAddress: String = "",
    val customerPhone: String = "",
    val notes: String = "",
    val status: String = "PENDING_VENDOR_ACCEPTANCE", // PENDING_VENDOR_ACCEPTANCE, ACCEPTED, PREPARING, READY_FOR_PICKUP, READY_FOR_DISPATCH, OUT_FOR_DELIVERY, DELIVERED, COMPLETED, REJECTED, CANCELLED
    val rejectionReason: String? = null,
    val vendorPhone: String = "08000000001",
    val pickupLocation: String = "Demo Market, Lagos",
    val dispatchName: String = "",
    val dispatchPhone: String = "",
    val dispatchReference: String = "",
    val finalTotal: Double = 0.0,
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val acceptedAt: Long = 0L,
    val readyAt: Long = 0L,
    val completedAt: Long = 0L
)

@Entity(tableName = "shopping_request_items")
data class ShoppingRequestItemEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val requestId: String,
    val productName: String,
    val category: String,
    val quantityRequested: String,
    val unitPriceAtRequest: Double, // Snapshot at request time
    val totalPrice: Double,
    val isAvailableAtVendor: Boolean = true,
    val isDemo: Boolean = false
)

@Entity(tableName = "notifications")
data class NotificationEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val userId: String,
    val type: String = "ORDER_STATUS", // ORDER_STATUS, REQUEST, PRICE_ALERT, SYSTEM
    val title: String,
    val message: String,
    val relatedOrderId: String? = null,
    val vendorName: String? = null,
    val vendorPhone: String? = null,
    val pickupLocation: String? = null,
    val dispatchName: String? = null,
    val dispatchPhone: String? = null,
    val dispatchReference: String? = null,
    val orderStatus: String? = null,
    val isRead: Boolean = false,
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)

object DemoVendorData {
    const val DEMO_PASSWORD = "DemoVendor@12345"

    // 1. Kola Fresh Foods — Lowest Complete Price
    const val DEMO_VENDOR_1_ID = "VENDOR-DEMO-001"
    const val DEMO_USER_1_ID = "USER-DEMO-VENDOR-001"
    val DEMO_VENDOR_1 = VendorEntity(
        id = DEMO_VENDOR_1_ID,
        userId = DEMO_USER_1_ID,
        businessName = "Kola Fresh Foods — DEMO",
        contactName = "Kola Ibrahim",
        phone = "08000000001",
        email = "vendor1.demo@nigeriansmartmealplanner.local",
        address = "Demo Market, Lagos",
        marketHub = "Demo Market",
        city = "Lagos",
        state = "Lagos",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Fresh Nigerian foodstuff with best complete market prices. Grade A produce guaranteed.",
        specialties = "Grains, Tubers, Seafood, Palm Oil & Fresh Nigerian Foodstuff",
        status = "ACTIVE",
        isDemo = true
    )

    // 2. Mama Aisha Supermarket — Expensive Complete Vendor
    const val DEMO_VENDOR_2_ID = "VENDOR-DEMO-002"
    const val DEMO_USER_2_ID = "USER-DEMO-VENDOR-002"
    val DEMO_VENDOR_2 = VendorEntity(
        id = DEMO_VENDOR_2_ID,
        userId = DEMO_USER_2_ID,
        businessName = "Mama Aisha Supermarket — DEMO",
        contactName = "Mama Aisha",
        phone = "08000000002",
        email = "vendor2.demo@nigeriansmartmealplanner.local",
        address = "Ikeja Demo Market, Lagos",
        marketHub = "Ikeja Demo Market",
        city = "Lagos",
        state = "Lagos",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Premium supermarket stocking all fresh Nigerian foodstuff at standard supermarket retail prices.",
        specialties = "Grains, Tubers, Poultry, Condiments & Fresh Produce",
        status = "ACTIVE",
        isDemo = true
    )

    // 3. Budget Basket Foods — Cheapest Partial Match
    const val DEMO_VENDOR_3_ID = "VENDOR-DEMO-003"
    const val DEMO_USER_3_ID = "USER-DEMO-VENDOR-003"
    val DEMO_VENDOR_3 = VendorEntity(
        id = DEMO_VENDOR_3_ID,
        userId = DEMO_USER_3_ID,
        businessName = "Budget Basket Foods — DEMO",
        contactName = "Chidi Okafor",
        phone = "08000000003",
        email = "vendor3.demo@nigeriansmartmealplanner.local",
        address = "Mile 12 Demo Market, Lagos",
        marketHub = "Mile 12 Demo Market",
        city = "Lagos",
        state = "Lagos",
        pickupAvailable = true,
        dispatchAvailable = false,
        description = "Discount stall for bulk grains and tubers. Meat and fresh soup ingredients unavailable.",
        specialties = "Discount Grains & Bulk Tubers",
        status = "ACTIVE",
        isDemo = true
    )

    // 4. Lagos Family Foods — Best Match / Nearest
    const val DEMO_VENDOR_4_ID = "VENDOR-DEMO-004"
    const val DEMO_USER_4_ID = "USER-DEMO-VENDOR-004"
    val DEMO_VENDOR_4 = VendorEntity(
        id = DEMO_VENDOR_4_ID,
        userId = DEMO_USER_4_ID,
        businessName = "Lagos Family Foods — DEMO",
        contactName = "Bisi Adeleke",
        phone = "08000000004",
        email = "vendor4.demo@nigeriansmartmealplanner.local",
        address = "Victoria Island Demo Market, Lagos",
        marketHub = "Victoria Island Demo Market",
        city = "Lagos",
        state = "Lagos",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Neighborhood family food store offering swift pickup and quick express dispatch in under 30 mins.",
        specialties = "Full Pantry Foodstuff, Seafood, Poultry & Tubers",
        status = "ACTIVE",
        isDemo = true
    )

    // 5. Naija Choice Store — Limited Inventory
    const val DEMO_VENDOR_5_ID = "VENDOR-DEMO-005"
    const val DEMO_USER_5_ID = "USER-DEMO-VENDOR-005"
    val DEMO_VENDOR_5 = VendorEntity(
        id = DEMO_VENDOR_5_ID,
        userId = DEMO_USER_5_ID,
        businessName = "Naija Choice Store — DEMO",
        contactName = "Emeka Nwosu",
        phone = "08000000005",
        email = "vendor5.demo@nigeriansmartmealplanner.local",
        address = "Surulere Demo Market, Lagos",
        marketHub = "Surulere Demo Market",
        city = "Lagos",
        state = "Lagos",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Select foodstuff store carrying core staples, select seasonings, and popular poultry cuts.",
        specialties = "Core Staples, Peppers & Essential Oils",
        status = "ACTIVE",
        isDemo = true
    )

    // 6. Wuse Modern Market Foods — Abuja (FCT)
    const val DEMO_VENDOR_6_ID = "VENDOR-DEMO-006"
    const val DEMO_USER_6_ID = "USER-DEMO-VENDOR-006"
    val DEMO_VENDOR_6 = VendorEntity(
        id = DEMO_VENDOR_6_ID,
        userId = DEMO_USER_6_ID,
        businessName = "Wuse Modern Market Foods — DEMO",
        contactName = "Hadiza Bello",
        phone = "08000000006",
        email = "vendor6.demo@nigeriansmartmealplanner.local",
        address = "Wuse Market, Zone 5",
        marketHub = "Wuse Market",
        city = "Abuja",
        state = "Abuja (FCT)",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Prime fresh food supply hub in Abuja catering to household staples and northern delicacies.",
        specialties = "Grains, Meat, Vegetables & Tubers",
        status = "ACTIVE",
        isDemo = true
    )

    // 7. Bodija Farm Fresh — Oyo (Ibadan)
    const val DEMO_VENDOR_7_ID = "VENDOR-DEMO-007"
    const val DEMO_USER_7_ID = "USER-DEMO-VENDOR-007"
    val DEMO_VENDOR_7 = VendorEntity(
        id = DEMO_VENDOR_7_ID,
        userId = DEMO_USER_7_ID,
        businessName = "Bodija Farm Fresh — DEMO",
        contactName = "Adekunle Alao",
        phone = "08000000007",
        email = "vendor7.demo@nigeriansmartmealplanner.local",
        address = "Bodija International Market",
        marketHub = "Bodija Market",
        city = "Ibadan",
        state = "Oyo",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Direct farmgate foodstuff wholesale and retail from Bodija Market, Ibadan.",
        specialties = "Yams, Grains, Plantains, Peppers & Palm Oil",
        status = "ACTIVE",
        isDemo = true
    )

    // 8. Oil Mill Direct Supplies — Rivers (Port Harcourt)
    const val DEMO_VENDOR_8_ID = "VENDOR-DEMO-008"
    const val DEMO_USER_8_ID = "USER-DEMO-VENDOR-008"
    val DEMO_VENDOR_8 = VendorEntity(
        id = DEMO_VENDOR_8_ID,
        userId = DEMO_USER_8_ID,
        businessName = "Oil Mill Direct Supplies — DEMO",
        contactName = "Tonye Briggs",
        phone = "08000000008",
        email = "vendor8.demo@nigeriansmartmealplanner.local",
        address = "Oil Mill Market, Aba Road",
        marketHub = "Oil Mill Market",
        city = "Port Harcourt",
        state = "Rivers",
        pickupAvailable = true,
        dispatchAvailable = true,
        description = "Seafood, fresh plantain, native spices and garden produce from Port Harcourt.",
        specialties = "Seafood, Fresh Vegetables, Plantain & Palm Oil",
        status = "ACTIVE",
        isDemo = true
    )

    val ALL_DEMO_VENDORS = listOf(
        DEMO_VENDOR_1,
        DEMO_VENDOR_2,
        DEMO_VENDOR_3,
        DEMO_VENDOR_4,
        DEMO_VENDOR_5,
        DEMO_VENDOR_6,
        DEMO_VENDOR_7,
        DEMO_VENDOR_8
    )

    // Backward compatibility aliases
    const val DEMO_VENDOR_ID = DEMO_VENDOR_1_ID
    const val DEMO_USER_ID = DEMO_USER_1_ID
    val DEMO_VENDOR = DEMO_VENDOR_1

    fun getInitialDemoInventory(): List<VendorInventoryEntity> {
        val allItems = mutableListOf<VendorInventoryEntity>()

        // 1. Kola Fresh Foods Inventory (Lowest Complete Price)
        val v1Items = listOf(
            Triple("Rice", "Grains & Tubers", Pair("bag", 28000.0)),
            Triple("Beans", "Grains & Tubers", Pair("10kg", 18000.0)),
            Triple("Garri", "Grains & Tubers", Pair("bag", 12000.0)),
            Triple("Yam", "Grains & Tubers", Pair("tuber", 15000.0)),
            Triple("Plantain", "Grains & Tubers", Pair("bunch", 8000.0)),
            Triple("Tomatoes", "Vegetables & Peppers", Pair("basket", 7000.0)),
            Triple("Pepper", "Vegetables & Peppers", Pair("basket", 4000.0)),
            Triple("Onions", "Vegetables & Peppers", Pair("bag", 5000.0)),
            Triple("Palm Oil", "Oils & Condiments", Pair("bottle", 9000.0)),
            Triple("Vegetable Oil", "Oils & Condiments", Pair("bottle", 10000.0)),
            Triple("Chicken", "Proteins", Pair("kg", 8000.0)),
            Triple("Beef", "Proteins", Pair("kg", 7000.0)),
            Triple("Goat Meat", "Proteins", Pair("kg", 8000.0)),
            Triple("Catfish", "Proteins", Pair("kg", 7500.0)),
            Triple("Mackerel", "Proteins", Pair("kg", 6500.0)),
            Triple("Egg", "Proteins", Pair("crate", 6000.0)),
            Triple("Crayfish", "Spices & Aromatics", Pair("cup", 4000.0)),
            Triple("Egusi", "Grains & Tubers", Pair("cup", 6000.0)),
            Triple("Ogbono", "Grains & Tubers", Pair("cup", 7000.0)),
            Triple("Okro", "Vegetables & Peppers", Pair("portion", 3000.0)),
            Triple("Ewedu", "Vegetables & Greens", Pair("bunch", 2500.0)),
            Triple("Bitter Leaf", "Vegetables & Greens", Pair("bunch", 3000.0)),
            Triple("Semovita", "Grains & Tubers", Pair("pack", 6000.0)),
            Triple("Wheat", "Grains & Tubers", Pair("pack", 6500.0)),
            Triple("Stockfish", "Proteins", Pair("portion", 5000.0)),
            Triple("Ponmo", "Proteins", Pair("portion", 2500.0))
        )
        v1Items.forEachIndexed { i, itm ->
            allItems.add(
                VendorInventoryEntity(
                    id = "DEMO-INV-V1-${i + 1}",
                    vendorId = DEMO_VENDOR_1_ID,
                    productName = itm.first,
                    category = itm.second,
                    unit = itm.third.first,
                    price = itm.third.second,
                    stockQuantity = 50,
                    minimumOrderQuantity = 1,
                    available = true,
                    description = "Grade A Nigerian ${itm.first} - direct from source.",
                    isDemo = true
                )
            )
        }

        // 2. Mama Aisha Supermarket Inventory (Expensive Complete Vendor)
        val v2Items = listOf(
            Triple("Rice", "Grains & Tubers", Pair("bag", 32000.0)),
            Triple("Beans", "Grains & Tubers", Pair("10kg", 21000.0)),
            Triple("Garri", "Grains & Tubers", Pair("bag", 14000.0)),
            Triple("Yam", "Grains & Tubers", Pair("tuber", 18000.0)),
            Triple("Plantain", "Grains & Tubers", Pair("bunch", 10000.0)),
            Triple("Tomatoes", "Vegetables & Peppers", Pair("basket", 9000.0)),
            Triple("Pepper", "Vegetables & Peppers", Pair("basket", 5000.0)),
            Triple("Onions", "Vegetables & Peppers", Pair("bag", 6000.0)),
            Triple("Palm Oil", "Oils & Condiments", Pair("bottle", 11000.0)),
            Triple("Vegetable Oil", "Oils & Condiments", Pair("bottle", 12000.0)),
            Triple("Chicken", "Proteins", Pair("kg", 9500.0)),
            Triple("Beef", "Proteins", Pair("kg", 8500.0)),
            Triple("Goat Meat", "Proteins", Pair("kg", 10000.0)),
            Triple("Catfish", "Proteins", Pair("kg", 9000.0)),
            Triple("Mackerel", "Proteins", Pair("kg", 7500.0)),
            Triple("Egg", "Proteins", Pair("crate", 7000.0)),
            Triple("Crayfish", "Spices & Aromatics", Pair("cup", 5000.0)),
            Triple("Egusi", "Grains & Tubers", Pair("cup", 7500.0)),
            Triple("Ogbono", "Grains & Tubers", Pair("cup", 8500.0)),
            Triple("Okro", "Vegetables & Peppers", Pair("portion", 3800.0)),
            Triple("Ewedu", "Vegetables & Greens", Pair("bunch", 3000.0)),
            Triple("Bitter Leaf", "Vegetables & Greens", Pair("bunch", 3800.0)),
            Triple("Semovita", "Grains & Tubers", Pair("pack", 7500.0)),
            Triple("Wheat", "Grains & Tubers", Pair("pack", 8000.0)),
            Triple("Stockfish", "Proteins", Pair("portion", 6500.0)),
            Triple("Ponmo", "Proteins", Pair("portion", 3500.0))
        )
        v2Items.forEachIndexed { i, itm ->
            allItems.add(
                VendorInventoryEntity(
                    id = "DEMO-INV-V2-${i + 1}",
                    vendorId = DEMO_VENDOR_2_ID,
                    productName = itm.first,
                    category = itm.second,
                    unit = itm.third.first,
                    price = itm.third.second,
                    stockQuantity = 40,
                    minimumOrderQuantity = 1,
                    available = true,
                    description = "Premium packaged ${itm.first} from Mama Aisha Supermarket.",
                    isDemo = true
                )
            )
        }

        // 3. Budget Basket Foods Inventory (Cheapest Partial Match)
        // Deliberately cheap on grains/veg, but missing Chicken, Beef, Palm Oil, Egusi, Ogbono, etc.
        val v3Items = listOf(
            Triple("Rice", "Grains & Tubers", Pair("bag", 20000.0)),
            Triple("Beans", "Grains & Tubers", Pair("10kg", 11000.0)),
            Triple("Garri", "Grains & Tubers", Pair("bag", 8000.0)),
            Triple("Tomatoes", "Vegetables & Peppers", Pair("basket", 4000.0)),
            Triple("Onions", "Vegetables & Peppers", Pair("bag", 3000.0)),
            Triple("Pepper", "Vegetables & Peppers", Pair("basket", 2500.0)),
            Triple("Plantain", "Grains & Tubers", Pair("bunch", 6000.0)),
            Triple("Yam", "Grains & Tubers", Pair("tuber", 12000.0)),
            // Deliberately marked unavailable or missing to enforce partial match
            Triple("Chicken", "Proteins", Pair("kg", 0.0)), // marked unavailable below
            Triple("Beef", "Proteins", Pair("kg", 0.0)),
            Triple("Palm Oil", "Oils & Condiments", Pair("bottle", 0.0)),
            Triple("Egusi", "Grains & Tubers", Pair("cup", 0.0)),
            Triple("Ogbono", "Grains & Tubers", Pair("cup", 0.0))
        )
        v3Items.forEachIndexed { i, itm ->
            val isAvail = itm.third.second > 0.0
            allItems.add(
                VendorInventoryEntity(
                    id = "DEMO-INV-V3-${i + 1}",
                    vendorId = DEMO_VENDOR_3_ID,
                    productName = itm.first,
                    category = itm.second,
                    unit = itm.third.first,
                    price = if (isAvail) itm.third.second else 1.0,
                    stockQuantity = if (isAvail) 60 else 0,
                    minimumOrderQuantity = 1,
                    available = isAvail,
                    description = if (isAvail) "Discount bulk ${itm.first}." else "Currently out of stock.",
                    isDemo = true
                )
            )
        }

        // 4. Lagos Family Foods Inventory (Best Match / Nearest - 1.2km)
        val v4Items = listOf(
            Triple("Rice", "Grains & Tubers", Pair("bag", 29500.0)),
            Triple("Beans", "Grains & Tubers", Pair("10kg", 19000.0)),
            Triple("Garri", "Grains & Tubers", Pair("bag", 13000.0)),
            Triple("Yam", "Grains & Tubers", Pair("tuber", 16000.0)),
            Triple("Plantain", "Grains & Tubers", Pair("bunch", 9000.0)),
            Triple("Tomatoes", "Vegetables & Peppers", Pair("basket", 8000.0)),
            Triple("Pepper", "Vegetables & Peppers", Pair("basket", 4500.0)),
            Triple("Onions", "Vegetables & Peppers", Pair("bag", 5500.0)),
            Triple("Palm Oil", "Oils & Condiments", Pair("bottle", 10000.0)),
            Triple("Vegetable Oil", "Oils & Condiments", Pair("bottle", 11000.0)),
            Triple("Chicken", "Proteins", Pair("kg", 8800.0)),
            Triple("Beef", "Proteins", Pair("kg", 7800.0)),
            Triple("Goat Meat", "Proteins", Pair("kg", 9000.0)),
            Triple("Catfish", "Proteins", Pair("kg", 8000.0)),
            Triple("Mackerel", "Proteins", Pair("kg", 7000.0)),
            Triple("Egg", "Proteins", Pair("crate", 6500.0)),
            Triple("Crayfish", "Spices & Aromatics", Pair("cup", 4500.0)),
            Triple("Egusi", "Grains & Tubers", Pair("cup", 6800.0)),
            Triple("Ogbono", "Grains & Tubers", Pair("cup", 7800.0)),
            Triple("Okro", "Vegetables & Peppers", Pair("portion", 3400.0)),
            Triple("Ewedu", "Vegetables & Greens", Pair("bunch", 2800.0)),
            Triple("Bitter Leaf", "Vegetables & Greens", Pair("bunch", 3400.0)),
            Triple("Semovita", "Grains & Tubers", Pair("pack", 6800.0)),
            Triple("Wheat", "Grains & Tubers", Pair("pack", 7200.0))
        )
        v4Items.forEachIndexed { i, itm ->
            allItems.add(
                VendorInventoryEntity(
                    id = "DEMO-INV-V4-${i + 1}",
                    vendorId = DEMO_VENDOR_4_ID,
                    productName = itm.first,
                    category = itm.second,
                    unit = itm.third.first,
                    price = itm.third.second,
                    stockQuantity = 45,
                    minimumOrderQuantity = 1,
                    available = true,
                    description = "Freshly stocked ${itm.first} from Lagos Family Foods - fast dispatch available.",
                    isDemo = true
                )
            )
        }

        // 5. Naija Choice Store Inventory (Limited Inventory 50-70%)
        val v5Items = listOf(
            Triple("Rice", "Grains & Tubers", Pair("bag", 30000.0)),
            Triple("Beans", "Grains & Tubers", Pair("10kg", 19500.0)),
            Triple("Garri", "Grains & Tubers", Pair("bag", 13500.0)),
            Triple("Yam", "Grains & Tubers", Pair("tuber", 16500.0)),
            Triple("Tomatoes", "Vegetables & Peppers", Pair("basket", 8500.0)),
            Triple("Pepper", "Vegetables & Peppers", Pair("basket", 4800.0)),
            Triple("Onions", "Vegetables & Peppers", Pair("bag", 5800.0)),
            Triple("Chicken", "Proteins", Pair("kg", 9000.0)),
            Triple("Palm Oil", "Oils & Condiments", Pair("bottle", 10500.0)),
            Triple("Egusi", "Grains & Tubers", Pair("cup", 7000.0)),
            Triple("Semovita", "Grains & Tubers", Pair("pack", 7000.0))
        )
        v5Items.forEachIndexed { i, itm ->
            allItems.add(
                VendorInventoryEntity(
                    id = "DEMO-INV-V5-${i + 1}",
                    vendorId = DEMO_VENDOR_5_ID,
                    productName = itm.first,
                    category = itm.second,
                    unit = itm.third.first,
                    price = itm.third.second,
                    stockQuantity = 30,
                    minimumOrderQuantity = 1,
                    available = true,
                    description = "Selected ${itm.first} in stock at Naija Choice Store.",
                    isDemo = true
                )
            )
        }

        // 6, 7, 8 State Hub Inventories
        val regionalVendors = listOf(
            Pair(DEMO_VENDOR_6_ID, "Abuja Wuse Hub"),
            Pair(DEMO_VENDOR_7_ID, "Bodija Ibadan Hub"),
            Pair(DEMO_VENDOR_8_ID, "Port Harcourt Oil Mill Hub")
        )
        for ((vId, hubName) in regionalVendors) {
            v4Items.forEachIndexed { i, itm ->
                allItems.add(
                    VendorInventoryEntity(
                        id = "DEMO-INV-${vId.takeLast(3)}-${i + 1}",
                        vendorId = vId,
                        productName = itm.first,
                        category = itm.second,
                        unit = itm.third.first,
                        price = itm.third.second,
                        stockQuantity = 40,
                        minimumOrderQuantity = 1,
                        available = true,
                        description = "Direct from $hubName fresh produce stall.",
                        isDemo = true
                    )
                )
            }
        }

        return allItems
    }
}
