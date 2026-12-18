import type { RecipePreparationGuide } from "../engine/harmonizer";

/**
 * Written recipes for everyday Nigerian dishes, each for 4 people. Amounts start with a number
 * so the app can scale them to the household. A dish is found when its name contains one of
 * `names` as whole words (and none of `unless`); the first match in this list wins, so a soup
 * comes before the swallow it is served with.
 */
type Written = { names: string[]; unless?: string[]; recipe: RecipePreparationGuide };

const r = (dishName: string, category: string, regionCuisine: string, prepTime: string, cookTime: string,
  ingredients: string[], steps: string[], chefTips: string, recommendedDrink: string, recommendedAccompaniment: string): RecipePreparationGuide =>
  ({ dishName, category, regionCuisine, prepTime, cookTime, servings: "4 servings", ingredients, steps, chefTips, recommendedDrink, recommendedAccompaniment });

export const WRITTEN_RECIPES: Written[] = [
  // ---------- soups and stews ----------
  { names: ["egusi"], recipe: r("Egusi Soup", "Soup", "Pan-Nigerian (Yoruba, Igbo and beyond)", "20 mins", "45 mins", [
    "2 cups ground egusi (melon seeds)",
    "1/2 cup palm oil",
    "500 g beef or goat meat, cut into pieces",
    "1 medium smoked fish or stockfish, washed and flaked",
    "2 tablespoons ground crayfish",
    "1 medium onion, chopped",
    "3 scotch bonnet peppers (ata rodo), blended",
    "2 handfuls spinach (efo) or bitterleaf, washed and chopped",
    "2 seasoning cubes",
    "1 teaspoon iru (locust beans), optional",
    "Salt to taste",
  ], [
    "Season the meat with half the onion, 1 seasoning cube and salt. Cook in a little water for 25–30 minutes until tender. Keep the stock.",
    "Mix the ground egusi with a little water and the rest of the onion into a thick paste.",
    "Heat the palm oil in a pot on medium heat for 2 minutes (do not let it smoke). Add the iru if using.",
    "Drop the egusi paste into the oil in small lumps. Leave it to fry for 5 minutes without stirring, then stir gently and fry 5 more minutes so the lumps set.",
    "Pour in the meat stock and 1 cup of water, then add the pepper, crayfish, fish, meat and the second seasoning cube. Cover and simmer for 15 minutes, stirring now and then so it does not burn.",
    "Taste and adjust salt. Add the chopped vegetable, stir and cook 3–5 minutes more. Turn off the heat.",
  ], "Frying the egusi lumps before adding stock gives the classic curd-like texture; stir too early and it turns smooth and mushy.", "Chilled Zobo", "Pounded Yam, Eba, Fufu or Semovita") },

  { names: ["efo riro"], recipe: r("Efo Riro", "Vegetable soup", "Yoruba (South-West)", "20 mins", "35 mins", [
    "4 bunches spinach (efo tete or shoko), washed and chopped",
    "4 red bell peppers (tatashe)",
    "3 scotch bonnet peppers (ata rodo)",
    "2 medium onions",
    "1/2 cup palm oil",
    "500 g assorted meat (beef, shaki, ponmo), cooked",
    "1 medium smoked fish, deboned",
    "2 tablespoons iru (locust beans)",
    "2 tablespoons ground crayfish",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Squeeze the chopped spinach to remove extra water, or blanch it in hot water for 1 minute and squeeze. Set aside.",
    "Blend the tatashe, scotch bonnet and 1 onion coarsely. Boil the blend in a dry pot for 10 minutes until most of the water is gone.",
    "Heat the palm oil and fry the other onion (sliced) and the iru for 2 minutes.",
    "Add the reduced pepper and fry for 10 minutes, stirring, until the oil rises to the top.",
    "Add the cooked meat with a little of its stock, the fish, crayfish and seasoning cubes. Simmer for 5 minutes and add salt to taste.",
    "Stir in the spinach and cook uncovered for 2–3 minutes only, so it stays green.",
  ], "Squeezing the vegetable well keeps the stew rich instead of watery.", "Kunu Zaki", "Pounded Yam, Amala, Eba or White Rice") },

  { names: ["ogbono"], recipe: r("Ogbono Soup", "Draw soup", "Igbo and pan-Nigerian", "15 mins", "40 mins", [
    "1 cup ground ogbono",
    "1/3 cup palm oil",
    "500 g beef, goat meat or assorted meat",
    "1 medium stockfish or smoked fish",
    "2 tablespoons ground crayfish",
    "2 scotch bonnet peppers, chopped",
    "1 handful ugu or bitterleaf, chopped",
    "1 medium onion, chopped",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the meat and stockfish with onion, 1 seasoning cube and salt until tender, about 30 minutes. Keep 3 cups of stock.",
    "Warm the palm oil on low heat for 1 minute, take it off the heat and stir in the ogbono until it dissolves into the oil.",
    "Return to low heat and pour in the stock bit by bit, stirring all the time, until the soup starts to draw.",
    "Add the meat, fish, crayfish, pepper and the second seasoning cube. Cover and simmer on low heat for 10 minutes, stirring now and then.",
    "Add the vegetable, stir and cook 2 more minutes. Adjust salt.",
  ], "Keep the heat low once ogbono goes in: high heat makes it lose its draw.", "Zobo", "Eba, Fufu or Pounded Yam") },

  { names: ["okro", "okra", "ila alasepo"], recipe: r("Okro Soup", "Draw soup", "Pan-Nigerian", "20 mins", "30 mins", [
    "20 fresh okro, chopped or grated",
    "1/4 cup palm oil",
    "500 g beef or assorted meat",
    "250 g prawns or shrimp, cleaned (optional)",
    "1 medium smoked fish, deboned",
    "2 tablespoons ground crayfish",
    "2 scotch bonnet peppers, chopped",
    "1 handful ugu leaves, sliced (optional)",
    "1 medium onion, chopped",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the meat with onion, 1 seasoning cube and salt until tender, about 25 minutes, leaving about 2 cups of stock.",
    "Add the palm oil, pepper, crayfish, fish and prawns to the stock and simmer for 5 minutes.",
    "Add the okro and stir well. Cook uncovered for 3–5 minutes only; long cooking kills the draw and the green colour.",
    "Add the ugu leaves and the second seasoning cube, adjust salt and turn off the heat.",
  ], "Do not cover the pot after adding okro: it keeps the soup bright green and stretchy.", "Fresh Orange Juice", "Eba, Fufu, Semovita or Amala") },

  { names: ["banga", "ofe akwu"], unless: ["spice"], recipe: r("Banga Soup (Ofe Akwu)", "Palm fruit soup", "Delta (Urhobo, Isoko) and Igbo", "30 mins", "50 mins", [
    "1 kg palm fruits, or 1 tin (800 g) palm fruit concentrate",
    "500 g beef or assorted meat",
    "1 medium dry fish or smoked catfish",
    "2 tablespoons ground crayfish",
    "3 scotch bonnet peppers, crushed",
    "1 tablespoon banga spice (or a few beletete leaves)",
    "1 handful scent leaf or dried oburunbebe stick",
    "1 medium onion, chopped",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Wash the palm fruits and boil for 20 minutes until soft. Pound them gently to loosen the flesh from the nuts.",
    "Add 4 cups of warm water, squeeze, and pour through a sieve to get the palm fruit juice. Repeat once. (With concentrate, mix it with 4 cups of water.)",
    "Cook the meat with onion, 1 seasoning cube and salt until tender.",
    "Pour the palm fruit juice into the meat and boil for 20 minutes until it thickens and the oil shows on top.",
    "Add the fish, crayfish, pepper, banga spice and second seasoning cube. Simmer for 10 minutes and adjust salt.",
    "Add the scent leaf and cook 2 minutes more.",
  ], "Banga is ready when a spoon dragged across the pot leaves a thick trail; boil a little longer if it is still watery.", "Palm Wine or Zobo", "Starch (Usi), Eba or White Rice (as Ofe Akwu)") },

  { names: ["afang"], recipe: r("Afang Soup", "Vegetable soup", "Efik and Ibibio (Cross River, Akwa Ibom)", "30 mins", "40 mins", [
    "2 cups afang (okazi) leaves, finely sliced or pounded",
    "4 cups waterleaf, washed and chopped",
    "1/2 cup palm oil",
    "500 g beef or assorted meat",
    "1 medium stockfish and dry fish",
    "1 cup periwinkles, cleaned (optional)",
    "2 tablespoons ground crayfish",
    "2 scotch bonnet peppers, chopped",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the meat, stockfish and dry fish with 1 seasoning cube and salt in very little water until tender.",
    "Add the waterleaf and cook for 5 minutes; it releases its own water.",
    "Add the palm oil, crayfish, pepper and periwinkles. Simmer for 5 minutes.",
    "Add the afang leaves and the second seasoning cube. Stir and cook 5 minutes more. Adjust salt.",
  ], "Waterleaf supplies most of the liquid, so start with very little water in the pot.", "Coconut Water", "Fufu, Pounded Yam or Eba") },

  { names: ["edikang ikong", "edikang"], recipe: r("Edikang Ikong", "Vegetable soup", "Efik and Ibibio (Cross River, Akwa Ibom)", "30 mins", "35 mins", [
    "4 bunches ugu (fluted pumpkin) leaves, sliced",
    "4 bunches waterleaf, chopped",
    "1/2 cup palm oil",
    "500 g assorted meat (beef, kpomo, shaki)",
    "1 medium dry fish and stockfish",
    "1 cup periwinkles, cleaned",
    "2 tablespoons ground crayfish",
    "2 scotch bonnet peppers, chopped",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the meat and fish with 1 seasoning cube and salt in very little water until tender.",
    "Add the waterleaf and cook for 5 minutes until it wilts.",
    "Add palm oil, periwinkles, crayfish and pepper. Simmer for 5 minutes.",
    "Add the ugu leaves and second seasoning cube, stir and cook for 2–3 minutes. Adjust salt and turn off the heat.",
  ], "Add the ugu last and cook it briefly so it stays green and keeps its nutrients.", "Coconut Water", "Pounded Yam, Fufu or Eba") },

  { names: ["onugbu", "bitterleaf", "bitter leaf"], recipe: r("Ofe Onugbu (Bitterleaf Soup)", "Soup", "Igbo (South-East)", "30 mins", "45 mins", [
    "2 cups washed bitterleaf",
    "6 small cocoyams (ede), or 3 tablespoons cocoyam flour",
    "1/3 cup palm oil",
    "500 g assorted meat",
    "1 medium stockfish and dry fish",
    "2 tablespoons ground crayfish",
    "1 tablespoon ogiri (fermented seeds)",
    "2 scotch bonnet peppers, ground",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Boil the cocoyams for 20 minutes until soft, peel and pound into a smooth paste.",
    "Cook the meat and fish with 1 seasoning cube and salt until tender, leaving about 3 cups of stock.",
    "Add palm oil, pepper, crayfish and ogiri and boil for 5 minutes.",
    "Add the cocoyam paste in small lumps. Cover and cook for 10 minutes until the lumps dissolve and the soup thickens.",
    "Add the washed bitterleaf and second seasoning cube. Simmer 5 minutes and adjust salt.",
  ], "Wash the bitterleaf by squeezing it in several changes of water until only a mild bitterness remains.", "Palm Wine or Zobo", "Fufu, Pounded Yam or Eba") },

  { names: ["ofe oha", "oha"], recipe: r("Ofe Oha", "Soup", "Igbo (South-East)", "30 mins", "40 mins", [
    "2 cups oha leaves, torn by hand",
    "6 small cocoyams (ede), or 3 tablespoons cocoyam flour",
    "1/3 cup palm oil",
    "500 g assorted meat",
    "1 medium stockfish and dry fish",
    "2 tablespoons ground crayfish",
    "1 tablespoon ogiri",
    "1 handful uziza leaves, sliced (optional)",
    "2 scotch bonnet peppers, ground",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Boil, peel and pound the cocoyams into a smooth paste.",
    "Cook the meat and fish with 1 seasoning cube and salt until tender, leaving about 3 cups of stock.",
    "Add palm oil, pepper, crayfish and ogiri and boil for 5 minutes.",
    "Add the cocoyam paste in lumps, cover and cook for 10 minutes until the soup thickens.",
    "Add the oha and uziza leaves and second seasoning cube. Cook 2–3 minutes only and adjust salt.",
  ], "Tear oha leaves with your fingers instead of cutting them: knives darken the leaves.", "Palm Wine or Zobo", "Fufu, Pounded Yam or Eba") },

  { names: ["gbegiri"], recipe: r("Gbegiri", "Bean soup", "Yoruba (Oyo)", "30 mins", "60 mins", [
    "2 cups peeled brown or black-eyed beans",
    "1/4 cup palm oil",
    "1 tablespoon ground crayfish",
    "1 tablespoon iru (locust beans)",
    "2 scotch bonnet peppers, blended",
    "1 medium smoked fish, flaked",
    "1 seasoning cube",
    "Salt to taste",
  ], [
    "Soak the beans for 10 minutes, rub off the skins and rinse until the beans are white.",
    "Cook the peeled beans in water for 40–50 minutes until very soft.",
    "Mash with a whisk (ijabe) or blend until smooth.",
    "Return to the pot, add palm oil, pepper, crayfish, iru, fish and seasoning. Simmer on low heat for 10 minutes, stirring so it does not stick. Add salt to taste.",
  ], "Gbegiri should pour like thick custard; add hot water if it gets too thick.", "Kunu Zaki", "Amala with Ewedu and stew (Abula)") },

  { names: ["ewedu"], unless: ["gbegiri"], recipe: r("Ewedu", "Draw soup", "Yoruba (South-West)", "15 mins", "15 mins", [
    "3 bunches ewedu (jute) leaves, picked from the stems",
    "1 tablespoon iru (locust beans)",
    "1 tablespoon ground crayfish",
    "1/2 teaspoon potash (kaun) or baking soda",
    "1 seasoning cube",
    "Salt to taste",
  ], [
    "Wash the ewedu leaves well and drain.",
    "Boil 1 cup of water with the potash, add the leaves and cook for 5 minutes until soft.",
    "Blend briefly or mash with an ijabe broom until smooth and drawy.",
    "Return to low heat, add iru, crayfish, seasoning and salt. Cook 2 minutes. Do not overcook.",
  ], "Serve ewedu with stew on top and gbegiri beside it: that is Abula.", "Zobo", "Amala with Gbegiri and stew") },

  { names: ["white rice + stew", "buka stew", "obe ata", "tomato stew", "rice and stew", "rice & stew"], recipe: r("Nigerian Tomato Stew", "Stew", "Pan-Nigerian", "20 mins", "60 mins", [
    "6 large tomatoes (or 1 tin tomato paste)",
    "4 red bell peppers (tatashe)",
    "3 scotch bonnet peppers (ata rodo)",
    "2 medium onions",
    "1 cup vegetable oil",
    "1 kg chicken or beef, cut into pieces",
    "1 teaspoon curry powder",
    "1 teaspoon dried thyme",
    "2 bay leaves",
    "3 seasoning cubes",
    "Salt to taste",
  ], [
    "Season the meat with half an onion, curry, thyme, 1 seasoning cube and salt. Cook with a little water for 30 minutes. Keep the stock, then fry or grill the meat until browned.",
    "Blend the tomatoes, tatashe, scotch bonnet and 1 onion. Boil the blend in a pot for 15 minutes to reduce the water.",
    "Heat the oil, fry the rest of the onion (sliced) for 2 minutes, then add the reduced tomato blend.",
    "Fry on medium heat for 20–25 minutes, stirring often, until the sour taste is gone and the oil floats on top.",
    "Add the stock, meat, bay leaves and remaining seasoning. Simmer 10 minutes and adjust salt.",
  ], "Frying the tomato until the oil rises is what stops the stew tasting sour or causing heartburn.", "Chapman or Zobo", "White Rice, Boiled Yam, Plantain or Spaghetti") },

  { names: ["ayamase", "ofada"], recipe: r("Ayamase (Ofada Stew)", "Stew", "Yoruba (Ogun, Lagos)", "25 mins", "60 mins", [
    "8 green bell peppers",
    "4 green scotch bonnet peppers",
    "2 medium onions",
    "1 cup palm oil",
    "500 g assorted meat (beef, shaki, kpomo)",
    "4 boiled eggs",
    "2 tablespoons iru (locust beans)",
    "2 tablespoons ground crayfish",
    "3 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the meat with onion, 1 seasoning cube and salt until tender. Keep a little stock.",
    "Blend the green peppers, scotch bonnets and 1 onion coarsely. Boil the blend until nearly dry.",
    "Heat the palm oil in a covered pot for 10–12 minutes until it turns clear (bleached). Open the windows and keep the lid on.",
    "Let the oil cool for 2 minutes, then fry the second onion (sliced) and the iru for 2 minutes.",
    "Add the pepper blend and fry for 15–20 minutes, stirring, until the oil separates.",
    "Add the meat, a little stock, crayfish and remaining seasoning. Simmer 10 minutes, add the eggs, and adjust salt.",
  ], "Bleaching the oil gives Ayamase its smoky taste; never leave bleaching oil unattended.", "Zobo", "Ofada Rice or White Rice") },

  // ---------- rice, beans, yam and plantain ----------
  { names: ["fried rice"], recipe: r("Nigerian Fried Rice", "Rice", "Pan-Nigerian (party style)", "30 mins", "45 mins", [
    "3 cups long-grain parboiled rice",
    "4 cups chicken stock",
    "2 medium carrots, diced",
    "1 cup green beans, chopped",
    "1 cup sweet corn",
    "1 cup green peas",
    "1 green bell pepper, diced",
    "1 medium onion, chopped",
    "250 g cooked chicken liver or prawns, diced",
    "1/3 cup vegetable oil",
    "2 teaspoons curry powder",
    "1 teaspoon dried thyme",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Wash the rice and cook it in the chicken stock with curry, thyme and 1 seasoning cube until the stock dries and the rice is just cooked, about 20 minutes. Spread it out to cool.",
    "Heat a little oil in a wide pan and fry the onion for 1 minute.",
    "Add the carrots and green beans and stir-fry for 3 minutes; add corn, peas, pepper and the liver or prawns and stir-fry 2 minutes more.",
    "Add the rice in batches with a little more oil, a pinch of curry and the second seasoning cube. Stir-fry each batch on high heat for 3–4 minutes.",
    "Mix all the batches together and adjust salt.",
  ], "Fry in small batches on high heat so each grain stays separate instead of turning soggy.", "Chapman or Pineapple & Ginger", "Fried Chicken, Dodo and Coleslaw") },

  { names: ["coconut rice"], recipe: r("Coconut Rice", "Rice", "South-South and South-West", "20 mins", "40 mins", [
    "3 cups parboiled rice",
    "3 cups coconut milk (from 1 large coconut or 2 tins)",
    "1 cup chicken stock",
    "3 red bell peppers (tatashe)",
    "2 scotch bonnet peppers",
    "1 medium onion",
    "1/4 cup vegetable oil",
    "2 tablespoons ground crayfish (optional)",
    "1 teaspoon dried thyme",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Blend the tatashe, scotch bonnet and onion and fry in the oil for 10 minutes.",
    "Add the coconut milk, stock, crayfish, thyme, seasoning and salt and bring to the boil.",
    "Add the washed rice, cover with foil and the lid, and cook on low heat for 25–30 minutes until the liquid is absorbed.",
    "Fluff with a fork and adjust salt.",
  ], "Use low heat throughout: coconut milk burns quickly at the bottom of the pot.", "Fresh Orange Juice", "Fried Fish, Dodo or Chicken") },

  { names: ["moi moi", "moimoi", "moin moin", "moin-moin"], unless: ["ekuru"], recipe: r("Moi Moi (Steamed Bean Pudding)", "Bean dish", "Yoruba and pan-Nigerian", "40 mins", "60 mins", [
    "3 cups peeled brown or black-eyed beans",
    "2 red bell peppers (tatashe)",
    "2 scotch bonnet peppers",
    "1 medium onion",
    "1/2 cup vegetable oil or palm oil",
    "3 tablespoons ground crayfish",
    "3 boiled eggs, sliced (optional)",
    "1 medium smoked fish, flaked (optional)",
    "2 seasoning cubes",
    "1 cup warm stock or water",
    "Salt to taste",
  ], [
    "Soak the beans for 10 minutes, rub off the skins and rinse until white.",
    "Blend the beans with the peppers and onion, adding the stock little by little, until very smooth.",
    "Pour into a bowl, add the oil, crayfish, seasoning and salt, and whisk for 3 minutes until light.",
    "Grease ramekins, foil cups or folded uma leaves. Fill each with the mix and add egg or fish.",
    "Set the moi moi in a pot with 2 inches of boiling water, cover and steam for 45–60 minutes. Top up the water as it dries.",
    "It is done when a knife pushed into the middle comes out clean.",
  ], "The mix should pour like thick pancake batter: too thick and it is hard, too thin and it will not set.", "Hot Pap (Ogi) or Soya Milk", "Pap, Agege Bread, Jollof Rice or Custard") },

  { names: ["akara", "kosai"], recipe: r("Akara (Bean Fritters)", "Bean dish", "Pan-Nigerian (Kosai in the North)", "30 mins", "20 mins", [
    "2 cups peeled brown or black-eyed beans",
    "1 medium onion, chopped",
    "2 scotch bonnet peppers, chopped",
    "1 seasoning cube",
    "1 teaspoon salt",
    "2 cups vegetable oil for frying",
  ], [
    "Soak the beans, rub off the skins and rinse until white.",
    "Blend with as little water as possible into a thick, smooth paste.",
    "Whisk the paste with a wooden spoon for 3–5 minutes until fluffy, then stir in onion, pepper, seasoning and salt.",
    "Heat the oil until hot (a drop of paste should sizzle and float).",
    "Scoop spoonfuls into the oil and fry for 3–4 minutes per side until golden brown. Drain on paper towels.",
  ], "Add salt just before frying: salted paste left standing goes watery and the akara spread out.", "Hot Pap (Ogi / Akamu)", "Pap, Agege Bread or Custard") },

  { names: ["agoyin", "aganyin"], recipe: r("Ewa Agoyin", "Bean dish", "Lagos street food (Agoyin style)", "15 mins", "90 mins", [
    "3 cups honey beans (oloyin)",
    "1 cup palm oil",
    "3 medium onions, sliced",
    "10 dried chilli peppers, soaked and blended",
    "2 tablespoons ground crayfish",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Pick and wash the beans. Cook in plenty of water for 60–90 minutes until very soft, adding water as needed.",
    "Add salt and mash the beans lightly with a spoon.",
    "For the sauce, heat the palm oil in a covered pot for 10 minutes until it turns clear. Let it cool a little.",
    "Fry the onions in the oil on low heat for 15 minutes until dark brown.",
    "Add the blended chilli, crayfish and seasoning. Fry on low heat for 10 minutes until dark.",
    "Serve the soft beans with a spoon of sauce on top.",
  ], "The deep colour comes from slow-frying the onions until nearly black, not from burning them fast.", "Soya Milk", "Agege Bread or Fried Plantain") },

  { names: ["beans porridge", "ewa ati isu", "ewa alagbado", "ewa oloyin"], recipe: r("Beans Porridge", "Bean dish", "Pan-Nigerian", "15 mins", "75 mins", [
    "3 cups honey beans or brown beans",
    "1/3 cup palm oil",
    "1 medium onion, chopped",
    "2 scotch bonnet peppers, blended",
    "2 tablespoons ground crayfish",
    "1 medium smoked fish, flaked (optional)",
    "1 small yam or 2 ripe plantains, cut into chunks (optional)",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Pick and wash the beans. Cook in water for 10 minutes, drain (this reduces bloating), and cook again in fresh water for 45–60 minutes until soft.",
    "Add the yam or plantain if using and cook for 10 minutes.",
    "Add palm oil, onion, pepper, crayfish, fish, seasoning and salt.",
    "Cook for 10 minutes more, stirring now and then and mashing a few beans to thicken it.",
  ], "Never add salt before the beans are soft: it keeps them hard.", "Soya Milk or Zobo", "Fried Plantain, Bread or Garri") },

  { names: ["asaro", "yam porridge"], recipe: r("Yam Porridge (Asaro)", "Yam dish", "Yoruba and pan-Nigerian", "15 mins", "35 mins", [
    "1 medium tuber of yam, peeled and cubed",
    "1/3 cup palm oil",
    "2 red bell peppers and 2 scotch bonnets, blended",
    "1 medium onion, chopped",
    "2 tablespoons ground crayfish",
    "1 medium smoked fish, flaked",
    "1 handful spinach or ugu, chopped (optional)",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Put the yam in a pot with water just covering it, add the blended pepper and onion and cook for 15 minutes.",
    "Add palm oil, crayfish, fish, seasoning and salt and cook for 10 minutes until the yam is soft.",
    "Mash some of the yam with a spoon to thicken the porridge, leaving some pieces whole.",
    "Stir in the vegetable if using and cook 2 minutes more.",
  ], "Use just enough water to cover the yam; you can add more later, but extra water makes it bland.", "Zobo", "Fried Fish or Boiled Egg") },

  { names: ["plantain porridge"], recipe: r("Plantain Porridge", "Plantain dish", "Pan-Nigerian", "15 mins", "30 mins", [
    "6 unripe plantains, peeled and cut into pieces",
    "1/3 cup palm oil",
    "2 scotch bonnet peppers, blended",
    "1 medium onion, chopped",
    "2 tablespoons ground crayfish",
    "1 medium smoked fish, flaked",
    "1 handful ugu or scent leaf, sliced",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the plantain in water just covering it, with the onion and pepper, for 15 minutes.",
    "Add palm oil, crayfish, fish, seasoning and salt; cook 10 minutes until soft.",
    "Mash a few pieces to thicken, then add the vegetable and cook 2 minutes more.",
  ], "Unripe plantain is gentle on blood sugar; add one half-ripe plantain if the family prefers a little sweetness.", "Zobo or Soya Milk", "Fried Fish") },

  { names: ["dodo", "fried plantain"], unless: ["beans", "ewa"], recipe: r("Dodo (Fried Plantain)", "Plantain dish", "Pan-Nigerian", "5 mins", "15 mins", [
    "4 ripe plantains (yellow with black spots)",
    "1 cup vegetable oil",
    "1/2 teaspoon salt",
  ], [
    "Peel the plantains and cut them diagonally or into cubes, about 1 cm thick.",
    "Sprinkle with salt.",
    "Heat the oil on medium heat and fry the plantain for 2–3 minutes per side until golden brown.",
    "Drain on paper towels.",
  ], "Medium heat is key: high heat browns the outside before the inside softens.", "Chapman", "Rice, Beans or Eggs") },

  { names: ["abacha"], recipe: r("Abacha (African Salad)", "Salad", "Igbo (South-East)", "30 mins", "10 mins", [
    "4 cups dried abacha (shredded cassava)",
    "1 cup ugba (oil bean), sliced",
    "1/2 cup palm oil",
    "1 teaspoon potash (akanwu), dissolved in 1/4 cup water",
    "2 tablespoons ground crayfish",
    "1 teaspoon ground ehuru (calabash nutmeg)",
    "2 scotch bonnet peppers, ground",
    "1 medium onion, sliced",
    "1 handful garden egg leaves or utazi, sliced",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Soak the abacha in cold water for 10 minutes, then drain well.",
    "Pour the clear part of the potash water into the palm oil and stir until it turns into a thick yellow paste.",
    "Stir in pepper, crayfish, ehuru, seasoning, salt and ugba.",
    "Add the abacha and mix well, then the onion and leaves.",
    "Serve topped with fried fish, kpomo or garden eggs.",
  ], "Mix the potash into the oil before anything else: that yellow paste is what binds the salad.", "Palm Wine or Zobo", "Fried Fish, Kpomo and Garden Eggs") },

  { names: ["nkwobi"], recipe: r("Nkwobi (Spicy Cow Foot)", "Meat dish", "Igbo (South-East)", "20 mins", "90 mins", [
    "1 kg cow foot, cut into pieces",
    "1/2 cup palm oil",
    "1 teaspoon potash (akanwu), dissolved in 1/4 cup water",
    "1 teaspoon ground ehuru (calabash nutmeg)",
    "2 tablespoons ground crayfish",
    "2 scotch bonnet peppers, ground",
    "1 tablespoon ogiri (optional)",
    "1 medium onion, sliced",
    "1 handful utazi leaves, sliced",
    "2 seasoning cubes",
    "Salt to taste",
  ], [
    "Cook the cow foot with onion, seasoning and salt for 60–90 minutes until very tender and nearly dry.",
    "Stir the clear potash water into the palm oil until it becomes a thick yellow paste.",
    "Add pepper, crayfish, ehuru and ogiri to the paste.",
    "Add the hot cow foot and stir to coat. Warm through for 2 minutes.",
    "Serve in a wooden bowl topped with onion rings and utazi.",
  ], "A pressure cooker cuts the cow foot cooking to about 30 minutes.", "Palm Wine or Chilled Zobo", "Served on its own as a treat") },

  // ---------- swallows and pap ----------
  { names: ["eba", "garri"], recipe: r("Eba", "Swallow", "Pan-Nigerian", "2 mins", "5 mins", [
    "3 cups garri (yellow or white)",
    "4 cups boiling water",
  ], [
    "Boil the water and pour it into a bowl or pot.",
    "Sprinkle the garri over the water evenly until it covers the surface.",
    "Leave it for 1 minute to absorb, then stir and fold firmly with a wooden spoon until smooth.",
    "Add a little more garri for firmer eba or a splash of hot water for softer eba.",
  ], "Sprinkling garri onto the water, not water onto the garri, is what keeps eba free of lumps.", "Water or Zobo", "Egusi, Okro, Ogbono or Efo Riro") },

  { names: ["semovita", "semolina"], recipe: r("Semovita", "Swallow", "Pan-Nigerian", "2 mins", "10 mins", [
    "2 cups semovita",
    "4 cups water",
  ], [
    "Bring 3 cups of the water to the boil.",
    "Pour in the semovita bit by bit, stirring firmly with a wooden spoon so no lumps form.",
    "Keep stirring and folding for 3–4 minutes until smooth and thick.",
    "Add 1/2 cup of the remaining water, cover and cook on low heat for 3 minutes, then fold again until smooth.",
  ], "The short steam at the end cooks the semovita through so it is not raw-tasting.", "Water", "Egusi, Okro or Vegetable Soup") },

  { names: ["pap", "ogi", "akamu"], unless: ["akara", "moi moi", "moimoi"], recipe: r("Pap (Ogi / Akamu)", "Breakfast", "Pan-Nigerian", "5 mins", "5 mins", [
    "1 cup wet ogi (corn paste)",
    "1/2 cup cold water",
    "3 cups boiling water",
    "2 tablespoons sugar or honey, to taste",
    "1/4 cup milk, to taste",
  ], [
    "Mix the ogi with the cold water in a bowl until smooth.",
    "Pour the boiling water over it in a steady stream while stirring fast. It thickens as you stir.",
    "If it does not thicken, cook on low heat for 1–2 minutes while stirring.",
    "Sweeten with sugar or honey and add milk.",
  ], "The water must be at a full boil; warm water leaves the pap thin and raw.", "Served as a drink-meal", "Akara or Moi Moi") },

  // ---------- drinks ----------
  { names: ["zobo"], recipe: r("Zobo (Hibiscus Drink)", "Drink", "Pan-Nigerian (Northern origin)", "10 mins", "30 mins", [
    "2 cups dried zobo (hibiscus) leaves",
    "10 cups water",
    "1 thumb ginger, sliced",
    "4 cloves (kanafuru)",
    "1 small pineapple, peeled (skin kept)",
    "1/2 cup sugar or honey, to taste",
  ], [
    "Rinse the zobo leaves quickly to remove sand.",
    "Boil them with the water, ginger, cloves and pineapple skin for 20–30 minutes.",
    "Turn off the heat and let it cool, then strain through a fine sieve or cloth.",
    "Blend the pineapple flesh with a little water, strain, and add to the zobo.",
    "Sweeten to taste and chill.",
  ], "Sweetening with pineapple juice cuts the sugar needed and gives a fresher taste.", "Served chilled", "Any meal, especially spicy food") },

  { names: ["kunu aya", "tigernut"], recipe: r("Kunu Aya (Tigernut Milk)", "Drink", "Northern Nigeria", "15 mins (plus soaking)", "0 mins", [
    "2 cups dried tigernuts, soaked overnight",
    "6 cups water",
    "6 dates, pitted",
    "1 small piece ginger",
    "1 teaspoon cinnamon (optional)",
  ], [
    "Drain and rinse the soaked tigernuts.",
    "Blend with the dates, ginger and half the water until very smooth.",
    "Add the rest of the water and strain through a cloth or fine sieve, squeezing out the milk.",
    "Add cinnamon and chill. Drink within 2 days.",
  ], "Dates sweeten it naturally, so no sugar is needed.", "Served chilled", "Masa, Kosai or any breakfast") },
];

const plainName = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/’/g, "'");
const hasWords = (name: string, phrase: string) =>
  new RegExp(`(^|[^a-z])${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z])`).test(name);

/** The written recipe for a dish, or null when there is none. */
export function writtenRecipe(dishName: string): RecipePreparationGuide | null {
  const n = plainName(dishName);
  const found = WRITTEN_RECIPES.find((w) => w.names.some((x) => hasWords(n, x)) && !(w.unless ?? []).some((x) => n.includes(x)));
  return found?.recipe ?? null;
}
