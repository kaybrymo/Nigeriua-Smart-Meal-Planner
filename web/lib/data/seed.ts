// Converted from the Android app (SeedData.kt). Catalog seed data for the database.
export const CUISINES = [
        "Popular across Nigeria",
        "Yoruba",
        "Igbo",
        "Hausa/Fulani",
        "Efik/Ibibio",
        "Edo",
        "Ijaw",
        "Urhobo/Isoko",
        "Tiv/Benue",
        "Mixed Nigerian"
    ];

export const PROTEINS = [
        {name: "Beef", category: "Beef"},
        {name: "Goat Meat", category: "Game/Goat"},
        {name: "Ram / Mutton", category: "Beef"},
        {name: "Chicken", category: "Poultry"},
        {name: "Turkey", category: "Poultry"},
        {name: "Catfish", category: "Fish/Seafood"},
        {name: "Tilapia", category: "Fish/Seafood"},
        {name: "Croaker Fish", category: "Fish/Seafood"},
        {name: "Titus / Mackerel", category: "Fish/Seafood"},
        {name: "Stockfish (Panla/Okporoko)", category: "Fish/Seafood"},
        {name: "Smoked Catfish", category: "Fish/Seafood"},
        {name: "Dry Fish", category: "Fish/Seafood"},
        {name: "Snail (Igbin)", category: "Game/Goat"},
        {name: "Ponmo (Cow Skin)", category: "Offal"},
        {name: "Shaki (Tripe)", category: "Offal"},
        {name: "Assorted Meat", category: "Offal"},
        {name: "Boiled / Fried Egg", category: "Egg"}
    ];

