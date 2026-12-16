# Plota client

React and Vite client for the Plota movie catalog coursework.

## Run locally

1. Install Node.js and run `npm install` in this directory.
2. Configure and start the API as described in [`server/README.md`](server/README.md).
3. Copy `.env.example` to `.env.local`, set the Supabase project URL and **publishable** key, and follow [`AUTH_SETUP.md`](AUTH_SETUP.md). Never put a database password or secret key in Vite variables.
4. Run `npm run dev` and open the URL printed by Vite. Vite forwards `/api` to the API on port 3001.

The catalog reads PostgreSQL movies through the Express API. Search uses TMDB through the server, and opening a search result saves its full details and cast to PostgreSQL. Supabase Auth handles sign-in; the browser reads and writes user data through Supabase with row-level security. The home page shows top-rated movies and a winter editorial collection. Mood tags for the starter set are in [`database/003_starter_moods.sql`](database/003_starter_moods.sql); the winter selection is in [`database/005_winter_collection.sql`](database/005_winter_collection.sql). New movies do not automatically receive editorial mood tags.

## Demo

[Watch the 1 min 55 sec demonstration](docs/demo.mp4). It shows catalog filtering, TMDB search, Movie Hunter, the user profile and the database schema.

The database schema and ER diagram are in [`database/README.md`](database/README.md). The API documentation is available at `/api/docs` when the server runs.

Do not commit `server/.env` or database passwords.
