import assert from "node:assert/strict";
import { test } from "node:test";
import { avoidOf, FOOD_GROUPS, foundIn, mealConflicts } from "../lib/avoid";
import { DISH_DETAILS, DISH_NOTES, detailsFor, noteFor } from "../lib/data/dish-details";
import { dishRecipe } from "../lib/data/dish-recipes";
import { CUISINES } from "../lib/data/seed";
import { GENERAL_METHOD, getPreparationGuide } from "../lib/engine/harmonizer";
import { approvalCategories, dishKey, readIngredients } from "../lib/found-dishes";
import { PERIODS } from "../lib/types";
import { cat } from "./household";

test("every filled-in form can be approved as it stands, once the administrator ticks it", () => {
  for (const [key, d] of Object.entries(DISH_DETAILS)) {
    assert.equal(dishKey(key), key);
    assert.equal(readIngredients(d.ingredients).problem, null, key);
    assert.ok(approvalCategories(cat).includes(d.category), `${key}: ${d.category}`);
    assert.ok(d.cuisines.length && d.cuisines.every((c) => CUISINES.includes(c)), key);
    assert.ok(d.mealPeriods.length && d.mealPeriods.every((p) => (PERIODS as readonly string[]).includes(p)), key);
    if (d.defaultSwallow) assert.ok(cat.swallows.some((s) => s.name === d.defaultSwallow), key);
    if (d.defaultProtein) assert.ok(cat.proteins.some((s) => s.name === d.defaultProtein), key);
    assert.ok(!Object.hasOwn(DISH_NOTES, key), `${key} is both filled in and flagged`);
  }
});

test("notes name dishes that really are on the menu", () => {
  for (const [key, note] of Object.entries(DISH_NOTES)) {
    assert.equal(dishKey(key), key);
    const named = note.match(/“(.+)”/)?.[1];
    if (named) assert.ok(cat.meals.some((m) => m.name === named), named);
  }
});

test("names are found however they are written, and unknown ones stay empty", () => {
  assert.ok(detailsFor("Ji akwụkwọ nri") && detailsFor("Puff-puff") && detailsFor("Snail pepper soup") && detailsFor("Kuli-kuli"));
  assert.ok(noteFor("Edo black soup") && noteFor("AfroFoodtv.com"));
  assert.equal(detailsFor("Jogi"), null);
  assert.equal(detailsFor("constructor"), null);
});

test("households that avoid a food are protected from the filled-in dishes", () => {
  const blocked = (food: string, name: string) => {
    const d = detailsFor(name)!;
    return mealConflicts(avoidOf([food]), { name, ingredients: d.ingredients, defaultSoup: null, defaultSwallow: d.defaultSwallow ?? null }, cat).length > 0;
  };
  for (const [food, names] of Object.entries({
    Groundnut: ["Kilishi", "Suya", "Kuli-kuli", "Miyar zogale", "Pate acha", "Dambun shinkafa", "Gurasa"], Milk: ["Chin chin", "Sinasir", "Warankasi", "Alkaki"],
    Egg: ["Chin chin", "Shawarma"], Fish: ["Ofe Owerri", "Editan", "Concoction rice"], Crayfish: ["Ofe achi", "Ukpo Ogede", "Snail pepper soup"], Beans: ["Frejon", "Akidi"],
  })) for (const n of names) assert.ok(blocked(food, n), `${food}: ${n}`);
});

test("every filled-in dish has its own recipe, which can be scaled and uses nothing the ingredient list hides", () => {
  for (const [key, d] of Object.entries(DISH_DETAILS)) {
    const g = getPreparationGuide(key);
    assert.notEqual(g.category, GENERAL_METHOD, key);
    if (key !== "suya") assert.equal(dishKey(g.dishName), key);
    assert.ok(g.steps.length >= 4, key);
    if (dishRecipe(key)) for (const i of g.ingredients) assert.match(i, /^\d/, `${key}: "${i}" cannot be scaled`);
    for (const f of [...FOOD_GROUPS.map((x) => x.label), "Onions", "Tomatoes", "Garlic", "Ginger", "Palm oil", "Sugar"]) {
      const avoid = avoidOf([f]);
      const inRecipe = foundIn(avoid, g.ingredients.join(", ")).length;
      if (inRecipe) assert.ok(foundIn(avoid, d.ingredients).length, `${key}: ${f} is only in the recipe`);
      // "Flour", "toast" and "roll" on their own read as wheat, but here they are any flour and two things to do.
      if (dishRecipe(key) && foundIn(avoid, g.steps.join(" ").replace(/flour|toast|roll/gi, "")).length) assert.ok(inRecipe, `${key}: ${f} is only in the steps`);
    }
  }
});

test("a recipe for a dish that is not on the menu is not shown", () => {
  assert.equal(getPreparationGuide("Chin chin", "", false).category, GENERAL_METHOD);
  assert.equal(getPreparationGuide("Chin chin").dishName, "Chin chin");
});
