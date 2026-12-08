import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { importMovieById, tmdb } from './importTmdb.js';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { ca: readFileSync(new URL('../supabase-ca.crt', import.meta.url), 'utf8'), rejectUnauthorized: true },
  max: 1,
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const client = await pool.connect();

try {
  const existing = await client.query('select tmdb_id from public.movies where tmdb_id is not null');
  const importedIds = new Set(existing.rows.map((row) => Number(row.tmdb_id)));
  let added = 0;
  for (let page = 1; page <= 10; page++) {
    const list = await tmdb('/discover/movie', {
      language: 'en-US', sort_by: 'vote_count.desc', include_adult: false,
      'vote_count.gte': 1000, 'primary_release_date.lte': new Date().toISOString().slice(0, 10), page,
    });
    for (const movie of list.results || []) {
      if (importedIds.has(movie.id) || !movie.poster_path || !movie.backdrop_path) continue;
      try {
        await importMovieById(client, movie.id);
        importedIds.add(movie.id);
        added++;
      } catch (error) {
        console.error(`Skipped TMDB ${movie.id}: ${error.message}`);
      }
      await wait(300);
    }
  }
  console.log(`Popular import complete: ${added} new movies, ${importedIds.size} total.`);
} finally {
  client.release();
  await pool.end();
}
