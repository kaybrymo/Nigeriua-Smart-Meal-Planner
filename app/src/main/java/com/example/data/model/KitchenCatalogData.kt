package com.example.data.model

data class SoupStewCatalogItem(
    val name: String,
    val category: String,
    val heritage: String,
    val description: String,
    val keyIngredients: String,
    val cookTime: String
)

data class ProteinPrepStyleItem(
    val name: String,
    val style: String,
    val description: String,
    val suitableMeats: String,
    val cookTime: String
)

data class MealSpiceBlendItem(
    val name: String,
    val targetMeal: String,
    val description: String,
    val spices: String,
    val usageTip: String
)

object KitchenCatalogData {
    val soupsAndStews = listOf(
        SoupStewCatalogItem(
            name = "Cow Meat Pepper Soup",
            category = "Pepper Soup",
            heritage = "Pan-Nigerian / Bukka Style",
            description = "Piping hot, fragrant herbal broth with tender braised beef cuts, tripe (shaki), and authentic toasted pepper soup aromatics.",
            keyIngredients = "Cow meat, Shaki, Ehuru, Uda pod, Uziza seeds, Scent leaf, Scotch bonnet, Crayfish",
            cookTime = "45 mins"
        ),
        SoupStewCatalogItem(
            name = "Fish & Intestine Pepper Soup",
            category = "Pepper Soup",
            heritage = "Niger Delta & Lagos Bukka",
            description = "A beloved combination of fresh catfish cuts and tender cow intestines simmered in hot pepper broth with fresh scent leaves.",
            keyIngredients = "Fresh Catfish, Cow Intestines, Pepper soup spices, Scent leaf, Scotch bonnet",
            cookTime = "35 mins"
        ),
        SoupStewCatalogItem(
            name = "Catfish Pepper Soup (Point & Kill)",
            category = "Pepper Soup",
            heritage = "Pan-Nigerian Classic",
            description = "Iconic Nigerian catfish pepper soup cooked with hot-water cleaned fresh catfish, ehuru, uziza, and fresh efirin scent leaves.",
            keyIngredients = "Fresh Catfish, Ehuru, Uda, Uziza seeds, Fresh scent leaf, Scotch bonnet",
            cookTime = "25 mins"
        ),
        SoupStewCatalogItem(
            name = "Goat Meat Pepper Soup",
            category = "Pepper Soup",
            heritage = "Popular across Nigeria",
            description = "Rich, aromatic goat meat broth infused with traditional spices, chili peppers, and cooling scent leaves.",
            keyIngredients = "Goat meat, Uda pod, African nutmeg (Ehuru), Uziza, Scent leaf, Onions",
            cookTime = "50 mins"
        ),
        SoupStewCatalogItem(
            name = "Assorted Meat Pepper Soup",
            category = "Pepper Soup",
            heritage = "Popular across Nigeria",
            description = "Tender combination of cow leg, ponmo, liver, and shaki slow-simmered in medicinal pepper broth.",
            keyIngredients = "Assorted Meats, Ponmo, Shaki, Liver, Pepper soup spices, Scent leaf",
            cookTime = "55 mins"
        ),
        SoupStewCatalogItem(
            name = "Egusi Soup (Melon Seed Soup)",
            category = "Traditional Native Soup",
            heritage = "Yoruba, Igbo, Edo & Pan-Nigerian",
            description = "Rich ground melon seed soup with clumps, fried in palm oil with bitterleaf or ugu, smoked fish, and assorted meats.",
            keyIngredients = "Ground Egusi, Palm oil, Ugu leaves, Stockfish, Smoked catfish, Crayfish, Iru",
            cookTime = "40 mins"
        ),
        SoupStewCatalogItem(
            name = "Efo Riro (Rich Vegetable Soup)",
            category = "Traditional Native Soup",
            heritage = "Yoruba Specialty",
            description = "Richly seasoned spinach/shoko soup cooked in coarse pepper reduction with iru, smoked catfish, and cow skin ponmo.",
            keyIngredients = "Fresh Shoko/Ugu, Palm oil, Scotch bonnet, Bell peppers, Iru (locust beans), Smoked fish",
            cookTime = "35 mins"
        ),
        SoupStewCatalogItem(
            name = "Buka Stew (Mama Put Style)",
            category = "Rich Traditional Stew",
            heritage = "Yoruba Bukka Heritage",
            description = "Deep red, rich bleached palm oil and vegetable oil stew simmered with boiled eggs, fried beef, and shaki.",
            keyIngredients = "Plum tomatoes, Bell peppers (Tatashe), Scotch bonnet, Palm oil, Assorted meats, Boiled eggs",
            cookTime = "50 mins"
        ),
        SoupStewCatalogItem(
            name = "Ayamase / Ofada Designer Stew",
            category = "Rich Traditional Stew",
            heritage = "Yoruba Heritage",
            description = "Bleached palm oil stew made exclusively with coarse green scotch bonnets, locust beans (iru), boiled eggs, and bite-sized assorted offal.",
            keyIngredients = "Green Scotch bonnet peppers, Green bell peppers, Bleached palm oil, Iru, Boiled eggs, Diced assorted meats",
            cookTime = "45 mins"
        ),
        SoupStewCatalogItem(
            name = "Ogbono Soup (Draw Soup)",
            category = "Traditional Native Soup",
            heritage = "Igbo, Edo & Pan-Nigerian",
            description = "Silky, viscous wild African mango seed soup cooked with bitterleaf, okro, and abundant dried fish.",
            keyIngredients = "Milled Ogbono seeds, Palm oil, Crayfish, Stockfish head, Bitterleaf/Ugu, Dry pepper",
            cookTime = "30 mins"
        ),
        SoupStewCatalogItem(
            name = "Banga Soup (Palm Nut Soup)",
            category = "Traditional Native Soup",
            heritage = "Niger Delta (Urhobo, Isoko, Itsekiri)",
            description = "Silky, fragrant soup extracted from fresh oily palm nuts, seasoned with oburunbebe stick, beletiete leaves, and fresh fish.",
            keyIngredients = "Fresh palm nut concentrate, Beletiete leaves, Oburunbebe stick, Dried catfish, Fresh fish, Crayfish",
            cookTime = "45 mins"
        ),
        SoupStewCatalogItem(
            name = "Ofe Nsala (White Soup)",
            category = "Traditional Native Soup",
            heritage = "Igbo Specialty (Anambra)",
            description = "Clear, palm-oil-free spicy soup thickened with mashed boiled yam and flavored with utazi leaves and fresh catfish.",
            keyIngredients = "Fresh Catfish, Pounded yam thickener, Utazi leaves, Ogiri, Uziza seeds, Crayfish",
            cookTime = "30 mins"
        ),
        SoupStewCatalogItem(
            name = "Afang Soup",
            category = "Traditional Native Soup",
            heritage = "Efik / Ibibio (Calabar)",
            description = "Luxurious, dark green soup combining finely shredded dried afang (okazi) leaves with fresh succulent waterleaf and seafood.",
            keyIngredients = "Afang (Okazi) leaves, Waterleaf, Palm oil, Periwinkles, Stockfish, Cow foot, Crayfish",
            cookTime = "45 mins"
        )
    )

