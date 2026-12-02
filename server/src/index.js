import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import { importMovieById, tmdb } from './importTmdb.js';

const app = express();
const port = Number(process.env.PORT || 3001);
const openapi = JSON.parse(readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));
const supabaseCa = readFileSync(new URL('../supabase-ca.crt', import.meta.url), 'utf8');
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { ca: supabaseCa, rejectUnauthorized: true }, max: 5 })
  : null;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.get('/api/openapi.json', (_req, res) => res.json(openapi));

function requireDatabase(req, res, next) {
  if (!pool) return res.status(503).json({ error: 'DATABASE_URL is not configured' });
  next();
}

app.get('/api/health', async (_req, res) => {
  if (!pool) return res.status(503).json({ status: 'unconfigured' });
  try {
    await pool.query('select 1');
    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({ status: 'database_unavailable' });
  }
});

const movieSelect = `
  select m.id, m.tmdb_id, m.title_uk, m.title_en, m.synopsis_uk, m.synopsis_en,
         m.release_year, m.duration_minutes, m.imdb_rating, m.tmdb_rating, m.poster_url, m.backdrop_url, m.trailer_url,
         coalesce((select json_agg(json_build_object('id', g.id, 'name_uk', g.name_uk, 'name_en', g.name_en) order by g.id)
                   from public.movie_genres mg join public.genres g on g.id = mg.genre_id where mg.movie_id = m.id), '[]'::json) as genres,
         coalesce((select json_agg(json_build_object('id', mood.id, 'code', mood.code, 'name_uk', mood.name_uk, 'name_en', mood.name_en) order by mood.id)
                   from public.movie_moods mm join public.moods mood on mood.id = mm.mood_id where mm.movie_id = m.id), '[]'::json) as moods,
         coalesce((select json_agg(json_build_object('id', a.id, 'tmdb_id', a.tmdb_id, 'name', a.name, 'profile_url', a.profile_url, 'character', mc.character_name, 'order', mc.billing_order) order by mc.billing_order)
                   from public.movie_cast mc join public.actors a on a.id = mc.actor_id where mc.movie_id = m.id), '[]'::json) as cast
  from public.movies m`;

let genreCache = null;
let genreCacheUntil = 0;
async function getTmdbGenres() {
  if (genreCache && Date.now() < genreCacheUntil) return genreCache;
  const [en, uk] = await Promise.all([
    tmdb('/genre/movie/list', { language: 'en-US' }),
    tmdb('/genre/movie/list', { language: 'uk-UA' }),
  ]);
  const ukrainian = new Map((uk.genres || []).map((genre) => [genre.id, genre.name]));
  genreCache = new Map((en.genres || []).map((genre) => [genre.id, {
    name_uk: ukrainian.get(genre.id) || genre.name,
    name_en: genre.name,
  }]));
  genreCacheUntil = Date.now() + 24 * 60 * 60 * 1000;
  return genreCache;
}

