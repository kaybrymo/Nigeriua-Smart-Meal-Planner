package com.example.service

import java.util.Locale

data class NigerianCookVideo(
    val id: String,
    val videoId: String, // YouTube Video ID
    val title: String,
    val cookName: String,
    val channelName: String,
    val dishCategory: String, // "Rice", "Soups & Stews", "Swallow", "Breakfast", "Snacks & Sides"
    val matchingKeywords: List<String>,
    val duration: String,
    val viewCountDisplay: String,
    val rating: Float,
    val ratingDisplay: String,
    val chefTip: String,
    val isVerifiedTopCook: Boolean = true
) {
    val embedUrl: String
        get() = "https://www.youtube-nocookie.com/embed/$videoId?autoplay=1&playsinline=1&rel=0&modestbranding=1"

    val thumbnailUrl: String
        get() = "https://img.youtube.com/vi/$videoId/hqdefault.jpg"
}

object NigerianCooksVideoService {

    val TOP_COOKS = listOf(
        "All Cooks",
        "Sisi Yemmie",
        "Chef Lola's Kitchen",
        "Flo Chinyere (All Nigerian Recipes)",
        "Chef Tolani (Diary of a Kitchen Lover)",
        "Zeelicious Foods",
        "Ify's Kitchen",
        "The Kitchen Muse"
    )

    val DISH_CATEGORIES = listOf(
        "All Categories",
        "Rice & Grains",
        "Soups & Stews",
        "Swallow & Accompaniments",
        "Breakfast & Quick Meals",
        "Snacks & Street Food"
    )

