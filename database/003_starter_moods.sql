-- Editorial starter tags. TMDB does not provide these mood categories.
insert into public.moods (code, name_uk, name_en) values
  ('rainy-lofi', 'Дощова ніч / Lo-Fi', 'Rainy Night / Lo-Fi'),
  ('morally-grey', 'Неоднозначний герой', 'Morally Grey Lead'),
  ('slow-burn', 'Повільне напруження', 'Slow Burn'),
  ('mind-games', 'Психологічні ігри', 'Mind Games & Duels'),
  ('dark-academia', 'Темна академія', 'Dark Academia'),
  ('plot-twist', 'Неочікуваний поворот', 'Plot Twist'),
  ('cozy-nostalgia', 'Затишок і ностальгія', 'Cozy & Nostalgic'),
  ('found-family', 'Знайдена родина', 'Found Family'),
  ('coming-of-age', 'Дорослішання', 'Coming-of-Age'),
  ('unreliable-narrator', 'Ненадійний оповідач', 'Unreliable Narrator'),
  ('synthwave-retro', 'Неон / ретро', 'Neon / Retro')
on conflict (code) do update set name_uk=excluded.name_uk, name_en=excluded.name_en;

insert into public.movie_moods (movie_id, mood_id)
select movie.id, mood.id
from (values
  (335984, 'rainy-lofi'), (335984, 'morally-grey'), (335984, 'slow-burn'), (335984, 'synthwave-retro'),
  (157336, 'slow-burn'), (157336, 'found-family'), (157336, 'plot-twist'),
  (693134, 'morally-grey'), (693134, 'slow-burn'), (693134, 'found-family'),
  (153, 'rainy-lofi'), (153, 'slow-burn'), (153, 'cozy-nostalgia'),
  (155, 'morally-grey'), (155, 'mind-games'), (155, 'plot-twist'),
  (872585, 'morally-grey'), (872585, 'dark-academia'), (872585, 'slow-burn'),
  (550, 'morally-grey'), (550, 'mind-games'), (550, 'unreliable-narrator'), (550, 'plot-twist'),
  (680, 'morally-grey'), (680, 'plot-twist'),
  (64690, 'rainy-lofi'), (64690, 'morally-grey'), (64690, 'slow-burn'), (64690, 'synthwave-retro'),
  (244786, 'mind-games'), (244786, 'dark-academia'), (244786, 'coming-of-age'),
  (329865, 'slow-burn'), (329865, 'mind-games'), (329865, 'plot-twist'),
  (103, 'rainy-lofi'), (103, 'morally-grey'), (103, 'slow-burn'), (103, 'unreliable-narrator')
) as assignment(tmdb_id, mood_code)
join public.movies movie on movie.tmdb_id = assignment.tmdb_id
join public.moods mood on mood.code = assignment.mood_code
on conflict do nothing;
