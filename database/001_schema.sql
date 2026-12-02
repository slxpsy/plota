-- Plota: run once in the Supabase SQL Editor on a new project.
-- Authentication accounts are managed by Supabase Auth (auth.users).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (length(username) between 3 and 30),
  bio text not null default '' check (length(bio) <= 500),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.movies (
  id uuid primary key default gen_random_uuid(),
  tmdb_id bigint unique,
  title_uk text not null,
  title_en text not null,
  synopsis_uk text not null default '',
  synopsis_en text not null default '',
  release_year smallint check (release_year between 1888 and 2100),
  duration_minutes smallint check (duration_minutes > 0),
  imdb_rating numeric(3,1) check (imdb_rating between 0 and 10),
  poster_url text,
  backdrop_url text,
  trailer_url text,
  created_at timestamptz not null default now()
);

create table public.genres (
  id bigint generated always as identity primary key,
  name_uk text not null unique,
  name_en text not null
);

create table public.movie_genres (
  movie_id uuid not null references public.movies(id) on delete cascade,
  genre_id bigint not null references public.genres(id) on delete cascade,
  primary key (movie_id, genre_id)
);

create table public.moods (
  id bigint generated always as identity primary key,
  code text not null unique,
  name_uk text not null,
  name_en text not null
);

create table public.movie_moods (
  movie_id uuid not null references public.movies(id) on delete cascade,
  mood_id bigint not null references public.moods(id) on delete cascade,
  primary key (movie_id, mood_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  movie_id uuid not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 10),
  body text not null check (length(trim(body)) between 1 and 5000),
  is_rewatch boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.review_likes (
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  movie_id uuid not null references public.movies(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create table public.watchlist (
  user_id uuid not null references public.profiles(id) on delete cascade,
  movie_id uuid not null references public.movies(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create table public.custom_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 100),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.custom_list_movies (
  list_id uuid not null references public.custom_lists(id) on delete cascade,
  movie_id uuid not null references public.movies(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (list_id, movie_id)
);

create index reviews_movie_created_idx on public.reviews(movie_id, created_at desc);
create index reviews_user_created_idx on public.reviews(user_id, created_at desc);
create index movie_genres_genre_idx on public.movie_genres(genre_id);
create index movie_moods_mood_idx on public.movie_moods(mood_id);
create index custom_lists_user_idx on public.custom_lists(user_id);

alter table public.profiles enable row level security;
alter table public.movies enable row level security;
alter table public.genres enable row level security;
alter table public.movie_genres enable row level security;
alter table public.moods enable row level security;
alter table public.movie_moods enable row level security;
alter table public.reviews enable row level security;
alter table public.review_likes enable row level security;
alter table public.favorites enable row level security;
alter table public.watchlist enable row level security;
alter table public.custom_lists enable row level security;
alter table public.custom_list_movies enable row level security;

create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users create own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users edit own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Movies are public" on public.movies for select using (true);
create policy "Genres are public" on public.genres for select using (true);
create policy "Movie genres are public" on public.movie_genres for select using (true);
create policy "Moods are public" on public.moods for select using (true);
create policy "Movie moods are public" on public.movie_moods for select using (true);

create policy "Reviews are public" on public.reviews for select using (true);
create policy "Users create own reviews" on public.reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users edit own reviews" on public.reviews for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users delete own reviews" on public.reviews for delete to authenticated using (user_id = (select auth.uid()));

create policy "Review likes are public" on public.review_likes for select using (true);
create policy "Users like reviews" on public.review_likes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users unlike reviews" on public.review_likes for delete to authenticated using (user_id = (select auth.uid()));

create policy "Users read own favorites" on public.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy "Users add own favorites" on public.favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove own favorites" on public.favorites for delete to authenticated using (user_id = (select auth.uid()));
create policy "Users read own watchlist" on public.watchlist for select to authenticated using (user_id = (select auth.uid()));
create policy "Users add own watchlist" on public.watchlist for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove own watchlist" on public.watchlist for delete to authenticated using (user_id = (select auth.uid()));

create policy "Users read own lists" on public.custom_lists for select to authenticated using (user_id = (select auth.uid()));
create policy "Users create own lists" on public.custom_lists for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users edit own lists" on public.custom_lists for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users delete own lists" on public.custom_lists for delete to authenticated using (user_id = (select auth.uid()));
create policy "Users read own list movies" on public.custom_list_movies for select to authenticated using (exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = (select auth.uid())));
create policy "Users add to own lists" on public.custom_list_movies for insert to authenticated with check (exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = (select auth.uid())));
create policy "Users remove from own lists" on public.custom_list_movies for delete to authenticated using (exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = (select auth.uid())));