export const SOUPS = [
        {
            name: "Egusi Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Rich melon seed soup slow-cooked with palm oil, spinach/bitterleaf, locust beans and spices.",
            ingredients: "Melon seeds (Egusi), Palm oil, Spinach/Ugu, Stockfish, Crayfish, Locust beans (Iru), Seasoning cubes, Pepper"
        },
        {
            name: "Efo Riro",
            regionCuisine: "Yoruba",
            description: "Delectable Yoruba rich vegetable soup prepared with soko/tete, tatase, crayfish and iru.",
            ingredients: "Shoko/Tete greens, Palm oil, Tatase (Bell peppers), Iru (Locust beans), Crayfish, Smoked fish, Onions"
        },
        {
            name: "Buka Stew (Obe Ata)",
            regionCuisine: "Yoruba",
            description: "Rich bleached palm oil tomato and red pepper stew simmered with fried assorted meats.",
            ingredients: "Bleached Palm oil, Tatashe, Rodo, Tomatoes, Onions, Assorted meat stock, Crayfish, Seasoning"
        },
        {
            name: "Ayamase (Ofada Stew / Designer Stew)",
            regionCuisine: "Yoruba",
            description: "Fiery green pepper stew bleached in palm oil with iru, boiled eggs and assorted meats.",
            ingredients: "Green bell peppers, Green rodo, Palm oil (bleached), Iru (locust beans), Boiled eggs, Ponmo, Beef"
        },
        {
            name: "Cow Meat Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Aromatic spicy broth made with tender cow beef cuts, calabash nutmeg (ehuru), uda and fresh scent leaves.",
            ingredients: "Cow meat / Beef chunks, Pepper soup spice blend (Ehuru, Uda, Uziza), Scent leaves (Efirin), Scotch bonnet, Onions, Bouillon cubes, Salt"
        },
        {
            name: "Fish & Intestine Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Rich restorative pepper soup featuring tender steamed fish and seasoned tender cow intestine (shaki/roundabout).",
            ingredients: "Fresh catfish or Titus, Cow intestines (Shaki/Roundabout), Pepper soup spice blend, Scent leaves, Ground crayfish, Crushed peppers, Onions, Seasoning"
        },
        {
            name: "Catfish Pepper Soup (Point & Kill)",
            regionCuisine: "Popular across Nigeria",
            description: "Iconic fresh catfish simmered in fragrant pepper soup broth with aromatic native herbs.",
            ingredients: "Fresh Catfish cuts, Pepper soup spice, Scent leaves, Utazi leaves, Crayfish, Scotch bonnet, Onions"
        },
        {
            name: "Goat Meat Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Hearty spiced broth cooked with tender goat meat pieces and West African aromatics.",
            ingredients: "Goat meat (with skin), Pepper soup spice (Ehuru, Uda), Scent leaves, Chili pepper, Garlic, Ginger, Seasoning"
        },
        {
            name: "Chicken Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Comforting village chicken pepper soup infused with scent leaf, ginger and native spices.",
            ingredients: "Chicken pieces, Pepper soup spice blend, Scent leaves, Ginger, Garlic, Chili, Seasoning"
        },
        {
            name: "Assorted Meat Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Flavorful spicy broth loaded with shaki, liver, roundabout, ponmo and beef chunks.",
            ingredients: "Shaki, Liver, Ponmo, Beef cuts, Pepper soup spice mix, Scent leaves, Crayfish, Chili, Seasoning"
        },
        {
            name: "Cow Leg Pepper Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Slow-simmered rich collagenous cow leg pepper soup cooked till fork-tender.",
            ingredients: "Cow leg chunks, Ehuru, Uda, Uziza, Scent leaf, Onions, Hot pepper, Seasoning"
        },
        {
            name: "Ewedu",
            regionCuisine: "Yoruba",
            description: "Silky jute leaf soup whisked with ijabe, typically paired with Gbegiri and stew for Amala.",
            ingredients: "Ewedu leaves, Potash (Kaun) or baking soda, Iru, Crayfish, Salt"
        },
        {
            name: "Gbegiri",
            regionCuisine: "Yoruba",
            description: "Velvety yellow bean soup made from peeled brown beans, infused with palm oil and broth.",
            ingredients: "Peeled brown beans, Palm oil, Crayfish, Broth, Seasoning cubes, Peppers"
        },
        {
            name: "Okro Soup (Ila Alasepo)",
            regionCuisine: "Popular across Nigeria",
            description: "Finely chopped fresh okra cooked in savory rich broth with seafood and assorted meats.",
            ingredients: "Fresh okra, Palm oil, Crayfish, Smoked fish, Ugu/Spinach, Dry pepper, Seasoning"
        },
        {
            name: "Ogbono Soup",
            regionCuisine: "Popular across Nigeria",
            description: "Aromatic draw soup made from wild mango seeds with uziza or bitterleaf.",
            ingredients: "Ground Ogbono seeds, Palm oil, Stockfish, Uziza leaves, Crayfish, Chili pepper"
        },
        {
            name: "Ofe Nsala (White Soup)",
            regionCuisine: "Igbo",
            description: "Aromatic and light Igbo soup thickened with pounded yam, spiced with utazi and uda.",
            ingredients: "Yam for thickening, Utazi leaves, Uda seeds, Uziza seeds, Catfish, Crayfish, Ogiri"
        },
        {
            name: "Ofe Onugbu (Bitterleaf Soup)",
            regionCuisine: "Igbo",
            description: "Classic Igbo traditional soup with thoroughly washed bitterleaf, thickened with cocoyam or ede.",
            ingredients: "Washed bitterleaf, Cocoyam (Ede), Palm oil, Ogiri Igbo, Stockfish, Crayfish"
        },
        {
            name: "Ofe Oha",
            regionCuisine: "Igbo",
            description: "Delicate shredded Oha leaf soup thickened with cocoyam or achi, seasoned with ogiri.",
            ingredients: "Fresh Oha leaves, Cocoyam / Achi, Uziza leaves, Palm oil, Ogiri, Crayfish, Smoked fish"
        },
        {
            name: "Ofe Okazi",
            regionCuisine: "Igbo",
            description: "Nutritious Igbo soup made with finely shredded wild okazi leaves and egusi balls or achi.",
            ingredients: "Okazi leaves, Egusi or Achi thickener, Palm oil, Stockfish, Crayfish, Chili"
        },
        {
            name: "Ofe Akwu (Banga)",
            regionCuisine: "Igbo",
            description: "Palm fruit extract soup infused with scent leaf (nchanwu) and ogiri, perfect with starch or rice.",
            ingredients: "Palm fruit concentrate, Scent leaf (Nchanwu), Crayfish, Stockfish, Dry fish, Ogiri"
        },
        {
            name: "Miyan Kuka",
            regionCuisine: "Hausa/Fulani",
            description: "Iconic Northern soup made from powdered baobab leaves, ginger, dawadawa and dried fish.",
            ingredients: "Kuka (Baobab powder), Dawadawa (locust beans), Ginger, Garlic, Palm oil/vegetable oil, Dried fish"
        },
        {
            name: "Miyan Taushe",
            regionCuisine: "Hausa/Fulani",
            description: "Sweet and savory pumpkin and groundnut soup prepared with sorrel (yakwa) or spinach.",
            ingredients: "Ripe pumpkin (Kabewa), Ground peanuts, Sorrel leaves (Yakwa), Dawadawa, Peppers, Crayfish"
        },
        {
            name: "Banga Soup (Urhobo/Delta)",
            regionCuisine: "Urhobo/Isoko",
            description: "Delta palm fruit soup simmered with traditional oburunbebe stick, beletete and dried fish.",
            ingredients: "Fresh palm nut extract, Banga spice blend, Oburunbebe stick, Beletete, Catfish, Dried fish"
        },
        {
            name: "Afang Soup",
            regionCuisine: "Efik/Ibibio",
            description: "Royal Efik delicacy combining shredded wild okazi leaves with luscious waterleaf.",
            ingredients: "Wild Afang (Okazi) leaves, Waterleaf, Palm oil, Periwinkles, Crayfish, Stockfish"
        },
        {
            name: "Edikang Ikong",
            regionCuisine: "Efik/Ibibio",
            description: "Prestigious nutritious vegetable soup combining fluted pumpkin leaves (Ugu) and waterleaf.",
            ingredients: "Ugu leaves, Waterleaf, Palm oil, Periwinkle, Stockfish, Smoked fish, Crayfish"
        },
        {
            name: "Black Soup (Omoebe)",
            regionCuisine: "Edo",
            description: "Esan/Edo specialty made by blending bitterleaf, effirin (scent leaf) and uziza into a dark aromatic broth.",
            ingredients: "Scent leaves, Bitter leaves, Uziza leaves, Crayfish, Palm oil, Smoked fish"
        },
        {
            name: "Owo Soup",
            regionCuisine: "Edo",
            description: "Traditional Edo/Delta yellow soup made with blended tomatoes, palm oil and edible potash.",
            ingredients: "Tomatoes, Palm oil, Edible potash, Starch, Crayfish, Smoked fish"
        },
        {
            name: "Fisherman’s Soup",
            regionCuisine: "Ijaw",
            description: "Coastal seafood extravaganza made with fresh fish, jumbo prawns, clams and ngolo.",
            ingredients: "Fresh catfish, Prawns, Crabs, Ngolo/Periwinkles, Uziza leaves, Palm oil, Chili"
        }
    ];