    val proteinPrepStyles = listOf(
        ProteinPrepStyleItem(
            name = "Peppered Meat (Party Asun Style)",
            style = "Flash Fried & Tossed in Coarse Pepper",
            description = "Tender goat meat or beef boiled in rich aromatics, flash-fried to seal juices, and stir-tossed in roughly crushed fiery peppers and sliced red onions.",
            suitableMeats = "Goat meat, Beef, Cow leg, Shaki, Gizzard",
            cookTime = "35 mins"
        ),
        ProteinPrepStyleItem(
            name = "Spicy Peppered Fish",
            style = "Deep Fried & Glazed in Sweet & Fiery Stew",
            description = "Crispy golden fried Titus or Croaker fillets coated in a luscious reduction of tomatoes, scotch bonnets, garlic, and fresh bell pepper strips.",
            suitableMeats = "Titus (Mackerel), Croaker, Tilapia, Hake",
            cookTime = "30 mins"
        ),
        ProteinPrepStyleItem(
            name = "Nigerian Barbecue Grilled Fish",
            style = "Charcoal Barbecue / Oven Roasted",
            description = "Whole fresh catfish or tilapia deeply scored and marinated with crushed ginger, garlic, scotch bonnet, and suya spice, then grilled over charcoal.",
            suitableMeats = "Whole Fresh Catfish, Tilapia, Croaker",
            cookTime = "40 mins"
        ),
        ProteinPrepStyleItem(
            name = "Suya Spiced Grilled Beef Skewers",
            style = "Skewered & Dusted in Yaji Spice",
            description = "Paper-thin slices of lean beef threaded on bamboo skewers, rubbed with ground kuli-kuli yaji spice, and grilled until caramelized and smoky.",
            suitableMeats = "Beef flank, Sirloin, Chicken breast, Liver",
            cookTime = "25 mins"
        ),
        ProteinPrepStyleItem(
            name = "Seasoned Boiled Assorted Meat",
            style = "Slow Simmered Savory Broth",
            description = "Layered cooking of tough cuts (shaki, ponmo, abodi) with onions, thyme, curry, and garlic until fork-tender with concentrated rich meat stock.",
            suitableMeats = "Shaki, Ponmo, Abodi, Roundabout, Beef, Liver",
            cookTime = "50 mins"
        ),
        ProteinPrepStyleItem(
            name = "Crispy Fried Titus / Mackerel with Onion Gravy",
            style = "Seasoned & Pan/Deep Fried",
            description = "Thick steaks of mackerel seasoned with salt, thyme, curry, and garlic, fried till golden crispy outside, and topped with sautéed onion rings.",
            suitableMeats = "Titus (Mackerel), Panla (Hake), Sardines",
            cookTime = "20 mins"
        ),
        ProteinPrepStyleItem(
            name = "Peppered Chicken & Gizzard (Gizdodo)",
            style = "Fried & Tossed with Sweet Plantains",
            description = "Bite-sized seasoned chicken and crunchy gizzards fried and tossed with caramelized fried sweet plantain cubes in spicy pepper glaze.",
            suitableMeats = "Chicken, Turkey, Gizzards, Sweet Plantain",
            cookTime = "35 mins"
        ),
        ProteinPrepStyleItem(
            name = "Slow-Braised Cow Foot & Ponmo",
            style = "Braised in Rich Native Broth",
            description = "Gelatinous cow foot and tender brown cow skin slow-cooked with scent leaves, crayfish, and seasoning until meltingly tender.",
            suitableMeats = "Cow foot, Soft brown ponmo, Oxtail",
            cookTime = "60 mins"
        )
    )

