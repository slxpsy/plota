import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { importMovieById } from './importTmdb.js';

// These TMDB IDs were checked against their English titles and release years.
const winterTmdbIds = [771, 772, 1581, 10719, 508965, 5255, 508, 840430];

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    ca: readFileSync(new URL('../supabase-ca.crt', import.meta.url), 'utf8'),
    rejectUnauthorized: true,
  },
  max: 1,
});

const client = await pool.connect();
try {
  const existing = await client.query('select tmdb_id from public.movies where tmdb_id = any($1::bigint[])', [winterTmdbIds]);
  const savedIds = new Set(existing.rows.map((row) => Number(row.tmdb_id)));

  for (const tmdbId of winterTmdbIds) {
    if (!savedIds.has(tmdbId)) await importMovieById(client, tmdbId);
  }

  const collectionSql = readFileSync(new URL('../../database/005_winter_collection.sql', import.meta.url), 'utf8');
  await client.query(collectionSql);

  const count = await client.query(`
    select count(*)::int as total
    from public.movie_moods mm
    join public.moods mood on mood.id = mm.mood_id
    where mood.code = 'winter-holidays'
  `);
  console.log(`Winter collection ready: ${count.rows[0].total} movies.`);
} finally {
  client.release();
  await pool.end();
}