export const SWALLOWS = [
        {
            name: "Amala (Yam Flour)",
            baseIngredient: "Yam Flour (Elubo)",
            compatibleSoups: "Ewedu,Gbegiri,Efo Riro,Ogbono,Okro Soup"
        },
        {
            name: "Pounded Yam",
            baseIngredient: "Tuber Yam",
            compatibleSoups: "Egusi Soup,Efo Riro,Ofe Nsala,Banga Soup,Ofe Oha"
        },
        {
            name: "Eba (Yellow / White Garri)",
            baseIngredient: "Cassava Garri",
            compatibleSoups: "Egusi Soup,Efo Riro,Okro Soup,Ogbono Soup,Afang Soup"
        },
        {
            name: "Fufu (Akpu)",
            baseIngredient: "Fermented Cassava",
            compatibleSoups: "Ofe Nsala,Ofe Onugbu,Egusi Soup,Ofe Oha,Banga Soup"
        },
        {
            name: "Tuwo Shinkafa",
            baseIngredient: "Soft Short-Grain Rice",
            compatibleSoups: "Miyan Taushe,Miyan Kuka,Egusi Soup,Okro Soup"
        },
        {
            name: "Tuwo Masara",
            baseIngredient: "Corn Flour",
            compatibleSoups: "Miyan Kuka,Miyan Taushe,Ogbono Soup"
        },
        {
            name: "Semovita / Semolina",
            baseIngredient: "Durum Wheat",
            compatibleSoups: "Egusi Soup,Efo Riro,Okro Soup,Edikang Ikong"
        },
        {
            name: "Wheat Swallow",
            baseIngredient: "Whole Wheat Flour",
            compatibleSoups: "Efo Riro,Egusi Soup,Okro Soup,Ofe Oha"
        },
        {
            name: "Plantain Swallow",
            baseIngredient: "Unripe Plantain Flour",
            compatibleSoups: "Efo Riro,Okro Soup,Egusi Soup,Black Soup"
        },
        {
            name: "Starch (Usi)",
            baseIngredient: "Cassava Starch + Palm Oil",
            compatibleSoups: "Banga Soup,Owo Soup,Fisherman’s Soup"
        }
    ];

export const DRINKS = [
        {
            name: "Zobo (Hibiscus Drink)",
            type: "Traditional Herbal",
            ingredients: "Hibiscus calyces, Ginger, Cloves, Pineapple skin, Honey/Sugar",
            isTraditional: true,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Kunu Zaki",
            type: "Grain-based",
            ingredients: "Millet, Sweet potatoes, Ginger, Cloves, Black pepper",
            isTraditional: true,
            regionCuisine: "Hausa/Fulani"
        },
        {
            name: "Kunu Aya (Tigernut Milk)",
            type: "Natural Nut Milk",
            ingredients: "Fresh tigernuts, Coconut, Fresh dates (Dabino), Ginger",
            isTraditional: true,
            regionCuisine: "Hausa/Fulani"
        },
        {
            name: "Tsamiya (Tamarind Drink)",
            type: "Traditional Herbal",
            ingredients: "Tamarind pods, Ginger, Mint leaves, Raw cane sugar",
            isTraditional: true,
            regionCuisine: "Hausa/Fulani"
        },
        {
            name: "Pineapple & Ginger Zest",
            type: "Juice",
            ingredients: "Fresh whole pineapples, Crushed ginger, Lemon juice, Mint",
            isTraditional: false,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Soya Milk",
            type: "Plant Milk",
            ingredients: "Soybeans, Vanilla pod, Dates or sugar, Water",
            isTraditional: false,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Fresh Watermelon Juice",
            type: "Juice",
            ingredients: "Ripe watermelon, Lime, Fresh ginger",
            isTraditional: false,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Fresh Orange & Citrus Splash",
            type: "Juice",
            ingredients: "Nigerian sweet oranges, Tangerines, Mint leaves",
            isTraditional: false,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Coconut Water & Lime",
            type: "Refreshment",
            ingredients: "Fresh green coconut water, Sliced lime, Cucumber slices",
            isTraditional: false,
            regionCuisine: "Popular across Nigeria"
        },
        {
            name: "Ginger & Lemonade Cooler",
            type: "Traditional Herbal",
            ingredients: "Fresh ginger root, Fresh lemons, Cloves, Honey",
            isTraditional: true,
            regionCuisine: "Popular across Nigeria"
        }
    ];

export const PEPPER_SOUPS = [
        {
            name: "Cow Meat Pepper Soup",
            proteinBase: "Beef / Cow Meat",
            suitablePairings: "Boiled Yam,Boiled Plantain,White Rice,Agidi"
        },
        {
            name: "Fish & Intestine Pepper Soup",
            proteinBase: "Fresh Fish & Shaki (Intestine)",
            suitablePairings: "Boiled Plantain,Boiled Yam,Agidi"
        },
        {
            name: "Catfish Pepper Soup (Point & Kill)",
            proteinBase: "Catfish",
            suitablePairings: "Boiled Plantain,Boiled Yam,White Rice"
        },
        {
            name: "Goat Meat Pepper Soup",
            proteinBase: "Goat Meat",
            suitablePairings: "Boiled Yam,Boiled Plantain,White Rice"
        },
        {
            name: "Chicken Pepper Soup",
            proteinBase: "Chicken",
            suitablePairings: "Boiled Yam,Boiled Plantain,White Rice"
        },
        {
            name: "Assorted Meat Pepper Soup",
            proteinBase: "Assorted Meat (Shaki, Liver, Ponmo)",
            suitablePairings: "Boiled Yam,Boiled Plantain,White Rice"
        },
        {
            name: "Cow Leg Pepper Soup",
            proteinBase: "Cow Leg",
            suitablePairings: "Boiled Yam,Boiled Plantain"
        }
    ];

