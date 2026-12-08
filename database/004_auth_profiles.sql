-- Run after 001_schema.sql. Auth creates a profile before the client writes user data.
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'username'), 30), ''), 'user_' || left(new.id::text, 8))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- SQL privileges are required in addition to RLS policies for the browser API.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.movies, public.genres, public.movie_genres,
  public.moods, public.movie_moods, public.reviews, public.review_likes to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert, delete on public.review_likes to authenticated;
grant select, insert, delete on public.favorites, public.watchlist,
  public.custom_list_movies to authenticated;
grant select, insert, update, delete on public.custom_lists to authenticated;
