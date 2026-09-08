package com.example

import com.example.data.model.HouseholdEntity
import com.example.engine.CulinaryHarmonizer
import com.example.engine.HouseholdRecipeScaler
import com.example.engine.RecipePreparationGuide
import com.example.service.NigerianCooksVideoService
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class HouseholdRecipeScalerTest {

    @Test
    fun testEffectiveServingsCalculation() {
        // 2 adults + 2 children (each child = 0.65 adult portion)
        val servings = HouseholdRecipeScaler.calculateEffectiveServings(adultCount = 2, childrenCount = 2)
        assertEquals(3.3f, servings, 0.05f)

        // 4 adults + 0 children
        val adultsOnly = HouseholdRecipeScaler.calculateEffectiveServings(adultCount = 4, childrenCount = 0)
        assertEquals(4.0f, adultsOnly, 0.05f)
    }

    @Test
    fun testScaleRecipeIngredients() {
        val household = HouseholdEntity(
            id = "test-household-1",
            name = "Balogun Family",
            adultCount = 4,
            childrenCount = 2,
            primaryCuisine = "Yoruba",
            secondaryCuisine = "Popular across Nigeria"
        )

        val baseRecipe = RecipePreparationGuide(
            dishName = "Nigerian Jollof Rice",
            category = "Rice",
            regionCuisine = "Popular across Nigeria",
            prepTime = "20 mins",
            cookTime = "45 mins",
            servings = "Serves 4",
            ingredients = listOf("3 cups long-grain parboiled rice", "1 can plum tomatoes", "4 large red bell peppers"),
            steps = listOf("Blend peppers and tomatoes", "Parboil rice", "Simmer with meat stock"),
            chefTips = "Use firewood or heavy iron pot for party smokiness",
            recommendedDrink = "Chilled Zobo",
            recommendedAccompaniment = "Fried Plantain (Dodo)"
        )

        val scaled = HouseholdRecipeScaler.scaleRecipe(baseRecipe, household)

        // Effective servings for 4 adults + 2 kids is 4 + 1.3 = 5.3 portions
        assertTrue(scaled.guidance.targetServings >= 5.0f)
        assertEquals(3, scaled.scaledIngredients.size)
        assertTrue(scaled.guidance.recommendedPotSize.isNotBlank())
        assertTrue(scaled.guidance.timeAdjustmentNote.isNotBlank())
    }

    @Test
    fun testNigerianCooksVideoServiceMatching() {
        // Should find Sisi Yemmie or Chef Lola for Jollof Rice
        val jollofVideo = NigerianCooksVideoService.findBestVideoForDish("Smoky Party Jollof Rice")
        assertNotNull(jollofVideo)
        assertTrue(jollofVideo.videoId.isNotBlank())
        assertTrue(jollofVideo.title.contains("Jollof", ignoreCase = true))

        // Egusi soup video search
        val egusiVideo = NigerianCooksVideoService.findBestVideoForDish("Egusi Soup & Pounded Yam")
        assertNotNull(egusiVideo)
        assertTrue(egusiVideo.title.contains("Egusi", ignoreCase = true))

        // Check video properties
        assertTrue(jollofVideo.embedUrl.contains(jollofVideo.videoId))
        assertTrue(jollofVideo.thumbnailUrl.contains(jollofVideo.videoId))
    }
}
