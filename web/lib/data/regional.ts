import type { RecipePreparationGuide } from "../engine/harmonizer";

/**
 * Regional dishes added so that every cuisine has a full week of its own food, breakfast included.
 * Each has its own recipe for 4 people, found by the dish's exact name, so a recipe for another dish
 * that shares a word (such as "Pounded Yam") is never shown instead.
 */
type Recipe = Omit<RecipePreparationGuide, "dishName" | "category" | "regionCuisine" | "servings">;
type Dish = {
  name: string; category: string; description: string; mealPeriods: string; associatedCuisines: string;
  defaultProtein?: string; defaultSoup?: string; defaultSwallow?: string; ingredients: string;
  recipe: Recipe;
};
type NewSoup = { name: string; regionCuisine: string; description: string; ingredients: string; /** The dish whose recipe makes this soup. */ recipeOf: string };

const ALL_DAY = "BREAKFAST,LUNCH,DINNER";
const MAIN = "LUNCH,DINNER";
const how = (prepTime: string, cookTime: string, ingredients: string[], steps: string[], chefTips: string, recommendedDrink: string, recommendedAccompaniment: string): Recipe =>
  ({ prepTime, cookTime, ingredients, steps, chefTips, recommendedDrink, recommendedAccompaniment });

const POUND = "Boil the yam without salt until very soft, about 20 minutes, then pound until smooth and stretchy. Serve hot with the soup.";
const EBA = "Pour 4 cups of boiling water into a bowl, sprinkle in the garri, cover for 2 minutes, then turn until smooth. Serve hot with the soup.";
const STARCH = "Mix the starch with 3 cups of water until smooth, add 1 tablespoon of palm oil, and stir over medium heat until it is thick, stretchy and glossy. Serve hot with the soup.";

