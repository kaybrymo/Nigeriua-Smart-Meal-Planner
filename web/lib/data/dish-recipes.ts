import type { RecipePreparationGuide } from "../engine/harmonizer";
import { dishKey } from "../found-dishes";

/**
 * Recipes for the dishes in dish-details.ts, each for 4 people and written for this app. They are found only by the
 * dish's own name, and stay out of sight until an administrator approves the dish (see getPreparationGuide).
 * Every amount starts with a number so the app can scale it.
 */
const RECIPES = new Map<string, RecipePreparationGuide>();
const add = (dishName: string, category: string, regionCuisine: string, prepTime: string, cookTime: string, ingredients: string[], steps: string[], chefTips: string, recommendedAccompaniment: string, recommendedDrink = "Water or chilled zobo") =>
  RECIPES.set(dishKey(dishName), { dishName, category, regionCuisine, prepTime, cookTime, servings: "4 servings", ingredients, steps, chefTips, recommendedDrink, recommendedAccompaniment });
const SALT = "1 teaspoon salt, to taste";
const COOK_BEEF = "Season the beef with half the onion, 1 seasoning cube and a little salt. Cover with water and cook until tender, about 40 minutes. Keep the stock.";
const SOAK_FISH = "Soak the stockfish in hot water until soft. Wash the dry fish in warm salted water and take out the bones.";
const FRY = "Fry in batches on medium heat, turning, until golden all over. Drain on kitchen paper.";

