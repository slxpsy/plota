-- Curated mood assignments for imported movies. TMDB does not supply these tags.
-- Run after 003_starter_moods.sql and the movie imports. Safe to rerun.
with selection(mood_code, tmdb_ids) as (
  values
    ('rainy-lofi', array[152601,38,78,840430,162,313369,4922,1398,37165,489]::bigint[]),
    ('morally-grey', array[475557,238,240,769,68718,106646,245891,324552,24,393,263115,210577,1422,496243,273248,500,16869,185,752,44214]::bigint[]),
    ('slow-burn', array[496243,11324,1124,281957,278,497,1398,152601,264660,77,438631,840430,210577,807,274,238,240]::bigint[]),
    ('mind-games', array[27205,1124,77,11324,210577,546554,10528,75656,807,274,264660,44214,1422,419430,496243,273248,16869,185]::bigint[]),
    ('plot-twist', array[11324,210577,77,1124,546554,419430,264660,37165,807,496243,1422,273248,27205,603]::bigint[]),
    ('cozy-nostalgia', array[771,772,1581,10719,508965,5255,508,840430,862,863,10193,2062,354912,14160,12,105,165,808,585,10681,8587,671,321612,150540,13,313369,920,425]::bigint[]),
    ('found-family', array[118340,283995,120,121,122,862,863,10193,808,14160,12,10191,671,674,24428,299534,22,177572,77338,425,353486,198663,11,1891,1892]::bigint[]),
    ('dark-academia', array[671,672,673,674,675,767,12444,12445,205596,1124]::bigint[]),
    ('coming-of-age', array[150540,315635,10193,489,313369,10191,62177,353486,198663,37165,671]::bigint[]),
    ('unreliable-narrator', array[77,11324,210577,475557,44214,1124,27205]::bigint[]),
    ('synthwave-retro', array[78,218,280,105,165,333339,603,339403,245891]::bigint[])
)
insert into public.movie_moods (movie_id, mood_id)
select movie.id, mood.id
from selection
cross join lateral unnest(selection.tmdb_ids) as selected(tmdb_id)
join public.movies movie on movie.tmdb_id = selected.tmdb_id
join public.moods mood on mood.code = selection.mood_code
on conflict do nothing;
