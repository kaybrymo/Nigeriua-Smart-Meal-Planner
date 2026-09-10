package com.example.data.model

data class VendorMatchResult(
    val vendor: VendorEntity,
    val matchedItems: List<VendorItemMatch>,
    val missingItems: List<ShoppingListItemEntity>,
    val totalEstimatedPrice: Double,
    val availableEstimatedPrice: Double = totalEstimatedPrice,
    val matchPercentage: Int,
    val isCompleteMatch: Boolean,
    val distanceKm: Double = 2.5,
    val isLowestCompletePrice: Boolean = false,
    val isLowestPartialPrice: Boolean = false
)

data class VendorItemMatch(
    val shoppingItem: ShoppingListItemEntity,
    val inventoryItem: VendorInventoryEntity,
    val calculatedPrice: Double
)

data class BulkUploadResult(
    val totalRows: Int,
    val validRows: Int,
    val invalidRows: Int,
    val errors: List<String>,
    val warnings: List<String>,
    val importedItems: List<VendorInventoryEntity>
)

fun estimateDefaultNigerianPrice(itemName: String): Double {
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
