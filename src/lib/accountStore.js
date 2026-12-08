import { requireSupabase } from './supabase';
import { toMedia } from '../hooks/useMediaCatalog';

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const movieSelect = 'movies(id,tmdb_id,title_uk,title_en,release_year,duration_minutes,tmdb_rating,poster_url,backdrop_url,trailer_url,synopsis_uk,synopsis_en)';
const movieFromRelation = (row) => row?.movies ? { ...toMedia(row.movies), needsHydration: true } : null;

export async function getCurrentProfile(authUser) {
  const client = requireSupabase();
  let profile = unwrap(await client.from('profiles').select('id,username,bio,avatar_url,created_at').eq('id', authUser.id).maybeSingle());
  if (!profile) {
    const preferred = authUser.user_metadata?.username || `user_${authUser.id.slice(0, 8)}`;
    profile = unwrap(await client.from('profiles').upsert({ id: authUser.id, username: preferred }).select('id,username,bio,avatar_url,created_at').single());
  }
  return { id: authUser.id, email: authUser.email, username: profile.username, name: profile.username, bio: profile.bio, avatarUrl: profile.avatar_url, createdAt: profile.created_at };
}

export async function loadAccount(userId) {
  const client = requireSupabase();
  const [favoriteRows, watchlistRows, listRows, listMovieRows] = await Promise.all([
    client.from('favorites').select(`movie_id,${movieSelect}`).eq('user_id', userId),
    client.from('watchlist').select(`movie_id,${movieSelect}`).eq('user_id', userId),
    client.from('custom_lists').select('id,title,description,created_at').eq('user_id', userId).order('created_at', { ascending: false }),
    client.from('custom_list_movies').select(`list_id,movie_id,${movieSelect}`),
  ]);
  const favorites = unwrap(favoriteRows).map(movieFromRelation).filter(Boolean);
  const watchlist = unwrap(watchlistRows).map(movieFromRelation).filter(Boolean);
  const lists = unwrap(listRows).map((list) => ({
    ...list,
    items: unwrap(listMovieRows).filter((row) => row.list_id === list.id).map(movieFromRelation).filter(Boolean),
  }));
  return { favorites, watchlist, customLists: lists };
}

export async function loadReviews() {
  const client = requireSupabase();
  const rows = unwrap(await client.from('reviews')
    .select(`id,movie_id,user_id,rating,body,is_rewatch,created_at,profiles:profiles!reviews_user_id_fkey(username),${movieSelect}`)
    .order('created_at', { ascending: false }).limit(500));
  return rows.map((row) => ({
    id: row.id,
    mediaId: row.movie_id,
    mediaTitle: row.movies?.title_uk || '',
    mediaPoster: row.movies?.poster_url || null,
    mediaDuration: row.movies?.duration_minutes ? `${row.movies.duration_minutes} хв` : '',
    mediaSnapshot: movieFromRelation(row),
    userId: row.user_id,
    author: row.profiles?.username || 'Користувач',
    rating: row.rating,
    text: row.body,
    isRewatch: row.is_rewatch,
    date: new Date(row.created_at).toLocaleDateString(),
  }));
}

export async function setSavedMovie(table, userId, movieId, add) {
  const client = requireSupabase();
  unwrap(add
    ? await client.from(table).insert({ user_id: userId, movie_id: movieId })
    : await client.from(table).delete().eq('user_id', userId).eq('movie_id', movieId));
}

export async function createList(userId, title, description) {
  const client = requireSupabase();
  return unwrap(await client.from('custom_lists').insert({ user_id: userId, title, description }).select('id,title,description').single());
}

export async function deleteList(listId) {
  unwrap(await requireSupabase().from('custom_lists').delete().eq('id', listId));
}

export async function setListMovie(listId, movieId, add) {
  const client = requireSupabase();
  unwrap(add
    ? await client.from('custom_list_movies').insert({ list_id: listId, movie_id: movieId })
    : await client.from('custom_list_movies').delete().eq('list_id', listId).eq('movie_id', movieId));
}

export async function createReview(review, userId) {
  const client = requireSupabase();
  unwrap(await client.from('reviews').insert({
    movie_id: review.mediaId, user_id: userId, rating: review.rating,
    body: review.text, is_rewatch: review.isRewatch,
  }));
}

export async function deleteReview(reviewId) {
  unwrap(await requireSupabase().from('reviews').delete().eq('id', reviewId));
}

const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value));

export async function importAccountData(userId, imported) {
  const client = requireSupabase();
  let skipped = 0;
  for (const table of ['favorites', 'watchlist']) {
    const items = Array.isArray(imported[table]) ? imported[table] : [];
    const valid = items.filter((item) => isUuid(item?.id));
    skipped += items.length - valid.length;
    if (valid.length) unwrap(await client.from(table).upsert(valid.map((item) => ({ user_id: userId, movie_id: item.id })), { onConflict: 'user_id,movie_id', ignoreDuplicates: true }));
  }
  for (const list of Array.isArray(imported.customLists) ? imported.customLists : []) {
    if (!list?.title?.trim()) continue;
    const created = await createList(userId, list.title.trim(), list.description || '');
    const items = Array.isArray(list.items) ? list.items : [];
    const valid = items.filter((item) => isUuid(item?.id));
    skipped += items.length - valid.length;
    if (valid.length) unwrap(await client.from('custom_list_movies').upsert(valid.map((item) => ({ list_id: created.id, movie_id: item.id })), { onConflict: 'list_id,movie_id', ignoreDuplicates: true }));
  }
  for (const review of Array.isArray(imported.userReviews) ? imported.userReviews : []) {
    if (!isUuid(review?.mediaId) || !review?.text?.trim()) { skipped++; continue; }
    await createReview({ ...review, rating: Math.min(10, Math.max(1, Number(review.rating) || 1)), text: review.text.trim() }, userId);
  }
  return skipped;
}
