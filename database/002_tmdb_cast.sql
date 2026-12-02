-- Run after 001_schema.sql. TMDB ratings must not be labeled as IMDb ratings.
alter table public.movies add column tmdb_rating numeric(3,1) check (tmdb_rating between 0 and 10);

create table public.actors (
  id uuid primary key default gen_random_uuid(),
  tmdb_id bigint not null unique,
  name text not null,
  profile_url text
);

create table public.movie_cast (
  movie_id uuid not null references public.movies(id) on delete cascade,
  actor_id uuid not null references public.actors(id) on delete cascade,
  character_name text not null default '',
  billing_order integer not null default 0,
  primary key (movie_id, actor_id)
);

create index movie_cast_actor_idx on public.movie_cast(actor_id);
create index movie_cast_movie_order_idx on public.movie_cast(movie_id, billing_order);

alter table public.actors enable row level security;
alter table public.movie_cast enable row level security;
create policy "Actors are public" on public.actors for select using (true);
create policy "Movie cast is public" on public.movie_cast for select using (true);
