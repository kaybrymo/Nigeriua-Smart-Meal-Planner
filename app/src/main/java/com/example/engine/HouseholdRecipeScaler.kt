package com.example.engine

import com.example.data.model.HouseholdEntity
import java.util.Locale
import kotlin.math.ceil
import kotlin.math.roundToInt

data class ScaledIngredient(
    val originalText: String,
    val scaledText: String,
    val itemName: String,
    val quantityFormatted: String,
    val unit: String,
    val note: String? = null
)

data class HouseholdCookingGuidance(
    val adultCount: Int,
    val childrenCount: Int,
    val targetServings: Float,
    val scaleMultiplier: Float,
    val recommendedPotSize: String,
    val timeAdjustmentNote: String,
    val liquidAdjustmentNote: String,
    val batchCookingTips: List<String>
)

data class ScaledRecipe(
    val dishName: String,
    val category: String,
    val guidance: HouseholdCookingGuidance,
    val scaledIngredients: List<ScaledIngredient>,
    val scaledSteps: List<String>,
    val chefTips: String
)

object HouseholdRecipeScaler {

    /**
     * Calculates effective servings based on adults and children.
     * Standard assumption: Adults eat 1.0 portion, children eat 0.65 portion.
     */
    fun calculateEffectiveServings(adultCount: Int, childrenCount: Int): Float {
        val adults = if (adultCount <= 0) 2 else adultCount
        val kids = if (childrenCount < 0) 0 else childrenCount
        val total = (adults * 1.0f) + (kids * 0.65f)
        return (total * 10).roundToInt() / 10f
    }

    fun computeGuidance(household: HouseholdEntity?, manualServings: Float? = null): HouseholdCookingGuidance {
        val adults = household?.adultCount ?: 2
        val kids = household?.childrenCount ?: 2
        val targetServings = manualServings ?: calculateEffectiveServings(adults, kids)
        // Baseline recipes in CulinaryHarmonizer are standardized for 4 adult portions
        val multiplier = targetServings / 4.0f

        val (potSize, timeNote, liquidNote, tips) = when {
            targetServings <= 2.5f -> Quadruple(
                "2.5 - 3.5 Litre Medium Pot / Skillet",
                "Cooks faster (~5-10 mins quicker). Keep heat at medium to prevent sauce burning.",
                "Watch liquid closely: smaller surface area evaporates quickly. Start with 80% of water.",
                listOf(
                    "Ideal quick batch for 1-2 people.",
                    "Stir gently to prevent mashing tender ingredients."
                )
            )
            targetServings <= 4.5f -> Quadruple(
                "4 - 5 Litre Standard Heavy-Bottom Pot",
                "Standard cooking times as prescribed in recipe.",
                "Follow standard stock/water proportions.",
                listOf(
                    "Standard Nigerian family portion.",
                    "Allows enough room for swallow turning (omorogun) without splatter."
                )
            )
            targetServings <= 7.0f -> Quadruple(
                "6 - 8 Litre Large Family Pot / Dutch Oven",
                "Add ~10-15 minutes extra simmering time due to large volume of meat, tubers, and stock.",
                "Add warm water/stock in gradual stages so the bottom does not scorch while top heats up.",
                listOf(
                    "Turn swallow or thick soups in two batches if turning stick becomes too heavy.",
                    "Ensure meat is layered at the bottom so aroma infuses the entire sauce.",
                    "Yields enough for hearty dinner plus lunch portions next day."
                )
            )
            else -> Quadruple(
                "10+ Litre Giant Party / Feast Pot",
                "Add 20-25 minutes extra cooking time. Boiling large batches takes longer to reach rolling bubble.",
                "Use full pre-measured hot stock. Keep extra boiled water on standby.",
                listOf(
                    "Feast/Extended family size portion.",
                    "Use a large wooden spoon or two turning sticks for smooth, lump-free swallow.",
                    "Brown meat in batches to avoid crowding the pan."
                )
            )
        }

        return HouseholdCookingGuidance(
            adultCount = adults,
            childrenCount = kids,
            targetServings = targetServings,
            scaleMultiplier = multiplier,
            recommendedPotSize = potSize,
            timeAdjustmentNote = timeNote,
            liquidAdjustmentNote = liquidNote,
            batchCookingTips = tips
        )
    }

    fun scaleRecipe(
        baseRecipe: RecipePreparationGuide,
        household: HouseholdEntity?,
        manualServings: Float? = null
    ): ScaledRecipe {
        val guidance = computeGuidance(household, manualServings)
        val scaledIngredients = baseRecipe.ingredients.map { ing ->
            scaleIngredientString(ing, guidance.scaleMultiplier)
        }

        val scaledSteps = baseRecipe.steps.mapIndexed { idx, step ->
            adjustStepForHousehold(step, guidance, idx)
        }

        return ScaledRecipe(
            dishName = baseRecipe.dishName,
            category = baseRecipe.category,
            guidance = guidance,
            scaledIngredients = scaledIngredients,
            scaledSteps = scaledSteps,
            chefTips = baseRecipe.chefTips
        )
    }