export const MEALS = [
        // RICE DISHES
        {
            name: "Nigerian Jollof Rice",
            category: "Rice",
            description: "Smoky party jollof cooked in a rich blend of tatase, shombo, plum tomatoes, onions, thyme and curry.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Chicken",
            ingredients: "Long grain rice, Tomatoes, Tatase peppers, Shombo peppers, Onions, Thyme, Curry powder, Bay leaves, Vegetable oil"
        },
        {
            name: "Nigerian Fried Rice",
            category: "Rice",
            description: "Savory seasoned rice stir-fried with diced carrots, sweet peas, liver bits, green beans and sweet corn.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Turkey",
            ingredients: "Rice, Carrots, Green beans, Sweet corn, Liver, Curry, Thyme, Onions, Vegetable oil"
        },
        {
            name: "White Rice + Stew",
            category: "Rice",
            description: "Steamed aromatic long grain rice served with traditional Nigerian rich tomato-pepper beef/chicken stew.",
            mealPeriods: "LUNCH,DINNER,BREAKFAST",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Beef",
            ingredients: "Rice, Fresh tomatoes, Pepper mix, Onions, Vegetable oil, Garlic, Curry, Thyme"
        },
        {
            name: "Ofada Rice + Ayamase (Designer Stew)",
            category: "Rice",
            description: "Unpolished indigenous brown rice served in banana leaves with spicy bleached palm oil green pepper sauce.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba",
            defaultProtein: "Assorted Meat",
            ingredients: "Ofada rice, Green bell peppers, Scotch bonnet (Ata rodo), Bleached palm oil, Iru (locust beans), Crayfish, Boiled eggs"
        },
        {
            name: "Coconut Rice",
            category: "Rice",
            description: "Delicately infused rice cooked in freshly pressed coconut milk, crayfish, dry prawns and peppers.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Catfish",
            ingredients: "Rice, Fresh coconut milk, Crayfish, Dry prawns, Tatase peppers, Onions, Thyme"
        },
        {
            name: "Rice & Beans (Waakye style)",
            category: "Rice",
            description: "Wholesome combo of soft honey beans and rice steamed together, served with pepper sauce and stew.",
            mealPeriods: "LUNCH,DINNER,BREAKFAST",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Beef",
            ingredients: "Rice, Brown honey beans, Palm oil / Stew, Onions, Salt, Crayfish"
        },
        {
            name: "Native Jollof Rice (Iwuk Edesi)",
            category: "Rice",
            description: "Village-style palm oil rice simmered with scent leaf, dry fish, crayfish, locust beans and kpomo.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Efik/Ibibio,Yoruba",
            defaultProtein: "Smoked Fish",
            ingredients: "Rice, Palm oil, Scent leaf, Dry fish, Smoked fish, Locust beans, Crayfish, Kpomo"
        },

        // BEANS & LEGUMES
        {
            name: "Beans Porridge (Ewa Alagbado / Oloyin)",
            category: "Legumes",
            description: "Tender slow-simmered Nigerian honey beans cooked with palm oil, crayfish, sweet onions and chili.",
            mealPeriods: "LUNCH,DINNER,BREAKFAST",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Titus / Mackerel",
            ingredients: "Brown honey beans, Palm oil, Onions, Crayfish, Dried pepper, Seasoning cubes"
        },
        {
            name: "Beans + Fried Plantain (Ewa Aganyin style)",
            category: "Legumes",
            description: "Soft mashed beans paired with sweet fried dodo and spicy dark caramelized onion-pepper sauce.",
            mealPeriods: "LUNCH,DINNER,BREAKFAST",
            associatedCuisines: "Yoruba,Popular across Nigeria",
            defaultProtein: "Beef",
            ingredients: "Brown beans, Ripe plantains, Palm oil, Dried chili, Dried onions, Crayfish"
        },
        {
            name: "Beans + Boiled Yam (Ewa ati Isu)",
            category: "Legumes",
            description: "Nourishing pairing of tender honey beans and hearty boiled tuber yam slices drizzled with spiced palm oil.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Brown beans, Tuber yam, Palm oil, Onions, Crayfish, Pepper"
        },
        {
            name: "Moi Moi (Steamed Bean Pudding)",
            category: "Legumes",
            description: "Steamed blended black-eyed beans infused with tatase, crayfish, flaked fish and hard-boiled eggs.",
            mealPeriods: "BREAKFAST,LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Black-eyed beans, Tatase peppers, Ata rodo, Crayfish, Onions, Vegetable oil, Boiled eggs"
        },
        {
            name: "Akara (Crispy Bean Fritters)",
            category: "Legumes",
            description: "Golden, crunchy on the outside, fluffy on the inside whipped bean cakes seasoned with onions and peppers.",
            mealPeriods: "BREAKFAST,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Black-eyed beans, Onions, Ata rodo, Salt, Vegetable oil for frying"
        },
        {
            name: "Ekuru (White Moi Moi)",
            category: "Legumes",
            description: "Traditional savory steamed ground beans served crumbled with spicy fried pepper and locust bean sauce.",
            mealPeriods: "LUNCH,BREAKFAST",
            associatedCuisines: "Yoruba",
            defaultProtein: "Smoked Catfish",
            ingredients: "Peeled beans, Palm oil sauce, Ata rodo, Fried onions, Iru (locust beans)"
        },
        {
            name: "Adalu (Beans & Corn Porridge)",
            category: "Legumes",
            description: "A classic balanced union of tender honey beans and sweet corn simmered in seasoned palm oil sauce.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba,Popular across Nigeria",
            defaultProtein: "Titus / Mackerel",
            ingredients: "Brown beans, Sweet corn (fresh/dry), Palm oil, Onions, Crayfish, Pepper"
        },

        // YAM DISHES
        {
            name: "Yam Porridge (Asaro)",
            category: "Yam",
            description: "Melt-in-mouth chunks of tuber yam cooked in a rich tomato, palm oil and crayfish puree with leafy greens.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba,Popular across Nigeria",
            defaultProtein: "Catfish",
            ingredients: "Tuber yam, Palm oil, Tomatoes, Peppers, Crayfish, Smoked fish, Spinach / Ugu, Onions"
        },
        {
            name: "Boiled Yam + Garden Egg Sauce",
            category: "Yam",
            description: "Freshly boiled sweet yam slices served with warm spiced garden egg (anara/aubergine) stew and smoked fish.",
            mealPeriods: "BREAKFAST,LUNCH,DINNER",
            associatedCuisines: "Igbo,Popular across Nigeria",
            defaultProtein: "Titus / Mackerel",
            ingredients: "Tuber yam, Garden eggs, Palm oil, Crayfish, Smoked fish, Onions, Scotch bonnet peppers"
        },
        {
            name: "Boiled Yam + Nigerian Egg Sauce",
            category: "Yam",
            description: "Hearty boiled white yam served with rich scrambled egg sauce fried with fresh tomatoes, sweet peppers and onions.",
            mealPeriods: "BREAKFAST,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Tuber yam, Fresh eggs, Plum tomatoes, Tatase peppers, Onions, Vegetable oil"
        },
        {
            name: "Fried Yam (Dundun) + Pepper Sauce",
            category: "Yam",
            description: "Crispy golden fried yam batons served piping hot with spicy ata dindin and fried fish or beef.",
            mealPeriods: "BREAKFAST,LUNCH,DINNER",
            associatedCuisines: "Yoruba,Popular across Nigeria",
            defaultProtein: "Beef",
            ingredients: "Tuber yam, Vegetable oil, Tomatoes, Ata rodo peppers, Onions, Salt"
        },
        {
            name: "Ikokore (Water Yam Porridge)",
            category: "Yam",
            description: "Ijebu royal delicacy made from grated water yam simmered in seasoned fish broth with assorted seafood.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba",
            defaultProtein: "Catfish",
            ingredients: "Water yam, Palm oil, Smoked catfish, Shaki, Crayfish, Scotch bonnet peppers, Shoko"
        },

        // PLANTAIN DISHES
        {
            name: "Plantain + Scrambled Egg Sauce",
            category: "Plantain",
            description: "Sweet caramelized fried plantain (Dodo) or tender boiled plantain paired with rich vegetable egg sauce.",
            mealPeriods: "BREAKFAST,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Ripe plantains, Eggs, Tomatoes, Peppers, Onions, Vegetable oil"
        },
        {
            name: "Boiled Unripe Plantain + Vegetable Stew",
            category: "Plantain",
            description: "Healthy iron-rich green plantain boiled firm and served with spicy Ugu-crayfish palm oil sauce.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Titus / Mackerel",
            ingredients: "Unripe plantains, Ugu greens, Palm oil, Crayfish, Smoked fish, Peppers, Onions"
        },
        {
            name: "Plantain Porridge",
            category: "Plantain",
            description: "Semi-ripe and unripe plantains simmered in savory palm oil broth with flaked dry fish and scent leaves.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Catfish",
            ingredients: "Plantains (semi-ripe), Palm oil, Dry fish, Crayfish, Scent leaves (Efirin), Peppers"
        },
        {
            name: "Roasted Plantain (Boli) + Spiced Pepper Sauce",
            category: "Plantain",
            description: "Charcoal roasted plantain paired with smoky palm oil pepper sauce and roasted groundnuts or fish.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria,Urhobo/Isoko",
            defaultProtein: "Titus / Mackerel",
            ingredients: "Ripe/semi-ripe plantains, Palm oil, Onions, Utazi or scent leaf, Roasted peanuts"
        },

        // BREAKFAST CLASSICS & MAIZE
        {
            name: "Akara + Hot Pap (Ogi / Akamu)",
            category: "Maize",
            description: "Crispy freshly fried bean cakes paired with steaming smooth fermented corn pudding and evaporated milk.",
            mealPeriods: "BREAKFAST,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Black-eyed beans, Fermented corn starch (Pap/Ogi), Milk, Sugar/Honey, Vegetable oil"
        },
        {
            name: "Moi Moi + Warm Pap (Akamu)",
            category: "Maize",
            description: "Steamed bean pudding accompanied by velvety smooth yellow or white corn pap sweetened to taste.",
            mealPeriods: "BREAKFAST,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Peeled beans, Pap paste, Evaporated milk, Sugar, Peppers, Tatase, Crayfish"
        },
        {
            name: "Agege Bread + Hot Fried Egg",
            category: "Wheat",
            description: "Chewy sweet Agege bread sliced thick and stuffed with golden spicy onion-tomato fried eggs.",
            mealPeriods: "BREAKFAST",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Agege artisan bread, Fresh eggs, Spring onions, Fresh tomatoes, Butter/Vegetable oil"
        },
        {
            name: "Agege Bread + Moi Moi",
            category: "Wheat",
            description: "The beloved Nigerian commuter breakfast: soft sweet bread sandwiching warm seasoned moi moi.",
            mealPeriods: "BREAKFAST,LUNCH",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Agege bread, Steamed moi moi (beans, peppers, crayfish)"
        },
        {
            name: "Nigerian Fluffy Pancakes",
            category: "Wheat",
            description: "Golden griddled pancakes with a touch of nutmeg, diced chili peppers and sweet spring onions.",
            mealPeriods: "BREAKFAST",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "All-purpose flour, Eggs, Milk, Sugar, Nutmeg, Scotch bonnet peppers, Spring onions"
        },
        {
            name: "Millet Porridge (Fura da Nono style)",
            category: "Maize",
            description: "Wholesome spiced fermented millet dumplings served in cool sweetened fresh cow milk yogurt.",
            mealPeriods: "BREAKFAST,LUNCH",
            associatedCuisines: "Hausa/Fulani",
            defaultProtein: "Boiled / Fried Egg",
            ingredients: "Millet flour, Cloves, Ginger, Fermented milk (Nono) or plain yogurt, Sugar"
        },

        // SWALLOW & SOUP COMBOS
        {
            name: "Amala + Ewedu + Gbegiri (Abula)",
            category: "Swallow",
            description: "The quintessential Yoruba holy trinity: smooth yam flour swallow draped in ewedu, gbegiri and rich pepper stew.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba",
            defaultSoup: "Ewedu",
            defaultSwallow: "Amala (Yam Flour)",
            defaultProtein: "Goat Meat",
            ingredients: "Yam flour (Elubo), Ewedu leaves, Brown beans (for Gbegiri), Palm oil, Iru, Goat meat, Assorted meat"
        },
        {
            name: "Pounded Yam + Egusi Soup",
            category: "Swallow",
            description: "Fluffy, stretchy freshly pounded yam paired with aromatic egusi soup loaded with stockfish and leafy greens.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria,Igbo,Yoruba",
            defaultSoup: "Egusi Soup",
            defaultSwallow: "Pounded Yam",
            defaultProtein: "Goat Meat",
            ingredients: "Tuber yam / Yam flour, Melon seeds (Egusi), Ugu greens, Palm oil, Stockfish, Crayfish, Goat meat"
        },
        {
            name: "Eba + Rich Efo Riro",
            category: "Swallow",
            description: "Comforting yellow or white cassava garri swallow served with rich Yoruba vegetable soup packed with smoked fish.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba,Popular across Nigeria",
            defaultSoup: "Efo Riro",
            defaultSwallow: "Eba (Yellow / White Garri)",
            defaultProtein: "Beef",
            ingredients: "Cassava garri, Shoko/Tete greens, Palm oil, Iru, Tatase peppers, Crayfish, Beef, Smoked fish"
        },
        {
            name: "Pounded Yam + Efo Riro",
            category: "Swallow",
            description: "Silky pounded yam paired with mouth-watering efo riro enriched with shredded ponmo and dried prawns.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Yoruba",
            defaultSoup: "Efo Riro",
            defaultSwallow: "Pounded Yam",
            defaultProtein: "Goat Meat",
            ingredients: "Yam, Fresh greens, Palm oil, Tatase peppers, Locust beans, Smoked fish, Goat meat"
        },
        {
            name: "Fufu + Ofe Nsala (White Soup)",
            category: "Swallow",
            description: "Traditional cassava fufu served with fragrant Igbo white soup rich in fresh catfish, utazi and aromatic seeds.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Igbo",
            defaultSoup: "Ofe Nsala (White Soup)",
            defaultSwallow: "Fufu (Akpu)",
            defaultProtein: "Catfish",
            ingredients: "Fermented cassava (Fufu), Catfish, Utazi leaves, Uda, Uziza, Yam thickener, Ogiri"
        },
        {
            name: "Eba + Okro Soup (Seafood style)",
            category: "Swallow",
            description: "Hot garri eba served with crunchy diced okra cooked with prawns, crabs, fresh catfish and scented uziza.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Popular across Nigeria",
            defaultSoup: "Okro Soup (Ila Alasepo)",
            defaultSwallow: "Eba (Yellow / White Garri)",
            defaultProtein: "Catfish",
            ingredients: "Cassava garri, Fresh okra, Palm oil, Catfish, Crayfish, Uziza, Seasoning"
        },
        {
            name: "Tuwo Shinkafa + Miyan Taushe",
            category: "Swallow",
            description: "Soft Northern rice swallow served with luscious pumpkin and groundnut soup spiced with ginger and dawadawa.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Hausa/Fulani",
            defaultSoup: "Miyan Taushe",
            defaultSwallow: "Tuwo Shinkafa",
            defaultProtein: "Beef",
            ingredients: "Short grain rice, Pumpkin, Ground peanuts, Sorrel (Yakwa), Dawadawa, Beef, Peppers"
        },
        {
            name: "Fufu + Afang Soup",
            category: "Swallow",
            description: "Smooth fufu served with legendary Calabar afang soup packed with periwinkles and rich waterleaf.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Efik/Ibibio",
            defaultSoup: "Afang Soup",
            defaultSwallow: "Fufu (Akpu)",
            defaultProtein: "Assorted Meat",
            ingredients: "Cassava fufu, Wild afang leaves, Waterleaf, Periwinkles, Stockfish, Palm oil, Assorted meat"
        },
        {
            name: "Starch (Usi) + Banga Soup",
            category: "Swallow",
            description: "Glossy golden Delta starch paired with aromatic Urhobo banga palm fruit soup simmered with oburunbebe.",
            mealPeriods: "LUNCH,DINNER",
            associatedCuisines: "Urhobo/Isoko",
            defaultSoup: "Banga Soup (Urhobo/Delta)",
            defaultSwallow: "Starch (Usi)",
            defaultProtein: "Catfish",
            ingredients: "Cassava starch, Palm oil, Palm fruit extract, Banga spices, Catfish, Dried fish"
        },

        // PEPPER SOUPS COMPLETE MEAL
        {
            name: "Catfish Pepper Soup + Boiled Plantain",
            category: "Pepper Soup",
            description: "Hot spiced fresh catfish pepper soup with uziza leaves, served with tender slices of boiled plantain.",
            mealPeriods: "DINNER,LUNCH",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Catfish",
            ingredients: "Catfish, Plantains, Pepper soup spice blend, Uziza leaves, Scent leaves, Chili pepper, Crayfish"
        },
        {
            name: "Goat Meat Pepper Soup + Boiled Yam",
            category: "Pepper Soup",
            description: "Heartwarming goat meat pepper soup spiced with uda and ehuru, served with piping hot boiled white yam.",
            mealPeriods: "DINNER,LUNCH",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Goat Meat",
            ingredients: "Goat meat, Tuber yam, Pepper soup spices, Uziza leaves, Scotch bonnet, Onions"
        },
        {
            name: "Chicken Pepper Soup + Boiled Yam",
            category: "Pepper Soup",
            description: "Nutrient-rich village chicken simmered in aromatic broth with fresh scent leaves, paired with yam.",
            mealPeriods: "DINNER,LUNCH",
            associatedCuisines: "Popular across Nigeria",
            defaultProtein: "Chicken",
            ingredients: "Chicken, Tuber yam, Pepper soup spice, Scent leaves, Chili, Onions"
        }
    ];

