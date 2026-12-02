# Plota client

React and Vite client for the Plota movie catalog coursework.

## Run locally

1. Install Node.js and run `npm install` in this directory.
2. Configure and start the API as described in [`server/README.md`](server/README.md).
3. Run `npm run dev` and open the URL printed by Vite. Vite forwards `/api` to the API on port 3001.

The catalog reads PostgreSQL movies through the Express API. Search uses TMDB through the server, and opening a search result saves its full details and cast to PostgreSQL. The home page shows 12 top-rated movies from the catalog. Mood tags for the starter set are in [`database/003_starter_moods.sql`](database/003_starter_moods.sql); moods for newly discovered movies need editorial assignment.

Do not commit `server/.env` or database passwords.
