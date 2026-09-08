package com.example.engine

import java.util.Locale

data class RecipePreparationGuide(
    val dishName: String,
    val category: String,
    val regionCuisine: String,
    val prepTime: String,
    val cookTime: String,
    val servings: String,
    val ingredients: List<String>,
    val steps: List<String>,
    val chefTips: String,
    val recommendedDrink: String,
    val recommendedAccompaniment: String
)

data class FoodHarmonyResult(
    val primaryFood: String,
    val foodCategory: String,
    val recommendedSoups: List<String>,
    val selectedSoup: String?,
    val recommendedDrinks: List<String>,
    val selectedDrink: String,
    val recommendedProteins: List<String>,
    val selectedProtein: String,
    val culinaryExplanation: String,
    val recipeGuide: RecipePreparationGuide
)

object CulinaryHarmonizer {

    val AFRICAN_DRINKS = listOf(
        "Soy Milk (Wara / Homemade)",
        "Chilled Zobo Drink (Hibiscus & Ginger)",
        "Kunu Zaki (Spiced Millet & Sweet Potato)",
        "Tigernut Milk (Kunu Aya / Ofio)",
        "Palm Wine (Fresh Emu / Oguro)",
        "Nigerian Chapman (Fanta, Sprite, Bitters)",
        "Fura Da Nono (Millet & Fermented Milk)",
        "Ginger & Honey Spiced Drink"
    )

