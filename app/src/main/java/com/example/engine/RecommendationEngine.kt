package com.example.engine

import com.example.data.model.DrinkEntity
import com.example.data.model.HouseholdEntity
import com.example.data.model.MealEntity
import com.example.data.model.MealExclusionEntity
import com.example.data.model.MealHistoryEntity
import com.example.data.model.MealSlotEntity
import com.example.data.model.PantryItemEntity
import com.example.data.model.PepperSoupEntity
import com.example.data.model.ProteinEntity
import com.example.data.model.SoupEntity
import com.example.data.model.SwallowEntity
import com.example.data.model.UserPreferenceEntity
import java.util.Locale
import java.util.UUID
import kotlin.random.Random

object RecommendationEngine {

    val DAY_NAMES = listOf("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")

    data class PantryMatchResult(
        val dishName: String,
        val dishType: String,
        val matchPercentage: Int,
        val matchedIngredients: List<String>,
        val missingIngredients: List<String>,
        val canCookNow: Boolean
    )

    data class CandidateScore(
        val meal: MealEntity,
        val score: Int,
        val selectedProtein: String?,
        val selectedSoup: String?,
        val selectedSwallow: String?,
        val pantryCoveragePct: Int = 0
    )

    fun analyzePantryMatch(
        dishName: String,
        dishType: String,
        ingredientsRaw: String,
        pantryItems: List<PantryItemEntity>
    ): PantryMatchResult {
        if (ingredientsRaw.isBlank() || pantryItems.isEmpty()) {
            return PantryMatchResult(dishName, dishType, 0, emptyList(), emptyList(), false)
        }

        val requiredItems = ingredientsRaw.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        val availablePantryNames = pantryItems.filter { it.isAvailable }.map { it.name.lowercase().trim() }

        val matched = mutableListOf<String>()
        val missing = mutableListOf<String>()

        for (req in requiredItems) {
            val reqLower = req.lowercase()
            val tokens = reqLower
                .replace("(", " ")
                .replace(")", " ")
                .replace("/", " ")
                .replace("+", " ")
                .split(" ")
                .map { it.trim() }
                .filter { it.length > 2 && it !in listOf("fresh", "ground", "cooked", "paste", "seeds", "powder", "leaves", "style", "sliced", "with", "flour") }

            val isFound = availablePantryNames.any { pantryName ->
                pantryName.contains(reqLower) || reqLower.contains(pantryName) ||
                tokens.any { tok -> pantryName.contains(tok) || tok.contains(pantryName) }
            }

            if (isFound) {
                matched.add(req)
            } else {
                missing.add(req)
            }
        }

        val total = requiredItems.size
        val pct = if (total > 0) ((matched.size.toFloat() / total.toFloat()) * 100).toInt() else 0
        val canCook = pct >= 75 || missing.size <= 1

        return PantryMatchResult(
            dishName = dishName,
            dishType = dishType,
            matchPercentage = pct,
            matchedIngredients = matched,
            missingIngredients = missing,
            canCookNow = canCook
        )
    }

    fun isLightBreakfastMeal(meal: MealEntity): Boolean {
        val name = meal.name.lowercase(Locale.ROOT)
        val cat = meal.category.lowercase(Locale.ROOT)
        // Definitely NOT light: Swallows (Amala, Fufu, Pounded Yam, Eba, Tuwo), heavy party jollof with multiple meats, heavy cow foot
        if (cat.contains("swallow") || name.contains("amala") || name.contains("fufu") ||
            name.contains("pounded yam") || name.contains("eba") || name.contains("tuwo") ||
            cat.contains("swallow") || name.contains("banga soup") || name.contains("cow leg")) {
            return false
        }
        // Light breakfast foods:
        return name.contains("pap") || name.contains("akamu") || name.contains("ogi") ||
                name.contains("custard") || name.contains("bread") || name.contains("toast") ||
                name.contains("oat") || name.contains("cereal") || name.contains("golden morn") ||
                name.contains("egg sauce") || name.contains("garden egg") || name.contains("pancake") ||
                name.contains("tea") || name.contains("salad") || name.contains("moi moi") ||
                name.contains("akara") || (name.contains("boiled yam") && (name.contains("egg") || name.contains("sauce"))) ||
                (name.contains("boiled plantain") && (name.contains("egg") || name.contains("sauce"))) ||
                (name.contains("porridge") && !name.contains("heavy")) ||
                (meal.mealPeriods.split(",").map { it.trim().uppercase() }.contains("BREAKFAST") && !cat.contains("rice") && !cat.contains("swallow"))
    }

