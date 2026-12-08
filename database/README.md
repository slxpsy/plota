# Plota database

Run `001_schema.sql`, then `002_tmdb_cast.sql` once each in the Supabase SQL Editor. After importing the starter films, run `003_starter_moods.sql` to add the editorial mood tags. User credentials belong to Supabase Auth; `profiles.id` references `auth.users.id`.

Run `004_auth_profiles.sql` once after the schema. It adds a case-insensitive username index and creates a profile automatically whenever Supabase Auth registers a user. The application uses the existing RLS policies for favorites, watchlist, custom lists and reviews. Never put the database password or a `service_role`/secret key in Vite environment variables.

The winter editorial collection reuses the `moods` and `movie_moods` many-to-many relationship. Import and tag its eight films with `npm run import:winter` in `server/`, or apply `005_winter_collection.sql` after the matching films are present. The script and SQL can be run again without duplicating records.

After importing the wider catalog, run `006_editorial_moods.sql` to assign reviewed mood tags to selected films. The assignments use TMDB IDs and `on conflict do nothing`, so rerunning the file is safe. New imports still need editorial review before they receive mood tags.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : owns
    PROFILES ||--o{ REVIEWS : writes
    PROFILES ||--o{ REVIEW_LIKES : gives
    REVIEWS ||--o{ REVIEW_LIKES : receives
    PROFILES ||--o{ FAVORITES : saves
    PROFILES ||--o{ WATCHLIST : plans
    PROFILES ||--o{ CUSTOM_LISTS : creates
    CUSTOM_LISTS ||--o{ CUSTOM_LIST_MOVIES : contains
    MOVIES ||--o{ REVIEWS : receives
    MOVIES ||--o{ FAVORITES : appears_in
    MOVIES ||--o{ WATCHLIST : appears_in
    MOVIES ||--o{ CUSTOM_LIST_MOVIES : appears_in
    MOVIES ||--o{ MOVIE_GENRES : has
    GENRES ||--o{ MOVIE_GENRES : classifies
    MOVIES ||--o{ MOVIE_MOODS : has
    MOODS ||--o{ MOVIE_MOODS : classifies
    MOVIES ||--o{ MOVIE_CAST : features
    ACTORS ||--o{ MOVIE_CAST : performs_in
```

`movies.tmdb_id` identifies imported TMDB films. Poster and backdrop columns hold image URLs. User avatars will be stored in Supabase Storage, with the URL in `profiles.avatar_url`.
TMDB scores belong in `movies.tmdb_rating`; `imdb_rating` is reserved for a separately licensed IMDb source.