export const REGIONAL_DISHES: Dish[] = [
  // ---------- Tiv / Benue ----------
  {
    name: "Pounded Yam + Beniseed Soup (Eka)", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Tiv/Benue",
    description: "Benue pounded yam with a nutty soup of toasted beniseed (sesame) and groundnuts.",
    defaultProtein: "Beef", defaultSoup: "Beniseed Soup (Eka)", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Beniseed (sesame seeds), Roasted groundnuts, Palm fruit concentrate, Beef, Uziza leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("25 mins", "60 mins", ["1 medium tuber of yam, peeled and cut", "1 cup beniseed (sesame seeds)", "1/2 cup roasted groundnuts, skins removed", "1 cup palm fruit concentrate", "500 g beef, cut into pieces", "1 handful uziza leaves, shredded", "1 medium onion, chopped", "2 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Season the beef with half the onion, 1 seasoning cube and salt. Cook in enough water to cover until tender, about 35 minutes. Keep the stock.",
      "Toast the beniseed in a dry pan on low heat, stirring all the time, until golden. Let it cool.",
      "Grind the beniseed with the groundnuts to a fine powder.",
      "Bring the palm fruit concentrate and 3 cups of the stock to the boil with the pepper and the rest of the onion. Cook for 10 minutes.",
      "Stir in the ground beniseed and groundnut a little at a time so it does not form lumps. Simmer on low heat for 15 minutes, stirring often.",
      "Add the beef and uziza leaves, taste for salt, and cook for 3 more minutes.", POUND,
    ], "Take the beniseed off the heat as soon as it turns golden. It goes bitter if it browns.", "Water or fresh fruit juice", "Pounded yam, eba or fufu"),
  },
  {
    name: "Pounded Yam + Okoho Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Tiv/Benue",
    description: "The Idoma celebration soup from Benue: a light, slippery soup drawn from okoho stems, with smoked meat and dry fish.",
    defaultProtein: "Dry Fish", defaultSoup: "Okoho Soup", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Okoho stems, Smoked meat, Dry fish, Locust beans (Iru), Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("30 mins", "50 mins", ["1 medium tuber of yam, peeled and cut", "2 okoho stems, peeled and pulled into strands", "500 g smoked meat, washed and cut", "1 medium dry fish, washed and boned", "2 tablespoons locust beans (iru), pounded", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Soak the okoho strands in hot water for 15 minutes until they feel slippery.",
      "Cook the smoked meat with the onion, 1 seasoning cube and 6 cups of water until tender, about 30 minutes.",
      "Work the okoho strands in their water with your hands to bring out the draw, then lift out the hard fibres.",
      "Add the okoho and its water to the meat and stir until the soup draws.",
      "Add the dry fish, locust beans, pepper and the other seasoning cube. Simmer for 10 minutes and taste for salt.", POUND,
    ], "This soup is cooked without oil. Do not cover the pot once the okoho is in, or the draw weakens.", "Water or kunu", "Pounded yam"),
  },
  {
    name: "Pounded Yam + Pawpaw Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Tiv/Benue",
    description: "A favourite Tiv soup of dried unripe pawpaw flakes and ground egusi, with beef and locust beans.",
    defaultProtein: "Beef", defaultSoup: "Pawpaw Soup", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Dried unripe pawpaw flakes, Ground egusi, Beef, Palm oil, Tomatoes, Onions, Locust beans (Iru), Crayfish, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("30 mins", "60 mins", ["1 medium tuber of yam, peeled and cut", "2 cups dried unripe pawpaw flakes", "1 cup ground egusi", "500 g beef, cut into pieces", "1/4 cup palm oil", "2 medium tomatoes, chopped", "1 medium onion, chopped", "1 tablespoon locust beans (iru)", "1 tablespoon ground crayfish", "2 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Soak the pawpaw flakes in warm salted water for 20 minutes, then rinse and squeeze dry.",
      "Season the beef with half the onion and 1 seasoning cube. Cook in enough water to cover until tender, about 35 minutes. Keep the stock.",
      "Heat the palm oil and fry the rest of the onion, the tomatoes and the pepper for 8 minutes.",
      "Pour in 3 cups of the stock, bring to the boil, and stir in the ground egusi. Cook for 12 minutes.",
      "Add the pawpaw flakes, beef, locust beans, crayfish and the other seasoning cube. Simmer for 10 minutes until the pawpaw is soft.",
      "Taste for salt.", POUND,
    ], "Use only green, unripe pawpaw. Ripe pawpaw is sweet and falls apart.", "Water or fresh fruit juice", "Pounded yam, fufu or eba"),
  },
  {
    name: "Boiled Yam + Beniseed Sauce (Nyam Kpee)", category: "Yam", mealPeriods: ALL_DAY, associatedCuisines: "Tiv/Benue",
    description: "Soft boiled yam with a thick, peppery sauce of toasted beniseed (sesame).",
    ingredients: "Yam tubers, Beniseed (sesame seeds), Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("15 mins", "30 mins", ["1 medium tuber of yam, peeled and sliced", "1 cup beniseed (sesame seeds)", "1 medium onion, chopped", "2 fresh peppers, pounded", "1 seasoning cube", "1 teaspoon salt, to taste"], [
      "Boil the yam in salted water until soft, about 20 minutes. Drain.",
      "Toast the beniseed in a dry pan on low heat, stirring all the time, until golden. Let it cool and grind to a paste.",
      "Boil 1 1/2 cups of water with the onion, pepper and seasoning cube for 5 minutes.",
      "Lower the heat and stir in the beniseed paste until the sauce is smooth and thick, about 5 minutes. Taste for salt.",
      "Serve the sauce over or beside the hot yam.",
    ], "If the sauce gets too thick, loosen it with a little of the hot yam water.", "Kunu or tea", "Sliced tomatoes"),
  },
  {
    name: "Akpukpa (Tiv Okpa)", category: "Legumes", mealPeriods: "BREAKFAST,LUNCH", associatedCuisines: "Tiv/Benue",
    description: "The Tiv steamed pudding of bambara nut flour, palm oil and pepper, wrapped in leaves.",
    ingredients: "Bambara nut flour, Palm oil, Onions, Fresh pepper, Banana leaves, Salt",
    recipe: how("15 mins", "50 mins", ["3 cups bambara nut flour", "1/3 cup palm oil", "1 small onion, finely chopped", "2 fresh peppers, blended", "1 teaspoon salt", "4 banana leaves, washed and softened over heat"], [
      "Sieve the flour into a large bowl with the salt.",
      "Mix in the palm oil with your hand until the flour is evenly yellow.",
      "Add the pepper and onion, then 4 cups of lukewarm water a little at a time, mixing until smooth and runny.",
      "Pour into folded banana leaves and tie or fold the tops closed.",
      "Stand the parcels in a pot with a little boiling water and steam for 45–50 minutes, until firm all the way through.",
    ], "The mix should be as thin as pancake batter. Thick batter makes a hard pudding.", "Kunu or pap", "Hot pap"),
  },
  {
    name: "Kuese (Bean Cakes) + Guinea Corn Pap", category: "Legumes", mealPeriods: "BREAKFAST", associatedCuisines: "Tiv/Benue",
    description: "Kuese is the Tiv name for fried bean cakes, here with smooth hot guinea corn pap.",
    ingredients: "Black-eyed beans, Onions, Fresh pepper, Vegetable oil, Guinea corn paste, Sugar, Salt",
    recipe: how("40 mins", "25 mins", ["2 cups black-eyed beans, soaked and peeled", "1 medium onion, chopped", "2 fresh peppers", "2 cups vegetable oil, for frying", "1 cup wet guinea corn paste", "2 tablespoons sugar, to taste", "1 teaspoon salt"], [
      "Blend the peeled beans with the pepper and very little water to a thick, smooth paste.",
      "Beat the paste for 5 minutes until light and airy, then fold in the onion and salt.",
      "Heat the oil and drop in spoonfuls of the paste. Fry on medium heat for 3–4 minutes a side until golden. Drain.",
      "Mix the guinea corn paste with 1/2 cup of cold water until smooth.",
      "Pour in 3 cups of boiling water while stirring fast, then cook on low heat for 3 minutes until smooth. Sweeten to taste.",
    ], "Add the salt last. Salt added early makes the bean paste flat.", "The pap is the drink", "Hot guinea corn pap"),
  },
  {
    name: "Pounded Yam + Okra Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Tiv/Benue,Edo,Popular across Nigeria",
    description: "Smooth pounded yam with fresh draw okra soup.",
    defaultProtein: "Beef", defaultSoup: "Okro Soup (Ila Alasepo)", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Fresh okra, Beef, Dry fish, Palm oil, Locust beans (Iru), Onions, Fresh pepper, Crayfish, Seasoning cubes, Salt",
    recipe: how("25 mins", "50 mins", ["1 medium tuber of yam, peeled and cut", "500 g fresh okra, finely chopped", "500 g beef, cut into pieces", "1 medium dry fish, washed and boned", "2 tablespoons palm oil", "1 tablespoon locust beans (iru)", "1 medium onion, chopped", "2 fresh peppers, blended", "2 tablespoons ground crayfish", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Season the beef with half the onion and 1 seasoning cube. Cook in enough water to cover until tender, about 35 minutes.",
      "Add the dry fish, pepper, palm oil, locust beans, crayfish and the other seasoning cube. Boil for 8 minutes.",
      "Stir in the okra and cook uncovered for 5 minutes so it stays green and draws well. Taste for salt.", POUND,
    ], "Put the okra in last and leave the pot open. Covering it takes away the draw and the colour.", "Zobo", "Pounded yam"),
  },
  {
    name: "Roasted Yam + Palm Oil Pepper Sauce", category: "Yam", mealPeriods: ALL_DAY, associatedCuisines: "Igbo,Tiv/Benue,Edo",
    description: "Yam roasted over fire and scraped clean, dipped in warm palm oil with pepper, onion and oil bean.",
    ingredients: "Yam tubers, Palm oil, Fresh pepper, Onions, Ugba (oil bean seed), Utazi leaves, Salt",
    recipe: how("10 mins", "45 mins", ["1 medium tuber of yam, cut into thick pieces", "1/2 cup palm oil", "3 fresh peppers, pounded", "1 medium onion, sliced", "1/2 cup ugba (oil bean seed), optional", "3 utazi leaves, thinly sliced, optional", "1 teaspoon salt, to taste"], [
      "Roast the yam with the skin on over hot charcoal, or in the oven at 200°C, for 40–45 minutes. Turn it often until the inside is soft.",
      "Scrape off the burnt skin with a knife and cut the yam into pieces.",
      "Pound the pepper with the salt.",
      "Warm the palm oil gently until it just melts, and mix in the pepper, onion and ugba.",
      "Sprinkle on the utazi and serve the yam with the sauce for dipping.",
    ], "Do not fry the palm oil. It should only be warm, so it keeps its taste.", "Palm wine or water", "Roasted pear (ube) in season"),
  },

  // ---------- Edo ----------
  {
    name: "Pounded Yam + Omisagwe (Groundnut Soup)", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Edo",
    description: "Omisagwe, the groundnut soup of Etsako and other parts of Edo, scented with uziza seeds and scent leaves.",
    defaultProtein: "Beef", defaultSoup: "Omisagwe (Groundnut Soup)", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Raw groundnuts, Beef, Smoked fish, Stockfish, Uziza seeds, Scent leaves, Onions, Fresh pepper, Crayfish, Seasoning cubes, Salt",
    recipe: how("25 mins", "60 mins", ["1 medium tuber of yam, peeled and cut", "1 cup raw groundnuts", "500 g beef, cut into pieces", "1 medium smoked fish, washed and boned", "1 piece stockfish, soaked", "1 teaspoon uziza seeds, ground", "1 handful scent leaves, shredded", "1 medium onion, chopped", "3 fresh peppers, blended", "1 tablespoon ground crayfish", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the beef and stockfish with half the onion, 1 seasoning cube and enough water to cover until tender, about 40 minutes. Keep the stock.",
      "Toast the groundnuts lightly in a dry pan for 5 minutes and grind them with the uziza seeds to a fine powder.",
      "Bring 5 cups of the stock to the boil with the pepper and the rest of the onion.",
      "Stir in the ground groundnuts a little at a time. Cook on low heat for 15–20 minutes, stirring often, until the oil rises to the top.",
      "Add the meat, stockfish, smoked fish, crayfish and the other seasoning cube. Cook for 5 minutes.",
      "Add the scent leaves, taste for salt and turn off the heat after 1 minute.", POUND,
    ], "Keep stirring once the groundnut goes in. It settles and burns quickly.", "Zobo", "Pounded yam, eba or rice"),
  },
  {
    name: "Pounded Yam + Omi Ukpoka (Corn Soup)", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Edo",
    description: "Corn soup of the Afemai people of northern Edo: ground dry corn with smoked fish and uziza leaves.",
    defaultProtein: "Smoked Catfish", defaultSoup: "Omi Ukpoka (Corn Soup)", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Dry corn, Beef, Smoked fish, Smoked prawns, Palm oil, Uziza leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("20 mins", "55 mins", ["1 medium tuber of yam, peeled and cut", "4 tablespoons dry corn, ground very fine", "300 g beef, cut into small pieces", "1 medium smoked fish, washed and flaked", "1/2 cup smoked prawns", "3 tablespoons palm oil", "1 handful uziza leaves, shredded", "1 medium onion, chopped", "2 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the beef with half the onion, 1 seasoning cube and 5 cups of water until tender, about 35 minutes.",
      "Add the smoked fish, prawns, pepper, palm oil, the rest of the onion and the other seasoning cube. Boil for 5 minutes.",
      "Mix the ground corn with 1/2 cup of cold water until smooth.",
      "Lower the heat and pour in the corn mixture slowly, stirring all the time. Cook for 7 minutes until the soup thickens.",
      "Add the uziza leaves, taste for salt and cook for 1 more minute.", POUND,
    ], "The soup keeps thickening as it stands. Loosen it with a little hot water.", "Water or fresh fruit juice", "Pounded yam"),
  },
  {
    name: "Pounded Yam + Ogbono Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Edo,Popular across Nigeria",
    description: "Pounded yam with thick, stretchy ogbono soup, a favourite of the Esan people of Edo.",
    defaultProtein: "Beef", defaultSoup: "Ogbono Soup", defaultSwallow: "Pounded Yam",
    ingredients: "Yam tubers, Ground ogbono, Palm oil, Beef, Dry fish, Stockfish, Bitterleaf, Onions, Fresh pepper, Crayfish, Locust beans (Iru), Seasoning cubes, Salt",
    recipe: how("25 mins", "55 mins", ["1 medium tuber of yam, peeled and cut", "1 cup ground ogbono", "1/3 cup palm oil", "500 g beef, cut into pieces", "1 medium dry fish, washed and boned", "1 piece stockfish, soaked", "1 handful washed bitterleaf", "1 medium onion, chopped", "3 fresh peppers, blended", "2 tablespoons ground crayfish", "1 tablespoon locust beans (iru)", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the beef and stockfish with the onion, 1 seasoning cube and enough water to cover until tender, about 35 minutes. Keep the stock.",
      "Warm the palm oil in a dry pot on low heat, take it off the heat and stir in the ogbono until smooth.",
      "Add 4 cups of warm stock a little at a time, stirring until it draws.",
      "Put it back on low heat with the pepper, crayfish, locust beans, dry fish and the other seasoning cube. Cook for 10 minutes without covering.",
      "Add the meat, stockfish and bitterleaf. Simmer for 5 minutes and taste for salt.", POUND,
    ], "Dissolve the ogbono in warm oil, not hot oil. Hot oil makes it lumpy.", "Zobo", "Pounded yam or eba"),
  },

  // ---------- Ijaw ----------
  {
    name: "Onunu + Fresh Fish Pepper Soup", category: "Plantain", mealPeriods: MAIN, associatedCuisines: "Ijaw",
    description: "Kalabari and Ijaw pounded yam and ripe plantain, turned with palm oil until golden, with fresh fish pepper soup.",
    defaultProtein: "Catfish",
    ingredients: "Yam tubers, Ripe plantain, Palm oil, Fresh fish, Pepper soup spice, Scent leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("20 mins", "45 mins", ["1 medium tuber of yam, peeled and cut", "2 ripe plantains, peeled and cut", "3 tablespoons palm oil", "1 kg fresh fish, cleaned and cut into pieces", "2 tablespoons pepper soup spice", "1 handful scent leaves, shredded", "1 medium onion, chopped", "3 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Boil the yam for 10 minutes, add the plantain, and cook until both are very soft, about 15 minutes more.",
      "Meanwhile bring 5 cups of water to the boil with the onion, pepper, pepper soup spice and seasoning cubes. Cook for 8 minutes.",
      "Lower in the fish and simmer for 10–12 minutes. Shake the pot instead of stirring so the fish stays whole.",
      "Add the scent leaves and salt, and turn off the heat.",
      "Drain the yam and plantain and pound them together until smooth.",
      "Add the palm oil and turn until the onunu is evenly golden. Serve with the pepper soup.",
    ], "Use plantain that is just ripe. Very soft plantain makes the onunu too sweet and sticky.", "Palm wine or water", "Fresh fish pepper soup"),
  },
  {
    name: "Boiled Plantain + Fresh Fish Pepper Soup", category: "Plantain", mealPeriods: ALL_DAY, associatedCuisines: "Ijaw,Urhobo/Isoko",
    description: "Soft boiled plantain with a light, hot fish broth, as eaten across the Niger Delta.",
    defaultProtein: "Tilapia",
    ingredients: "Unripe plantain, Fresh fish, Pepper soup spice, Scent leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("15 mins", "30 mins", ["4 unripe or just ripe plantains", "1 kg fresh fish, cleaned and cut into pieces", "2 tablespoons pepper soup spice", "1 handful scent leaves, shredded", "1 medium onion, chopped", "3 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cut the plantains in half and boil in their skins with a little salt until soft, 15–20 minutes. Peel.",
      "Bring 5 cups of water to the boil with the onion, pepper, pepper soup spice and seasoning cubes. Cook for 8 minutes.",
      "Lower in the fish and simmer for 10–12 minutes without stirring.",
      "Add the scent leaves, taste for salt and turn off the heat.",
      "Serve the hot soup with the plantain.",
    ], "Wash the fish with salt and lime first. It removes the slime and the strong smell.", "Water or lime and ginger drink", "Boiled yam also works"),
  },
  {
    name: "Bole + Roasted Fish (Port Harcourt Style)", category: "Plantain", mealPeriods: MAIN, associatedCuisines: "Ijaw,Popular across Nigeria",
    description: "Rivers State street food: roasted plantain and mackerel with a hot palm oil and pepper sauce.",
    defaultProtein: "Titus / Mackerel",
    ingredients: "Ripe plantain, Mackerel (Titus), Palm oil, Fresh pepper, Onions, Utazi leaves, Seasoning cubes, Salt",
    recipe: how("20 mins", "35 mins", ["4 just-ripe plantains, peeled", "2 large mackerel (titus), cleaned and cut in half", "1/2 cup palm oil", "5 fresh peppers, coarsely blended", "2 medium onions, one blended and one sliced", "3 utazi leaves, thinly sliced", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Rub the fish with salt, 1 seasoning cube and a little of the blended pepper. Leave for 15 minutes.",
      "Roast the plantain over medium charcoal or under a grill, turning often, until golden and soft, about 20 minutes.",
      "Roast the fish for about 10 minutes a side, brushing with a little palm oil.",
      "Warm the rest of the palm oil, add the blended onion and pepper and the other seasoning cube, and fry on low heat for 8 minutes.",
      "Take off the heat and stir in the sliced onion and utazi.",
      "Pour the sauce over the plantain and fish.",
    ], "Oil the grill first so the fish skin does not stick.", "Zobo", "Roasted yam"),
  },
  {
    name: "Eba + Rivers Native Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Ijaw",
    description: "Rich Rivers State seafood soup, thickened with cocoyam.",
    defaultProtein: "Catfish", defaultSoup: "Rivers Native Soup", defaultSwallow: "Eba (Yellow / White Garri)",
    ingredients: "Garri, Fresh fish, Prawns, Periwinkles, Snails, Stockfish, Cocoyam (thickener), Palm oil, Uziza leaves, Crayfish, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("35 mins", "50 mins", ["3 cups garri", "1 kg fresh fish, cleaned and cut into pieces", "1 cup prawns, cleaned", "1 cup periwinkles, washed", "4 snails, cleaned and sliced", "1 piece stockfish, soaked", "5 small cocoyams", "1/2 cup palm oil", "1 handful uziza leaves, shredded", "3 tablespoons ground crayfish", "1 medium onion, chopped", "4 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Boil the cocoyams in their skins until soft, about 20 minutes. Peel and pound to a smooth paste.",
      "Cook the stockfish and snails with the onion, 1 seasoning cube and 6 cups of water for 25 minutes.",
      "Add the palm oil, pepper, crayfish and the other seasoning cube. Boil for 10 minutes.",
      "Drop in small lumps of the cocoyam paste and cook until they dissolve and thicken the soup.",
      "Add the fish, prawns and periwinkles. Simmer for 10 minutes, shaking the pot instead of stirring.",
      "Add the uziza leaves, taste for salt and cook for 2 minutes.", EBA,
    ], "Add the cocoyam a little at a time. You can thicken the soup later, but not thin it without losing taste.", "Palm wine or water", "Eba, starch or pounded yam"),
  },
  {
    name: "Starch + Seafood Okra Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Ijaw,Urhobo/Isoko",
    description: "Niger Delta okra soup full of fish, prawns and periwinkles, with smooth starch.",
    defaultProtein: "Catfish", defaultSoup: "Seafood Okra Soup", defaultSwallow: "Starch (Usi)",
    ingredients: "Cassava starch, Fresh okra, Fresh fish, Prawns, Periwinkles, Palm oil, Uziza leaves, Crayfish, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("25 mins", "35 mins", ["2 cups cassava starch", "500 g fresh okra, chopped", "500 g fresh fish, cleaned and cut", "1 cup prawns, cleaned", "1 cup periwinkles, washed", "1/4 cup palm oil", "1 handful uziza leaves, shredded", "2 tablespoons ground crayfish", "1 medium onion, chopped", "3 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Bring 4 cups of water to the boil with the onion, pepper, crayfish and seasoning cubes. Cook for 8 minutes.",
      "Add the palm oil and periwinkles and boil for 5 minutes.",
      "Add the fish and prawns and simmer for 8 minutes without stirring.",
      "Add the okra and uziza leaves and cook uncovered for 4–5 minutes. Taste for salt.", STARCH,
    ], "Lift the fish out before adding the okra if it is very soft, and put it back at the end.", "Zobo", "Starch or eba"),
  },
  {
    name: "Boiled Yam + Fresh Fish Stew", category: "Yam", mealPeriods: ALL_DAY, associatedCuisines: "Ijaw,Efik/Ibibio,Popular across Nigeria",
    description: "Boiled yam with fresh fish simmered in tomato and pepper stew.",
    defaultProtein: "Croaker Fish",
    ingredients: "Yam tubers, Fresh fish, Tomatoes, Fresh pepper, Onions, Vegetable oil, Scent leaves, Seasoning cubes, Salt",
    recipe: how("15 mins", "35 mins", ["1 medium tuber of yam, peeled and sliced", "1 kg fresh fish, cleaned and cut into pieces", "5 medium tomatoes, blended", "3 fresh peppers, blended", "2 medium onions, chopped", "1/3 cup vegetable oil", "1 handful scent leaves, shredded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Boil the yam in salted water until soft, about 20 minutes. Drain.",
      "Heat the oil and fry the onions for 3 minutes.",
      "Add the tomatoes and pepper and fry until the oil rises, about 15 minutes.",
      "Add the seasoning cubes and 1/2 cup of water, then lay in the fish. Cover and simmer for 10 minutes without stirring.",
      "Add the scent leaves, taste for salt, and serve with the yam.",
    ], "Fry the tomato until the sour taste is gone before the fish goes in.", "Tea or fresh fruit juice", "Boiled plantain also works"),
  },

  // ---------- Urhobo / Isoko ----------
  {
    name: "Ukodo with Unripe Plantain", category: "Yam", mealPeriods: ALL_DAY, associatedCuisines: "Urhobo/Isoko",
    description: "The Urhobo morning pepper soup pottage of yam, unripe plantain and goat meat with lemongrass, loved in cold weather.",
    defaultProtein: "Goat Meat",
    ingredients: "Yam tubers, Unripe plantain, Goat meat, Lemongrass, Pepper soup spice, Scent leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("20 mins", "55 mins", ["1/2 medium tuber of yam, peeled and cut into chunks", "3 unripe plantains, peeled and cut into chunks", "700 g goat meat, cut into pieces", "2 stalks lemongrass, bruised", "2 tablespoons pepper soup spice", "1 handful scent leaves, shredded", "1 medium onion, chopped", "3 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the goat meat with the onion, 1 seasoning cube, salt and 7 cups of water until nearly tender, about 35 minutes.",
      "Add the lemongrass, pepper soup spice, pepper and the other seasoning cube. Boil for 5 minutes.",
      "Add the plantain and cook for 5 minutes, then add the yam.",
      "Cook until both are soft and the broth has thickened a little, about 15 minutes.",
      "Take out the lemongrass, add the scent leaves and taste for salt.",
    ], "Keep plenty of broth in the pot. Ukodo is eaten with the soup, not dry.", "Hot lemongrass tea", "Warm palm oil with salt for dipping"),
  },
  {
    name: "Banga Rice", category: "Rice", mealPeriods: MAIN, associatedCuisines: "Urhobo/Isoko",
    description: "Rice cooked in fresh palm fruit extract with fish and Delta spice.",
    defaultProtein: "Smoked Catfish",
    ingredients: "Rice, Palm fruit concentrate, Smoked fish, Banga spices, Scent leaves, Onions, Fresh pepper, Crayfish, Seasoning cubes, Salt",
    recipe: how("20 mins", "45 mins", ["3 cups parboiled rice, washed", "3 cups palm fruit extract", "1 large smoked fish, washed and boned", "1 teaspoon banga spice", "1 handful scent leaves, shredded", "1 large onion, chopped", "3 fresh peppers, blended", "2 tablespoons ground crayfish", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Boil the palm fruit extract with the onion and pepper for 12 minutes, until a little oil shows on top.",
      "Add the banga spice, crayfish, seasoning cubes, salt and 1 1/2 cups of water. Bring back to the boil.",
      "Stir in the rice, cover tightly and cook on low heat for 20 minutes.",
      "Add the smoked fish and a little water if the rice is still hard. Cook for 8 more minutes.",
      "Fold in the scent leaves, cover, and rest for 5 minutes before serving.",
    ], "Boil the palm fruit extract well before the rice goes in, or the rice tastes raw.", "Zobo", "Fried plantain"),
  },
  {
    name: "Eba + Banga Soup", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Urhobo/Isoko",
    description: "Delta palm fruit soup with fresh catfish and banga spice, served with eba.",
    defaultProtein: "Catfish", defaultSoup: "Banga Soup (Urhobo/Delta)", defaultSwallow: "Eba (Yellow / White Garri)",
    ingredients: "Garri, Palm fruit concentrate, Fresh catfish, Dry fish, Banga spices, Crayfish, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("20 mins", "50 mins", ["3 cups garri", "4 cups palm fruit extract", "1 medium fresh catfish, cleaned and cut", "1 medium dry fish, washed and boned", "2 teaspoons banga spice", "2 tablespoons ground crayfish", "1 medium onion, chopped", "3 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Boil the palm fruit extract with the onion for 20 minutes, until it thickens and oil rises to the top.",
      "Add the pepper, crayfish, banga spice, dry fish and seasoning cubes. Cook for 10 minutes.",
      "Lay in the catfish and simmer for 12 minutes, shaking the pot instead of stirring.",
      "Taste for salt.", EBA,
    ], "Good banga soup is thick enough to coat a spoon. Keep boiling before the fish goes in if it is thin.", "Palm wine or water", "Eba or starch"),
  },
  {
    name: "Kpokpo Garri + Fish Pepper Soup", category: "Cassava", mealPeriods: MAIN, associatedCuisines: "Urhobo/Isoko",
    description: "Delta's crunchy cassava lumps (also called tapioca), softened in hot fish pepper soup.",
    defaultProtein: "Catfish",
    ingredients: "Kpokpo garri (cassava), Fresh catfish, Pepper soup spice, Scent leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("15 mins", "25 mins", ["3 cups kpokpo garri", "1 medium fresh catfish, cleaned and cut", "2 tablespoons pepper soup spice", "1 handful scent leaves, shredded", "1 medium onion, chopped", "3 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Bring 6 cups of water to the boil with the onion, pepper, pepper soup spice and seasoning cubes. Cook for 8 minutes.",
      "Lower in the catfish and simmer for 12 minutes without stirring.",
      "Add the scent leaves, taste for salt and turn off the heat.",
      "Put the kpokpo garri in bowls and ladle the hot soup over it. Wait 2–3 minutes for it to soften a little.",
    ], "Add the kpokpo garri just before eating so it keeps some crunch.", "Water", "Sliced coconut"),
  },

  // ---------- Efik / Ibibio ----------
  {
    name: "Ekoki (Fresh Corn Pudding)", category: "Maize", mealPeriods: "BREAKFAST,LUNCH", associatedCuisines: "Efik/Ibibio",
    description: "Efik steamed pudding of fresh corn, palm oil and scent leaf, wrapped in leaves.",
    ingredients: "Fresh corn, Palm oil, Smoked fish, Crayfish, Scent leaves, Onions, Fresh pepper, Banana leaves, Seasoning cubes, Salt",
    recipe: how("30 mins", "50 mins", ["6 cobs fresh corn, kernels cut off", "1/4 cup palm oil", "1 small smoked fish, washed and flaked", "1 tablespoon ground crayfish", "1 handful scent leaves, shredded", "1 small onion, chopped", "2 fresh peppers", "1 seasoning cube", "1 teaspoon salt", "6 banana leaves, washed and softened over heat"], [
      "Blend the corn with the onion, pepper and only enough water to turn the blades. Keep it a little coarse.",
      "Stir in the palm oil, crayfish, seasoning cube and salt.",
      "Fold in the smoked fish and scent leaves.",
      "Spoon into folded banana leaves and close them well.",
      "Steam over a little boiling water for 45–50 minutes, until firm. Rest for 10 minutes before opening.",
    ], "Older, firmer corn sets best. If yours is very soft and milky, add 2 tablespoons of corn flour.", "Tea or pap", "Hot pap"),
  },
  {
    name: "Edesi Isip (Efik Coconut Rice)", category: "Rice", mealPeriods: MAIN, associatedCuisines: "Efik/Ibibio",
    description: "Calabar one-pot rice cooked in coconut milk with prawns and crayfish.",
    defaultProtein: "Goat Meat",
    ingredients: "Rice, Coconut milk, Goat meat, Prawns, Crayfish, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("25 mins", "60 mins", ["3 cups parboiled rice, washed", "4 cups fresh coconut milk", "500 g goat meat, cut into small pieces", "1 cup prawns, cleaned", "2 tablespoons ground crayfish", "1 large onion, chopped", "3 fresh peppers, chopped", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the goat meat with half the onion, 1 seasoning cube and a little water until tender and almost dry, about 35 minutes.",
      "Add the coconut milk, pepper, crayfish, salt and the rest of the onion and seasoning. Bring to a gentle boil, stirring.",
      "Stir in the rice, cover and cook on low heat for 20 minutes.",
      "Lay the prawns on top, cover and cook for 6–8 minutes, until the rice is soft and the prawns are pink.",
      "Fluff with a fork and serve.",
    ], "Keep the heat low. Coconut milk catches at the bottom quickly.", "Zobo", "Fried plantain"),
  },
  {
    name: "Ukang Ukom (Efik Plantain Porridge)", category: "Plantain", mealPeriods: ALL_DAY, associatedCuisines: "Efik/Ibibio",
    description: "Traditional Efik pottage of unripe plantain, thickened with scraped plantain.",
    defaultProtein: "Beef",
    ingredients: "Unripe plantain, Beef, Dry fish, Palm oil, Crayfish, Scent leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("20 mins", "55 mins", ["5 fingers unripe plantain, peeled", "500 g beef, cut into pieces", "1 small dry fish, washed and boned", "3 tablespoons palm oil", "2 tablespoons ground crayfish", "1 handful scent leaves, shredded", "1 medium onion, chopped", "2 fresh peppers, chopped", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the beef with half the onion, 1 seasoning cube and 5 cups of water until tender, about 35 minutes.",
      "Cut 4 of the plantains into chunks. Grate the last one.",
      "Add the plantain chunks, pepper, dry fish, crayfish, palm oil and the rest of the onion and seasoning. Cook for 12 minutes.",
      "Stir in the grated plantain and simmer for 8 minutes, until the pottage is thick.",
      "Add the scent leaves, taste for salt and turn off the heat.",
    ], "Rub your hands with oil before peeling unripe plantain, so the sap does not stain.", "Water or fresh fruit juice", "Eaten on its own"),
  },
  {
    name: "Fufu + Otong Soup (Efik Okra)", category: "Swallow", mealPeriods: MAIN, associatedCuisines: "Efik/Ibibio",
    description: "Efik okra soup with ugu leaves, assorted meat and fish.",
    defaultProtein: "Assorted Meat", defaultSoup: "Otong Soup", defaultSwallow: "Fufu (Akpu)",
    ingredients: "Cassava fufu, Fresh okra, Ugu leaves, Assorted meat, Dry fish, Palm oil, Crayfish, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("30 mins", "55 mins", ["1 kg cassava fufu", "500 g fresh okra, chopped", "2 cups ugu leaves, shredded", "500 g assorted meat, cleaned and cut", "1 medium dry fish, washed and boned", "1/3 cup palm oil", "3 tablespoons ground crayfish", "1 medium onion, chopped", "3 fresh peppers, blended", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the assorted meat with the onion, 1 seasoning cube and enough water to cover until tender, about 40 minutes.",
      "Add the palm oil, pepper, crayfish, dry fish and the other seasoning cube. Boil for 8 minutes.",
      "Stir in the okra and cook for 3 minutes.",
      "Add the ugu leaves, taste for salt and cook uncovered for 2–3 more minutes.",
      "Stir the fufu with a little water over medium heat until smooth, stretchy and cooked through. Serve hot with the soup.",
    ], "Chop some of the okra fine for draw and leave some thicker for bite.", "Zobo", "Fufu, eba or pounded yam"),
  },

  // ---------- Igbo (all of these are cooked without crayfish) ----------
  {
    name: "Okpa + Hot Akamu", category: "Legumes", mealPeriods: "BREAKFAST", associatedCuisines: "Igbo",
    description: "The Enugu morning favourite: warm okpa with smooth corn pap.",
    ingredients: "Bambara nut flour (Okpa flour), Palm oil, Fresh pepper, Corn paste (Akamu), Sugar, Banana leaves, Salt",
    recipe: how("15 mins", "55 mins", ["3 cups okpa (bambara nut) flour", "1/3 cup palm oil", "2 fresh peppers, blended", "1 teaspoon salt", "4 banana leaves, washed and softened over heat", "1 cup wet corn paste (akamu)", "2 tablespoons sugar, to taste"], [
      "Sieve the okpa flour with the salt and rub in the palm oil until evenly yellow.",
      "Add the pepper and 4 cups of lukewarm water a little at a time, mixing until smooth and runny.",
      "Pour into folded banana leaves, close, and steam for 45–50 minutes until firm.",
      "Mix the akamu with 1/2 cup of cold water. Pour in 3 cups of fully boiling water while stirring fast until it thickens.",
      "Sweeten the akamu to taste and serve with the hot okpa.",
    ], "Test the okpa with a knife. It is ready when the knife comes out clean.", "The akamu is the drink", "Hot akamu"),
  },
  {
    name: "Fio Fio + Yam (Pigeon Peas)", category: "Yam", mealPeriods: MAIN, associatedCuisines: "Igbo",
    description: "Enugu yam and pigeon peas (fio fio) in palm oil and pepper sauce.",
    ingredients: "Yam tubers, Pigeon peas (Fio fio), Palm oil, Onions, Fresh pepper, Scent leaves, Seasoning cubes, Salt",
    recipe: how("15 mins", "90 mins", ["2 cups pigeon peas (fio fio), picked and soaked overnight", "1/2 medium tuber of yam, peeled and cut into chunks", "1/2 cup palm oil", "2 medium onions, sliced", "3 fresh peppers, pounded", "1 handful scent leaves, shredded", "1 seasoning cube", "1 teaspoon salt, to taste"], [
      "Drain the pigeon peas and boil in fresh water until soft, about 60 minutes. Keep a cup of the water.",
      "Boil the yam separately in salted water until soft, about 15 minutes. Drain.",
      "Heat the palm oil gently and fry the onions for 3 minutes. Add the pepper and fry for 3 more.",
      "Add the peas, seasoning cube, salt and a little of the cooking water. Simmer for 5 minutes.",
      "Fold in the yam and mash a few pieces to bind it. Add the scent leaves and serve.",
    ], "Soak the peas overnight. It halves the cooking time.", "Palm wine or water", "Eaten on its own"),
  },
  {
    name: "Isi Ewu (Spiced Goat Head)", category: "Offal", mealPeriods: "DINNER", associatedCuisines: "Igbo",
    description: "Tender goat head in thick palm oil sauce with ehuru and utazi, an Igbo evening treat.",
    ingredients: "Goat head, Palm oil, Potash (Akanwu), Ehuru (calabash nutmeg), Ugba (oil bean seed), Utazi leaves, Onions, Fresh pepper, Seasoning cubes, Salt",
    recipe: how("30 mins", "90 mins", ["1 goat head, cleaned and cut into pieces", "1/2 cup palm oil", "1 teaspoon ground potash (akanwu), dissolved in 1/4 cup water", "2 teaspoons ground ehuru (calabash nutmeg)", "1/2 cup ugba (oil bean seed)", "5 utazi leaves, thinly sliced", "2 medium onions, one chopped and one in rings", "3 fresh peppers, pounded", "2 seasoning cubes", "1 teaspoon salt, to taste"], [
      "Cook the goat head with the chopped onion, seasoning cubes, salt and enough water to cover until very tender, 75–90 minutes.",
      "Pour the palm oil into a clean, cool pot. Strain in the potash water, stirring until it turns thick and yellow.",
      "Stir in the ehuru, pepper and ugba.",
      "Add the meat with 2–3 tablespoons of its stock and turn until every piece is coated.",
      "Warm through on low heat for 5 minutes. Top with the utazi and onion rings.",
    ], "Leave the grit at the bottom of the potash water behind.", "Palm wine", "Eaten on its own"),
  },
];

