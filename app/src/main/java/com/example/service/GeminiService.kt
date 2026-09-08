package com.example.service

import android.util.Log
import com.example.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

object GeminiService {
    private const val TAG = "GeminiService"
    private const val BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent"

    private val client = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .build()

    suspend fun getRecipeOrAdvice(
        mealName: String,
        queryType: String = "RECIPE", // "RECIPE", "SUBSTITUTION", "TIPS"
        customApiKey: String? = null
    ): Result<String> = withContext(Dispatchers.IO) {
        val key = if (!customApiKey.isNullOrBlank()) customApiKey else BuildConfig.GEMINI_API_KEY
        if (key.isBlank() || key == "MY_GEMINI_API_KEY") {
            return@withContext Result.success(getOfflineCulinaryAdvice(mealName, queryType))
        }

        val prompt = when (queryType) {
            "SUBSTITUTION" -> "As a Nigerian culinary expert, provide 2-3 healthy and authentic ingredient substitution suggestions for the Nigerian dish '$mealName'. Keep it concise and practical."
            "TIPS" -> "Provide 3 authentic chef tips for perfecting the taste, aroma, and presentation of Nigerian '$mealName'."
            else -> "Provide a traditional, step-by-step authentic Nigerian recipe for preparing '$mealName', including prep time, key ingredients, and cooking steps. Keep the tone warm and informative."
        }

        try {
            val jsonPayload = JSONObject().apply {
                val contents = JSONArray().apply {
                    val partObj = JSONObject().put("parts", JSONArray().apply {
                        put(JSONObject().put("text", prompt))
                    })
                    put(partObj)
                }
                put("contents", contents)
            }

            val requestBody = jsonPayload.toString().toRequestBody("application/json".toMediaType())
            val request = Request.Builder()
                .url("$BASE_URL?key=$key")
                .post(requestBody)
                .build()

            val response = client.newCall(request).execute()
            val responseBody = response.body?.string() ?: ""

            if (!response.isSuccessful) {
                Log.w(TAG, "Gemini API call returned code ${response.code}: $responseBody")
                return@withContext Result.success(getOfflineCulinaryAdvice(mealName, queryType))
            }

            val responseJson = JSONObject(responseBody)
            val candidates = responseJson.optJSONArray("candidates")
            val firstCandidate = candidates?.optJSONObject(0)
            val content = firstCandidate?.optJSONObject("content")
            val parts = content?.optJSONArray("parts")
            val text = parts?.optJSONObject(0)?.optString("text")

            if (!text.isNullOrBlank()) {
                Result.success(text)
            } else {
                Result.success(getOfflineCulinaryAdvice(mealName, queryType))
            }
        } catch (e: Exception) {
            Log.e(TAG, "Gemini request failed: ${e.message}")
            Result.success(getOfflineCulinaryAdvice(mealName, queryType))
        }
    }

