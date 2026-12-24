# Nigerian Smart Meal Planner — web app

The web version of the Android app in this repository. It keeps the same planning logic and Nigerian food data,
and stores everything in Postgres (Neon) behind real email-and-password accounts.

## Stack

- Next.js 15 (App Router) and TypeScript, styled with Tailwind CSS
- Neon Postgres through `pg`
- Sessions: bcrypt password hashes and a signed, httpOnly cookie

## Run locally

```bash
cp .env.example .env.local   # then fill in DATABASE_URL and AUTH_SECRET
npm install
npm run dev
```

The tables and the food catalog are created automatically the first time the app connects to an empty database.
The first account to sign up becomes the administrator.

## Tests

```bash
TEST_DATABASE_URL=postgresql://user:password@localhost:5432/test npm test
```

The tests run the real sign-in, sign-up and "Ask the chef" code against a Postgres on your own computer, with Google
replaced by a stand-in. They need Node.js 22.15 or newer, and refuse any database that is not on this computer.

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon connection string (pooled host) |
| `AUTH_SECRET` | yes | 32+ random characters used to sign login sessions |
| `GEMINI_API_KEY` | no | Shared key for "Ask the chef". Users can also connect their own key; built-in guidance is used without either |
| `GEMINI_MODEL` | no | Overrides the Gemini model name |
| `CHEF_PER_MINUTE`, `CHEF_PER_DAY` | no | Chef questions allowed per user each minute (5) and each 24 hours (20). Trying to connect a key has the same limits, counted apart |
| `CHEF_SHARED_PER_DAY` | no | Calls allowed on the shared key each 24 hours, for everyone together (300) |

## Layout

- `app/(auth)` — login and sign-up
- `app/(app)` — the signed-in screens
- `app/api` — `state` (load), `action` (every change), `ai` (Gemini)
- `lib/engine` — meal recommendation, recipe scaling, pairing and vendor matching, ported from the Kotlin app
- `lib/data` — food, recipe, video and demo-vendor data converted from the Kotlin app
- `lib/server` — database reads and the action handlers