export const STARTER_PREFERENCES = [
        {category: "MEAL", itemName: "Nigerian Jollof Rice", level: "FAVOURITE"},
        {category: "MEAL", itemName: "Amala + Ewedu + Gbegiri (Abula)", level: "FAVOURITE"},
        {category: "MEAL", itemName: "Pounded Yam + Egusi Soup", level: "FAVOURITE"},
        {category: "MEAL", itemName: "Beans + Fried Plantain (Ewa Aganyin style)", level: "PREFERRED"},
        {category: "PROTEIN", itemName: "Goat Meat", level: "FAVOURITE"},
        {category: "PROTEIN", itemName: "Chicken", level: "FAVOURITE"},
        {category: "PROTEIN", itemName: "Beef", level: "PREFERRED"},
        {category: "PROTEIN", itemName: "Catfish", level: "PREFERRED"},
        {category: "SOUP", itemName: "Egusi Soup", level: "FAVOURITE"},
        {category: "SOUP", itemName: "Efo Riro", level: "FAVOURITE"},
        {category: "SOUP", itemName: "Ewedu", level: "FAVOURITE"},
        {category: "SWALLOW", itemName: "Amala (Yam Flour)", level: "FAVOURITE"},
        {category: "SWALLOW", itemName: "Pounded Yam", level: "FAVOURITE"},
        {category: "SWALLOW", itemName: "Eba (Yellow / White Garri)", level: "PREFERRED"},
        {category: "DRINK", itemName: "Zobo (Hibiscus Drink)", level: "FAVOURITE"},
        {category: "DRINK", itemName: "Kunu Aya (Tigernut Milk)", level: "FAVOURITE"}
    ];

