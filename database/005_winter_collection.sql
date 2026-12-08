-- Editorial winter collection. Safe to run again after importing the films.
insert into public.moods (code, name_uk, name_en)
values ('winter-holidays', 'Новорічна добірка', 'Holiday collection')
on conflict (code) do update set name_uk = excluded.name_uk, name_en = excluded.name_en;

insert into public.movie_moods (movie_id, mood_id)
select movie.id, mood.id
from (values (771), (772), (1581), (10719), (508965), (5255), (508), (840430)) as selection(tmdb_id)
join public.movies movie on movie.tmdb_id = selection.tmdb_id
join public.moods mood on mood.code = 'winter-holidays'
on conflict do nothing;