// ---------- snacks and breakfast ----------
add("Aadun", "Snack", "Yoruba", "10 mins", "10 mins", ["2 cups corn flour", "1/2 cup palm oil", "1 teaspoon ground dried pepper", "1/2 teaspoon salt"], [
  "Toast the corn flour in a dry pan on low heat for 8–10 minutes, stirring all the time, until it smells nutty and turns light brown.",
  "Take it off the heat and mix in the pepper and salt.",
  "Warm the palm oil gently, just until it is runny.",
  "Pour the oil in a little at a time, rubbing it through until the flour holds together when squeezed.",
  "Press into small balls or a flat tray and leave to cool and set.",
], "Keep the heat low. Burnt flour makes the whole batch bitter.", "Eat as a snack");
add("Alkaki", "Snack", "Hausa/Fulani", "30 mins (plus 1 hour rising)", "30 mins", ["3 cups wheat flour", "1 teaspoon yeast", "1/4 cup butter, melted", "1 cup sugar", "2 tablespoons honey", "1 tablespoon lemon juice", "3 cups vegetable oil, for frying"], [
  "Mix the flour, yeast and butter with about 1 cup of warm water to make a firm dough. Knead for 10 minutes, cover and leave for 1 hour.",
  "Boil the sugar with 1/2 cup of water for 8 minutes until slightly thick. Stir in the honey and lemon juice, then let it cool to warm.",
  "Roll pieces of dough into thin ropes and coil or twist them into small shapes.",
  "Heat the oil. " + FRY,
  "Dip the hot pieces in the warm syrup for 1 minute, then lift out to dry.",
], "Fry on medium heat, so the inside cooks before the outside gets too dark.", "Eat as a snack", "Tea");
add("Baba dudu", "Snack", "Yoruba", "10 mins", "40 mins", ["2 cups coconut milk", "1 cup sugar"], [
  "Pour the coconut milk and sugar into a heavy pot and stir on low heat until the sugar melts.",
  "Let it bubble gently for about 30 minutes, stirring often, until thick and golden.",
  "Keep stirring all the time as it darkens, until it is deep brown and leaves the side of the pot.",
  "Drop a little in cold water. If it firms up into a soft ball, take the pot off the heat.",
  "Pour onto an oiled tray, leave until just warm, then cut and roll into sweets.",
], "Melted sugar burns badly. Keep children away and never touch it until it has cooled.", "Eat as a sweet");
add("Beske", "Snack", "Yoruba", "30 mins (plus overnight soaking)", "50 mins", ["3 cups soya beans, soaked overnight", "1/3 cup lemon juice", "1 teaspoon ground dried pepper", "1 small onion, blended", "1 seasoning cube", SALT, "2 cups vegetable oil, for frying"], [
  "Rinse the soaked beans and blend with 8 cups of water until very smooth. Strain through a clean cloth and squeeze out all the soya milk.",
  "Boil the soya milk for at least 15 minutes, stirring so it does not burn or boil over.",
  "Turn the heat low and stir in the lemon juice a little at a time until soft curds form and the water turns clear.",
  "Pour into a clean cloth, tie it and put a weight on top for 45 minutes until firm. Cut into pieces.",
  "Rub the pieces with the pepper, onion, crushed seasoning cube and salt, and leave for 15 minutes.",
  "Heat the oil. " + FRY,
], "Boil the soya milk well. Undercooked soya can upset the stomach.", "Eat as a snack or with pap", "Pap");
add("Chin chin", "Snack", "Popular across Nigeria", "30 mins", "30 mins", ["4 cups wheat flour", "1/2 cup sugar", "1/2 cup butter", "1 egg", "1/2 cup milk", "1 teaspoon ground nutmeg", "1 teaspoon baking powder", "1/2 teaspoon salt", "4 cups vegetable oil, for frying"], [
  "Mix the flour, sugar, nutmeg, baking powder and salt. Rub in the butter until it looks like crumbs.",
  "Beat the egg with the milk, pour it in and bring together into a firm dough. Rest for 10 minutes.",
  "Roll out until about 1 cm thick and cut into small squares. Dust with a little flour so they do not stick.",
  "Heat the oil on medium heat. " + FRY,
  "Cool completely, then store in an airtight jar.",
], "A firm dough gives crunchy chin chin. Add the milk slowly and stop when it holds together.", "Eat as a snack", "Water or any cold drink");
add("Coconut candy", "Snack", "Popular across Nigeria", "15 mins", "25 mins", ["1 large coconut, grated", "1 cup sugar"], [
  "Put the sugar and 1 cup of water, or the water from the coconut, in a wide pan and stir on medium heat until the sugar melts.",
  "Add the grated coconut and stir until every piece is coated.",
  "Cook for about 15 minutes, stirring often, until the water has dried up.",
  "Lower the heat and keep stirring until the coconut is sticky and light brown.",
  "Drop spoonfuls onto an oiled tray and leave to cool and harden.",
], "The colour changes fast at the end, so do not leave the pan.", "Eat as a sweet");
add("Corn Mosa", "Snack", "Yoruba", "20 mins (plus 45 mins rising)", "25 mins", ["3 cups fresh corn kernels", "1 cup wheat flour", "1 teaspoon yeast", "2 tablespoons sugar", "1/2 teaspoon salt", "3 cups vegetable oil, for frying"], [
  "Blend the corn with as little water as possible until smooth.",
  "Stir in the flour, yeast, sugar and salt to make a thick batter.",
  "Cover and leave in a warm place for 45 minutes until bubbly.",
  "Heat the oil on medium heat and drop in small spoonfuls of batter.",
  FRY,
], "The batter should drop slowly from the spoon. If it runs, add a little more flour.", "Eat as a snack or with pap", "Pap or tea");
add("Plantain mosa", "Snack", "Yoruba", "15 mins (plus 45 mins rising)", "25 mins", ["4 overripe plantains", "1 cup wheat flour", "1 teaspoon yeast", "1 tablespoon sugar", "1/2 teaspoon salt", "3 cups vegetable oil, for frying"], [
  "Peel the plantains and mash or blend them until smooth, without adding water.",
  "Mix in the flour, yeast, sugar and salt to make a thick batter.",
  "Cover and leave in a warm place for 45 minutes until bubbly.",
  "Heat the oil on medium heat and drop in small spoonfuls of batter.",
  FRY,
], "Ripe plantain browns quickly, so keep the heat medium.", "Eat as a snack", "Pap or tea");
add("Dodo ikire", "Snack", "Yoruba", "15 mins", "30 mins", ["5 overripe plantains, almost black", "1 teaspoon ground dried pepper", "1/2 teaspoon salt", "2 cups palm oil, for frying"], [
  "Peel the plantains and mash them roughly.",
  "Mix in the pepper and salt.",
  "Shape into small balls with wet hands.",
  "Heat the palm oil on medium heat without letting it smoke.",
  "Fry the balls in batches, turning, until dark brown all over.",
  "Drain well, then press together into small cone shapes while still warm.",
], "The plantains must be very soft and dark. Firm ones will not give the right taste or colour.", "Eat as a snack");
add("Kokoro", "Snack", "Yoruba", "25 mins", "30 mins", ["3 cups corn flour", "1/2 cup garri, ground fine", "1/4 cup sugar", "1/2 teaspoon salt", "3 cups vegetable oil, for frying"], [
  "Mix the garri, sugar, salt and 1 cup of the corn flour.",
  "Pour in 2 cups of boiling water and stir hard into a thick paste. Let it cool until you can touch it.",
  "Knead in the rest of the corn flour to make a firm dough.",
  "Roll small pieces into thin sticks on a clean board.",
  "Fry in batches on medium heat until golden and crunchy. Drain and cool.",
], "Make the sticks the same thickness so they all turn crunchy together.", "Eat as a snack");
add("Kuli-kuli", "Snack", "Hausa/Fulani", "30 mins", "35 mins", ["4 cups roasted groundnuts, skins removed", "1 teaspoon ground ginger", "1 teaspoon ground dried pepper", "1/2 teaspoon salt", "2 cups groundnut oil, for frying"], [
  "Grind the groundnuts into a thick paste without adding water.",
  "Knead the paste and squeeze it hard in a clean cloth to press out as much oil as you can. Keep this oil for frying.",
  "Knead in the ginger, pepper and salt. If it crumbles, add 1 tablespoon of warm water.",
  "Shape into thin sticks, rings or small balls.",
  "Fry in batches on medium heat until deep golden. They harden as they cool.",
], "The more oil you squeeze out, the crunchier the kuli-kuli.", "Soaked garri, or ground over suya", "Kunu");
add("Ojojo", "Yam", "Yoruba", "20 mins", "20 mins", ["1 medium water yam", "1 medium onion, chopped fine", "2 fresh peppers, chopped fine", SALT, "2 cups vegetable oil, for frying"], [
  "Peel and wash the water yam, then grate it on the fine side of the grater.",
  "Beat the grated yam with a spoon for 2 minutes until light and stretchy.",
  "Stir in the onion, pepper and salt. Do not add water.",
  "Heat the oil on medium heat and drop in small spoonfuls.",
  FRY,
], "Rub a little oil on your hands before grating, because raw water yam can itch.", "Pepper sauce or pap", "Pap");
add("Puff-puff", "Snack", "Popular across Nigeria", "15 mins (plus 1 hour rising)", "25 mins", ["3 cups wheat flour", "1/2 cup sugar", "2 teaspoons yeast", "1/2 teaspoon ground nutmeg", "1/2 teaspoon salt", "4 cups vegetable oil, for frying"], [
  "Mix the flour, sugar, yeast, nutmeg and salt.",
  "Add about 1 1/2 cups of warm water and beat with your hand for 5 minutes into a smooth, stretchy batter.",
  "Cover and leave in a warm place for 1 hour until it doubles.",
  "Heat the oil on medium heat. Drop in a little batter: it should sink, then float up at once.",
  "Squeeze small balls of batter into the oil from your hand or a spoon.",
  FRY,
], "Use deep oil. The balls need room to float and turn by themselves.", "Eat as a snack", "Any cold drink");
add("Funkaso", "Wheat", "Hausa/Fulani", "15 mins (plus 1 hour rising)", "25 mins", ["2 cups wheat flour", "1 cup millet flour", "2 teaspoons yeast", "2 tablespoons sugar", "1/2 teaspoon salt", "3 cups vegetable oil, for frying"], [
  "Mix both flours with the yeast, sugar and salt.",
  "Add about 2 cups of warm water and beat into a thick, smooth batter.",
  "Cover and leave in a warm place for 1 hour until bubbly.",
  "Heat the oil on medium heat. With wet hands, flatten a little batter and make a small hole in the middle.",
  "Slide it into the oil and fry each side until golden. Drain and repeat.",
], "Wet your hands before each piece so the batter does not stick.", "Vegetable soup or honey", "Kunu or tea");
add("Gurasa", "Wheat", "Hausa/Fulani", "20 mins (plus 1 hour rising)", "25 mins", ["4 cups wheat flour", "2 teaspoons yeast", "1 tablespoon sugar", "1 teaspoon salt", "3 tablespoons groundnut oil"], [
  "Mix the flour, yeast, sugar and salt with about 1 1/2 cups of warm water to make a soft dough. Knead for 8 minutes.",
  "Cover and leave in a warm place for 1 hour until it doubles.",
  "Divide into 8 pieces and flatten each into a thick round. Rest for 10 minutes.",
  "Heat a heavy pan on medium heat and cook each round for 3–4 minutes on each side, covered, until browned and cooked through.",
  "Brush with the groundnut oil and serve warm.",
], "Cover the pan while cooking so the middle cooks and the bread stays soft.", "Suya, stew or sliced onions and tomatoes", "Kunu or tea");
add("Sinasir", "Rice", "Hausa/Fulani", "20 mins (plus soaking and rising)", "30 mins", ["3 cups short grain rice, soaked overnight", "1/2 cup cooked rice", "2 teaspoons yeast", "1/4 cup yoghurt", "1 small onion, chopped fine", "2 tablespoons sugar", "1/2 teaspoon salt", "4 tablespoons vegetable oil"], [
  "Drain the soaked rice and blend it with the cooked rice and a little water until very smooth.",
  "Stir in the yeast, yoghurt and sugar. Cover and leave in a warm place for 1 hour until bubbly.",
  "Stir in the onion and salt. The batter should pour like thick cream.",
  "Oil a small pan lightly and pour in a ladle of batter. Do not spread it.",
  "Cover and cook on low heat for 3–4 minutes until the top is dry and full of holes. Cook one side only.",
], "Blend the rice until no grains are left, or the pancake will break.", "Vegetable soup or suya spice", "Kunu or tea");
add("Warankasi", "Snack", "Yoruba", "10 mins (plus 1 hour pressing)", "30 mins", ["8 cups fresh cow milk", "1/4 cup lemon juice", "1 teaspoon salt", "1 cup vegetable oil, for frying"], [
  "Heat the milk slowly in a clean pot, stirring, until it boils. Boil gently for 1 minute, then turn the heat low.",
  "Stir in the lemon juice a little at a time until soft curds form and the water turns clear.",
  "Add the salt and leave for 5 minutes.",
  "Pour into a clean cloth, tie it and press under a weight for 1 hour until firm.",
  "Cut into pieces and eat fresh, or fry in hot oil until golden.",
], "Traditional makers use sodom apple leaves. That plant can be harmful, so lemon juice is safer at home.", "Pepper sauce, or on its own");
add("Tamarind pap", "Maize", "Hausa/Fulani", "15 mins (plus 30 mins soaking)", "10 mins", ["1 cup millet flour", "1/2 cup tamarind pods, shelled", "1 teaspoon ground ginger", "1/4 teaspoon ground cloves", "3 tablespoons sugar"], [
  "Soak the tamarind in 1 cup of hot water for 30 minutes. Rub it with your fingers and strain out the seeds.",
  "Mix the millet flour, ginger and cloves with 1 cup of cold water until there are no lumps.",
  "Boil 3 cups of water with the tamarind water.",
  "Pour in the millet mixture slowly, stirring all the time, and cook on low heat for 5 minutes until thick and smooth.",
  "Take off the heat, stir in the sugar and serve hot.",
], "Stir without stopping when the millet goes in, so it does not form lumps.", "Bean cakes or masa", "Serve hot as a drink");
add("Agidi", "Maize", "Popular across Nigeria", "15 mins (plus 2 days soaking)", "30 mins", ["3 cups dried white corn", "6 cups water"], [
  "Soak the corn in plenty of water for 2 days, changing the water each day.",
  "Rinse and blend until very smooth. Strain through a fine cloth and let the paste settle, then pour off the water on top.",
  "Mix the paste with 2 cups of the water until there are no lumps. Boil the other 4 cups in a pot.",
  "Pour in the paste slowly, stirring hard, and cook on low heat for 15 minutes until very thick and shiny.",
  "Spoon into washed leaves or small bowls and leave to cool until firm.",
], "Ready-made ogi paste works too. Use 3 cups and start from the third step.", "Moi moi, pepper soup or stew");
add("Fura", "Maize", "Hausa/Fulani", "25 mins", "35 mins", ["3 cups millet flour", "1 teaspoon ground ginger", "1/2 teaspoon ground cloves", "1/2 teaspoon ground dried pepper", "1/4 teaspoon salt"], [
  "Mix the millet flour with the ginger, cloves, pepper and salt.",
  "Add about 1 cup of warm water a little at a time and knead into a firm dough.",
  "Shape into balls the size of a golf ball.",
  "Drop them into boiling water and cook for 30 minutes until firm all the way through.",
  "Drain, then pound or knead while warm until smooth. Shape into small balls again and dust with a little millet flour.",
], "Fura keeps for 2 days in the fridge. Crumble it just before serving.", "Usually crumbled into nono (fermented milk)", "Nono, or water with sugar");
add("Dundun oniyeri", "Yam", "Yoruba", "15 mins", "30 mins", ["1 medium tuber of yam", "1/2 cup yam flour", "1 teaspoon ground dried pepper", "1 small onion, blended", SALT, "3 cups vegetable oil, for frying"], [
  "Peel the yam, cut into thick fingers and wash.",
  "Boil in salted water for 8 minutes until just starting to soften. Drain.",
  "Toss the yam with the blended onion and a little salt.",
  "Mix the yam flour with the pepper and coat each piece well.",
  "Heat the oil on medium heat. " + FRY,
], "Do not boil the yam until soft, or it will break in the oil.", "Pepper sauce", "Pap or tea");

