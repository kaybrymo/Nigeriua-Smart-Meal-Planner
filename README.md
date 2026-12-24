# Smart Meal Planner 🇳🇬

**"What are we eating today?" Sorted.**

A free, open-source meal planner for Nigerian homes. It plans a week of Nigerian meals for your family, writes the
shopping list, keeps track of what's in your kitchen and reminds you when it's time to cook.

**Try it:** https://nigeriua-smart-meal-planner.vercel.app

<p>
  <img src="docs/screenshots/home.jpg" width="200" alt="Home screen with this week's progress">
  <img src="docs/screenshots/plan.jpg" width="200" alt="Weekly timetable">
  <img src="docs/screenshots/shopping.jpg" width="200" alt="Shopping list with quick-add buttons">
  <img src="docs/screenshots/kitchen.jpg" width="200" alt="Kitchen inventory">
  <img src="docs/screenshots/recipe.jpg" width="200" alt="Egusi soup recipe steps">
  <img src="docs/screenshots/night.jpg" width="200" alt="Home screen in night mode">
</p>

## What it does

- **A week of meals in seconds.** Breakfast, lunch and dinner for every day, rotated across nine Nigerian cuisines
  (Yoruba, Igbo, Hausa, Efik, Edo and more) and 60+ dishes, shaped by what is already in your kitchen.
- **A shopping list that writes itself.** Fill it from this week's meals, tap common items (rice, garri, palm oil…), or
  paste a whole list like `rice, beans, 2 onions, palm oil`. Prices are estimated in naira.
- **Kitchen inventory.** Tick an item bought and it moves to your kitchen. Finished? One tap puts it back on the list.
- **How do I cook this?** Search any dish for its recipe, scaled to the size of your household, with videos and an
  optional AI chef.
- **Cook alerts** on your phone before each meal (Web Push).
- **Works offline.** Open the app and make changes without network; they sync when you are back online.
- **Day, night and automatic** themes.
- **Android app.** A thin [Trusted Web Activity](app/) around the website, built by GitHub Actions.

A marketplace for ordering from local vendors and riders is built in but switched off by default; an administrator can turn it on in the admin settings.

## Run it yourself

The web app lives in [`web/`](web/). You need Node.js 20+ and a Postgres database (a free [Neon](https://neon.tech)
database works well).

```bash
cd web
cp .env.example .env.local   # fill in DATABASE_URL and AUTH_SECRET at least
npm install
npm run dev                  # http://localhost:3000
```

The tables and the food catalogue are created automatically the first time the app connects to an empty database.
The first account to sign up becomes the administrator. See [`web/README.md`](web/README.md) and
[`web/.env.example`](web/.env.example) for every setting (AI chef, cook alerts, payments).

To deploy, import the repository into Vercel with **`web`** as the root directory and add the same environment
variables.

## Project layout

| Path | What is there |
|---|---|
| `web/app` | Next.js 15 pages (App Router) and API routes |
| `web/lib/engine` | The meal planning engine: rotation, scaling, shopping list |
| `web/lib/data` | Nigerian dishes, ingredients and foodstuff catalogue |
| `web/lib/offline.ts`, `web/public/sw.js` | Offline queue and service worker |
| `app/` | Android wrapper (Trusted Web Activity) |
| `.github/workflows/android.yml` | Builds the Android APK |

## Contributing

Contributions are welcome, especially new dishes, better recipes, prices and translations into Yoruba, Igbo, Hausa and
Pidgin. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## Licence

The code is [MIT](LICENSE): use it, change it, share it.

The food photos in `web/public/food` are **not** covered by the MIT licence. They come from Wikimedia Commons under
their own Creative Commons licences; photographers, licences and sources are listed in
[`web/lib/food-photos.ts`](web/lib/food-photos.ts) and on the app's `/credits` page.