    val CURATED_VIDEOS = listOf(
        // Jollof Rice
        NigerianCookVideo(
            id = "vid_jollof_sisiyemmie",
            videoId = "R_Bl-OK5NXM",
            title = "The Best Beef Jollof Rice (Party Smoky Flavor)",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Rice & Grains",
            matchingKeywords = listOf("jollof", "party jollof", "rice", "jollof rice"),
            duration = "15:42",
            viewCountDisplay = "1.8M views",
            rating = 4.95f,
            ratingDisplay = "4.9 ★ (Most Watched)",
            chefTip = "Fry the tomato-pepper base until oil floats to the top, and cover with foil paper to trap steam for authentic smoky aroma."
        ),
        NigerianCookVideo(
            id = "vid_jollof_floc",
            videoId = "zjGjwo1VAJw",
            title = "Smoky Nigerian Party Jollof Rice (Detailed Recipe)",
            cookName = "Flo Chinyere",
            channelName = "All Nigerian Recipes",
            dishCategory = "Rice & Grains",
            matchingKeywords = listOf("jollof", "jollof rice", "rice"),
            duration = "14:15",
            viewCountDisplay = "2.2M views",
            rating = 4.98f,
            ratingDisplay = "5.0 ★ (Top Rated Pioneer)",
            chefTip = "Ensure your meat stock is well seasoned. The secret to firm individual grains is parboiling and using low flame steam."
        ),
        NigerianCookVideo(
            id = "vid_friedrice_lola",
            videoId = "Td35lo50TCs",
            title = "Classic Nigerian Fried Rice with Liver & Veggies",
            cookName = "Chef Lola's Kitchen",
            channelName = "Chef Lola's Kitchen",
            dishCategory = "Rice & Grains",
            matchingKeywords = listOf("fried rice", "rice", "vegetable rice"),
            duration = "11:30",
            viewCountDisplay = "890K views",
            rating = 4.9f,
            ratingDisplay = "4.9 ★ (High Quality)",
            chefTip = "Stir-fry vegetables on high heat so they remain crunchy and colorful. Always cool your boiled rice before stir-frying."
        ),

        // Soups: Egusi, Efo Riro, Ogbono, Banga
        NigerianCookVideo(
            id = "vid_egusi_sisiyemmie",
            videoId = "UHe8K6uM-Z0",
            title = "The Best Way to Cook Egusi Soup (Fried & Lumpy Method)",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("egusi", "egusi soup", "melon", "soup", "pounded yam"),
            duration = "16:20",
            viewCountDisplay = "1.4M views",
            rating = 4.96f,
            ratingDisplay = "5.0 ★ (Fan Favorite)",
            chefTip = "Mix ground egusi with onion puree to form clumps before adding to hot bleached palm oil. Do not stir immediately to get chunky textures."
        ),
        NigerianCookVideo(
            id = "vid_eforiro_lola",
            videoId = "cRMvJ3zPxYE",
            title = "Authentic Yoruba Efo Riro (Rich Spinach Vegetable Soup)",
            cookName = "Chef Lola's Kitchen",
            channelName = "Chef Lola's Kitchen",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("efo", "efo riro", "vegetable soup", "spinach", "ugwu"),
            duration = "12:45",
            viewCountDisplay = "750K views",
            rating = 4.92f,
            ratingDisplay = "4.9 ★ (Top Rated)",
            chefTip = "Drain parboiled spinach/ugwu completely to avoid watery soup. Use locust beans (iru) and smoked panla fish for deep umami."
        ),
        NigerianCookVideo(
            id = "vid_ogbono_floc",
            videoId = "uHbVB7vu1Sk",
            title = "How to Cook Nigerian Ogbono Soup (Draw Soup)",
            cookName = "Flo Chinyere",
            channelName = "All Nigerian Recipes",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("ogbono", "ogbono soup", "draw soup", "okro"),
            duration = "10:50",
            viewCountDisplay = "1.1M views",
            rating = 4.94f,
            ratingDisplay = "4.9 ★ (Masterclass)",
            chefTip = "Dissolve ground ogbono seeds in warm palm oil off the heat before pouring in the hot meat stock to prevent lumps."
        ),
        NigerianCookVideo(
            id = "vid_banga_tolani",
            videoId = "7EsAJ9D_9wc",
            title = "Authentic Delta Banga Soup (Ofe Akwu) & Fresh Starch",
            cookName = "Chef Tolani",
            channelName = "Diary of a Kitchen Lover",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("banga", "banga soup", "ofe akwu", "palm fruit", "starch"),
            duration = "18:05",
            viewCountDisplay = "940K views",
            rating = 4.97f,
            ratingDisplay = "5.0 ★ (Viral Hit)",
            chefTip = "Crush banga spices (oburunbebe stick, rohohje, and beletietie leaves) for that distinct irresistible Urhobo aroma."
        ),
        NigerianCookVideo(
            id = "vid_afang_sisiyemmie",
            videoId = "U_AipNON4T4",
            title = "Delicious Calabar Afang Soup with Periwinkles & Stockfish",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("afang", "afang soup", "edikang", "waterleaf"),
            duration = "13:10",
            viewCountDisplay = "620K views",
            rating = 4.91f,
            ratingDisplay = "4.9 ★ (Authentic Efik)",
            chefTip = "Pound the shredded okazi/afang leaves until soft so it blends smoothly into the tender waterleaf base without being chewy."
        ),
        NigerianCookVideo(
            id = "vid_ohasoup_floc",
            videoId = "BUszQxaG2Bs",
            title = "Traditional Igbo Oha Soup with Cocoyam Thickener",
            cookName = "Flo Chinyere",
            channelName = "All Nigerian Recipes",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("oha", "oha soup", "ora soup", "cocoyam"),
            duration = "12:15",
            viewCountDisplay = "850K views",
            rating = 4.93f,
            ratingDisplay = "4.9 ★ (Eastern Heritage)",
            chefTip = "Tear Oha leaves with your fingers, never cut with a knife! Knife cutting can cause the leaves to turn dark and slightly bitter."
        ),

        // Swallows: Pounded Yam, Eba, Amala
        NigerianCookVideo(
            id = "vid_poundedyam_floc",
            videoId = "mzwTWmDYj3c",
            title = "How to Make Smooth Pounded Yam from Scratch (Mortar & Blender)",
            cookName = "Flo Chinyere",
            channelName = "All Nigerian Recipes",
            dishCategory = "Swallow & Accompaniments",
            matchingKeywords = listOf("pounded yam", "iyan", "yam", "swallow"),
            duration = "09:30",
            viewCountDisplay = "1.5M views",
            rating = 4.97f,
            ratingDisplay = "5.0 ★ (Essential)",
            chefTip = "Use White Pona Yam. Boil till very tender, and pound while steaming hot without adding water until elasticity develops."
        ),
        NigerianCookVideo(
            id = "vid_amala_sisiyemmie",
            videoId = "ROwnndu8RwI",
            title = "How to Make Smooth Lumpy-Free Amala (Yam Flour)",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Swallow & Accompaniments",
            matchingKeywords = listOf("amala", "elubo", "yam flour", "gbegiri", "ewedu"),
            duration = "08:45",
            viewCountDisplay = "780K views",
            rating = 4.92f,
            ratingDisplay = "4.9 ★ (Yoruba Classic)",
            chefTip = "Pour elubo slowly into boiling water while turning vigorously with omorogun against the pot wall to ensure zero lumps."
        ),

        // Breakfast & Light Meals: Akara, Moi Moi, Yam + Garden Egg, Plantain
        NigerianCookVideo(
            id = "vid_akara_floc",
            videoId = "r2hVi_f4M6g",
            title = "How to Make Fluffy Nigerian Akara (Bean Cakes)",
            cookName = "Flo Chinyere",
            channelName = "All Nigerian Recipes",
            dishCategory = "Breakfast & Quick Meals",
            matchingKeywords = listOf("akara", "bean cakes", "pap", "ogi", "breakfast"),
            duration = "11:20",
            viewCountDisplay = "1.6M views",
            rating = 4.96f,
            ratingDisplay = "5.0 ★ (Breakfast Staple)",
            chefTip = "Whip the bean batter thoroughly using a wooden spatula or hand mixer for 5 minutes before frying to incorporate air for light fluffiness."
        ),
        NigerianCookVideo(
            id = "vid_moimoi_sisiyemmie",
            videoId = "cuuJQMiH7PE",
            title = "Rich Nigerian Moi Moi with Boiled Eggs & Flaked Fish",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Breakfast & Quick Meals",
            matchingKeywords = listOf("moi moi", "moin moin", "beans", "breakfast", "lunch"),
            duration = "17:40",
            viewCountDisplay = "1.3M views",
            rating = 4.94f,
            ratingDisplay = "4.9 ★ (Family Favorite)",
            chefTip = "Blend peeled brown beans with tatashe, rodo, and onions with warm water. Steam slowly over medium-low heat."
        ),
        NigerianCookVideo(
            id = "vid_yam_gardenegg_zeelicious",
            videoId = "aLLrTJFe6uY",
            title = "Boiled Yam and Rich Garden Egg Sauce (Quick Nigerian Breakfast)",
            cookName = "Zeelicious Foods",
            channelName = "Zeelicious Foods",
            dishCategory = "Breakfast & Quick Meals",
            matchingKeywords = listOf("garden egg", "yam and garden egg", "boiled yam", "egg sauce", "yam"),
            duration = "10:15",
            viewCountDisplay = "540K views",
            rating = 4.91f,
            ratingDisplay = "4.9 ★ (Trending)",
            chefTip = "Boil garden eggs till soft and crush lightly. Sauté with smoked fish and palm oil for that nostalgic rustic flavour."
        ),
        NigerianCookVideo(
            id = "vid_plantain_egg_ify",
            videoId = "Pql4ypGGfA4",
            title = "Perfect Fried Plantain (Dodo) and Nigerian Egg Stew",
            cookName = "Ify's Kitchen",
            channelName = "Ify's Kitchen",
            dishCategory = "Breakfast & Quick Meals",
            matchingKeywords = listOf("plantain", "dodo", "fried plantain", "egg sauce", "eggs"),
            duration = "08:50",
            viewCountDisplay = "680K views",
            rating = 4.9f,
            ratingDisplay = "4.9 ★ (Comfort Meal)",
            chefTip = "Pick ripe plantains that have yellow skin with black spots for sweet caramelization without becoming overly greasy."
        ),

        // Pepper Soup & Grills
        NigerianCookVideo(
            id = "vid_peppersoup_tolani",
            videoId = "a1HCVVBtm4s",
            title = "Spicy Nigerian Catfish / Goat Meat Pepper Soup (Point & Kill)",
            cookName = "Chef Tolani",
            channelName = "Diary of a Kitchen Lover",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("pepper soup", "catfish", "goat meat", "soup", "point and kill"),
            duration = "13:55",
            viewCountDisplay = "1.2M views",
            rating = 4.98f,
            ratingDisplay = "5.0 ★ (Sensational)",
            chefTip = "Wash catfish with lime or hot water to remove slime completely. Add scent leaves (efinrin) right before turning off heat."
        ),
        NigerianCookVideo(
            id = "vid_suya_lola",
            videoId = "BCGpwVLxJG8",
            title = "How to Make Authentic Nigerian Beef Suya & Yaji Spice",
            cookName = "Chef Lola's Kitchen",
            channelName = "Chef Lola's Kitchen",
            dishCategory = "Snacks & Street Food",
            matchingKeywords = listOf("suya", "beef suya", "grill", "yaji", "kuli kuli"),
            duration = "10:40",
            viewCountDisplay = "920K views",
            rating = 4.93f,
            ratingDisplay = "4.9 ★ (Street Legend)",
            chefTip = "Thinly slice beef against the grain and marinate with kuli-kuli powder, garlic, ginger, and bouillon for at least 1 hour."
        ),
        NigerianCookVideo(
            id = "vid_ofada_sisiyemmie",
            videoId = "8AD-yN3BC7U",
            title = "How to Make Ayamase (Designer Stew / Ofada Sauce)",
            cookName = "Sisi Yemmie",
            channelName = "Sisi Yemmie TV",
            dishCategory = "Soups & Stews",
            matchingKeywords = listOf("ofada", "ayamase", "designer stew", "ofada rice", "green pepper"),
            duration = "15:10",
            viewCountDisplay = "1.1M views",
            rating = 4.95f,
            ratingDisplay = "5.0 ★ (Party Special)",
            chefTip = "Bleach palm oil in a tightly covered pot until translucent brown, allow to cool before adding blended green bell peppers."
        )
    )

