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