// ---------- main dishes ----------
add("Achicha Ede", "Cocoyam", "Igbo", "20 mins (plus soaking)", "75 mins", ["3 cups dried cocoyam pieces, soaked overnight", "2 cups pigeon peas (fio fio), soaked overnight", "1/2 cup palm oil", "2 medium onions, sliced", "2 fresh peppers, pounded", "1/2 cup oil bean seed (ugba)", "1 tablespoon ground crayfish", "1 handful scent leaves, shredded", SALT], [
  "Boil the pigeon peas in fresh water until soft, about 60 minutes. Drain.",
  "Rinse the soaked cocoyam well and steam it for 30 minutes until soft and crumbly.",
  "Heat the palm oil gently and fry the onions for 3 minutes. Add the pepper, crayfish and salt and cook for 3 minutes.",
  "Stir in the oil bean seed, pigeon peas and cocoyam. Mix until everything is coated.",
  "Cover and warm on low heat for 5 minutes. Stir in the scent leaves and serve.",
], "Steam the cocoyam instead of boiling it, so it stays crumbly.", "Serve on its own", "Water or palm wine");
add("Akidi", "Legumes", "Igbo", "15 mins (plus soaking)", "70 mins", ["3 cups black beans (akidi), soaked for 4 hours", "2 cups fresh corn kernels", "1/3 cup palm oil", "1 medium onion, chopped", "2 fresh peppers, pounded", "1 tablespoon ground crayfish", "1 seasoning cube", SALT], [
  "Rinse the beans, cover with fresh water and boil hard for 10 minutes. Lower the heat and cook until nearly soft, about 40 minutes.",
  "Add the corn and cook for 15 more minutes until both are soft and most of the water has gone.",
  "Heat the palm oil in another pan and fry the onion and pepper for 4 minutes.",
  "Add the crayfish, seasoning cube and salt, then pour the sauce over the beans.",
  "Stir gently and simmer for 5 minutes.",
], "Add the salt at the end. Salt at the start keeps the beans hard.", "Boiled yam or fried plantain");
add("Asun", "Meat", "Yoruba", "25 mins", "70 mins", ["1 kg goat meat, cut into small pieces", "6 scotch bonnet peppers, chopped", "2 bell peppers, chopped", "2 medium onions, sliced", "3 cloves garlic, crushed", "1 tablespoon grated ginger", "1 teaspoon thyme", "1 teaspoon curry powder", "2 seasoning cubes", SALT, "4 tablespoons vegetable oil"], [
  "Cook the goat with half the onion, the garlic, ginger, thyme, curry, 1 seasoning cube, salt and a little water for 35–40 minutes until tender. Keep the stock.",
  "Spread the goat on a tray and grill or roast at 200°C for 20 minutes, turning once, until browned and smoky at the edges.",
  "Heat the oil and fry the rest of the onion, the scotch bonnet and the bell peppers for 5 minutes.",
  "Add the other seasoning cube and 1/2 cup of stock, and cook until nearly dry.",
  "Toss in the goat and stir for 3 minutes until coated. Serve hot.",
], "Open a window when frying the peppers, because the steam stings.", "Eat on its own, or with fried plantain or rice", "Any cold drink");
add("Concoction rice", "Rice", "Yoruba", "15 mins", "40 mins", ["3 cups rice, washed", "1/3 cup palm oil", "3 fresh peppers, blended", "2 medium onions, chopped", "1 medium smoked fish, boned and flaked", "2 tablespoons ground crayfish", "1 tablespoon locust beans (iru)", "2 seasoning cubes", SALT], [
  "Heat the palm oil on medium heat and fry the onions for 3 minutes. Add the locust beans and fry for 1 minute.",
  "Add the blended pepper and cook for 6 minutes until the oil comes to the top.",
  "Pour in 5 cups of water with the crayfish, seasoning cubes and salt. Bring to the boil.",
  "Add the rice and smoked fish and stir once. Cover and cook on low heat for 25 minutes until the rice is soft and the water has gone.",
  "Stir gently and rest, covered, for 5 minutes.",
], "Rinse the smoked fish in warm salted water first, to remove sand.", "Fried plantain or boiled egg");
add("Dambu nama", "Meat", "Hausa/Fulani", "20 mins", "75 mins", ["1 kg lean beef, cut into chunks", "2 medium onions, blended", "4 cloves garlic, crushed", "1 tablespoon grated ginger", "2 teaspoons ground dried pepper", "2 seasoning cubes", SALT, "1/2 cup vegetable oil"], [
  "Cook the beef with half the onion, half the garlic, the ginger, 1 seasoning cube, salt and enough water to cover until very soft, about 50 minutes.",
  "Let the water dry up, then pound or pull the beef into fine threads.",
  "Mix in the rest of the onion and garlic, the pepper and the other seasoning cube.",
  "Heat the oil in a wide pan. Add the beef and stir on low heat for 20 minutes until dry and fluffy.",
  "Drain off any extra oil, cool completely and store in a clean, dry jar.",
], "Lean beef works best. Fat stops it from drying properly.", "Rice, bread or porridge");
add("Dambun shinkafa", "Rice", "Hausa/Fulani", "20 mins", "45 mins", ["3 cups rice grits, washed", "3 cups moringa leaves, washed", "1/2 cup roasted groundnuts, crushed", "1 large onion, chopped", "2 fresh peppers, chopped", "2 carrots, diced", "1/4 cup groundnut oil", "2 seasoning cubes", SALT], [
  "Line a steamer with a clean cloth. Steam the wet rice grits for 20 minutes until half cooked.",
  "Tip into a bowl and break up any lumps. Sprinkle with 1/2 cup of water.",
  "Mix in the moringa, onion, pepper, carrots, groundnuts, oil, crushed seasoning cubes and salt.",
  "Return to the steamer, cover and steam for 20 more minutes until the grits are soft but separate.",
  "Fluff with a fork and serve warm.",
], "Do not soak the grits. They should steam, not boil, so they stay loose.", "Pepper sauce or fried fish", "Kunu");
add("Ebiripo", "Cocoyam", "Yoruba", "25 mins", "45 mins", ["8 medium cocoyams", "1 teaspoon salt"], [
  "Peel and wash the cocoyams, then grate or blend them until smooth, adding as little water as possible.",
  "Stir in the salt.",
  "Wash some banana or moi moi leaves and soften them over low heat or in hot water.",
  "Wrap 2–3 spoonfuls of the paste in each leaf and fold tightly.",
  "Steam for 45 minutes until firm and fully cooked. Leave for 10 minutes to set.",
], "Rub oil on your hands before peeling, because raw cocoyam itches. Never eat it undercooked.", "Vegetable soup or pepper stew");
add("Egbo", "Maize", "Yoruba", "10 mins (plus overnight soaking)", "120 mins", ["3 cups dried white corn, skinned", "1 teaspoon salt"], [
  "Soak the corn in plenty of water overnight, then rinse.",
  "Cover with fresh water and boil on medium heat for about 2 hours, topping up with hot water, until very soft. A pressure cooker takes about 45 minutes.",
  "Add the salt and mash some of the corn against the side of the pot.",
  "Cook on low heat, stirring, for 10 minutes until thick.",
], "Keep hot water ready for topping up. Cold water slows the cooking.", "Beans, or pepper stew");
add("Frejon", "Legumes", "Yoruba", "20 mins (plus overnight soaking)", "90 mins", ["3 cups black beans, soaked overnight", "3 cups coconut milk", "1/4 cup sugar", "1/2 teaspoon ground cloves", "1/2 teaspoon salt"], [
  "Rinse the beans, cover with fresh water and boil hard for 10 minutes. Lower the heat and cook until very soft, about 60 minutes. Drain.",
  "Blend the beans with the coconut milk until smooth, then press through a sieve to remove the skins.",
  "Pour into a clean pot with the cloves, sugar and salt.",
  "Simmer on low heat for 20 minutes, stirring often, until thick and smooth.",
  "Taste, and add more sugar or salt as you like.",
], "Stir right to the bottom of the pot, because it burns easily.", "Fish stew or fried fish");
add("Gizdodo", "Plantain", "Popular across Nigeria", "25 mins", "50 mins", ["1 kg chicken gizzards, cleaned", "4 ripe plantains, cubed", "3 bell peppers, 2 blended and 1 diced", "3 medium tomatoes, blended", "2 scotch bonnet peppers, blended", "2 medium onions, chopped", "2 cloves garlic, crushed", "1 teaspoon thyme", "1 teaspoon curry powder", "2 seasoning cubes", SALT, "2 cups vegetable oil, for frying"], [
  "Cook the gizzards with half the onion, the thyme, curry, 1 seasoning cube, salt and water to cover for 30 minutes until tender. Drain and keep the stock.",
  "Fry the plantain in hot oil until golden. Drain.",
  "Fry the gizzards in the same oil for 3 minutes until lightly browned. Drain.",
  "Put 4 tablespoons of the oil in a clean pan. Fry the rest of the onion and the garlic for 2 minutes, then add the blended peppers and tomatoes and fry for 12 minutes.",
  "Add the other seasoning cube, the gizzards, the diced pepper and 1/2 cup of stock. Simmer for 5 minutes.",
  "Fold in the plantain gently and serve.",
], "Use plantain that is ripe but still firm, so the cubes keep their shape.", "Rice, or on its own");
add("Ji akwukwo nri", "Yam", "Igbo", "20 mins", "35 mins", ["1 medium tuber of yam, peeled and cubed", "3 cups ugu leaves, shredded", "1 handful scent leaves, shredded", "1/3 cup palm oil", "1 medium dry fish, washed and boned", "2 tablespoons ground crayfish", "1 teaspoon ogiri (fermented locust beans)", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  "Put the yam in a pot with 4 cups of water, the onion and salt. Boil for 10 minutes.",
  "Add the palm oil, pepper, crayfish, dry fish, ogiri and seasoning cubes.",
  "Cover and cook for 12–15 minutes until the yam is soft and the sauce has thickened.",
  "Mash a few pieces of yam into the sauce.",
  "Stir in the ugu and scent leaves, cook for 2 minutes and serve.",
], "Add the leaves last so they stay green.", "Serve on its own");
add("Kilishi", "Meat", "Hausa/Fulani", "40 mins (plus drying)", "4 hours", ["1 kg lean beef, sliced paper thin", "1 cup groundnut paste", "1 medium onion, blended", "3 cloves garlic, crushed", "1 tablespoon ground ginger", "2 teaspoons ground dried pepper", "1/2 teaspoon ground cloves", "1 tablespoon sugar", "2 seasoning cubes", SALT], [
  "Heat the oven to 160°C. Lay the beef slices on racks and cook for 10 minutes until hot all the way through.",
  "Lower the oven to 80°C, keep the door slightly open and dry the beef for 2 hours, turning once.",
  "Mix the groundnut paste, onion, garlic, ginger, pepper, cloves, sugar, crushed seasoning cubes and salt with enough water to make a thin paste.",
  "Coat both sides of each slice with the paste.",
  "Return to the oven and dry for about 1 1/2 hours more, turning once.",
  "Roast at 160°C for 5 minutes, then cool completely.",
], "Cooking the beef before drying keeps it safe. Store it in the fridge at home.", "Eat as a snack", "Any cold drink");
add("Pate acha", "Grain porridge", "Hausa/Fulani", "20 mins", "60 mins", ["2 cups acha (fonio), washed well", "300 g beef, cut small", "3 cups spinach, chopped", "3 garden eggs, chopped", "3 medium tomatoes, chopped", "2 fresh peppers, blended", "1 large onion, chopped", "1/2 cup groundnuts, ground", "1 tablespoon locust beans (dawadawa)", "1/4 cup palm oil", "2 seasoning cubes", SALT], [
  COOK_BEEF,
  "Heat the palm oil and fry the rest of the onion, the tomatoes and pepper for 8 minutes.",
  "Add the beef, 6 cups of stock and water, the locust beans, garden eggs, ground groundnuts and the other seasoning cube. Boil for 10 minutes.",
  "Stir in the acha. Cook on low heat for 8–10 minutes, stirring often, until soft and thick.",
  "Add the spinach, taste for salt and cook for 2 more minutes.",
], "Wash acha in several changes of water and pour it off gently, leaving any sand behind.", "Serve on its own", "Kunu");
add("Shawarma", "Wrap", "Popular across Nigeria", "25 mins (plus 30 mins marinating)", "20 mins", ["4 large flatbreads", "500 g boneless chicken, sliced thin", "4 sausages", "2 cups cabbage, shredded", "1 large carrot, grated", "1 cucumber, sliced", "1/2 cup mayonnaise", "1/4 cup ketchup", "1 teaspoon curry powder", "1 teaspoon thyme", "1 seasoning cube", "1/2 teaspoon salt", "3 tablespoons vegetable oil"], [
  "Mix the chicken with the curry, thyme, crushed seasoning cube, salt and 1 tablespoon of oil. Leave in the fridge for 30 minutes.",
  "Fry the chicken in the rest of the oil for 8–10 minutes until browned and cooked through, with no pink inside. Fry the sausages until cooked.",
  "Mix the mayonnaise and ketchup.",
  "Spread the sauce on each flatbread. Add chicken, a sausage, cabbage, carrot and cucumber.",
  "Fold in the sides and roll up tightly.",
  "Toast in a dry pan for 2 minutes on each side and serve at once.",
], "Do not overfill the bread, or it will tear when you roll it.", "Serve on its own", "Any cold drink");
add("Ukpo Ogede", "Plantain", "Igbo", "20 mins", "45 mins", ["5 overripe plantains", "1/2 cup plantain flour", "1 medium onion, chopped", "2 fresh peppers, blended", "2 tablespoons ground crayfish", "1/4 cup palm oil", "1 seasoning cube", "1/2 teaspoon salt"], [
  "Peel the plantains and blend them with the onion and pepper, using as little water as possible.",
  "Stir in the plantain flour, crayfish, palm oil, crushed seasoning cube and salt to make a thick batter.",
  "Spoon into washed leaves or oiled bowls, leaving room at the top.",
  "Cover and steam for 45 minutes until firm. A knife should come out clean.",
  "Leave for 10 minutes to set before serving.",
], "If the batter is runny, add 1 more spoon of plantain flour.", "Pap, or on its own", "Pap");