    fun findBestVideoForDish(dishName: String): NigerianCookVideo {
        val lower = dishName.lowercase(Locale.ROOT).trim()

        // 1. Direct keyword match
        val matched = CURATED_VIDEOS.firstOrNull { video ->
            video.matchingKeywords.any { kw -> lower.contains(kw) }
        }
        if (matched != null) return matched

        // 2. Category matching
        return when {
            lower.contains("soup") -> CURATED_VIDEOS.first { it.id == "vid_egusi_sisiyemmie" }
            lower.contains("yam") -> CURATED_VIDEOS.first { it.id == "vid_yam_gardenegg_zeelicious" }
            lower.contains("rice") -> CURATED_VIDEOS.first { it.id == "vid_jollof_sisiyemmie" }
            lower.contains("akara") || lower.contains("pap") || lower.contains("ogi") -> CURATED_VIDEOS.first { it.id == "vid_akara_floc" }
            else -> CURATED_VIDEOS.first()
        }
    }

    fun searchVideos(
        query: String = "",
        selectedCook: String = "All Cooks",
        selectedCategory: String = "All Categories"
    ): List<NigerianCookVideo> {
        val lowerQuery = query.lowercase(Locale.ROOT).trim()

        return CURATED_VIDEOS.filter { video ->
            val matchesQuery = lowerQuery.isBlank() ||
                    video.title.lowercase(Locale.ROOT).contains(lowerQuery) ||
                    video.cookName.lowercase(Locale.ROOT).contains(lowerQuery) ||
                    video.channelName.lowercase(Locale.ROOT).contains(lowerQuery) ||
                    video.matchingKeywords.any { it.contains(lowerQuery) }

            val matchesCook = selectedCook == "All Cooks" || video.cookName.contains(selectedCook, ignoreCase = true) || video.channelName.contains(selectedCook, ignoreCase = true)

            val matchesCategory = selectedCategory == "All Categories" || video.dishCategory.equals(selectedCategory, ignoreCase = true)

            matchesQuery && matchesCook && matchesCategory
        }
    }
}
