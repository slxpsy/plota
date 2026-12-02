import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const token = process.env.TMDB_READ_ACCESS_TOKEN;
const databaseUrl = process.env.DATABASE_URL;
if (!token || token === 'YOUR_TMDB_READ_ACCESS_TOKEN') throw new Error('Set TMDB_READ_ACCESS_TOKEN in server/.env');
if (!databaseUrl || databaseUrl.includes('YOUR_')) throw new Error('Set DATABASE_URL in server/.env');

const moviesToImport = [
  ['Blade Runner 2049', 2017], ['Interstellar', 2014], ['Dune: Part Two', 2024],
  ['Lost in Translation', 2003], ['The Dark Knight', 2008], ['Oppenheimer', 2023],
  ['Fight Club', 1999], ['Pulp Fiction', 1994], ['Drive', 2011],
  ['Whiplash', 2014], ['Arrival', 2016], ['Taxi Driver', 1976],
];

const supabaseCa = readFileSync(new URL('../supabase-ca.crt', import.meta.url), 'utf8');
const pool = new pg.Pool({ connectionString: databaseUrl, ssl: { ca: supabaseCa, rejectUnauthorized: true }, max: 2 });
const imageUrl = (size, path) => path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function tmdb(path, params = {}) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) return response.json();
    if ((response.status === 429 || response.status >= 500) && attempt < 3) {
      await wait(1000 * 2 ** attempt);
      continue;
    }
    throw new Error(`TMDB returned HTTP ${response.status} for ${path}`);
  }
}

async function importMovie(client, title, year) {
  const search = await tmdb('/search/movie', { query: title, year, language: 'en-US' });
  const candidate = search.results?.find((movie) =>
    movie.release_date?.startsWith(String(year)) &&
    [movie.title, movie.original_title].some((name) => name?.toLowerCase() === title.toLowerCase())
  );
  if (!candidate) throw new Error(`Could not confidently match ${title} (${year}) on TMDB`);

  return importMovieById(client, candidate.id);
}

export async function importMovieById(client, tmdbId) {
  const [en, uk] = await Promise.all([
    tmdb(`/movie/${tmdbId}`, { language: 'en-US', append_to_response: 'credits,videos' }),
    tmdb(`/movie/${tmdbId}`, { language: 'uk-UA' }),
  ]);
  const trailer = en.videos?.results?.find((video) => video.site === 'YouTube' && video.type === 'Trailer' && /^[\w-]{11}$/.test(video.key));
  const trailerUrl = trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;

  await client.query('begin');
  try {
    const result = await client.query(`
      insert into public.movies (tmdb_id, title_uk, title_en, synopsis_uk, synopsis_en,
        release_year, duration_minutes, tmdb_rating, poster_url, backdrop_url, trailer_url)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      on conflict (tmdb_id) do update set
        title_uk=excluded.title_uk, title_en=excluded.title_en,
        synopsis_uk=excluded.synopsis_uk, synopsis_en=excluded.synopsis_en,
        release_year=excluded.release_year, duration_minutes=excluded.duration_minutes,
        tmdb_rating=excluded.tmdb_rating, poster_url=excluded.poster_url,
        backdrop_url=excluded.backdrop_url, trailer_url=excluded.trailer_url
      returning id`, [
      en.id, uk.title || en.title, en.title || en.original_title,
      uk.overview || en.overview || '', en.overview || '',
      Number(en.release_date?.slice(0, 4)) || null, en.runtime || null,
      en.vote_average == null ? null : Math.round(en.vote_average * 10) / 10,
      imageUrl('w500', en.poster_path), imageUrl('w1280', en.backdrop_path), trailerUrl,
    ]);
    const movieId = result.rows[0].id;

    await client.query('delete from public.movie_genres where movie_id=$1', [movieId]);
    for (const genre of en.genres || []) {
      const localized = uk.genres?.find((item) => item.id === genre.id);
      const genreResult = await client.query(`
        insert into public.genres (name_uk, name_en) values ($1,$2)
        on conflict (name_uk) do update set name_en=excluded.name_en returning id`,
      [localized?.name || genre.name, genre.name]);
      await client.query('insert into public.movie_genres (movie_id,genre_id) values ($1,$2) on conflict do nothing',
        [movieId, genreResult.rows[0].id]);
    }

    await client.query('delete from public.movie_cast where movie_id=$1', [movieId]);
    for (const actor of (en.credits?.cast || []).slice(0, 12)) {
      const actorResult = await client.query(`
        insert into public.actors (tmdb_id,name,profile_url) values ($1,$2,$3)
        on conflict (tmdb_id) do update set name=excluded.name, profile_url=excluded.profile_url
        returning id`, [actor.id, actor.name, imageUrl('w185', actor.profile_path)]);
      await client.query(`insert into public.movie_cast (movie_id,actor_id,character_name,billing_order)
        values ($1,$2,$3,$4) on conflict (movie_id,actor_id) do update set
        character_name=excluded.character_name,billing_order=excluded.billing_order`,
      [movieId, actorResult.rows[0].id, actor.character || '', actor.order ?? 0]);
    }
    await client.query('commit');
    console.log(`Imported ${en.title} (${en.release_date?.slice(0, 4) || 'unknown year'})`);
    return movieId;
  } catch (error) {
    await client.query('rollback');
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const client = await pool.connect();
  try {
    for (const [title, year] of moviesToImport) {
      await importMovie(client, title, year);
      await wait(250);
    }
    console.log('Movie import complete. Mood tags remain editorial data.');
  } finally {
    client.release();
    await pool.end();
  }
}