    /**
     * Parse and scale an individual ingredient line based on Nigerian culinary units.
     */
    fun scaleIngredientString(raw: String, multiplier: Float): ScaledIngredient {
        val trimmed = raw.trim()
        val regex = Regex("""^([\d\.\/\-]+)\s*([a-zA-Z]+)?\s*(.*)$""")
        val match = regex.find(trimmed)

        if (match == null || multiplier == 1.0f) {
            return ScaledIngredient(
                originalText = trimmed,
                scaledText = trimmed,
                itemName = trimmed,
                quantityFormatted = "",
                unit = ""
            )
        }

        val numStr = match.groupValues[1]
        val unitStr = match.groupValues[2]
        val restStr = match.groupValues[3]

        val parsedVal = parseNumberOrRange(numStr)
        if (parsedVal == null) {
            return ScaledIngredient(
                originalText = trimmed,
                scaledText = trimmed,
                itemName = trimmed,
                quantityFormatted = "",
                unit = unitStr
            )
        }

        val scaledMin = formatScaledNumber(parsedVal.first * multiplier)
        val scaledQty = if (parsedVal.second != null) {
            val scaledMax = formatScaledNumber(parsedVal.second!! * multiplier)
            "$scaledMin - $scaledMax"
        } else {
            scaledMin
        }

        // Add contextual Nigerian market units where appropriate
        val extraMarketNote = when {
            unitStr.equals("cups", ignoreCase = true) && (parsedVal.first * multiplier) >= 3.0f -> {
                val derica = String.format(Locale.US, "%.1f", (parsedVal.first * multiplier) / 3.8f)
                " (~$derica derica)"
            }
            unitStr.equals("tuber", ignoreCase = true) || unitStr.equals("tubers", ignoreCase = true) -> {
                val kg = String.format(Locale.US, "%.1f", (parsedVal.first * multiplier) * 1.5f)
                " (~$kg kg)"
            }
            else -> ""
        }

        val formattedResult = buildString {
            append(scaledQty)
            if (unitStr.isNotBlank()) {
                append(" ")
                append(unitStr)
            }
            if (restStr.isNotBlank()) {
                append(" ")
                append(restStr)
            }
            append(extraMarketNote)
        }

        return ScaledIngredient(
            originalText = trimmed,
            scaledText = formattedResult,
            itemName = restStr.ifBlank { trimmed },
            quantityFormatted = scaledQty,
            unit = unitStr
        )
    }

    private fun parseNumberOrRange(str: String): Pair<Float, Float?>? {
        val s = str.trim()
        if (s.contains("-")) {
            val parts = s.split("-")
            val p1 = parseFractionOrFloat(parts[0])
            val p2 = parseFractionOrFloat(parts[1])
            if (p1 != null && p2 != null) return Pair(p1, p2)
        }
        val single = parseFractionOrFloat(s) ?: return null
        return Pair(single, null)
    }

    private fun parseFractionOrFloat(str: String): Float? {
        val s = str.trim()
        if (s.contains("/")) {
            val parts = s.split("/")
            if (parts.size == 2) {
                val num = parts[0].toFloatOrNull()
                val den = parts[1].toFloatOrNull()
                if (num != null && den != null && den != 0f) return num / den
            }
        }
        return s.toFloatOrNull()
    }

    private fun formatScaledNumber(value: Float): String {
        val rounded = (value * 2).roundToInt() / 2f
        return if (rounded % 1.0f == 0f) {
            rounded.toInt().toString()
        } else {
            String.format(Locale.US, "%.1f", rounded)
        }
    }

    private fun adjustStepForHousehold(step: String, guidance: HouseholdCookingGuidance, index: Int): String {
        var modified = step

        // Adjust for boiling / pot instructions
        if (index == 0 && (step.contains("pot", ignoreCase = true) || step.contains("pan", ignoreCase = true))) {
            modified = "$step (${guidance.recommendedPotSize} recommended for ${guidance.targetServings} portions)."
        }

        // Adjust for simmering times if large batch
        if (guidance.targetServings >= 6.0f && step.contains("mins", ignoreCase = true)) {
            if (step.contains("simmer", ignoreCase = true) || step.contains("boil", ignoreCase = true)) {
                modified = "$step (Note: Large family volume takes ~5-10 mins extra to cook through evenly)."
            }
        }

        return modified
    }

    private data class Quadruple<A, B, C, D>(val first: A, val second: B, val third: C, val fourth: D)
}
