# Plota API

Express server for the movie catalog. PostgreSQL schema: `../database/001_schema.sql` and `../database/002_tmdb_cast.sql`.

1. Install Node.js, then run `npm install` in this directory.
2. Copy `.env.example` to `.env`, set `DATABASE_URL` to the Supabase connection string, and set `TMDB_READ_ACCESS_TOKEN` to your TMDB API Read Access Token. Both values are required when the server starts. Keep `.env` private. If direct connection is unavailable on your network, use the Session pooler connection string from Supabase Connect.
   The bundled `supabase-ca.crt` is Supabase's public root CA; the server verifies the TLS certificate and hostname when connecting to the pooler.
3. Run `npm run dev`.
4. Open `http://localhost:3001/api/docs` for Swagger UI, or `/api/openapi.json` for the OpenAPI document.

The API provides public catalog reads, including actors and their roles. Supabase Auth handles registration and sign-in. Favorites, watchlist, custom lists and reviews use the Supabase client with row-level security, rather than routes in this Express API. The database must be seeded before `/api/movies` returns items.

Search at `/api/search?query=...` reaches TMDB through this server. `POST /api/movies/tmdb/:id` imports full details and cast into PostgreSQL and returns the saved movie. The TMDB token remains in `server/.env` and is never sent to the browser.

To import the curated starter set of 12 films, run `002_tmdb_cast.sql` in Supabase first, put your TMDB API Read Access Token in `TMDB_READ_ACCESS_TOKEN` in `.env`, and run `npm run import:movies`. The script searches by title and year, downloads English and Ukrainian descriptions, posters, backdrops and the first 12 credited actors, then upserts them into PostgreSQL. It can be rerun without duplicating movies or cast links. It stores TMDB scores as `tmdb_rating`, leaving `imdb_rating` empty.

Run `npm run import:popular` to add ten TMDB discovery pages of highly rated, released films. It skips IDs already in the database and can be rerun. Run `database/003_starter_moods.sql` after the starter import to add editorial mood tags; TMDB does not provide these custom tags.

Run `npm run import:winter` to import eight curated winter films and tag them as the winter collection. The script applies [`database/005_winter_collection.sql`](../database/005_winter_collection.sql) after importing any missing films. It is safe to rerun and does not create duplicate film or tag records.

Run [`database/006_editorial_moods.sql`](../database/006_editorial_moods.sql) after the wider catalog import to assign reviewed mood tags for VibeCheck and Movie Hunter. The SQL is idempotent; it adds only missing film–mood links.