export const DEFAULT_PANTRY_ITEMS = [
        // Grains & Tubers (including light breakfast items)
        {name: "Parboiled Rice", category: "Grains & Tubers", quantity: "1 bag (25kg)"},
        {name: "Brown Beans", category: "Grains & Tubers", quantity: "5 cups"},
        {name: "Garri (Ijebu)", category: "Grains & Tubers", quantity: "1 paint rubber"},
        {name: "Yam Tubers", category: "Grains & Tubers", quantity: "3 tubers"},
        {name: "Ripe Plantains", category: "Grains & Tubers", quantity: "1 bunch"},
        {name: "Agege Bread", category: "Grains & Tubers", quantity: "2 loaves"},
        {name: "Ogi / Akamu (Corn Pap)", category: "Grains & Tubers", quantity: "1 bowl in fridge"},
        {name: "Custard Powder", category: "Grains & Tubers", quantity: "1 tin"},
        {name: "Rolled Oats / Golden Morn", category: "Grains & Tubers", quantity: "1 pack"},

        // Soups & Stews
        {name: "Egusi (Ground Melon)", category: "Soups & Stews", quantity: "4 cups"},
        {name: "Ogbono (Wild Mango Seeds)", category: "Soups & Stews", quantity: "2 cups"},
        {name: "Yam Flour (Elubo)", category: "Soups & Stews", quantity: "Half paint rubber"},
        {name: "Banga Extract", category: "Soups & Stews", quantity: "2 tins"},
        {name: "Tomato-Pepper Stew Base", category: "Soups & Stews", quantity: "1 bowl"},
        {name: "Pepper Soup Spice Mix", category: "Soups & Stews", quantity: "1 jar"},

        // Proteins & Fish
        {name: "Fresh Catfish", category: "Proteins & Fish", quantity: "3 large fish"},
        {name: "Titus / Mackerel", category: "Proteins & Fish", quantity: "4 pieces"},
        {name: "Beef / Cow Meat", category: "Proteins & Fish", quantity: "2 kg"},
        {name: "Goat Meat", category: "Proteins & Fish", quantity: "1.5 kg"},
        {name: "Chicken (Hard / Soft)", category: "Proteins & Fish", quantity: "2 whole cut"},
        {name: "Cow Intestines & Shaki", category: "Proteins & Fish", quantity: "1 kg"},
        {name: "Dry Fish (Mangala)", category: "Proteins & Fish", quantity: "4 pieces"},
        {name: "Fresh Eggs", category: "Proteins & Fish", quantity: "1 crate"},

        // Aromatics & Spices
        {name: "Ehuru (Calabash Nutmeg)", category: "Aromatics & Spices", quantity: "1 container"},
        {name: "Uda & Uziza Seeds", category: "Aromatics & Spices", quantity: "1 jar"},
        {name: "Iru (Locust Beans)", category: "Aromatics & Spices", quantity: "In freezer"},
        {name: "Ground Crayfish", category: "Aromatics & Spices", quantity: "1 container"},
        {name: "Dry Cameroon Pepper", category: "Aromatics & Spices", quantity: "1 jar"},
        {name: "Suya Spice (Yaji)", category: "Aromatics & Spices", quantity: "1 jar"},
        {name: "Curry & Thyme", category: "Aromatics & Spices", quantity: "2 jars"},
        {name: "Maggi / Knorr Seasoning Cubes", category: "Aromatics & Spices", quantity: "1 packet"},

        // Vegetables & Greens
        {name: "Fresh Tomatoes", category: "Vegetables & Greens", quantity: "1 basket"},
        {name: "Ata Rodo (Scotch Bonnet)", category: "Vegetables & Greens", quantity: "1 bowl"},
        {name: "Red Onions", category: "Vegetables & Greens", quantity: "1 basket"},
        {name: "Scent Leaf (Efirin / Nchanwu)", category: "Vegetables & Greens", quantity: "Fresh bunch"},
        {name: "Ugu / Spinach Leaves", category: "Vegetables & Greens", quantity: "2 bunches"},

        // Oils & Condiments
        {name: "Pure Red Palm Oil", category: "Oils & Condiments", quantity: "2 litres"},
        {name: "Vegetable / Groundnut Oil", category: "Oils & Condiments", quantity: "3 litres"},
        {name: "Table Salt", category: "Oils & Condiments", quantity: "1 pack"},
        {name: "Edible Potash (Akanwu)", category: "Oils & Condiments", quantity: "Small bag"},
        {name: "Evaporated Milk & Honey", category: "Oils & Condiments", quantity: "4 tins"}
    ];

