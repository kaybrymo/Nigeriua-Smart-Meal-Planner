# Nigerian Smart Meal Planner — web app

The web version of the Android app in this repository. It keeps the same planning logic and Nigerian food data,
and stores everything in Postgres (Neon) behind real email-and-password accounts.

## Stack

- Next.js 15 (App Router) and TypeScript, styled with Tailwind CSS
- Neon Postgres through `pg`
- Sessions: bcrypt password hashes and a signed, httpOnly cookie; changing the password signs out every other device

## Run locally

```bash
cp .env.example .env.local   # then fill in DATABASE_URL and AUTH_SECRET
npm install
npm run dev
```

The tables and the food catalog are created automatically the first time the app connects to an empty database.
The first account to sign up becomes the administrator.

Administrators have a **Dish check** page (`/admin/dishes`) that lists every active dish with its photo, recipe and
ingredients. "Stock everything (testing)" puts every catalogue ingredient in your own kitchen; "Undo test stock" takes
only those items out again.

**App tour** (`components/app-tour.tsx`) opens by itself the first time the installed app reaches Today, once per phone, and
again from **Take the tour** in the menu. Each step points to the element with the matching `data-tour`.

**New dishes** (`/admin/new-dishes`) looks up Nigerian dishes through the public Wikipedia and Wikidata APIs. Only the
name, other names and a source link are stored, in their own table (`found_dishes`) that no plan or user screen reads.
A dish joins the menu when an administrator approves it with a cuisine, meal times and a complete ingredient list. The
search only runs when the button is pressed, at most once a minute, and needs no key.
The review form is filled in from `lib/data/dish-details.ts` for the dishes we know, with recipes in
`lib/data/dish-recipes.ts` that stay hidden until the dish is approved. Those details are written for this
app, and the administrator must still confirm the ingredient list.

## Tests

```bash
TEST_DATABASE_URL=postgresql://user:password@localhost:5432/test npm test
```

The tests build hundreds of weekly plans for different households and check that no plan, swap or drink holds a food
the household never eats. They also run the real sign-in, sign-up and "Ask the chef" code against a Postgres on your own
computer, with Google replaced by a stand-in. They need Node.js 22.15 or newer, and refuse any database that is not on
this computer.

## Dish photos

Dish photos live in `public/food`. Lists and search use the small copies in `public/food/small`, so after adding a photo run
`node scripts/make-small-photos.mjs`. Phones keep photos for 30 days: give a changed photo a new file name.

## Foods a household never eats

`lib/avoid.ts` holds the one check used everywhere: plans, swaps, drinks, suggestions, the kitchen's starting stock and
cook alerts. It looks at a dish's name, description, ingredients, soup, swallow, drink and recipe, and knows local names
(crayfish inside a soup, suya spice for groundnut). When you add a dish, list every ingredient: a dish whose contents
cannot be checked is never planned for a household that avoids something. The foods are saved in `user_preferences` with
the category `FOOD`. When nothing fits, a meal is left empty and the app says why.

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon connection string (pooled host) |
| `AUTH_SECRET` | yes | 32+ random characters used to sign login sessions |
| `GEMINI_API_KEY` | no | Shared key for "Ask the chef". Users can also connect their own key; built-in guidance is used without either |
| `GEMINI_MODEL` | no | Overrides the Gemini model name |
| `SIGNUPS_PER_HOUR`, `SIGNUPS_PER_DAY` | no | New accounts allowed from one network each hour (10) and each 24 hours (30). Raise them for an event where many people sign up on one Wi-Fi |
| `REQUESTS_PER_MINUTE`, `CHANGES_PER_DAY` | no | Requests allowed per user each minute (120, reading and saving counted apart) and changes each 24 hours (3000) |
| `CHEF_PER_MINUTE`, `CHEF_PER_DAY` | no | Chef questions allowed per user each minute (5) and each 24 hours (20). Trying to connect a key has the same limits, counted apart |
| `CHEF_SHARED_PER_DAY` | no | Calls allowed on the shared key each 24 hours, for everyone together (300) |

## Layout

- `app/(auth)` — login and sign-up
- `app/(app)` — the signed-in screens
- `app/api` — `state` (load), `action` (every change), `ai` (Gemini)
- `lib/engine` — meal recommendation, recipe scaling, pairing and vendor matching, ported from the Kotlin app
- `lib/data` — food, recipe, video and demo-vendor data converted from the Kotlin app
- `lib/server` — database reads and the action handlers