// ---------- soups and sauces ----------
add("Editan", "Soup", "Efik/Ibibio", "35 mins", "60 mins", ["4 cups editan leaves, shredded", "4 cups waterleaf, chopped", "500 g beef, cut into pieces", "1 medium piece of stockfish", "1 medium dry fish", "1 cup periwinkles, washed well", "1 cup palm oil", "3 tablespoons ground crayfish", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  "Wash and squeeze the editan leaves in several changes of water until most of the bitterness is gone.",
  SOAK_FISH, COOK_BEEF,
  "Add the stockfish, dry fish, periwinkles, pepper and crayfish to the beef and stock. Cook for 10 minutes.",
  "Add the waterleaf and cook for 5 minutes, then stir in the palm oil, the editan and the other seasoning cube.",
  "Simmer for 8 minutes, taste for salt and serve.",
], "Taste a washed leaf before cooking. If it is still very bitter, wash it once more.", "Fufu, pounded yam or garri");
add("Miyar zogale", "Soup", "Hausa/Fulani", "20 mins", "60 mins", ["4 cups moringa leaves, washed", "500 g beef, cut into pieces", "1/2 cup groundnut paste", "3 medium tomatoes, blended", "2 fresh peppers, blended", "1 large onion, chopped", "1 tablespoon locust beans (dawadawa)", "1/4 cup groundnut oil", "2 seasoning cubes", SALT], [
  COOK_BEEF,
  "Boil the moringa leaves for 5 minutes, then drain and squeeze out the water.",
  "Heat the oil and fry the rest of the onion, the tomatoes and pepper for 10 minutes.",
  "Add the beef, 4 cups of stock, the locust beans and the other seasoning cube. Bring to the boil.",
  "Mix the groundnut paste with a little hot stock, stir it in and simmer for 10 minutes.",
  "Add the moringa and cook for 5 more minutes. Taste for salt.",
], "Boiling the moringa first takes away its bitter edge.", "Tuwo shinkafa or tuwo masara", "Kunu");
add("Ofe Achara", "Soup", "Igbo", "35 mins", "65 mins", ["3 cups achara shoots, tender parts only, sliced", "1 cup ground egusi", "1 tablespoon ground achi", "500 g beef, cut into pieces", "1 medium piece of stockfish", "1 medium dry fish", "1/2 cup palm oil", "2 cups ugu leaves, shredded", "2 tablespoons ground crayfish", "1 teaspoon ogiri", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  SOAK_FISH, COOK_BEEF,
  "Add the stockfish, dry fish, palm oil, pepper, crayfish and ogiri to the beef with 4 cups of stock. Boil for 10 minutes.",
  "Mix the egusi with a little water into a paste and drop in small lumps. Cook for 10 minutes without stirring.",
  "Mix the achi with a little cold water and stir it in. Add the achara and the other seasoning cube and cook for 8 minutes until tender.",
  "Add the ugu, taste for salt and cook for 2 more minutes.",
], "Use only the soft inner part of the achara. The outer part stays tough.", "Pounded yam or fufu");
add("Ofe achi", "Soup", "Igbo", "25 mins", "60 mins", ["3 tablespoons ground achi", "500 g beef, cut into pieces", "1 medium piece of stockfish", "1 medium dry fish", "1/2 cup palm oil", "2 tablespoons ground crayfish", "1 handful uziza leaves, shredded", "1 teaspoon ogiri", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  SOAK_FISH, COOK_BEEF,
  "Add the stockfish, dry fish, pepper, crayfish and ogiri to the beef with 5 cups of stock. Boil for 10 minutes.",
  "Mix the achi with the palm oil until smooth, then stir it into the boiling soup.",
  "Add the other seasoning cube and simmer for 10 minutes, stirring, until slightly thick.",
  "Add the uziza leaves, taste for salt and cook for 2 more minutes.",
], "Mixing the achi with oil first stops it from forming lumps.", "Fufu, pounded yam or garri");
add("Ofe Akparata", "Soup", "Igbo", "25 mins", "60 mins", ["3 tablespoons ground akparata", "500 g beef, cut into pieces", "1 medium piece of stockfish", "1 medium dry fish", "1/2 cup palm oil", "2 tablespoons ground crayfish", "2 cups oha leaves, torn by hand", "1 teaspoon ogiri", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  SOAK_FISH, COOK_BEEF,
  "Add the stockfish, dry fish, palm oil, pepper, crayfish and ogiri to the beef with 5 cups of stock. Boil for 10 minutes.",
  "Mix the akparata with a little cold water until smooth and stir it in.",
  "Add the other seasoning cube and simmer for 10 minutes, stirring, until the soup thickens.",
  "Add the oha leaves, taste for salt and cook for 2 more minutes.",
], "Add thickener a little at a time. It keeps thickening as the soup cools.", "Fufu, pounded yam or garri");
add("Ofe Owerri", "Soup", "Igbo", "40 mins", "80 mins", ["6 small cocoyams", "500 g beef, cut into pieces", "250 g cow skin (ponmo), cut", "8 snails, cleaned well", "1 medium piece of stockfish", "1 medium dry fish", "3/4 cup palm oil", "2 cups okazi leaves, shredded very thin", "2 cups ugu leaves, shredded", "3 tablespoons ground crayfish", "1 teaspoon ogiri", "1 medium onion, chopped", "2 fresh peppers, pounded", "2 seasoning cubes", SALT], [
  "Boil the cocoyams in their skins until soft, about 25 minutes. Peel and pound until smooth and stretchy.",
  SOAK_FISH,
  "Season the beef with half the onion, 1 seasoning cube and a little salt. Cook with the ponmo, snails and stockfish in water to cover until tender, about 45 minutes.",
  "Add the dry fish, palm oil, pepper, crayfish and ogiri with enough water to make about 5 cups of liquid. Boil for 10 minutes.",
  "Drop in small lumps of cocoyam. Cover and cook until they melt and thicken the soup, about 10 minutes.",
  "Add the okazi and cook for 5 minutes, then the ugu and the other seasoning cube for 2 minutes. Taste for salt.",
], "Shred the okazi as thinly as you can, because it is a tough leaf.", "Fufu or pounded yam");
add("Snail pepper soup", "Pepper Soup", "Popular across Nigeria", "35 mins", "45 mins", ["12 large snails, shells removed", "2 tablespoons pepper soup spice", "3 fresh peppers, pounded", "1 large onion, chopped", "1 tablespoon ground crayfish", "1 handful scent leaves, shredded", "2 seasoning cubes", "2 teaspoons salt, half for washing"], [
  "Rub the snails with half the salt and rinse several times until no slime is left.",
  "Boil the snails with half the onion, 1 seasoning cube and 6 cups of water for 25–30 minutes until tender.",
  "Add the pepper soup spice, pepper, crayfish, the rest of the onion and the other seasoning cube.",
  "Simmer for 12 minutes and taste for salt.",
  "Stir in the scent leaves, cook for 1 minute and serve very hot.",
], "Cook snails thoroughly and wash everything that touched them raw.", "Boiled yam, plantain or rice", "Any cold drink");
add("Ugba sauce", "Sauce", "Igbo", "15 mins", "15 mins", ["3 cups shredded oil bean seed (ugba), rinsed", "1/2 cup palm oil", "1/4 teaspoon edible potash, dissolved in water", "1 medium dry fish, washed and boned", "2 medium onions, sliced", "3 fresh peppers, pounded", "2 tablespoons ground crayfish", "1 seasoning cube", "1/2 teaspoon salt"], [
  "Mix the potash with 2 tablespoons of warm water and let it settle. Use only the clear water on top.",
  "Pour the palm oil into a pot off the heat and stir in the potash water until the oil turns thick and yellow.",
  "Add the pepper, crayfish, crushed seasoning cube and salt, and stir well.",
  "Add the dry fish and oil bean seed and warm on low heat for 5 minutes, stirring.",
  "Top with the sliced onions and serve.",
], "Keep the heat low, or the thick yellow sauce will turn back to oil.", "Boiled yam, or on its own", "Palm wine or water");

/** The recipe written for exactly this dish, or null. */
export const dishRecipe = (dishName: string): RecipePreparationGuide | null => RECIPES.get(dishKey(dishName)) ?? null;