export const FOODSTUFF_SUGGESTIONS = {
        "Grains & Tubers" : [
            "Parboiled Rice", "Ofada Rice", "Basmati Rice", "Brown Beans", "Oloyin Beans",
            "Garri (Ijebu)", "Garri (Yellow)", "Yam Tubers", "Ripe Plantains", "Unripe Plantains",
            "Sweet Potatoes", "Irish Potatoes", "Semovita / Semolina", "Wheat Flour", "Cornmeal / Tuwo Flour",
            "Agege Bread", "Ogi / Akamu (Pap)", "Custard Powder", "Oats / Golden Morn"
        ],
        "Soups & Stews" : [
            "Egusi (Ground Melon)", "Ogbono (Wild Mango Seeds)", "Yam Flour (Elubo)",
            "Cassava Fufu / Akpu", "Poundo Yam Flour", "Bitter Leaf (Washed)", "Oha Leaves",
            "Ugu Leaves (Fluted Pumpkin)", "Ewedu Leaves", "Fresh Okra", "Waterleaf",
            "Afang / Ukazi Leaves", "Banga Extract / Palm Concentrate", "Cocoyam (Thickener)",
            "Buka Stew Base", "Ayamase Sauce", "Pepper Soup Spice Broth"
        ],
        "Proteins & Fish" : [
            "Beef / Cow Meat", "Goat Meat", "Chicken (Hard / Soft)", "Turkey", "Fresh Catfish",
            "Tilapia Fish", "Titus / Mackerel", "Smoked Catfish", "Dry Fish (Mangala)",
            "Stockfish (Panla/Okporoko)", "Ponmo (Cow Skin)", "Shaki & Cow Intestines", "Crayfish",
            "Fresh Eggs", "Snail (Igbin)", "Gizzard", "Croaker Fish"
        ],
        "Aromatics & Spices" : [
            "Ehuru (Calabash Nutmeg)", "Uda (Negro Pepper)", "Uziza Seeds & Leaves",
            "Iru / Dawadawa (Locust Beans)", "Ground Crayfish", "Dry Cameroon Pepper",
            "Suya Spice (Yaji)", "Curry Powder & Thyme", "Maggi / Knorr Cubes",
            "Ginger & Garlic Powder", "Utazi Leaves", "Alligator Pepper", "Cloves (Kanafuru)"
        ],
        "Vegetables & Greens" : [
            "Fresh Tomatoes", "Tomato Paste / Sachet", "Ata Rodo (Scotch Bonnet)",
            "Tatashe (Bell Peppers)", "Shombo (Chili)", "Red Onions", "Spring Onions",
            "Ginger & Garlic", "Scent Leaf (Effirin / Nchanwu)", "Uziza Leaves",
            "Ugu (Fluted Pumpkin)", "Ewedu Leaves", "Waterleaf", "Garden Eggs"
        ],
        "Oils & Condiments" : [
            "Pure Red Palm Oil", "Vegetable Oil / Groundnut Oil", "Table Salt",
            "Edible Potash (Akanwu / Kaun)", "Baking Soda", "Evaporated Milk",
            "Honey & Raw Sugar", "Lipton / Tea Bags", "Mayonnaise"
        ]
    };

