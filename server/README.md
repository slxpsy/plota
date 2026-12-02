# Plota API

Express server for the movie catalog. PostgreSQL schema: `../database/001_schema.sql` and `../database/002_tmdb_cast.sql`.

1. Install Node.js, then run `npm install` in this directory.
2. Copy `.env.example` to `.env` and replace `DATABASE_URL` with the Supabase connection string. Keep `.env` private. If direct connection is unavailable on your network, use the Session pooler connection string from Supabase Connect.
   The bundled `supabase-ca.crt` is Supabase's public root CA; the server verifies the TLS certificate and hostname when connecting to the pooler.
3. Run `npm run dev`.
4. Open `http://localhost:3001/api/docs` for Swagger UI, or `/api/openapi.json` for the OpenAPI document.

The API currently provides public catalog reads, including actors and their roles. Authentication and user writes will be added in the next stage. The database must be seeded before `/api/movies` returns items.

Search at `/api/search?query=...` reaches TMDB through this server. `POST /api/movies/tmdb/:id` imports full details and cast into PostgreSQL and returns the saved movie. The TMDB token remains in `server/.env` and is never sent to the browser.

To import the curated starter set of 12 films, run `002_tmdb_cast.sql` in Supabase first, put your TMDB API Read Access Token in `TMDB_READ_ACCESS_TOKEN` in `.env`, and run `npm run import:movies`. The script searches by title and year, downloads English and Ukrainian descriptions, posters, backdrops and the first 12 credited actors, then upserts them into PostgreSQL. It can be rerun without duplicating movies or cast links. It stores TMDB scores as `tmdb_rating`, leaving `imdb_rating` empty.

Run `npm run import:popular` to add five TMDB discovery pages of highly rated, released films. It skips IDs already in the database and can be rerun. Run `database/003_starter_moods.sql` after the starter import to add editorial mood tags; TMDB does not provide these custom tags.
