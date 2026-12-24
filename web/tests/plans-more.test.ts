import { check, foods, home, pref } from "./household";

check("household that eats everything", () => home("Mixed Nigerian"), null);
check("typed foods, no fish, no milk", () => home("Yoruba", foods("okro", "Fish", "Milk")), /okr[oa]|(?<!cray|cray )fish|titus|mackerel|panla|(?<!coconut |soya |soy |tigernut )milk|butter|nono/);
check("protein, soup, swallow and drink set to Never", () => home("Igbo", [pref("PROTEIN", "Goat Meat"), pref("SOUP", "Egusi Soup"), pref("SWALLOW", "Fufu"), pref("DRINK", "Zobo (Hibiscus Drink)")]), /goat|egusi soup|^fufu|zobo/);