app.get('/api/movies', requireDatabase, async (req, res, next) => {
  try {
    const values = [];
    const where = [];
    if (req.query.search?.trim()) {
      values.push(`%${req.query.search.trim()}%`);
      where.push(`(m.title_uk ilike $${values.length} or m.title_en ilike $${values.length})`);
    }
    if (req.query.genre) {
      values.push(req.query.genre);
      where.push(`exists (select 1 from public.movie_genres mg join public.genres g on g.id = mg.genre_id where mg.movie_id = m.id and (g.name_uk = $${values.length} or g.name_en = $${values.length}))`);
    }
    if (req.query.minRating !== undefined) {
      const rating = Number(req.query.minRating);
      if (!Number.isFinite(rating) || rating < 0 || rating > 10) return res.status(400).json({ error: 'Invalid minRating' });
      values.push(rating);
      where.push(`m.tmdb_rating >= $${values.length}`);
    }
    if (req.query.year && req.query.year !== 'All') {
      const yearRanges = { '2020s': [2020, 9999], '2010s': [2010, 2019], '2000s': [2000, 2009], older: [0, 1999] };
      const range = yearRanges[req.query.year];
      if (!range) return res.status(400).json({ error: 'Invalid year filter' });
      values.push(range[0], range[1]);
      where.push(`m.release_year between $${values.length - 1} and $${values.length}`);
    }
    const limit = Math.min(Math.max(Number(req.query.limit) || 24, 1), 250);
    const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 100000);
    const order = {
      rating: 'm.tmdb_rating desc nulls last',
      newest: 'm.release_year desc nulls last',
      oldest: 'm.release_year asc nulls last',
      title: req.query.lang === 'en' ? 'm.title_en asc' : 'm.title_uk asc'
    }[req.query.sort] || 'm.created_at asc';
    const conditions = where.length ? `where ${where.join(' and ')}` : '';
    const count = await pool.query(`select count(*)::int as total from public.movies m ${conditions}`, values);
    values.push(limit);
    values.push((page - 1) * limit);
    const sql = `${movieSelect} ${conditions} order by ${order}, m.id limit $${values.length - 1} offset $${values.length}`;
    const result = await pool.query(sql, values);
    const genreResult = await pool.query('select distinct name_uk from public.genres order by name_uk');
    res.json({ items: result.rows, total: count.rows[0].total, page, totalPages: Math.max(1, Math.ceil(count.rows[0].total / limit)), genres: genreResult.rows.map((genre) => genre.name_uk) });
  } catch (error) { next(error); }
});

app.get('/api/search', async (req, res, next) => {
  try {
    const query = String(req.query.query || '').trim();
    if (query.length < 2 || query.length > 100) return res.status(400).json({ error: 'Search query must have 2–100 characters' });
    const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 500);
    const [en, uk, genres] = await Promise.all([
      tmdb('/search/movie', { query, language: 'en-US', page, include_adult: false }),
      tmdb('/search/movie', { query, language: 'uk-UA', page, include_adult: false }),
      getTmdbGenres(),
    ]);
    const localized = new Map((uk.results || []).map((movie) => [movie.id, movie]));
    res.json({
      page: en.page,
      totalPages: en.total_pages,
      items: (en.results || []).map((movie) => {
        const translation = localized.get(movie.id);
        return {
          id: `tmdb-${movie.id}`, tmdb_id: movie.id,
          title_uk: translation?.title || movie.title,
          title_en: movie.title,
          synopsis_uk: translation?.overview || movie.overview || '',
          synopsis_en: movie.overview || '',
          release_year: Number(movie.release_date?.slice(0, 4)) || null,
          duration_minutes: null, imdb_rating: null, tmdb_rating: movie.vote_average,
          poster_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
          backdrop_url: movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : null,
          trailer_url: null,
          genres: (movie.genre_ids || []).map((id) => genres.get(id)).filter(Boolean),
          moods: [], cast: [],
        };
      }),
    });
  } catch (error) { next(error); }
});

app.post('/api/movies/tmdb/:id', requireDatabase, async (req, res, next) => {
  try {
    if (!/^\d{1,10}$/.test(req.params.id)) return res.status(400).json({ error: 'Invalid TMDB ID' });
    let result = await pool.query(`${movieSelect} where m.tmdb_id = $1`, [req.params.id]);
    if (!result.rows.length) {
      const client = await pool.connect();
      try { await importMovieById(client, Number(req.params.id)); }
      finally { client.release(); }
      result = await pool.query(`${movieSelect} where m.tmdb_id = $1`, [req.params.id]);
    }
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.get('/api/movies/:id', requireDatabase, async (req, res, next) => {
  try {
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(req.params.id)) return res.status(400).json({ error: 'Invalid movie ID' });
    const result = await pool.query(`${movieSelect} where m.id = $1`, [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Movie not found' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.use((error, _req, res, next) => {
  void next;
  console.error('API error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => console.log(`Plota API: http://localhost:${port}/api/docs`));