    fun scoreCandidate(
        meal: MealEntity,
        period: String, // "BREAKFAST", "LUNCH", "DINNER"
        household: HouseholdEntity,
        preferences: List<UserPreferenceEntity>,
        exclusions: List<MealExclusionEntity>,
        recentHistory: List<MealHistoryEntity>,
        availableProteins: List<ProteinEntity>,
        availableSoups: List<SoupEntity>,
        availableSwallows: List<SwallowEntity>,
        alreadySelectedThisWeek: List<String> = emptyList(),
        pantryItems: List<PantryItemEntity> = emptyList(),
        isLightBreakfastAvailableInPantry: Boolean = true
    ): CandidateScore? {
        val exclusionMatch = exclusions.firstOrNull { it.itemName.equals(meal.name, ignoreCase = true) }
        if (exclusionMatch != null) {
            return null // Hard exclusion
        }

        val prefMap = preferences.associate { it.itemName to it.level }
        val mealPrefLevel = prefMap[meal.name]
        if (mealPrefLevel == "NEVER") {
            return null
        }

        var score = 0

        // 1. Meal Period Alignment & Breakfast Light Food Enforcement
        val allowedPeriods = meal.mealPeriods.split(",").map { it.trim().uppercase() }
        if (allowedPeriods.contains(period)) {
            score += 30
        } else {
            // Penalize or disqualify if not suitable for breakfast
            if (period == "BREAKFAST" && !allowedPeriods.contains("BREAKFAST")) {
                score -= 100
            } else {
                score -= 20
            }
        }

        // Mandatory Rule: Breakfast should always be light food, EXCEPT on the condition that light food is not available in foodstuff at home
        if (period == "BREAKFAST") {
            val isLight = isLightBreakfastMeal(meal)
            if (isLightBreakfastAvailableInPantry) {
                if (isLight) {
                    score += 80 // Strongly favor light food for breakfast
                } else {
                    score -= 1000 // Disqualify heavy food because light breakfast ingredients ARE at home
                }
            } else {
                // Exceptional condition: Light breakfast is NOT available at home, so allow available non-light food
                if (isLight) {
                    score += 10
                }
            }
        }

        // 2. Cuisine Match (Handles multi-language selections for Mixed Nigerian, e.g. Yoruba + Urhobo)
        val mealCuisines = meal.associatedCuisines.split(",").map { it.trim() }
        val primaryNorm = household.primaryCuisine.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)
        val secondaryNorm = household.secondaryCuisine.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)

        if (household.primaryCuisine.equals("Mixed Nigerian", ignoreCase = true)) {
            // Check if meal matches ANY of the selected languages / cultural heritages
            val mixedLanguages = household.secondaryCuisine.split(",").map { it.trim() }.filter { it.isNotEmpty() }
            val matchesMixed = mealCuisines.any { mc ->
                mixedLanguages.any { lang ->
                    val m1 = mc.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)
                    val l1 = lang.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)
                    m1.contains(l1) || l1.contains(m1)
                }
            }
            if (matchesMixed) {
                score += 70 // Decisive bonus for matching household's mixed cultural heritages!
            } else if (mealCuisines.contains("Popular across Nigeria")) {
                score += 20
            } else {
                score -= 15
            }
        } else {
            val isPrimaryMatch = mealCuisines.any { mc ->
                val m1 = mc.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)
                m1.contains(primaryNorm) || primaryNorm.contains(m1)
            }
            val isSecondaryMatch = mealCuisines.any { mc ->
                val m1 = mc.replace(" ", "").replace("/", "").lowercase(Locale.ROOT)
                m1.contains(secondaryNorm) || secondaryNorm.contains(m1)
            }

            if (isPrimaryMatch) {
                score += 80 // Decisive boost! Primary cuisine dishes are prominently selected across the timetable
            } else if (isSecondaryMatch) {
                score += 30
            } else if (mealCuisines.contains("Popular across Nigeria")) {
                score += 15
            } else {
                score -= 30 // Other specific ethnic dishes are deprioritized so the chosen primary cuisine distinctly shines
            }
        }

        // 3. User Preference for Meal
        when (mealPrefLevel) {
            "FAVOURITE" -> score += 20
            "PREFERRED" -> score += 12
            "SOMETIMES" -> score += 5
            "AVOID" -> score -= 100
        }

        // 4. Recently Served Penalty (Rotation)
        val recentOccurrences = recentHistory.count { it.mealName.equals(meal.name, ignoreCase = true) }
        if (recentOccurrences > 0) {
            score -= (recentOccurrences * 25)
        }

        // 5. Variety in current week
        if (alreadySelectedThisWeek.contains(meal.name)) {
            score -= 30
        } else {
            score += 10
        }

        // 6. Protein resolution
        var resolvedProtein = meal.defaultProtein
        if (resolvedProtein != null) {
            val proteinPref = prefMap[resolvedProtein]
            if (proteinPref == "FAVOURITE") score += 15
            else if (proteinPref == "PREFERRED") score += 8
            else if (proteinPref == "AVOID") score -= 40
            else if (proteinPref == "NEVER") {
                // Pick another protein
                val validProteins = availableProteins.filter { prefMap[it.name] != "NEVER" && prefMap[it.name] != "AVOID" }
                if (validProteins.isNotEmpty()) {
                    resolvedProtein = validProteins.random().name
                    score += 5
                }
            }
        }

        // 7. Soup & Swallow compatibility with Household Cultural Heritage
        var resolvedSoup = meal.defaultSoup
        var resolvedSwallow = meal.defaultSwallow

        if (meal.category.equals("Swallow", ignoreCase = true)) {
            val pCuisine = household.primaryCuisine.lowercase(Locale.ROOT)
            val sCuisine = household.secondaryCuisine.lowercase(Locale.ROOT)

            // Select culturally authentic soup if default is generic or null
            val culturalSoupCandidate = availableSoups.firstOrNull { soup ->
                val sReg = soup.regionCuisine.lowercase(Locale.ROOT)
                (sReg.contains(pCuisine) || pCuisine.contains(sReg) || (pCuisine.contains("mixed") && sCuisine.contains(sReg))) &&
                        prefMap[soup.name] != "NEVER" && prefMap[soup.name] != "AVOID"
            }
            if (culturalSoupCandidate != null && (resolvedSoup == null || resolvedSoup == "Egusi Soup")) {
                resolvedSoup = culturalSoupCandidate.name
                score += 15
            }

            // Select culturally authentic swallow
            val culturalSwallowName = when {
                pCuisine.contains("yoruba") -> listOf("Amala (Yam Flour)", "Eba (Garri)", "Pounded Yam (Iyan)")
                pCuisine.contains("igbo") -> listOf("Akpu (Fufu / Cassava)", "Pounded Yam (Iyan)", "Garri (Eba)")
                pCuisine.contains("hausa") || pCuisine.contains("fulani") -> listOf("Tuwo Shinkafa", "Tuwo Masara")
                pCuisine.contains("urhobo") || pCuisine.contains("isoko") || pCuisine.contains("ijaw") -> listOf("Starch (Usi)", "Eba (Garri)")
                pCuisine.contains("efik") || pCuisine.contains("ibibio") -> listOf("Garri (Eba)", "Pounded Yam (Iyan)")
                pCuisine.contains("edo") -> listOf("Pounded Yam (Iyan)", "Eba (Garri)")
                else -> emptyList()
            }.firstOrNull { name ->
                availableSwallows.any { it.name.equals(name, ignoreCase = true) } &&
                        prefMap[name] != "NEVER" && prefMap[name] != "AVOID"
            }
            if (culturalSwallowName != null && (resolvedSwallow == null || resolvedSwallow == "Eba (Garri)")) {
                resolvedSwallow = culturalSwallowName
                score += 15
            }

            // Check swallow preferences
            if (resolvedSwallow != null) {
                val swPref = prefMap[resolvedSwallow]
                if (swPref == "FAVOURITE") score += 15
                else if (swPref == "PREFERRED") score += 8
                else if (swPref == "AVOID" || swPref == "NEVER") {
                    val fallbackSwallows = availableSwallows.filter { prefMap[it.name] != "NEVER" && prefMap[it.name] != "AVOID" }
                    if (fallbackSwallows.isNotEmpty()) {
                        resolvedSwallow = fallbackSwallows.random().name
                    }
                }
            }
            if (resolvedSoup != null) {
                val soupPref = prefMap[resolvedSoup]
                if (soupPref == "FAVOURITE") score += 15
                else if (soupPref == "PREFERRED") score += 8
                else if (soupPref == "AVOID" || soupPref == "NEVER") {
                    val fallbackSoups = availableSoups.filter { prefMap[it.name] != "NEVER" && prefMap[it.name] != "AVOID" }
                    if (fallbackSoups.isNotEmpty()) {
                        resolvedSoup = fallbackSoups.random().name
                    }
                }
            }
        }

        // 8. Kitchen Foodstuff / Pantry Availability Boost
        var pantryCoveragePct = 0
        if (pantryItems.isNotEmpty()) {
            val pantryMatch = analyzePantryMatch(meal.name, meal.category, meal.ingredients, pantryItems)
            pantryCoveragePct = pantryMatch.matchPercentage
            when {
                pantryMatch.matchPercentage == 100 -> score += 70
                pantryMatch.matchPercentage >= 75 -> score += 45
                pantryMatch.matchPercentage >= 50 -> score += 25
                pantryMatch.matchPercentage < 25 -> score -= 15
            }
        }

        // Add subtle pseudo-random jitter (+0..5) for tie-breaking and natural serendipity
        score += Random.nextInt(0, 6)

        return CandidateScore(
            meal = meal,
            score = score,
            selectedProtein = resolvedProtein,
            selectedSoup = resolvedSoup,
            selectedSwallow = resolvedSwallow,
            pantryCoveragePct = pantryCoveragePct
        )
    }

    fun generateWeekPlan(
        planId: String,
        household: HouseholdEntity,
        allMeals: List<MealEntity>,
        allSoups: List<SoupEntity>,
        allSwallows: List<SwallowEntity>,
        allProteins: List<ProteinEntity>,
        allDrinks: List<DrinkEntity>,
        preferences: List<UserPreferenceEntity>,
        exclusions: List<MealExclusionEntity>,
        recentHistory: List<MealHistoryEntity>,
        existingSlots: List<MealSlotEntity> = emptyList(),
        pantryItems: List<PantryItemEntity> = emptyList()
    ): List<MealSlotEntity> {
        val activeMeals = allMeals.filter { it.isActive }
        val activeDrinks = allDrinks.filter { it.isActive }
        val activeProteins = allProteins.filter { it.isActive }
        val activeSoups = allSoups.filter { it.isActive }
        val activeSwallows = allSwallows.filter { it.isActive }

        val newSlots = mutableListOf<MealSlotEntity>()
        val selectedMealsThisWeek = mutableListOf<String>()
        val selectedDrinksThisWeek = mutableListOf<String>()

        // Retain locked meals first
        for (slot in existingSlots) {
            if (slot.isLocked) {
                selectedMealsThisWeek.add(slot.mealName)
                slot.drinkName?.let { selectedDrinksThisWeek.add(it) }
            }
        }

        val periods = listOf("BREAKFAST", "LUNCH", "DINNER")

        val availablePantry = pantryItems.filter { it.isAvailable }
        val hasPantryData = availablePantry.isNotEmpty()
        // Check whether ANY light breakfast meal is cookable from foodstuff available at home
        val lightBreakfastAvailableInPantry = if (!hasPantryData) {
            true
        } else {
            activeMeals.any { meal ->
                isLightBreakfastMeal(meal) && analyzePantryMatch(meal.name, meal.category, meal.ingredients, availablePantry).canCookNow
            }
        }

        for (dayIndex in 0..6) {
            // Generate Breakfast, Lunch, Dinner
            for (period in periods) {
                val existingLocked = existingSlots.firstOrNull { it.dayOfWeek == dayIndex && it.mealPeriod == period && it.isLocked }
                if (existingLocked != null) {
                    newSlots.add(existingLocked)
                    continue
                }

                // Rank candidate meals for this slot
                val candidates = activeMeals.mapNotNull { meal ->
                    scoreCandidate(
                        meal = meal,
                        period = period,
                        household = household,
                        preferences = preferences,
                        exclusions = exclusions,
                        recentHistory = recentHistory,
                        availableProteins = activeProteins,
                        availableSoups = activeSoups,
                        availableSwallows = activeSwallows,
                        alreadySelectedThisWeek = selectedMealsThisWeek,
                        pantryItems = pantryItems,
                        isLightBreakfastAvailableInPantry = lightBreakfastAvailableInPantry
                    )
                }.sortedByDescending { it.score }

                val chosen = if (candidates.isNotEmpty()) {
                    // Pick from top 3 highest scores for natural variety
                    val topCandidates = candidates.take(3)
                    topCandidates.random()
                } else {
                    // Fallback to active meal if heavy filters
                    val fallback = activeMeals.random()
                    CandidateScore(fallback, 10, fallback.defaultProtein, fallback.defaultSoup, fallback.defaultSwallow)
                }

                selectedMealsThisWeek.add(chosen.meal.name)

                newSlots.add(
                    MealSlotEntity(
                        id = UUID.randomUUID().toString(),
                        planId = planId,
                        dayOfWeek = dayIndex,
                        mealPeriod = period,
                        mealName = chosen.meal.name,
                        proteinName = chosen.selectedProtein,
                        soupName = chosen.selectedSoup,
                        swallowName = chosen.selectedSwallow,
                        drinkName = null,
                        isLocked = false,
                        isCompleted = false
                    )
                )
            }

            // Generate Rotating Drink for this day
            val existingLockedDrink = existingSlots.firstOrNull { it.dayOfWeek == dayIndex && it.mealPeriod == "DRINK" && it.isLocked }
            if (existingLockedDrink != null) {
                newSlots.add(existingLockedDrink)
            } else {
                // Select rotating drink not already served recently
                val drinkPrefMap = preferences.filter { it.category == "DRINK" }.associate { it.itemName to it.level }
                val eligibleDrinks = activeDrinks.filter {
                    exclusions.none { ex -> ex.itemName.equals(it.name, ignoreCase = true) } &&
                    drinkPrefMap[it.name] != "NEVER" &&
                    drinkPrefMap[it.name] != "AVOID"
                }

                val unservedThisWeek = eligibleDrinks.filter { !selectedDrinksThisWeek.contains(it.name) }
                val chosenDrink = when {
                    unservedThisWeek.isNotEmpty() -> unservedThisWeek.random()
                    eligibleDrinks.isNotEmpty() -> eligibleDrinks.random()
                    activeDrinks.isNotEmpty() -> activeDrinks.random()
                    else -> null
                }

                chosenDrink?.let { selectedDrinksThisWeek.add(it.name) }

                newSlots.add(
                    MealSlotEntity(
                        id = UUID.randomUUID().toString(),
                        planId = planId,
                        dayOfWeek = dayIndex,
                        mealPeriod = "DRINK",
                        mealName = chosenDrink?.name ?: "Zobo",
                        proteinName = null,
                        soupName = null,
                        swallowName = null,
                        drinkName = chosenDrink?.name ?: "Zobo",
                        isLocked = false,
                        isCompleted = false
                    )
                )
            }
        }

        return newSlots
    }

    fun findAlternativeMeal(
        currentMealName: String,
        period: String,
        household: HouseholdEntity,
        allMeals: List<MealEntity>,
        allSoups: List<SoupEntity>,
        allSwallows: List<SwallowEntity>,
        allProteins: List<ProteinEntity>,
        preferences: List<UserPreferenceEntity>,
        exclusions: List<MealExclusionEntity>,
        recentHistory: List<MealHistoryEntity>,
        disallowedNames: List<String> = emptyList(),
        pantryItems: List<PantryItemEntity> = emptyList()
    ): CandidateScore? {
        val candidates = allMeals
            .filter { it.isActive && !it.name.equals(currentMealName, ignoreCase = true) && !disallowedNames.contains(it.name) }
            .mapNotNull { meal ->
                scoreCandidate(
                    meal = meal,
                    period = period,
                    household = household,
                    preferences = preferences,
                    exclusions = exclusions,
                    recentHistory = recentHistory,
                    availableProteins = allProteins,
                    availableSoups = allSoups,
                    availableSwallows = allSwallows,
                    pantryItems = pantryItems
                )
            }
            .sortedByDescending { it.score }

        return candidates.firstOrNull() ?: allMeals.filter { !it.name.equals(currentMealName, ignoreCase = true) }.randomOrNull()?.let {
            CandidateScore(it, 10, it.defaultProtein, it.defaultSoup, it.defaultSwallow)
        }
    }
}
