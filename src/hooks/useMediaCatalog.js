import { useEffect, useMemo, useState } from 'react';

export const toMedia = (movie) => ({
  id: movie.id,
  tmdbId: movie.tmdb_id,
  title: movie.title_uk,
  originalTitle: movie.title_en,
  year: movie.release_year,
  rating: Math.round(Number(movie.tmdb_rating ?? 0) * 10) / 10,
  ratingSource: 'TMDB',
  duration: movie.duration_minutes ? `${movie.duration_minutes} хв` : '',
  poster: movie.poster_url,
  backdrop: movie.backdrop_url,
  trailerUrl: movie.trailer_url,
  genres: (movie.genres || []).map((genre) => genre.name_uk),
  moodCodes: (movie.moods || []).map((mood) => mood.code),
  mood: (movie.moods || []).map((mood) => mood.name_uk).join(' · '),
  synopsis: movie.synopsis_uk,
  synopsisEn: movie.synopsis_en,
  cast: (movie.cast || []).map((actor) => ({
    id: actor.id,
    name: actor.name,
    character: actor.character,
    photo: actor.profile_url,
  })),
});

export const useMediaCatalog = ({
  searchQuery = '', searchPage = 1, catalogPage = 1, selectedGenre = 'All', selectedYear = 'All', minRating = 0, sortBy = 'default', language = 'uk',
}) => {
  const [movies, setMovies] = useState([]);
  const [discoveryLoading, setDiscoveryLoading] = useState(true);
  const [catalogState, setCatalogState] = useState({ key: '', items: [], total: 0, totalPages: 1, genres: [] });
  const [catalogError, setCatalogError] = useState(null);
  const [searchState, setSearchState] = useState({ query: '', page: 1, totalPages: 1, items: [], error: false });
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/movies?limit=250', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Catalog API returned ${response.status}`);
        return response.json();
      })
      .then((result) => setMovies((result.items || []).map(toMedia)))
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          console.error('Catalog load failed:', fetchError);
          setError('Не вдалося завантажити каталог медіа.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDiscoveryLoading(false);
      });
    return () => controller.abort();
  }, []);

  const catalogParams = new URLSearchParams({ limit: '50', page: String(catalogPage) });
  if (selectedGenre !== 'All') catalogParams.set('genre', selectedGenre);
  if (selectedYear !== 'All') catalogParams.set('year', selectedYear);
  if (minRating > 0) catalogParams.set('minRating', String(minRating));
  if (sortBy !== 'default') catalogParams.set('sort', ({ rating_desc: 'rating', year_desc: 'newest', year_asc: 'oldest', title_asc: 'title' })[sortBy]);
  if (sortBy === 'title_asc') catalogParams.set('lang', language);
  const catalogKey = catalogParams.toString();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/movies?${catalogKey}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Catalog API returned ${response.status}`);
        return response.json();
      })
      .then((result) => {
        setCatalogState({ key: catalogKey, items: (result.items || []).map(toMedia), total: result.total || 0, totalPages: result.totalPages || 1, genres: result.genres || [] });
        setCatalogError(null);
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          console.error('Catalog page load failed:', fetchError);
          setCatalogError('Не вдалося завантажити каталог медіа.');
          setCatalogState((current) => ({ ...current, key: catalogKey, items: [] }));
        }
      });
    return () => controller.abort();
  }, [catalogKey]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/search?query=${encodeURIComponent(query)}&page=${searchPage}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`TMDB search returned ${response.status}`);
          return response.json();
        })
        .then((result) => setSearchState({ query, page: searchPage, totalPages: result.totalPages || 1, items: (result.items || []).map(toMedia), error: false }))
        .catch((fetchError) => {
          if (fetchError.name !== 'AbortError') {
            console.error('Movie search failed:', fetchError);
            setSearchState({ query, page: searchPage, totalPages: 1, items: [], error: true });
          }
        })
    }, 450);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchQuery, searchPage]);

  const remoteSearch = searchQuery.trim().length >= 2;
  const loading = remoteSearch
    ? searchState.query !== searchQuery.trim() || searchState.page !== searchPage
    : catalogState.key !== catalogKey;
  const genres = catalogState.genres;

  const data = useMemo(() => {
    let filtered = [...(remoteSearch ? searchState.items : catalogState.items)];
    if (searchQuery.trim() && !remoteSearch) {
      const query = searchQuery.trim().toLocaleLowerCase();
      filtered = filtered.filter((item) =>
        item.title?.toLocaleLowerCase().includes(query) ||
        item.originalTitle?.toLocaleLowerCase().includes(query) ||
        item.genres.some((genre) => genre.toLocaleLowerCase().includes(query))
      );
    }
    if (remoteSearch && selectedGenre !== 'All') filtered = filtered.filter((item) => item.genres.includes(selectedGenre));
    if (remoteSearch && selectedYear !== 'All') {
      filtered = filtered.filter((item) => {
        if (selectedYear === '2020s') return item.year >= 2020;
        if (selectedYear === '2010s') return item.year >= 2010 && item.year < 2020;
        if (selectedYear === '2000s') return item.year >= 2000 && item.year < 2010;
        return item.year < 2000;
      });
    }
    if (remoteSearch && minRating > 0) filtered = filtered.filter((item) => item.rating >= minRating);
    if (remoteSearch && sortBy === 'rating_desc') filtered.sort((a, b) => b.rating - a.rating);
    if (remoteSearch && sortBy === 'year_desc') filtered.sort((a, b) => b.year - a.year);
    if (remoteSearch && sortBy === 'year_asc') filtered.sort((a, b) => a.year - b.year);
    if (remoteSearch && sortBy === 'title_asc') filtered.sort((a, b) => (language === 'en' ? a.originalTitle : a.title).localeCompare(language === 'en' ? b.originalTitle : b.title));
    return filtered;
  }, [catalogState.items, searchState.items, remoteSearch, searchQuery, selectedGenre, selectedYear, minRating, sortBy, language]);

  const addMovie = (movie) => setMovies((current) =>
    current.some((item) => item.id === movie.id) ? current : [...current, movie]);

  return { data, allMovies: movies, genres, addMovie, loading, discoveryLoading, catalogTotal: catalogState.total,
    catalogTotalPages: catalogState.totalPages, searchTotalPages: remoteSearch ? searchState.totalPages : 1,
    error: remoteSearch ? (searchState.error ? 'Не вдалося завантажити каталог медіа.' : null) : (catalogError || error) };
};
