# Plota database

Run `001_schema.sql`, then `002_tmdb_cast.sql` once each in the Supabase SQL Editor. After importing the starter films, run `003_starter_moods.sql` to add the editorial mood tags. User credentials belong to Supabase Auth; `profiles.id` references `auth.users.id`.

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
