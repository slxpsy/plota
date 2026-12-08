import { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { MediaCard, SkeletonCard } from './components/MediaCard';
import { MediaDetailPage } from './components/MediaDetailPage';
import { AuthPage } from './components/AuthPage';
import { ProfilePage } from './components/ProfilePage';
import { PopcornEasterEgg } from './components/PopcornEasterEgg';
import { CustomSelect } from './components/CustomSelect';
import { RandomMovieModal } from './components/RandomMovieModal';
import { toMedia, useMediaCatalog } from './hooks/useMediaCatalog';
import { SlidersHorizontal, AlertCircle, RotateCcw } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { supabase } from './lib/supabase';
import { getCurrentProfile, loadAccount, loadReviews, setSavedMovie, createList, deleteList, setListMovie, createReview, deleteReview, importAccountData } from './lib/accountStore';
import { migrateLegacyAccount, removeLegacyPasswords } from './lib/legacyAccount';

export function CatalogContent() {
  const { t, language } = useLanguage();
  const [currentView, setCurrentView] = useState('home');
  const [previousView, setPreviousView] = useState('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPage, setSearchPage] = useState(1);
  const [catalogPage, setCatalogPage] = useState(1);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  // Стан анімації попкорну
  const [isPopcornEnabled, setIsPopcornEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('plota_popcorn');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const handleTogglePopcorn = () => {
    setIsPopcornEnabled((prev) => {
      const updated = !prev;
      try {
        localStorage.setItem('plota_popcorn', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('default');

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [favorites, setFavorites] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [customLists, setCustomLists] = useState([]);
  const [allGlobalReviews, setAllGlobalReviews] = useState([]);
  const [accountError, setAccountError] = useState('');

  const refreshAccount = async (userId) => {
    const data = await loadAccount(userId);
    setFavorites(data.favorites);
    setWatchlist(data.watchlist);
    setCustomLists(data.customLists);
  };

  const refreshReviews = async () => setAllGlobalReviews(await loadReviews());

  useEffect(() => {
    removeLegacyPasswords();
    if (!supabase) return;
    let active = true;
    const syncSession = async () => {
      try {
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError && authError.name !== 'AuthSessionMissingError') throw authError;
        if (!active) return;
        if (data.user) {
          const profile = await getCurrentProfile(data.user);
          if (!active) return;
          setUser(profile);
          await migrateLegacyAccount(profile);
          await refreshAccount(profile.id);
        } else {
          setUser(null);
          setFavorites([]);
          setWatchlist([]);
          setCustomLists([]);
        }
        await refreshReviews();
      } catch (loadError) {
        if (active) setAccountError(loadError.message);
      } finally {
        if (active) setAuthReady(true);
      }
    };
    syncSession();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      setTimeout(syncSession, 0);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const { data, allMovies, genres, addMovie, loading, discoveryLoading, catalogTotal, catalogTotalPages, error, searchTotalPages } = useMediaCatalog({
    searchQuery,
    searchPage,
    catalogPage,
    selectedGenre,
    selectedYear,
    minRating,
    sortBy,
    language,
  });

  const isFiltered =
    selectedGenre !== 'All' ||
    selectedYear !== 'All' ||
    minRating > 0 ||
    sortBy !== 'default' ||
    searchQuery !== '';

  const handleResetFilters = () => {
    setSelectedGenre('All');
    setSelectedYear('All');
    setMinRating(0);
    setSortBy('default');
    setSearchQuery('');
    setSearchPage(1);
    setCatalogPage(1);
  };

  const handleOpenDetail = (media, fromView) => {
    setPreviousView(fromView || currentView);
    setCurrentView('detail');
    setDetailError(false);
    if (media.needsHydration) {
      setSelectedMedia(null);
      setDetailLoading(true);
      fetch(`/api/movies/${media.id}`)
        .then((response) => {
          if (!response.ok) throw new Error(`Movie details returned ${response.status}`);
          return response.json();
        })
        .then((movie) => setSelectedMedia(toMedia(movie)))
        .catch((fetchError) => { console.error('Saved movie details failed:', fetchError); setDetailError(true); })
        .finally(() => setDetailLoading(false));
      return;
    }
    if (!String(media.id).startsWith('tmdb-')) {
      setSelectedMedia(media);
      setDetailLoading(false);
      return;
    }
    setSelectedMedia(null);
    setDetailLoading(true);
    fetch(`/api/movies/tmdb/${media.tmdbId}`, { method: 'POST' })
      .then((response) => {
        if (!response.ok) throw new Error(`Movie details returned ${response.status}`);
        return response.json();
      })
      .then((movie) => {
        const savedMovie = toMedia(movie);
        setSelectedMedia(savedMovie);
        addMovie(savedMovie);
      })
      .catch((fetchError) => {
        console.error('Movie details failed:', fetchError);
        setDetailError(true);
      })
      .finally(() => setDetailLoading(false));
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    migrateLegacyAccount(userData)
      .then(() => Promise.all([refreshAccount(userData.id), refreshReviews()]))
      .catch((error) => setAccountError(error.message));
    setCurrentView('profile');
  };

  const handleLogout = async () => {
    const { error: authError } = await supabase.auth.signOut();
    if (authError) { setAccountError(authError.message); return; }
    setUser(null);
    setFavorites([]);
    setWatchlist([]);
    setCustomLists([]);
    setCurrentView('home');
  };

  const toggleFavorite = async (media) => {
    if (!user) { setCurrentView('login'); return; }
    const exists = favorites.some((f) => String(f.id) === String(media.id));
    try {
      await setSavedMovie('favorites', user.id, media.id, !exists);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const toggleWatchlist = async (media) => {
    if (!user) { setCurrentView('login'); return; }
    const exists = watchlist.some((w) => String(w.id) === String(media.id));
    try {
      await setSavedMovie('watchlist', user.id, media.id, !exists);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const handleCreateList = async ({ title, description }) => {
    try {
      await createList(user.id, title, description);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const handleDeleteList = async (listId) => {
    try {
      await deleteList(listId);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const handleToggleMediaInList = async (listId, media) => {
    const list = customLists.find((item) => item.id === listId);
    const exists = list?.items?.some((item) => item.id === media.id);
    try {
      await setListMovie(listId, media.id, !exists);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const handleRemoveFromList = async (listId, mediaId) => {
    try {
      await setListMovie(listId, mediaId, false);
      await refreshAccount(user.id);
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  // Експорт та імпорт даних JSON
  const handleExportUserData = () => {
    const { password: _password, ...safeUser } = user || {};
    void _password;
    const dataToExport = {
      user: safeUser,
      favorites,
      watchlist,
      customLists,
      userReviews,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plota_data_${user?.username || 'user'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportUserData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const skipped = await importAccountData(user.id, parsed);
        await Promise.all([refreshAccount(user.id), refreshReviews()]);
        alert(skipped ? `${t('Дані імпортовано. Пропущено записів без фільму в БД:')} ${skipped}` : t('Дані успішно імпортовано!'));
      } catch (importError) {
        setAccountError(importError.message);
      }
    };
    reader.readAsText(file);
  };

  const handleAddReviewGlobal = async (newReview) => {
    try {
      await createReview(newReview, user.id);
      await refreshReviews();
      return true;
    } catch (saveError) {
      setAccountError(saveError.message);
      return false;
    }
  };

  const handleDeleteReviewGlobal = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      await refreshReviews();
    } catch (saveError) {
      setAccountError(saveError.message);
    }
  };

  const userReviews = user
    ? allGlobalReviews.filter(
        (r) =>
          user.id && String(r.userId) === String(user.id)
      )
    : [];

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-light-textPrimary dark:text-dark-textPrimary font-sans relative overflow-x-hidden">
      {accountError && <div role="alert" className="fixed bottom-4 right-4 z-[100] max-w-sm bg-red-950 p-4 text-sm text-white shadow-xl">{accountError}<button type="button" className="ml-3 underline" onClick={() => setAccountError('')}>×</button></div>}
      
      {/* Попкорн */}
      {isPopcornEnabled && currentView === 'home' && <PopcornEasterEgg />}

      {/* Navbar */}
      <Navbar 
        currentView={currentView}
        setCurrentView={setCurrentView}
        searchQuery={searchQuery}
        setSearchQuery={(value) => { setSearchQuery(value); setSearchPage(1); }}
        user={user}
        authReady={authReady}
        onLogout={handleLogout}
        onOpenRoulette={() => setIsRouletteOpen(true)}
        isPopcornEnabled={isPopcornEnabled}
        onTogglePopcorn={handleTogglePopcorn}
      />

      <main className="w-full relative z-10">
        {currentView === 'home' && discoveryLoading && (
          <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {currentView === 'home' && error && !discoveryLoading && (
          <div className="max-w-6xl mx-auto px-4 py-10 text-red-400 text-sm">{t(error)}</div>
        )}

        {currentView === 'home' && !discoveryLoading && !error && (
          <Home 
            onGoToCatalog={() => setCurrentView('catalog')}
            trendingMedia={allMovies}
            onSelectMedia={(item) => handleOpenDetail(item, 'home')}
          />
        )}

        {currentView === 'catalog' && (
          <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 font-sans">
            
            <div className="bg-light-surface dark:bg-dark-surface p-4 rounded-md border border-light-border dark:border-dark-border space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-border dark:border-dark-border pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-dark-accent" />
                  <h1 className="text-base font-heading font-bold uppercase tracking-wider">
                    {t('Каталог та фільтри')}
                  </h1>
                  <span className="text-xs text-light-textSecondary dark:text-dark-textSecondary font-sans">
                    ({t(searchQuery.trim() ? 'На цій сторінці' : 'Знайдено')}: <strong className="text-dark-accent font-bold">{searchQuery.trim() ? data.length : catalogTotal}</strong>)
                  </span>
                </div>

                {isFiltered && (
                  <button
                    onClick={handleResetFilters}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-sans font-semibold text-red-500 hover:bg-red-500/10 border border-red-500/30 rounded-xs transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('Скинути все')}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <CustomSelect
                  label={t('Жанр')}
                  value={selectedGenre}
                  onChange={(value) => { setSelectedGenre(value); setCatalogPage(1); }}
                  options={[
                    { label: t('Усі жанри'), value: 'All' },
                    ...genres.map((genre) => ({ label: t(genre), value: genre })),
                  ]}
                />

                <CustomSelect
                  label={t('Рік випуску')}
                  value={selectedYear}
                  onChange={(value) => { setSelectedYear(value); setCatalogPage(1); }}
                  options={[
                    { label: t('Усі роки'), value: 'All' },
                    { label: t('2020-ті (2020+)'), value: '2020s' },
                    { label: t('2010-ті (2010–2019)'), value: '2010s' },
                    { label: t('2000-ні (2000–2009)'), value: '2000s' },
                    { label: t('Класика (до 2000)'), value: 'older' },
                  ]}
                />

                <CustomSelect
                  label={t('Мін. рейтинг TMDB')}
                  value={minRating}
                  onChange={(val) => { setMinRating(Number(val)); setCatalogPage(1); }}
                  options={[
                    { label: t('Будь-який'), value: 0 },
                    { label: '8.0+', value: 8.0 },
                    { label: '8.5+', value: 8.5 },
                  ]}
                />

                <CustomSelect
                  label={t('Сортувати за')}
                  value={sortBy}
                  onChange={(value) => { setSortBy(value); setCatalogPage(1); }}
                  options={[
                    { label: t('За замовчуванням'), value: 'default' },
                    { label: t('Рейтингом (спочатку вищий)'), value: 'rating_desc' },
                    { label: t('Роком (спочатку новіші)'), value: 'year_desc' },
                    { label: t('Роком (спочатку старіші)'), value: 'year_asc' },
                    { label: t('Назвою (А-Я)'), value: 'title_asc' },
                  ]}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-800 text-red-400 text-xs font-sans flex items-center gap-2 rounded-xs">
                <AlertCircle className="w-4 h-4" />
                <span>{t(error)}</span>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : data.length === 0 ? (
              <div className="text-center py-12 bg-light-surface dark:bg-dark-surface rounded-md border border-light-border dark:border-dark-border space-y-2">
                <p className="text-sm font-heading font-bold uppercase text-light-textPrimary dark:text-dark-textPrimary">
                  {t('Нічого не знайдено')}
                </p>
                <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary">
                  {t('Спробуйте змінити або скинути вибрані фільтри.')}
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-2 px-3 py-1.5 text-xs font-sans font-bold uppercase bg-dark-accent text-slate-950 rounded-xs cursor-pointer"
                >
                  {t('Скинути фільтри')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {data.map((item) => (
                  <MediaCard key={item.id} media={item} onClick={(m) => handleOpenDetail(m, 'catalog')} />
                ))}
              </div>
            )}

            {searchQuery.trim().length >= 2 && !loading && !error && searchTotalPages > 1 && (
              <div className="flex items-center justify-center gap-4 text-xs font-semibold">
                <button type="button" disabled={searchPage === 1} onClick={() => setSearchPage((page) => page - 1)} className="rounded-md border border-light-border dark:border-dark-border px-3 py-2 disabled:opacity-40">{t('Попередня сторінка')}</button>
                <span>{searchPage} / {searchTotalPages}</span>
                <button type="button" disabled={searchPage >= searchTotalPages} onClick={() => setSearchPage((page) => page + 1)} className="rounded-md border border-light-border dark:border-dark-border px-3 py-2 disabled:opacity-40">{t('Наступна сторінка')}</button>
              </div>
            )}

            {searchQuery.trim().length < 2 && !loading && !error && catalogTotalPages > 1 && (
              <div className="flex items-center justify-center gap-4 text-xs font-semibold">
                <button type="button" disabled={catalogPage === 1} onClick={() => { setCatalogPage((page) => page - 1); window.scrollTo(0, 0); }} className="rounded-md border border-light-border dark:border-dark-border px-3 py-2 disabled:opacity-40">{t('Попередня сторінка')}</button>
                <span>{catalogPage} / {catalogTotalPages}</span>
                <button type="button" disabled={catalogPage >= catalogTotalPages} onClick={() => { setCatalogPage((page) => page + 1); window.scrollTo(0, 0); }} className="rounded-md border border-light-border dark:border-dark-border px-3 py-2 disabled:opacity-40">{t('Наступна сторінка')}</button>
              </div>
            )}

          </div>
        )}

        {currentView === 'detail' && detailLoading && (
          <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {currentView === 'detail' && detailError && !detailLoading && (
          <div className="max-w-5xl mx-auto px-4 py-10 text-red-400 text-sm">{t('Не вдалося завантажити каталог медіа.')}</div>
        )}

        {/* Сторінка фільму */}
        {currentView === 'detail' && selectedMedia && (
          <MediaDetailPage 
            media={selectedMedia} 
            allMedia={allMovies}
            onSelectRelated={(relatedMovie) => {
              handleOpenDetail(relatedMovie, previousView || 'catalog');
              window.scrollTo(0, 0);
            }}
            onBack={() => setCurrentView(previousView || 'catalog')}
            backLabel={
              previousView === 'profile'
                ? t('Назад до профілю')
                : previousView === 'home'
                ? t('Назад на головну')
                : t('Назад до каталогу')
            }
            isFavorite={favorites.some((f) => String(f.id) === String(selectedMedia.id))}
            isWatchlist={watchlist.some((w) => String(w.id) === String(selectedMedia.id))}
            onToggleFavorite={toggleFavorite}
            onToggleWatchlist={toggleWatchlist}
            currentUser={user}
            onAddReviewGlobal={handleAddReviewGlobal}
            onDeleteReviewGlobal={handleDeleteReviewGlobal}
            allGlobalReviews={allGlobalReviews}
            customLists={customLists}
            onToggleMediaInList={handleToggleMediaInList}
          />
        )}

        {currentView === 'login' && (
          <AuthPage 
            onLoginSuccess={handleLoginSuccess}
            onCancel={() => setCurrentView('home')}
          />
        )}

        {/* Профіль */}
        {currentView === 'profile' && user && (
          <ProfilePage 
            user={user}
            favoriteMedia={favorites}
            watchlistMedia={watchlist}
            userReviews={userReviews}
            onSelectMedia={(item) => handleOpenDetail(item, 'profile')}
            onGoToCatalog={() => setCurrentView('catalog')}
            onDeleteReviewGlobal={handleDeleteReviewGlobal}
            allMedia={allMovies}
            customLists={customLists}
            onCreateList={handleCreateList}
            onDeleteList={handleDeleteList}
            onRemoveFromList={handleRemoveFromList}
            onExportUserData={handleExportUserData}
            onImportUserData={handleImportUserData}
          />
        )}
      </main>

      <footer className="relative z-10 mx-auto max-w-6xl px-4 py-6 text-[11px] text-light-textSecondary dark:text-dark-textSecondary">
        <div className="flex flex-wrap items-center gap-3 border-t border-light-border dark:border-dark-border pt-5">
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" aria-label="TMDB">
            <img
              src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
              alt="TMDB"
              className="h-4 w-auto"
            />
          </a>
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
        </div>
      </footer>

      <RandomMovieModal
        isOpen={isRouletteOpen}
        onClose={() => setIsRouletteOpen(false)}
        mediaList={allMovies}
        onSelectMedia={(m) => handleOpenDetail(m, currentView)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <CatalogContent />
      </ThemeProvider>
    </LanguageProvider>
  );
}
