# Contributing

Thank you for helping make Smart Meal Planner better for Nigerian homes.

## Good first contributions

- **Dishes and recipes:** add a dish or improve a recipe in `web/lib/data/seed.ts` and `web/lib/data/recipes.ts`.
- **Prices:** market prices change often; update the naira estimates in `estimateDefaultNigerianPrice` (`web/lib/engine/shopping.ts`).
- **Translations:** Yoruba, Igbo, Hausa and Pidgin versions of the app's text.
- **Bugs:** open an issue with the steps to repeat it, what you expected and what happened (a screenshot helps).

## Working on the code

1. Fork the repository and create a branch from `main`.
2. Set up the web app as described in the [README](README.md#run-it-yourself).
3. Before you open a pull request, run:
   ```bash
   cd web
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
4. Check your change on a phone-sized screen, in both day and night mode, and offline if it touches saving data.
5. Open a pull request that says what changed and why.

## Ground rules

- Never commit secrets: `.env.local`, API keys, database URLs or signing keys.
- Keep the app usable offline: changes made without network go through `web/lib/offline.ts`.
- Be kind. Everyone here is trying to get dinner on the table.