/** The soups those dishes come with. */
export const REGIONAL_SOUPS: NewSoup[] = [
  { name: "Beniseed Soup (Eka)", regionCuisine: "Tiv/Benue", recipeOf: "Pounded Yam + Beniseed Soup (Eka)", description: "Benue soup of toasted beniseed (sesame) and groundnuts.", ingredients: "Beniseed (sesame seeds), Roasted groundnuts, Palm fruit concentrate, Beef, Uziza leaves, Onions, Fresh pepper, Seasoning cubes" },
  { name: "Okoho Soup", regionCuisine: "Tiv/Benue", recipeOf: "Pounded Yam + Okoho Soup", description: "Light Idoma draw soup from okoho stems, cooked without oil.", ingredients: "Okoho stems, Smoked meat, Dry fish, Locust beans (Iru), Onions, Fresh pepper, Seasoning cubes" },
  { name: "Pawpaw Soup", regionCuisine: "Tiv/Benue", recipeOf: "Pounded Yam + Pawpaw Soup", description: "Tiv soup of dried unripe pawpaw flakes and ground egusi.", ingredients: "Dried unripe pawpaw flakes, Ground egusi, Beef, Palm oil, Tomatoes, Onions, Locust beans (Iru), Crayfish, Fresh pepper, Seasoning cubes" },
  { name: "Omisagwe (Groundnut Soup)", regionCuisine: "Edo", recipeOf: "Pounded Yam + Omisagwe (Groundnut Soup)", description: "Edo groundnut soup with uziza seeds and scent leaves.", ingredients: "Raw groundnuts, Beef, Smoked fish, Stockfish, Uziza seeds, Scent leaves, Onions, Fresh pepper, Crayfish, Seasoning cubes" },
  { name: "Omi Ukpoka (Corn Soup)", regionCuisine: "Edo", recipeOf: "Pounded Yam + Omi Ukpoka (Corn Soup)", description: "Afemai soup of ground dry corn with smoked fish.", ingredients: "Dry corn, Beef, Smoked fish, Smoked prawns, Palm oil, Uziza leaves, Onions, Fresh pepper, Seasoning cubes" },
  { name: "Rivers Native Soup", regionCuisine: "Ijaw", recipeOf: "Eba + Rivers Native Soup", description: "Rivers State seafood soup thickened with cocoyam.", ingredients: "Fresh fish, Prawns, Periwinkles, Snails, Stockfish, Cocoyam (thickener), Palm oil, Uziza leaves, Crayfish, Onions, Fresh pepper, Seasoning cubes" },
  { name: "Seafood Okra Soup", regionCuisine: "Ijaw", recipeOf: "Starch + Seafood Okra Soup", description: "Okra soup with fish, prawns and periwinkles.", ingredients: "Fresh okra, Fresh fish, Prawns, Periwinkles, Palm oil, Uziza leaves, Crayfish, Onions, Fresh pepper, Seasoning cubes" },
  { name: "Otong Soup", regionCuisine: "Efik/Ibibio", recipeOf: "Fufu + Otong Soup (Efik Okra)", description: "Efik okra soup with ugu leaves, meat and fish.", ingredients: "Fresh okra, Ugu leaves, Assorted meat, Dry fish, Palm oil, Crayfish, Onions, Fresh pepper, Seasoning cubes" },
];

const key = (s: string) => s.trim().toLowerCase();
const guide = (d: Dish, name = d.name, category = d.category): [string, RecipePreparationGuide] =>
  [key(name), { dishName: name, category, regionCuisine: d.associatedCuisines.split(",").join(", "), servings: "4 servings", ...d.recipe }];
const RECIPES = new Map([
  ...REGIONAL_DISHES.map((d) => guide(d)),
  ...REGIONAL_SOUPS.map((s) => guide(REGIONAL_DISHES.find((d) => d.name === s.recipeOf)!, s.name, "Soup")),
]);

/** The recipe written for exactly this dish, or null. */
export const regionalRecipe = (dishName: string): RecipePreparationGuide | null => RECIPES.get(key(dishName)) ?? null;