    fun getPreparationGuide(dishName: String, fallbackIngredients: String = ""): RecipePreparationGuide {
        val normalized = dishName.lowercase(Locale.ROOT).trim()

        return when {
            normalized.contains("garden egg") || (normalized.contains("yam") && normalized.contains("egg")) -> {
                RecipePreparationGuide(
                    dishName = "Boiled Yam + Garden Egg Sauce",
                    category = "Tuber & Sauce",
                    regionCuisine = "Popular across Nigeria (Eastern & Western heritage)",
                    prepTime = "15 mins",
                    cookTime = "25 mins",
                    servings = "4 servings",
                    ingredients = listOf(
                        "1 medium Tuber of White Pona Yam (peeled & sliced into rounds)",
                        "8-10 Fresh Garden Eggs (Anara / Aubergines)",
                        "1 cooking spoon Pure Bleached Palm Oil",
                        "2 tablespoons Ground Crayfish",
                        "1 medium Smoked Catfish or Titus (washed & deboned)",
                        "1 large Red Onion (chopped)",
                        "3 Scotch Bonnet Peppers / Rodo (crushed or chopped)",
                        "2 Seasoning / Bouillon Cubes",
                        "Salt to taste"
                    ),
                    steps = listOf(
                        "Peel the yam, slice into 1-inch thick rounds, and wash thoroughly in cold water. Place in a pot with water just covering the slices, add 1 tsp salt, and boil for 20 minutes until fork-tender.",
                        "While yam boils, wash the garden eggs and pluck off the green stems. Boil them in a separate small pot of water for 8-10 minutes until soft and tender.",
                        "Drain the boiled garden eggs. Coarsely mash them using a traditional clay mortar and pestle (or gently crush with a potato masher/fork so some texture remains).",
                        "In a skillet or pot, heat the palm oil over medium heat for 2 minutes (gently bleached, not smoking). Add chopped onions and sauté for 2 minutes until translucent and aromatic.",
                        "Add the crushed scotch bonnet peppers and ground crayfish. Sauté on medium-low heat for 4-5 minutes until the fragrant pepper oil bubbles up.",
                        "Gently fold in the mashed garden eggs and flaked smoked fish. Crumble in the seasoning cubes and a pinch of salt to taste.",
                        "Reduce the heat to low, cover the pan, and allow the garden egg sauce to simmer for 5 minutes so the fish infuses into the sauce.",
                        "Serve piping hot with the steaming boiled yam slices. Enjoy with a glass of chilled fresh Soy Milk or Zobo!"
                    ),
                    chefTips = "Do not puree the garden eggs in a blender—the authentic rustic texture comes from coarse mashing in a mortar! For extra aroma, toss in a handful of sliced scent leaf (effirin) right before turning off the heat.",
                    recommendedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedAccompaniment = "Smoked Catfish & Extra Garden Egg Sauce"
                )
            }

            normalized.contains("fufu") || normalized.contains("akpu") -> {
                RecipePreparationGuide(
                    dishName = "Fufu (Cassava Swallow) with Rich Egusi Soup",
                    category = "Swallow & Soup",
                    regionCuisine = "Popular across Nigeria (Igbo & Pan-Nigerian)",
                    prepTime = "20 mins",
                    cookTime = "35 mins",
                    servings = "4-6 servings",
                    ingredients = listOf(
                        "1 kg Fermented Cassava Paste (Fufu dough) or Fufu Flour",
                        "2 cups Ground Melon Seeds (Egusi)",
                        "1 cup Bleached Palm Oil",
                        "2 cups Chopped Fresh Ugu / Spinach or washed Bitterleaf",
                        "500g Assorted Meats (Beef, Shaki, Ponmo) & Smoked Catfish",
                        "3 tablespoons Ground Crayfish & Locust Beans (Iru)",
                        "4 Scotch Bonnet Peppers & 2 Tatashe (blended)",
                        "Seasoning cubes and salt to taste"
                    ),
                    steps = listOf(
                        "Season and boil your assorted meat, stockfish, and shaki with onions and seasoning cubes until tender. Reserve the rich savory meat broth.",
                        "In a bowl, mix the ground Egusi with warm water or meat stock and diced onions until it forms a thick paste with clumps.",
                        "Heat palm oil in a pot until warm. Spoon in the egusi paste clumps and allow to fry undisturbed for 6-8 minutes on low heat to form firm appetizing curd balls.",
                        "Pour in the blended scotch bonnet and tatashe pepper sauce, iru (locust beans), and ground crayfish. Stir gently and simmer for 10 minutes.",
                        "Add the pre-cooked assorted meats, deboned smoked catfish, and reserved meat stock. Simmer until the soup thickens to your desired consistency.",
                        "Stir in the washed chopped ugu or bitterleaf greens. Cook for 3-4 minutes to retain nutrients, then turn off heat.",
                        "To prepare the Fufu: In a clean pot, stir cassava paste with water continuously on medium heat with a wooden spatula (omorogun) until it transforms into a smooth, stretchy, elastic white dough.",
                        "Mold the hot fufu into smooth balls, wrap in leaves or cling film, and serve alongside the bubbling egusi soup!"
                    ),
                    chefTips = "Frying the egusi paste into clumps gives the soup that coveted lumpy texture. The slight fermentation in Fufu is cut through magically by chilled plant-based Soy Milk or tart Hibiscus Zobo!",
                    recommendedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedAccompaniment = "Egusi Soup with Assorted Shaki & Goat Meat"
                )
            }

            normalized.contains("amala") -> {
                RecipePreparationGuide(
                    dishName = "Amala Dudu with Abula (Ewedu, Gbegiri & Buka Stew)",
                    category = "Swallow & Soup",
                    regionCuisine = "Yoruba (Oyo & Western Nigeria)",
                    prepTime = "15 mins",
                    cookTime = "30 mins",
                    servings = "4 servings",
                    ingredients = listOf(
                        "2 cups Yam Flour (Elubo)",
                        "1 bunch Fresh Ewedu leaves (picked and washed)",
                        "1 cup Peeled Brown Beans (cooked until mushy for Gbegiri)",
                        "1 cooking spoon Palm Oil & Buka Tomato-Pepper Stew",
                        "1 tablespoon Ground Crayfish & Iru (Locust Beans)",
                        "Ogufe (Goat Meat) & Assorted Tripe (Shaki)",
                        "Seasoning cubes and salt"
                    ),
                    steps = listOf(
                        "Boil clean water in a heavy-bottomed pot. Lower heat, gradually sift in the elubo (yam flour), and turn vigorously with a wooden turner (omorogun) until smooth and lump-free.",
                        "Add a splash of hot water, cover, and let steam for 3-4 minutes, then turn again into a glossy, silky dark brown amala dough.",
                        "For Gbegiri: Puree or sieve the well-boiled soft brown beans into a smooth velvet paste. Cook in a pot with palm oil, crayfish, iru, and seasoning until silky yellow.",
                        "For Ewedu: Boil ewedu leaves with a pinch of potash or baking soda. Whisk with a traditional ijabe whisk (or quick blitz in a blender) with iru and crayfish until frothy and stretchy.",
                        "Assemble Abula: Spoon hot Gbegiri and silky Ewedu side-by-side into a wide bowl, topped with deep fried Buka stew and tender goat meat.",
                        "Wrap amala balls and serve hot!"
                    ),
                    chefTips = "A pinch of iru in both Ewedu and Gbegiri is the soul of authentic Abula. Amala is famously light on the stomach—pair it with chilled Zobo or cold Soy Milk for refreshing digestion.",
                    recommendedDrink = "Chilled Zobo Drink (Hibiscus & Ginger)",
                    recommendedAccompaniment = "Abula (Ewedu + Gbegiri) with Buka Goat Meat"
                )
            }

            normalized.contains("pounded yam") || normalized.contains("iyan") -> {
                RecipePreparationGuide(
                    dishName = "Pounded Yam (Iyan) with Efo Riro Elegusi",
                    category = "Swallow & Soup",
                    regionCuisine = "Yoruba (Ekiti/Ondo) & Pan-Nigerian",
                    prepTime = "20 mins",
                    cookTime = "35 mins",
                    servings = "4-5 servings",
                    ingredients = listOf(
                        "1 large Tuber White Pona Yam (peeled and boiled)",
                        "2 bunches Soko / Tete Greens (blanched & chopped)",
                        "1 cup Palm oil & 3 spoons Ground Crayfish",
                        "Coarsely blended Tatashe, Scotch Bonnet & Onions (boiled down)",
                        "Smoked Catfish, Panla, Cow Leg & Fried Beef",
                        "Locust beans (Iru woro), bouillon cubes, salt"
                    ),
                    steps = listOf(
                        "Cut yam into rounds, boil until completely soft without salt.",
                        "Transfer hot yam slices into a wooden mortar (or food processor with dough blade). Pound firmly until elastic, stretchy, and lump-free.",
                        "In a pot, heat palm oil with sliced onions and aromatic iru.",
                        "Pour in boiled-down coarse pepper paste and fry until oil surfaces.",
                        "Add smoked catfish, deboned panla, and beef. Stir in ground crayfish and seasoning cubes.",
                        "Fold in blanched greens. Cook for 3 minutes on low heat.",
                        "Serve piping hot pounded yam with lush Efo Riro!"
                    ),
                    chefTips = "Always boil the yam till it's exceptionally soft so the pounded yam attains maximum stretchiness without lumps. Pairs divinely with Tigernut Milk (Kunu Aya) or Soy Milk.",
                    recommendedDrink = "Tigernut Milk (Kunu Aya / Ofio)",
                    recommendedAccompaniment = "Efo Riro with Smoked Panla & Beef"
                )
            }

            normalized.contains("jollof") -> {
                RecipePreparationGuide(
                    dishName = "Smoky Nigerian Party Jollof Rice",
                    category = "Rice Dish",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "25 mins",
                    cookTime = "45 mins",
                    servings = "6 servings",
                    ingredients = listOf(
                        "4 cups Nigerian Long Grain Parboiled Rice",
                        "6 Fresh Tomatoes, 4 Red Tatashe (Bell Peppers), 4 Scotch Bonnets & 2 Onions (blended smooth)",
                        "2 tablespoons Tomato Paste",
                        "1 cup Vegetable Oil & 2 tablespoons Butter",
                        "Rich Chicken / Turkey Stock, Curry Powder, Thyme, Bay leaves",
                        "Fried Chicken or Turkey & Fried Ripe Plantain (Dodo)"
                    ),
                    steps = listOf(
                        "Boil and reduce the blended tomato-pepper sauce until the liquid evaporates.",
                        "In a large pot, heat oil, sauté sliced onions and tomato paste for 5 minutes until deep red.",
                        "Add the reduced pepper sauce, curry, thyme, crushed bay leaves, and bouillon cubes. Fry until oil separates.",
                        "Pour in hot seasoned chicken stock and bring to a rolling boil.",
                        "Wash parboiled rice thoroughly in warm water until water runs crystal clear. Pour rice into the bubbling stock.",
                        "Seal pot tightly with foil paper and lid so steam cooks the rice evenly on low heat for 30 minutes.",
                        "Once cooked, turn up heat for 3-5 minutes to allow the bottom to catch gently for that iconic Nigerian party firewood aroma!",
                        "Serve with sweet fried plantain (dodo) and spiced chicken."
                    ),
                    chefTips = "The foil seal is the non-negotiable secret to fluffy grains that never get soggy. Enjoy with refreshing Chapman or cold Soy Milk!",
                    recommendedDrink = "Nigerian Chapman (Fanta, Sprite, Bitters)",
                    recommendedAccompaniment = "Fried Plantain (Dodo) & Peppered Chicken"
                )
            }

            normalized.contains("fish") && normalized.contains("intestine") -> {
                RecipePreparationGuide(
                    dishName = "Fish & Intestine Pepper Soup",
                    category = "Traditional Pepper Soup",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "20 mins",
                    cookTime = "40 mins",
                    servings = "4-6 servings",
                    ingredients = listOf(
                        "1 large Fresh Catfish or Titus (cut into steaks & washed)",
                        "500g Cow Intestines (Shaki, Roundabout, Abodi - parboiled till tender)",
                        "2 tablespoons Traditional Pepper Soup Spice (Ehuru, Uda, Uziza seeds)",
                        "1 handful Fresh Scent Leaves (Efirin / Nchanwu - chopped)",
                        "4 Scotch Bonnet Peppers / Ata Rodo (coarsely pounded)",
                        "2 tablespoons Ground Crayfish",
                        "1 medium Red Onion (chopped)",
                        "3 Seasoning / Bouillon Cubes",
                        "Salt to taste"
                    ),
                    steps = listOf(
                        "Clean the cow intestines thoroughly with lime/salt and pre-cook with onions and seasoning for 30 minutes until soft and tender. Keep the rich intestine stock.",
                        "Wash the fresh fish steaks with warm salted water or lime to remove all slime.",
                        "In a deep pot, combine the pre-cooked intestines and their rich stock with 3 extra cups of water. Bring to a rapid rolling boil.",
                        "Stir in the pepper soup spice blend, ground crayfish, crushed scotch bonnet peppers, and sliced onions. Simmer for 8 minutes so the broth becomes deeply aromatic.",
                        "Carefully lay the fresh fish steaks into the bubbling pepper soup pot without stirring aggressively to prevent the fish from breaking.",
                        "Season with bouillon cubes and salt. Reduce heat to medium and simmer gently for 10-12 minutes until fish is thoroughly cooked.",
                        "Scatter the freshly shredded scent leaves over the simmering soup and turn off the heat after 1 minute.",
                        "Ladle the steaming, aromatic broth with tender fish and savory intestine into deep bowls. Serve with boiled white yam, ripe plantain, or agidi."
                    ),
                    chefTips = "Always pre-cook the cow intestines first until tender before adding the delicate fresh fish, because fish cooks in just 10 minutes. Scent leaves at the very end lock in the therapeutic botanical oils!",
                    recommendedDrink = "Chilled Zobo Drink (Hibiscus & Ginger)",
                    recommendedAccompaniment = "Boiled White Yam Slices or Steamed Plantain"
                )
            }

            (normalized.contains("cow") || normalized.contains("beef") || normalized.contains("eran malu")) && normalized.contains("pepper soup") -> {
                RecipePreparationGuide(
                    dishName = "Cow Meat Pepper Soup (Eran Malu)",
                    category = "Traditional Pepper Soup",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "15 mins",
                    cookTime = "50 mins",
                    servings = "4-6 servings",
                    ingredients = listOf(
                        "1 kg Beef / Cow Meat chunks (with some marrow bone & brisket)",
                        "2.5 tablespoons Authentic Pepper Soup Spice (toasted Ehuru, Uda, Uziza)",
                        "1 generous bunch Fresh Scent Leaves (Efirin / Nchanwu - shredded)",
                        "5 Scotch Bonnet Peppers (Ata Rodo - pounded)",
                        "2 medium Onions (finely diced)",
                        "2 tablespoons Dry Crayfish (coarsely blended)",
                        "3 Seasoning Cubes (Knorr / Maggi)",
                        "1 teaspoon Ginger & Garlic paste",
                        "Salt to taste"
                    ),
                    steps = listOf(
                        "Wash beef cuts thoroughly. Place in a heavy cooking pot with diced onions, ginger, garlic, 2 seasoning cubes, and a pinch of salt.",
                        "Cover and steam the beef in its natural juices on medium heat for 10 minutes to lock in the rich beef flavor.",
                        "Pour in 5 to 6 cups of water and bring to a vigorous boil. Simmer on medium-low heat for 35 minutes until the beef is succulent and fork-tender.",
                        "Add the toasted pepper soup spice mix, crushed scotch bonnets, and ground crayfish. Stir well so the fragrant spice oils infuse the beef broth.",
                        "Taste the broth and adjust with seasoning and salt as preferred.",
                        "Toss in the freshly sliced scent leaves and let simmer uncovered for 2 minutes to release its herbal perfume.",
                        "Serve piping hot in bowls with steaming boiled yam, sweet boiled plantain, or chilled drinks."
                    ),
                    chefTips = "Toasting whole ehuru (calabash nutmeg) on a dry skillet before removing the shell and grinding releases rich smoky essential oils that make Nigerian pepper soup unmistakable.",
                    recommendedDrink = "Palm Wine (Fresh Emu) or Chilled Zobo",
                    recommendedAccompaniment = "Boiled Pona Yam or Sweet Plantains"
                )
            }

            normalized.contains("catfish") && normalized.contains("pepper soup") -> {
                RecipePreparationGuide(
                    dishName = "Catfish Pepper Soup (Point & Kill)",
                    category = "Traditional Pepper Soup",
                    regionCuisine = "Popular across Nigeria (Delta & Pan-Nigerian)",
                    prepTime = "15 mins",
                    cookTime = "20 mins",
                    servings = "3-4 servings",
                    ingredients = listOf(
                        "1 kg Live/Fresh Catfish (cut into thick steaks)",
                        "2 tablespoons Roasted Pepper Soup Spices",
                        "1 bunch Fresh Scent Leaves & a few Utazi leaves (chopped)",
                        "4 Scotch Bonnet Peppers (chopped)",
                        "2 tablespoons Ground Crayfish",
                        "1 large White Onion (sliced)",
                        "2 Bouillon cubes & 1 tsp salt"
                    ),
                    steps = listOf(
                        "Wash catfish thoroughly with hot water or alum/lime to remove slimy coating. Rinse immediately in cold water so flesh stays firm.",
                        "In a pot, bring 4 cups of seasoned water to a boil with onions, pepper soup spice, pounded peppers, and crayfish.",
                        "Gently lower the washed catfish steaks into the boiling aromatic broth.",
                        "Cover and simmer on medium heat for 12-15 minutes without stirring with a spoon (gently swirl the pot instead).",
                        "Stir in shredded scent leaves and utazi. Let rest 2 minutes off heat before serving."
                    ),
                    chefTips = "Never stir catfish with a metal spoon while cooking, or the steaks will disintegrate! Always gently rotate or swirl the cooking pot.",
                    recommendedDrink = "Chilled Zobo Drink or Nigerian Chapman",
                    recommendedAccompaniment = "Steamed Ripe Plantain or Agidi"
                )
            }

            normalized.contains("goat") && normalized.contains("pepper soup") -> {
                RecipePreparationGuide(
                    dishName = "Goat Meat Pepper Soup",
                    category = "Traditional Pepper Soup",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "15 mins",
                    cookTime = "45 mins",
                    servings = "4-6 servings",
                    ingredients = listOf(
                        "1 kg Goat Meat with skin (singed & cut into bite-sized pieces)",
                        "2.5 tablespoons Traditional Pepper Soup Spice blend",
                        "Fresh Scent Leaves & Uziza leaves",
                        "5 Scotch Bonnet peppers (Ata Rodo)",
                        "2 Onions, ginger, garlic, 3 bouillon cubes, salt"
                    ),
                    steps = listOf(
                        "Place goat meat pieces in pot with onions, garlic, ginger, salt, and seasoning. Steam in own juices for 10 mins.",
                        "Add 5 cups of water and cook for 30 minutes until goat meat is soft and chewable.",
                        "Stir in the aromatic pepper soup spices, crushed scotch bonnet, and crayfish.",
                        "Simmer for 10 minutes so the goat meat absorbs the deep spice broth.",
                        "Add fresh scent leaves, cook 2 minutes and remove from heat."
                    ),
                    chefTips = "Keeping the skin on the goat meat provides gelatinous texture and authentic Nigerian party taste.",
                    recommendedDrink = "Fresh Palm Wine or Chilled Ginger Cooler",
                    recommendedAccompaniment = "Boiled Yam or Steamed Bread"
                )
            }

            normalized.contains("chicken") && normalized.contains("pepper soup") -> {
                RecipePreparationGuide(
                    dishName = "Chicken Pepper Soup",
                    category = "Traditional Pepper Soup",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "15 mins",
                    cookTime = "30 mins",
                    servings = "4 servings",
                    ingredients = listOf(
                        "1 kg Village / Hard Chicken (cut into pieces)",
                        "2 tablespoons Pepper Soup Spices",
                        "Fresh Scent Leaves (Efirin)",
                        "4 Scotch Bonnet Peppers (chopped)",
                        "Onions, garlic, ginger, bouillon cubes, salt"
                    ),
                    steps = listOf(
                        "Season chicken with chopped onions, garlic, ginger, and bouillon. Boil till tender (20 mins).",
                        "Add pepper soup spice and crushed rodo peppers to the boiling chicken broth.",
                        "Simmer for 8 minutes to blend flavors.",
                        "Top with fresh scent leaves, simmer 2 minutes and serve steaming hot."
                    ),
                    chefTips = "Hard local chicken (old layer) holds up best in pepper soup, yielding a much richer, darker broth than soft broiler chicken.",
                    recommendedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedAccompaniment = "Boiled White Yam Slices"
                )
            }

            normalized.contains("peppered meat") || (normalized.contains("peppered") && normalized.contains("meat")) || normalized.contains("asun") -> {
                RecipePreparationGuide(
                    dishName = "Peppered Meat (Nigerian Party Asun Style)",
                    category = "Protein Preparation",
                    regionCuisine = "Yoruba / Pan-Nigerian Party Favorite",
                    prepTime = "15 mins",
                    cookTime = "35 mins",
                    servings = "4-6 servings",
                    ingredients = listOf(
                        "1 kg Goat Meat or Beef brisket (cut into bite-sized chunks)",
                        "8 Scotch Bonnet Peppers / Ata Rodo (coarsely crushed)",
                        "3 Red Onions (sliced into rings)",
                        "2 Bell Peppers / Tatashe (coarsely chopped)",
                        "1 tablespoon Curry & Thyme",
                        "3 Seasoning Cubes & 1 tsp Salt",
                        "Vegetable Oil for sautéing"
                    ),
                    steps = listOf(
                        "Season meat with 1 sliced onion, thyme, curry, 2 bouillon cubes, and salt. Cook until tender, keeping 1/2 cup concentrated meat stock.",
                        "Grill or shallow-fry the meat pieces until edges are lightly crisped and golden brown.",
                        "In a clean pan, heat 3 tablespoons of vegetable oil. Sauté the crushed scotch bonnet peppers and remaining onions on medium heat for 4 minutes.",
                        "Pour in the concentrated meat stock and reduce to a glossy, thick spicy pepper sauce.",
                        "Toss the crisped meat pieces into the sizzling pepper sauce. Stir thoroughly until every piece is gloriously coated in fiery pepper.",
                        "Garnish with fresh onion rings and serve hot as small chops or dinner protein!"
                    ),
                    chefTips = "Do not blend the peppers smooth—a coarse, textured crush using a mortar or pulse blender gives the iconic Nigerian peppered meat appearance.",
                    recommendedDrink = "Chilled Zobo Drink or Nigerian Chapman",
                    recommendedAccompaniment = "Jollof Rice, Fried Plantain, or Cold Beverages"
                )
            }

            normalized.contains("peppered fish") || (normalized.contains("peppered") && normalized.contains("fish")) -> {
                RecipePreparationGuide(
                    dishName = "Spicy Peppered Fish (Titus / Croaker)",
                    category = "Protein Preparation",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "15 mins",
                    cookTime = "25 mins",
                    servings = "4 servings",
                    ingredients = listOf(
                        "4 large Titus / Mackerel or Croaker fish (cleaned and cut into steaks)",
                        "6 Scotch Bonnet Peppers (coarsely pounded)",
                        "2 large Onions (1 chopped, 1 sliced in rings)",
                        "3 Tatashe / Bell peppers (crushed)",
                        "1 tablespoon Curry powder & seasoning cubes",
                        "Vegetable oil for frying and sauce",
                        "Salt to taste"
                    ),
                    steps = listOf(
                        "Season the fish steaks with salt, curry, and bouillon. Allow to marinate for 10 minutes.",
                        "Deep fry or air-fry the fish steaks until golden and crispy on the outside.",
                        "In a frying pan, heat 4 tablespoons of oil. Sauté the chopped onions, crushed tatashe, and scotch bonnet peppers for 6 minutes until sweet and aromatic.",
                        "Season the sauce with a bouillon cube and salt. Reduce heat to low.",
                        "Gently fold the fried crispy fish steaks into the sizzling pepper sauce so they absorb the spicy coat.",
                        "Garnish with fresh onion rings and serve warm."
                    ),
                    chefTips = "Fry the fish at medium-high heat so the exterior gets crisp while the inside stays juicy and flakes easily.",
                    recommendedDrink = "Chilled Zobo or Kunu Aya",
                    recommendedAccompaniment = "Fried Plantain (Dodo), Jollof Rice, or Fried Yam"
                )
            }

            normalized.contains("grilled fish") || normalized.contains("barbecue fish") || normalized.contains("tilapia") -> {
                RecipePreparationGuide(
                    dishName = "Nigerian Barbecue Grilled Fish (Tilapia / Catfish)",
                    category = "Protein Preparation",
                    regionCuisine = "Popular across Nigeria (Night Bar & Lounge Style)",
                    prepTime = "20 mins",
                    cookTime = "30 mins",
                    servings = "2-4 servings",
                    ingredients = listOf(
                        "2 whole Fresh Tilapia or Catfish (scaled, gutted & diagonally scored)",
                        "4 Scotch Bonnet Peppers (Ata Rodo)",
                        "1 large Red Onion & 4 cloves Garlic",
                        "1 piece Fresh Ginger (grated)",
                        "2 tablespoons Suya spice (Yaji) or Fish Seasoning",
                        "3 tablespoons Vegetable Oil",
                        "2 Seasoning cubes & 1 teaspoon Salt"
                    ),
                    steps = listOf(
                        "Blend scotch bonnets, onions, garlic, ginger, oil, seasoning cubes, and suya spice into a thick marinade paste.",
                        "Rub the marinade generously all over the scored fish, deep into the cuts and inside the cavity. Marinate for 30 minutes.",
                        "Preheat oven grill to 200°C (or set up charcoal barbecue).",
                        "Place fish on a greased rack and grill for 15 minutes. Turn carefully and baste with remaining marinade oil.",
                        "Grill for another 12-15 minutes until fish skin is nicely charred and aromatic, and meat is tender and juicy.",
                        "Serve piping hot with spicy pepper sauce, roasted plantain (boli), and fried yam."
                    ),
                    chefTips = "Deep diagonal cuts across the flesh are essential so the spicy garlic-ginger marinade penetrates all the way to the bone.",
                    recommendedDrink = "Chilled Nigerian Chapman or Soy Milk",
                    recommendedAccompaniment = "Roasted Plantain (Boli) & Spicy Sauce"
                )
            }

            normalized.contains("suya") -> {
                RecipePreparationGuide(
                    dishName = "Suya Spiced Grilled Beef Skewers",
                    category = "Protein Preparation",
                    regionCuisine = "Northern Nigerian (Hausa Specialty)",
                    prepTime = "20 mins",
                    cookTime = "15 mins",
                    servings = "4 servings",
                    ingredients = listOf(
                        "500g Beef flank or sirloin (sliced very thinly across the grain)",
                        "1/2 cup Authentic Suya Spice Blend (Yaji - ground kuli kuli, ginger, chili, garlic)",
                        "3 tablespoons Peanut or Vegetable Oil",
                        "1 large Red Onion (sliced into rings)",
                        "2 Fresh Plum Tomatoes (sliced)",
                        "Wooden skewers soaked in water"
                    ),
                    steps = listOf(
                        "Thread the paper-thin beef strips tightly onto soaked wooden skewers.",
                        "Brush both sides of the meat lightly with peanut oil.",
                        "Dredge and rub the skewers generously with the Yaji spice blend, pressing it firmly onto the beef.",
                        "Grill over hot charcoal barbecue or in a preheated oven at 220°C for 10-12 minutes, turning halfway and dusting with extra Yaji.",
                        "Remove when edges are caramelized and sizzling. Wrap briefly in foil/paper to rest.",
                        "Serve hot wrapped with fresh sliced red onions, juicy tomato wedges, and extra dry Yaji spice."
                    ),
                    chefTips = "Slicing the beef paper-thin against the grain is the authentic Mai-Suya secret for tender skewers that cook in minutes without becoming tough.",
                    recommendedDrink = "Kunu Zaki or Fura Da Nono",
                    recommendedAccompaniment = "Fresh Red Onions & Cabbage Slaw"
                )
            }

            normalized.contains("boiled assorted meat") || (normalized.contains("assorted") && normalized.contains("meat")) -> {
                RecipePreparationGuide(
                    dishName = "Seasoned Boiled Assorted Meat (Shaki, Abodi, Ponmo, Beef)",
                    category = "Protein Preparation",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "20 mins",
                    cookTime = "50 mins",
                    servings = "6 servings",
                    ingredients = listOf(
                        "1.5 kg Assorted Meats (Beef, Shaki, Ponmo, Abodi, Roundabout, Liver)",
                        "2 large Red Onions (diced)",
                        "1 tablespoon Fresh grated Ginger & 4 crushed Garlic cloves",
                        "1 tablespoon Thyme & 1 tablespoon Curry powder",
                        "4 Bouillon / Seasoning Cubes & 1 tbsp Salt",
                        "3 cups Water"
                    ),
                    steps = listOf(
                        "Clean the tough meats (shaki, ponmo, abodi) rigorously with warm water and salt.",
                        "Place the tough cuts in the pot first with half the onions, garlic, ginger, curry, thyme, bouillon, and salt.",
                        "Boil for 30 minutes on medium heat until halfway tender.",
                        "Add the softer beef cuts and liver, along with remaining onions and seasoning. Add 2 cups water.",
                        "Simmer for another 20 minutes until all cuts are fork-tender and the concentrated broth is deeply savory.",
                        "Use the meats for your favorite soups, stews, or flash-fry for peppered meat!"
                    ),
                    chefTips = "Layer your meats by cooking time: shaki and cow foot need 30 minutes head start before tender cuts like liver and soft beef are added.",
                    recommendedDrink = "Soy Milk or Ginger Cooler",
                    recommendedAccompaniment = "Native Soups, Jollof Rice, or Stews"
                )
            }

            normalized.contains("pepper soup spice") || normalized.contains("ehuru") -> {
                RecipePreparationGuide(
                    dishName = "Traditional Pepper Soup Spice Blend",
                    category = "Aromatics & Spices Guide",
                    regionCuisine = "Popular across Nigeria (Delta, Yoruba, Igbo, Edo)",
                    prepTime = "10 mins",
                    cookTime = "5 mins",
                    servings = "Batch of 1 Jar (Multiple Meals)",
                    ingredients = listOf(
                        "6 Ehuru seeds (African Nutmeg - shelled & lightly toasted)",
                        "3 Uda pods (Negro Pepper - split open and seeds discarded to remove bitterness)",
                        "1 tablespoon Uziza seeds (West African Black Peppercorns)",
                        "1 piece Dried Ginger & 1/2 teaspoon Alligator Pepper (Atare)",
                        "Handful Dried Scent Leaf flakes (Efirin / Nchuanwu)"
                    ),
                    steps = listOf(
                        "Lightly toast the whole Ehuru, de-seeded Uda pods, and Uziza seeds in a dry skillet over low heat for 2 minutes until fragrant oils release.",
                        "Crack open the toasted Ehuru seeds and peel away the brittle outer woody shells.",
                        "CRITICAL: Slit the long Uda pods and shake out the bitter black interior seeds. Keep ONLY the fragrant outer pod casing.",
                        "Transfer toasted spices to a dry heavy-duty spice grinder or traditional stone mortar.",
                        "Mill into a fine, velvety aromatic pepper soup powder.",
                        "Store in a clean airtight spice container. Add 1 to 2 tablespoons during the last 10 minutes of cooking any fish, cow meat, or goat pepper soup."
                    ),
                    chefTips = "Always remove the black seeds inside the Uda pods before milling! The pod skin contains the sweet woody aroma, while the inner seeds are intensely bitter.",
                    recommendedDrink = "Fresh Hibiscus Zobo",
                    recommendedAccompaniment = "Catfish, Goat Meat, or Cow Meat Pepper Soup"
                )
            }

            normalized.contains("banga spice") || normalized.contains("beletiete") -> {
                RecipePreparationGuide(
                    dishName = "Delta Banga & Ofe Akwu Spice Blend",
                    category = "Aromatics & Spices Guide",
                    regionCuisine = "Niger Delta (Urhobo, Isoko, Itsekiri, Igbo)",
                    prepTime = "10 mins",
                    cookTime = "20 mins",
                    servings = "Batch of 1 Jar (Multiple Meals)",
                    ingredients = listOf(
                        "2 tablespoons Ground Beletiete leaves",
                        "1 piece Oburunbebe stick (Licorice bark)",
                        "2 crushed Aidan fruits (Uyayak / Prekese)",
                        "1 teaspoon Ground Ataiko & Rogojie seeds",
                        "1/2 cup Sun-dried Ground Crayfish"
                    ),
                    steps = listOf(
                        "Lightly toast Ataiko and Rogojie seeds in a dry pan for 90 seconds, then grind into a fine powder.",
                        "Wash the aromatic Oburunbebe stick and bruise lightly with a pestle so flavors can infuse into the soup.",
                        "Stir the ground beletiete, ataiko, rogojie, and crushed aidan pod directly into simmering fresh palm nut extract.",
                        "Drop the whole bruised Oburunbebe stick into the pot and simmer for 20 minutes until the oil surfaces.",
                        "Remove the stick before serving, leaving a majestic, sweet herbal aroma throughout the Banga soup."
                    ),
                    chefTips = "The Oburunbebe stick imparts a gentle medicinal sweetness. Never discard it after one use—rinse, dry, and reuse up to 3 times.",
                    recommendedDrink = "Palm Wine or Chilled Zobo",
                    recommendedAccompaniment = "Urhobo Banga Soup with Yellow Delta Starch"
                )
            }

            normalized.contains("suya yaji") || (normalized.contains("yaji") || (normalized.contains("suya") && normalized.contains("spice"))) -> {
                RecipePreparationGuide(
                    dishName = "Authentic Northern Nigerian Suya Yaji Mix",
                    category = "Aromatics & Spices Guide",
                    regionCuisine = "Northern Nigeria (Hausa / Fulani)",
                    prepTime = "15 mins",
                    cookTime = "0 mins",
                    servings = "Batch of 1 Jar",
                    ingredients = listOf(
                        "1 cup Ground Kuli-Kuli (defatted roasted peanut paste cake powder)",
                        "3 tablespoons Hot Dried Cameroon Pepper / Ground Red Chili",
                        "2 tablespoons Ground Dried Ginger",
                        "1 tablespoon Garlic powder & 1 tablespoon Onion powder",
                        "1 teaspoon White pepper & 1/2 teaspoon Ground Cloves",
                        "2 crushed Seasoning cubes & 1 teaspoon fine Salt"
                    ),
                    steps = listOf(
                        "Pound toasted Kuli-Kuli rings into a fine dry meal using a mortar or food processor.",
                        "Sift the ground kuli-kuli through a fine mesh sieve to eliminate any coarse chunks.",
                        "In a dry bowl, combine sifted kuli-kuli with ground ginger, fiery Cameroon pepper, garlic, onion, and white pepper.",
                        "Crush bouillon cubes to fine powder and mix in with salt.",
                        "Whisk the spice blend until uniform in color and texture.",
                        "Store in an airtight spice shaker. Use as dry rub for Suya, Asun, Kilishi, fried fish, or roasted plantains."
                    ),
                    chefTips = "Kuli-Kuli is the secret foundation of authentic Yaji. Regular peanut flour contains too much oil; defatted, baked kuli-kuli gives that signature dry crumb texture.",
                    recommendedDrink = "Fura Da Nono or Chilled Kunu",
                    recommendedAccompaniment = "Beef Suya Skewers, Roasted Corn, or Asun"
                )
            }

            normalized.contains("jollof") && (normalized.contains("spice") || normalized.contains("aromatic")) -> {
                RecipePreparationGuide(
                    dishName = "Party Jollof Rice Aromatic Blend",
                    category = "Aromatics & Spices Guide",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "5 mins",
                    cookTime = "5 mins",
                    servings = "Seasoning for 1 Pot of Jollof Rice",
                    ingredients = listOf(
                        "4 Whole Dried Bay Leaves",
                        "1 tablespoon Dried Thyme",
                        "1.5 tablespoons Nigerian Madras Curry Powder",
                        "1/2 teaspoon Ground Nutmeg",
                        "1/2 teaspoon White pepper & 1/2 tsp crushed Alligator pepper",
                        "1 tablespoon Garlic powder & 1 tablespoon Onion powder"
                    ),
                    steps = listOf(
                        "Heat cooking oil in the pot. Add bay leaves and sliced onions to infuse the oil with herbal fragrance.",
                        "Stir in tomato paste and fry for 5 minutes.",
                        "Add the curry powder, thyme, white pepper, and a pinch of ground nutmeg directly into the frying paste for 60 seconds to bloom the spices.",
                        "Pour in your blended bell pepper and tomato base, then reduce until thick and oil floats on top.",
                        "Add seasoned concentrated meat stock, adjust seasoning, and stir in parboiled rice."
                    ),
                    chefTips = "Blooming your curry and thyme in the hot oil before adding liquid unlocks fat-soluble aromatics that create that legendary Nigerian party jollof flavor.",
                    recommendedDrink = "Chilled Nigerian Chapman",
                    recommendedAccompaniment = "Nigerian Party Jollof Rice, Fried Plantain (Dodo), & Peppered Chicken"
                )
            }

            normalized.contains("native pot") || normalized.contains("iru") || normalized.contains("dawadawa") || normalized.contains("umami") -> {
                RecipePreparationGuide(
                    dishName = "Native Pot Umami Aromatics (Iru & Ogiri)",
                    category = "Aromatics & Spices Guide",
                    regionCuisine = "Yoruba, Igbo, Edo & Pan-Nigerian Native Stews",
                    prepTime = "5 mins",
                    cookTime = "5 mins",
                    servings = "Flavor Enhancer for 1 Pot of Soup",
                    ingredients = listOf(
                        "3 tablespoons Fermented African Locust Beans (Iru Woro or Iru Pete / Dawadawa)",
                        "1 small ball Fermented Castor Seeds (Ogiri Igbo / Ogiri Soya)",
                        "1/2 cup Coarsely Ground Sun-Dried Crayfish",
                        "1 tablespoon Dried Smoked Fish Flakes",
                        "1/2 cup Unbleached Red Palm Oil"
                    ),
                    steps = listOf(
                        "Rinse fermented locust beans (Iru) in cold water to wash off any grit or sand.",
                        "Heat red palm oil in a traditional clay or cast pot on medium heat (do not bleach).",
                        "Toss the washed Iru into the warm palm oil for 90 seconds. The aroma should immediately blossom across your kitchen.",
                        "If preparing Eastern native soups (Ofe Owerri, Bitterleaf, Ogbono), dissolve a marble-sized ball of Ogiri directly into the oil.",
                        "Stir in ground crayfish to form the rich, savory umami foundation before adding your vegetables or soup thickening agent."
                    ),
                    chefTips = "Never burn your Iru! Sauté gently on medium-low heat. The fermentation creates natural glutamates that provide deep savory umami without artificial MSG.",
                    recommendedDrink = "Fresh Palm Wine or Zobo",
                    recommendedAccompaniment = "Egusi Soup, Efo Riro, Ofe Owerri, or Abula"
                )
            }

            else -> {
                // Smart generic Nigerian recipe guide
                RecipePreparationGuide(
                    dishName = dishName.replace("+", "&"),
                    category = "Nigerian Culinary Specialty",
                    regionCuisine = "Popular across Nigeria",
                    prepTime = "20 mins",
                    cookTime = "30 mins",
                    servings = "4 servings",
                    ingredients = if (fallbackIngredients.isNotBlank()) {
                        fallbackIngredients.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                    } else {
                        listOf(
                            "Fresh local staples and produce",
                            "Palm oil or Vegetable oil",
                            "Scotch bonnet peppers (Ata Rodo) & Onions",
                            "Ground Crayfish & Seasoning cubes",
                            "Choice of protein (Fish, Chicken, or Beef)",
                            "Salt to taste"
                        )
                    },
                    steps = listOf(
                        "Prepare all fresh ingredients: thoroughly wash and prep your proteins, vegetables, and aromatic peppers.",
                        "Season the meat or fish with onions, bouillon, and spices, simmer until tender, and reserve the savory stock.",
                        "In your cooking pan, heat oil and sauté aromatic chopped onions and crushed peppers until sweet and fragrant.",
                        "Combine your core dish components with the seasoned base broth and simmer on medium heat.",
                        "Taste and adjust seasoning with crayfish, salt, and spices to achieve authentic Nigerian depth.",
                        "Simmer covered on low heat until thoroughly cooked and aromatic. Serve hot with your favorite side and a cold African beverage!"
                    ),
                    chefTips = "Always let Nigerian dishes rest for 5 minutes after cooking so the spices and oils settle and harmonize. Chilled Soy Milk or Zobo provides a delightful creamy contrast.",
                    recommendedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedAccompaniment = "Steamed Rice, Swallow or Fried Plantain"
                )
            }
        }
    }