    suspend fun testGeminiConnection(apiKey: String): Result<String> = withContext(Dispatchers.IO) {
        if (apiKey.isBlank()) {
            return@withContext Result.failure(Exception("API Key cannot be empty"))
        }

        try {
            val jsonPayload = JSONObject().apply {
                val contents = JSONArray().apply {
                    val partObj = JSONObject().put("parts", JSONArray().apply {
                        put(JSONObject().put("text", "Say: Nigerian Smart Meal Planner Gemini Connection Successful"))
                    })
                    put(partObj)
                }
                put("contents", contents)
            }

            val request = Request.Builder()
                .url("$BASE_URL?key=$apiKey")
                .post(jsonPayload.toString().toRequestBody("application/json".toMediaType()))
                .build()

            val startTime = System.currentTimeMillis()
            val response = client.newCall(request).execute()
            val latency = System.currentTimeMillis() - startTime

            if (response.isSuccessful) {
                Result.success("Connected successfully (${latency}ms latency)")
            } else {
                val err = response.body?.string() ?: "HTTP ${response.code}"
                Result.failure(Exception("Connection failed (Code ${response.code}): $err"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun getOfflineCulinaryAdvice(mealName: String, queryType: String): String {
        return when (queryType) {
            "SUBSTITUTION" -> """
                • Traditional Substitution Advice for $mealName:
                1. If fresh scotch bonnet (Ata Rodo) is unavailable, use cameroon pepper or coarse dried chili flakes.
                2. Instead of beef or goat meat, try pan-seared croaker, smoked catfish, or boiled eggs.
                3. For reduced sodium, flavor with blended crayfish, iru (locust beans), and fragrant onions.
            """.trimIndent()
            "TIPS" -> """
                • Chef's Secrets for $mealName:
                1. Always allow your aromatics (fresh onions, locust beans, and crayfish) to sauté gently in warm palm oil or vegetable oil to unlock deep savory flavor.
                2. Balance heat with sweet ripe tomatoes and sweet tatase bell peppers.
                3. Cook swallow and soups gently; allow residual heat to steam the dish for optimal texture.
            """.trimIndent()
            else -> """
                • Authentic Nigerian Preparation Guide for $mealName:
                1. Prep: Wash all fresh peppers, meats, or grains thoroughly. Soak dry fish in warm salted water.
                2. Season: Marinate proteins with thyme, curry powder, garlic, chopped onions, and seasoning cubes.
                3. Cook: Simmer gently until tender and infused with traditional Nigerian spices.
                4. Serve: Best enjoyed hot, accompanied by your favorite natural chilled drink like Zobo or Kunu.
            """.trimIndent()
        }
    }

    suspend fun generateRecipeFromPantry(
        pantryFoodstuffs: List<String>,
        cuisineHeritage: String,
        customApiKey: String? = null
    ): Result<String> = withContext(Dispatchers.IO) {
        val key = if (!customApiKey.isNullOrBlank()) customApiKey else BuildConfig.GEMINI_API_KEY
        val ingredientsList = pantryFoodstuffs.joinToString(", ")

        if (key.isBlank() || key == "MY_GEMINI_API_KEY") {
            return@withContext Result.success(getOfflinePantrySuggestions(pantryFoodstuffs, cuisineHeritage))
        }

        val prompt = """
            You are an acclaimed Nigerian Master Chef and Culinary Consultant.
            The user has the following foodstuff and ingredients at home right now:
            $ingredientsList
            
            Household Heritage / Preference: $cuisineHeritage Nigerian Cuisine.
            
            Please suggest 2 to 3 delicious, authentic Nigerian meal combinations they can prepare right now using strictly (or mostly) what they have.
            For each meal:
            1. Meal Name & Dish Type (e.g. Breakfast, Quick Lunch, or Sunday Dinner)
            2. Ingredients utilized from their kitchen
            3. Any optional small garnish or addition
            4. Quick, clear preparation steps (3-4 bullet points)
            5. A chef's local tip for authentic aroma and flavor.
            
            Keep the tone warm, welcoming (like a passionate Nigerian culinary elder or chef), practical, and concise.
        """.trimIndent()

        try {
            val jsonPayload = JSONObject().apply {
                val contents = JSONArray().apply {
                    val partObj = JSONObject().put("parts", JSONArray().apply {
                        put(JSONObject().put("text", prompt))
                    })
                    put(partObj)
                }
                put("contents", contents)
            }

            val requestBody = jsonPayload.toString().toRequestBody("application/json".toMediaType())
            val request = Request.Builder()
                .url("$BASE_URL?key=$key")
                .post(requestBody)
                .build()

            val response = client.newCall(request).execute()
            val responseBody = response.body?.string() ?: ""

            if (!response.isSuccessful) {
                Log.w(TAG, "Gemini pantry recipe API returned code ${response.code}: $responseBody")
                return@withContext Result.success(getOfflinePantrySuggestions(pantryFoodstuffs, cuisineHeritage))
            }

            val responseJson = JSONObject(responseBody)
            val candidates = responseJson.optJSONArray("candidates")
            val firstCandidate = candidates?.optJSONObject(0)
            val content = firstCandidate?.optJSONObject("content")
            val parts = content?.optJSONArray("parts")
            val text = parts?.optJSONObject(0)?.optString("text")

            if (!text.isNullOrBlank()) {
                Result.success(text)
            } else {
                Result.success(getOfflinePantrySuggestions(pantryFoodstuffs, cuisineHeritage))
            }
        } catch (e: Exception) {
            Log.e(TAG, "Exception during Gemini pantry call: ${e.message}")
            Result.success(getOfflinePantrySuggestions(pantryFoodstuffs, cuisineHeritage))
        }
    }

    private fun getOfflinePantrySuggestions(pantryFoodstuffs: List<String>, cuisineHeritage: String): String {
        val lower = pantryFoodstuffs.map { it.lowercase() }
        val hasRice = lower.any { it.contains("rice") }
        val hasBeans = lower.any { it.contains("bean") }
        val hasYam = lower.any { it.contains("yam") }
        val hasGarri = lower.any { it.contains("garri") || it.contains("eba") }
        val hasPlantain = lower.any { it.contains("plantain") }
        val hasEgusi = lower.any { it.contains("egusi") || it.contains("melon") }
        val hasTomatoes = lower.any { it.contains("tomato") || it.contains("rodo") || it.contains("pepper") }
        val hasEgg = lower.any { it.contains("egg") }
        val hasFishOrMeat = lower.any { it.contains("fish") || it.contains("beef") || it.contains("chicken") || it.contains("meat") }

        val sb = StringBuilder()
        sb.append("🍲 Chef's Smart Kitchen Meal Recommendations ($cuisineHeritage Focus)\n\n")

        if (hasRice && hasTomatoes) {
            sb.append("1. Smoky Nigerian Jollof or Fried Rice\n")
            sb.append("• Utilizing: Rice, Fresh Tomatoes/Peppers, Onions, Cooking Oil, Seasoning.\n")
            sb.append("• Steps: Blend and reduce your pepper base. Fry with aromatics until fragrant. Parboil and steam your rice on low heat with foil for authentic firewood aroma.\n")
            sb.append("• Chef's Tip: Add chopped onions at the very end and let it rest sealed for 5 minutes.\n\n")
        }

        if (hasBeans && (hasPlantain || hasGarri)) {
            sb.append("2. Rich Porridge Beans with Dodo or Garri\n")
            sb.append("• Utilizing: Beans, Palm Oil, Onions, Crayfish, Plantain/Garri.\n")
            sb.append("• Steps: Cook beans till buttery soft. Stir in warmed palm oil, blended peppers, and crayfish. Serve with fried plantain dodo or chilled Ijebu Garri.\n")
            sb.append("• Chef's Tip: A pinch of dry blended crayfish in the boiling beans elevates the umami.\n\n")
        }

        if (hasYam && hasEgg) {
            sb.append("3. Boiled or Fried Yam with Savory Egg Sauce\n")
            sb.append("• Utilizing: Yam Tubers, Fresh Eggs, Tomatoes, Peppers, Onions, Oil.\n")
            sb.append("• Steps: Slice and boil yam with a pinch of salt and sugar. Sauté onions and peppers, then pour in whisked eggs and gently fold.\n")
            sb.append("• Chef's Tip: Don't scramble the eggs too hard; soft large curds taste best with piping hot yam!\n\n")
        }

        if (hasEgusi && (hasGarri || hasYam)) {
            sb.append("4. Classic Egusi Soup with Swallow\n")
            sb.append("• Utilizing: Egusi, Palm Oil, Crayfish, Seasoning, Garri (Eba) or Pounded Yam.\n")
            sb.append("• Steps: Fry or paste-lump your egusi in palm oil with locust beans (Iru). Add broth/water, simmer until oil floats on top, then turn in your hot swallow.\n")
            sb.append("• Chef's Tip: Use warm water to make the swallow pliable without lumps.\n\n")
        }

        if (sb.length < 100) {
            sb.append("1. Nigerian Stir-fry & Savory Medley\n")
            sb.append("• Utilizing: Your available kitchen staples ($pantryFoodstuffs).\n")
            sb.append("• Steps: Warm your oil, sauté aromatics, season with traditional Nigerian spices, and simmer on gentle heat.\n")
            sb.append("• Chef's Tip: A dash of locust beans or ground crayfish instantly gives any dish deep home-cooked Nigerian character.\n")
        }

        return sb.toString()
    }
}