    val mealSpiceBlends = listOf(
        MealSpiceBlendItem(
            name = "Traditional Pepper Soup Spice Blend",
            targetMeal = "Cow Meat, Catfish & Goat Pepper Soups",
            description = "The quintessential medicinal Nigerian aromatic blend that produces deep warmth and spicy fragrant notes.",
            spices = "Toasted Ehuru (African Nutmeg), De-seeded Uda pods, Uziza peppercorns, Dried ginger, Scent leaves (Efirin)",
            usageTip = "Always remove bitter black seeds from Uda pods! Toast whole spices 2 mins in dry pan before milling."
        ),
        MealSpiceBlendItem(
            name = "Delta Banga & Ofe Akwu Spice Blend",
            targetMeal = "Urhobo Banga Soup, Ofe Akwu & Delta Starch",
            description = "Earthy herbal aromatics that infuse palm nut broth with sweet woody tones and unmistakable Niger Delta character.",
            spices = "Ground Beletiete leaves, Bruised Oburunbebe stick (licorice bark), Crushed Aidan fruit (Uyayak), Ataiko, Rogojie",
            usageTip = "Drop bruised Oburunbebe stick into simmering palm nut broth for 20 mins; remove stick before serving."
        ),
        MealSpiceBlendItem(
            name = "Authentic Northern Suya Yaji Mix",
            targetMeal = "Beef Suya Skewers, Asun, Kilishi & Grilled Fish",
            description = "Fiery, savory, nutty dry rub developed by Hausa butchers (Mai Suya) across Northern Nigeria.",
            spices = "Roasted Kuli-Kuli peanut meal, Hot Cameroon red chili, Ground ginger, Garlic powder, White pepper, Sea salt",
            usageTip = "Use defatted roasted kuli-kuli powder for authentic dry crumb texture. Generously coat meats before and after grilling."
        ),
        MealSpiceBlendItem(
            name = "Party Jollof Rice Aromatic Blend",
            targetMeal = "Smoky Nigerian Party Jollof & Fried Rice",
            description = "The foundational aromatic spice secret behind the irresistible aroma of Nigerian celebration rice.",
            spices = "Whole Bay leaves, Dried thyme, Nigerian Madras curry powder, Ground nutmeg, White pepper, Alligator pepper",
            usageTip = "Bloom curry and thyme in the hot cooking oil with bay leaves and tomato paste for 60 seconds before adding liquids."
        ),
        MealSpiceBlendItem(
            name = "Native Pot Umami Aromatics",
            targetMeal = "Egusi Soup, Efo Riro, Ofe Owerri & Abula",
            description = "Traditional fermentation aromatics packed with natural glutamates that provide deep savory umami.",
            spices = "Fermented African Locust Beans (Iru / Dawadawa), Fermented Castor seeds (Ogiri Igbo), Sun-dried Crayfish, Smoked fish flakes",
            usageTip = "Rinse iru and gently sauté in warm unbleached palm oil for 90 seconds to unleash its mouthwatering fragrant aroma."
        ),
        MealSpiceBlendItem(
            name = "Ayamase Green Aromatics & Base",
            targetMeal = "Authentic Ofada Designer Stew",
            description = "Signature aromatic blend of charred green peppers, locust beans, and smoked fish.",
            spices = "Coarse green scotch bonnets, Green bell peppers, Washed Iru Woro, Coarse crayfish, Smoked catfish bits",
            usageTip = "Bleach red palm oil in a tightly covered pot until translucent; add iru and coarse green pepper puree."
        )
    )
}