    fun alignAccompaniments(inputFood: String): FoodHarmonyResult {
        val query = inputFood.lowercase(Locale.ROOT).trim()

        return when {
            // FUFU / AKPU
            query.contains("fufu") || query.contains("akpu") -> {
                FoodHarmonyResult(
                    primaryFood = "Fufu (Cassava Swallow)",
                    foodCategory = "Cassava Swallow",
                    recommendedSoups = listOf(
                        "Egusi Soup (Melon Seed & Spinach)",
                        "Ogbono Soup (Draw Soup with Uziza)",
                        "Afang Soup (Okazi & Waterleaf)",
                        "Banga Soup (Palm Fruit Stew)",
                        "Oha Soup (with Cocoyam thickener)",
                        "Efo Riro (Rich Vegetable Soup)"
                    ),
                    selectedSoup = "Egusi Soup (Melon Seed & Spinach)",
                    recommendedDrinks = listOf(
                        "Soy Milk (Wara / Homemade)",
                        "Chilled Zobo Drink (Hibiscus & Ginger)",
                        "Kunu Zaki (Spiced Millet & Sweet Potato)",
                        "Tigernut Milk (Kunu Aya / Ofio)",
                        "Palm Wine (Fresh Emu / Oguro)"
                    ),
                    selectedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedProteins = listOf(
                        "Goat Meat (Ogufe)",
                        "Smoked Catfish",
                        "Assorted Meat (Shaki, Abodi & Beef)",
                        "Stockfish (Okporoko)"
                    ),
                    selectedProtein = "Goat Meat (Ogufe)",
                    culinaryExplanation = "Fufu is a dense, fermented cassava swallow. In Nigerian gastronomy, its slight fermented tang requires a rich, textured soup like Egusi or slippery Ogbono to coat the swallow. Authentic chilled Soy Milk provides smooth, creamy, plant-based protein that cuts through the robust palm-oil soup broth.",
                    recipeGuide = getPreparationGuide("Fufu")
                )
            }

            // BOILED YAM / GARDEN EGG
            query.contains("yam") || query.contains("garden egg") -> {
                FoodHarmonyResult(
                    primaryFood = "Boiled Yam + Garden Egg Sauce",
                    foodCategory = "Tuber & Sauce",
                    recommendedSoups = listOf(
                        "Garden Egg Sauce (Spiced Anara & Smoked Fish)",
                        "Scrambled Egg & Tomato Stew",
                        "Palm Oil & Crayfish Pepper Dip",
                        "Corned Beef & Titus Fish Sauce"
                    ),
                    selectedSoup = "Garden Egg Sauce (Spiced Anara & Smoked Fish)",
                    recommendedDrinks = listOf(
                        "Soy Milk (Wara / Homemade)",
                        "Kunu Zaki (Spiced Millet)",
                        "Chilled Zobo Drink",
                        "Tigernut Milk (Kunu Aya)"
                    ),
                    selectedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedProteins = listOf(
                        "Smoked Titus / Catfish",
                        "Boiled / Fried Egg",
                        "Pan-fried Sardines",
                        "Corned Beef"
                    ),
                    selectedProtein = "Smoked Titus / Catfish",
                    culinaryExplanation = "Sweet, starchy boiled white yam harmonizes naturally with the gentle bitterness and savory richness of Garden Egg sauce cooked in aromatic palm oil and crayfish. Fresh homemade Soy Milk provides smooth hydration and nutritional balance.",
                    recipeGuide = getPreparationGuide("Boiled Yam + Garden Egg Sauce")
                )
            }

            // AMALA
            query.contains("amala") -> {
                FoodHarmonyResult(
                    primaryFood = "Amala Dudu (Yam Flour Swallow)",
                    foodCategory = "Yam Swallow",
                    recommendedSoups = listOf(
                        "Abula: Ewedu + Gbegiri with Buka Stew",
                        "Efo Riro (Yoruba Vegetable Greens)",
                        "Ogbono Soup with Crayfish",
                        "Okro Soup (Ila Alasepo)"
                    ),
                    selectedSoup = "Abula: Ewedu + Gbegiri with Buka Stew",
                    recommendedDrinks = listOf(
                        "Chilled Zobo Drink (Hibiscus & Ginger)",
                        "Soy Milk (Wara / Homemade)",
                        "Nigerian Chapman",
                        "Kunu Aya (Tigernut Milk)"
                    ),
                    selectedDrink = "Chilled Zobo Drink (Hibiscus & Ginger)",
                    recommendedProteins = listOf(
                        "Goat Meat (Ogufe)",
                        "Assorted Tripe (Shaki & Ponmo)",
                        "Fried Beef",
                        "Smoked Panla Fish"
                    ),
                    selectedProtein = "Goat Meat (Ogufe)",
                    culinaryExplanation = "Amala and Abula is the crown jewel of Yoruba culinary heritage. The combination of silky green Ewedu and sweet velvety yellow Gbegiri bean soup envelopes the light yam swallow. A glass of chilled Zobo infused with ginger cuts through the deep buka stew.",
                    recipeGuide = getPreparationGuide("Amala")
                )
            }

            // POUNDED YAM / IYAN
            query.contains("pound") || query.contains("iyan") -> {
                FoodHarmonyResult(
                    primaryFood = "Pounded Yam (Iyan)",
                    foodCategory = "Yam Swallow",
                    recommendedSoups = listOf(
                        "Egusi Soup with Bitterleaf & Stockfish",
                        "Efo Riro (Rich Vegetable)",
                        "Ofe Nsala (White Soup with Utazi)",
                        "Banga Soup (Palm Nut Stew)"
                    ),
                    selectedSoup = "Egusi Soup with Bitterleaf & Stockfish",
                    recommendedDrinks = listOf(
                        "Tigernut Milk (Kunu Aya / Ofio)",
                        "Soy Milk (Wara / Homemade)",
                        "Palm Wine (Fresh Emu)",
                        "Chilled Zobo"
                    ),
                    selectedDrink = "Tigernut Milk (Kunu Aya / Ofio)",
                    recommendedProteins = listOf(
                        "Fresh Catfish",
                        "Goat Meat",
                        "Fried Chicken",
                        "Assorted Beef"
                    ),
                    selectedProtein = "Fresh Catfish",
                    culinaryExplanation = "Pounded yam has a smooth, pillowy elasticity that pairs magnificently with textured Egusi or aromatic Ofe Nsala. Creamy Tigernut Milk or fresh Soy Milk pairs harmoniously with the richness of the yam.",
                    recipeGuide = getPreparationGuide("Pounded Yam")
                )
            }

            // JOLLOF RICE
            query.contains("jollof") || query.contains("rice") -> {
                FoodHarmonyResult(
                    primaryFood = "Smoky Party Jollof Rice",
                    foodCategory = "Rice Dish",
                    recommendedSoups = listOf(
                        "Fried Sweet Plantain (Dodo)",
                        "Steamed Moin Moin (Bean Pudding)",
                        "Fresh Crunchy Coleslaw",
                        "Spiced Pepper Sauce (Ata Dindin)"
                    ),
                    selectedSoup = "Fried Sweet Plantain (Dodo)",
                    recommendedDrinks = listOf(
                        "Nigerian Chapman (Classic Party Drink)",
                        "Chilled Zobo Drink (Hibiscus)",
                        "Soy Milk (Freshly Pressed)",
                        "Cold Malt Beverage"
                    ),
                    selectedDrink = "Nigerian Chapman (Classic Party Drink)",
                    recommendedProteins = listOf(
                        "Crispy Fried Chicken",
                        "Peppered Turkey",
                        "Grilled Croaker Fish",
                        "Peppered Beef"
                    ),
                    selectedProtein = "Crispy Fried Chicken",
                    culinaryExplanation = "The smoky tomato-tatashe reduction of Jollof rice is traditionally paired with sweet caramelised fried plantain (Dodo) to balance spice with sweetness. Nigerian Chapman or chilled Soy Milk serves as the signature celebration beverage.",
                    recipeGuide = getPreparationGuide("Jollof Rice")
                )
            }

            // TUWO SHINKAFA
            query.contains("tuwo") -> {
                FoodHarmonyResult(
                    primaryFood = "Tuwo Shinkafa (Mashed Rice Swallow)",
                    foodCategory = "Rice Swallow",
                    recommendedSoups = listOf(
                        "Miyan Taushe (Pumpkin & Peanut Soup)",
                        "Miyan Kuka (Baobab Leaf Draw Soup)",
                        "Miyan Geda (Groundnut Soup)",
                        "Miyan Kubewa (Okra Soup)"
                    ),
                    selectedSoup = "Miyan Taushe (Pumpkin & Peanut Soup)",
                    recommendedDrinks = listOf(
                        "Kunu Zaki (Spiced Millet & Sweet Potato)",
                        "Fura Da Nono (Fermented Milk & Millet)",
                        "Soy Milk (Wara / Homemade)",
                        "Chilled Zobo Drink"
                    ),
                    selectedDrink = "Kunu Zaki (Spiced Millet & Sweet Potato)",
                    recommendedProteins = listOf(
                        "Suya-Spiced Beef",
                        "Smoked Fish",
                        "Tender Mutton / Ram Meat",
                        "Boiled Beef Shank"
                    ),
                    selectedProtein = "Suya-Spiced Beef",
                    culinaryExplanation = "Tuwo Shinkafa is smooth, comforting, and mildly sweet. It requires a fragrant Northern soup like Miyan Taushe made from sweet pumpkin and peanut paste. Spiced Kunu Zaki or Soy Milk is the quintessential cultural pairing.",
                    recipeGuide = getPreparationGuide("Tuwo")
                )
            }

            // BEANS / EWA
            query.contains("bean") || query.contains("ewa") -> {
                FoodHarmonyResult(
                    primaryFood = "Ewa Agoyin / Stewed Beans",
                    foodCategory = "Legumes",
                    recommendedSoups = listOf(
                        "Agoyin Pepper Sauce (Caramelized Onion & Chili)",
                        "Fried Sweet Plantain (Dodo)",
                        "Warm Agege Bread",
                        "Ijebu Garri Soaked in Cold Water"
                    ),
                    selectedSoup = "Agoyin Pepper Sauce (Caramelized Onion & Chili)",
                    recommendedDrinks = listOf(
                        "Soy Milk (Wara / Homemade)",
                        "Chilled Zobo Drink",
                        "Kunu Aya (Tigernut Milk)",
                        "Cold Ginger Drink"
                    ),
                    selectedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedProteins = listOf(
                        "Pan-fried Titus Fish",
                        "Boiled Egg",
                        "Fried Beef",
                        "Smoked Panla"
                    ),
                    selectedProtein = "Pan-fried Titus Fish",
                    culinaryExplanation = "Slow-cooked soft beans paired with fiery caramelized palm-oil Agoyin sauce is deeply satisfying. A tall glass of homemade Soy Milk cools the fiery chili heat while amplifying healthy plant proteins.",
                    recipeGuide = getPreparationGuide("Beans")
                )
            }

            // DEFAULT / ANY OTHER NIGERIAN FOOD
            else -> {
                val capitalized = inputFood.split(" ")
                    .joinToString(" ") { it.replaceFirstChar { c -> c.uppercase() } }

                FoodHarmonyResult(
                    primaryFood = capitalized,
                    foodCategory = "Nigerian Culinary Dish",
                    recommendedSoups = listOf(
                        "Egusi Soup (Melon Seed & Spinach)",
                        "Efo Riro (Rich Vegetable Soup)",
                        "Garden Egg Sauce with Smoked Fish",
                        "Ogbono Draw Soup",
                        "Stewed Pepper Sauce (Ata Dindin)"
                    ),
                    selectedSoup = "Egusi Soup (Melon Seed & Spinach)",
                    recommendedDrinks = listOf(
                        "Soy Milk (Wara / Homemade)",
                        "Chilled Zobo Drink (Hibiscus & Ginger)",
                        "Kunu Zaki (Spiced Millet)",
                        "Tigernut Milk (Kunu Aya)",
                        "Nigerian Chapman"
                    ),
                    selectedDrink = "Soy Milk (Wara / Homemade)",
                    recommendedProteins = listOf(
                        "Goat Meat",
                        "Smoked Catfish",
                        "Fried Chicken",
                        "Assorted Beef"
                    ),
                    selectedProtein = "Goat Meat",
                    culinaryExplanation = "$capitalized harmonizes with hearty traditional Nigerian soups and proteins. Pairing it with freshly prepared Soy Milk or spiced Zobo offers hydration, digestive enzyme support, and nutritional richness.",
                    recipeGuide = getPreparationGuide(capitalized)
                )
            }
        }
    }
}
