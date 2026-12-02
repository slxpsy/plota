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

const readAccountArray = (name, userKey) => {
  try {
    const value = JSON.parse(localStorage.getItem(`plota_${name}_${userKey}`) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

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

  // Завантаження акаунта
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('plota_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const userIdKey = user ? (user.id || user.email || user.name) : 'guest';

  // Персональні списки під конкретного користувача
  const [favorites, setFavorites] = useState(() => readAccountArray('favorites', userIdKey));
  const [watchlist, setWatchlist] = useState(() => readAccountArray('watchlist', userIdKey));
  const [customLists, setCustomLists] = useState(() => readAccountArray('custom_lists', userIdKey));

  // Глобальні рецензії
  const [allGlobalReviews, setAllGlobalReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('plota_global_reviews');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('plota_global_reviews', JSON.stringify(allGlobalReviews));
    } catch (e) {
      console.error(e);
    }
  }, [allGlobalReviews]);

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
    const accountKey = userData.id || userData.email || userData.name;
    setFavorites(readAccountArray('favorites', accountKey));
    setWatchlist(readAccountArray('watchlist', accountKey));
    setCustomLists(readAccountArray('custom_lists', accountKey));
    setUser(userData);
    try {
      localStorage.setItem('plota_user', JSON.stringify(userData));
    } catch (e) {
      console.error(e);
    }
    setCurrentView('profile');
  };

  const handleLogout = () => {
    setUser(null);
    setFavorites([]);
    setWatchlist([]);
    setCustomLists([]);
    try {
      localStorage.removeItem('plota_user');
    } catch (e) {
      console.error(e);
    }
    setCurrentView('home');
  };

  const toggleFavorite = (media) => {
    const exists = favorites.some((f) => String(f.id) === String(media.id));
    const updated = exists
      ? favorites.filter((f) => String(f.id) !== String(media.id))
      : [...favorites, media];
    setFavorites(updated);
    try {
      localStorage.setItem(`plota_favorites_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWatchlist = (media) => {
    const exists = watchlist.some((w) => String(w.id) === String(media.id));
    const updated = exists
      ? watchlist.filter((w) => String(w.id) !== String(media.id))
      : [...watchlist, media];
    setWatchlist(updated);
    try {
      localStorage.setItem(`plota_watchlist_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Методи для персональних списків
  const handleCreateList = ({ title, description }) => {
    const newList = {
      id: 'list-' + Date.now(),
      title,
      description,
      items: []
    };
    const updated = [newList, ...customLists];
    setCustomLists(updated);
    try {
      localStorage.setItem(`plota_custom_lists_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteList = (listId) => {
    const updated = customLists.filter((l) => String(l.id) !== String(listId));
    setCustomLists(updated);
    try {
      localStorage.setItem(`plota_custom_lists_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleMediaInList = (listId, media) => {
    const updated = customLists.map((list) => {
      if (String(list.id) === String(listId)) {
        const exists = list.items?.some((i) => String(i.id) === String(media.id));
        const newItems = exists
          ? list.items.filter((i) => String(i.id) !== String(media.id))
          : [...(list.items || []), media];
        return { ...list, items: newItems };
      }
      return list;
    });
    setCustomLists(updated);
    try {
      localStorage.setItem(`plota_custom_lists_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveFromList = (listId, mediaId) => {
    const updated = customLists.map((list) => {
      if (String(list.id) === String(listId)) {
        return {
          ...list,
          items: list.items.filter((i) => String(i.id) !== String(mediaId))
        };
      }
      return list;
    });
    setCustomLists(updated);
    try {
      localStorage.setItem(`plota_custom_lists_${userIdKey}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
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
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        if (parsed.favorites && Array.isArray(parsed.favorites)) {
          setFavorites(parsed.favorites);
          localStorage.setItem(`plota_favorites_${userIdKey}`, JSON.stringify(parsed.favorites));
        }
        if (parsed.watchlist && Array.isArray(parsed.watchlist)) {
          setWatchlist(parsed.watchlist);
          localStorage.setItem(`plota_watchlist_${userIdKey}`, JSON.stringify(parsed.watchlist));
        }
        if (parsed.customLists && Array.isArray(parsed.customLists)) {
          setCustomLists(parsed.customLists);
          localStorage.setItem(`plota_custom_lists_${userIdKey}`, JSON.stringify(parsed.customLists));
        }
        if (Array.isArray(parsed.userReviews)) {
          const importedReviews = parsed.userReviews
            .filter((review) => review && review.mediaId && typeof review.text === 'string')
            .map((review, index) => ({
              id: review.id || `imported-${Date.now()}-${index}`,
              mediaId: review.mediaId,
              mediaTitle: review.mediaTitle || '',
              mediaPoster: review.mediaPoster || null,
              mediaDuration: review.mediaDuration || '',
              mediaSnapshot: review.mediaSnapshot || null,
              userId: user?.id || user?.name,
              author: user?.name || 'Користувач',
              rating: Math.min(10, Math.max(1, Number(review.rating) || 1)),
              text: review.text,
              isRewatch: Boolean(review.isRewatch),
              date: review.date || new Date().toLocaleDateString(),
            }));
          setAllGlobalReviews((current) => {
            const existingIds = new Set(current.map((review) => String(review.id)));
            return [...importedReviews.filter((review) => !existingIds.has(String(review.id))), ...current];
          });
        }
        alert(t('Дані успішно імпортовано!'));
      } catch {
        alert(t('Помилка читання файлу JSON'));
      }
    };
    reader.readAsText(file);
  };

  const handleAddReviewGlobal = (newReview) => {
    setAllGlobalReviews((prev) => [newReview, ...prev]);
  };

  const handleDeleteReviewGlobal = (reviewId) => {
    setAllGlobalReviews((prev) => prev.filter((r) => String(r.id) !== String(reviewId)));
  };

  const userReviews = user
    ? allGlobalReviews.filter(
        (r) =>
          (user.id && String(r.userId) === String(user.id)) ||
          (user.name && r.author === user.name)
      )
    : [];

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-light-textPrimary dark:text-dark-textPrimary font-sans relative overflow-x-hidden">
      
      {/* Попкорн */}
      {isPopcornEnabled && currentView === 'home' && <PopcornEasterEgg />}

      {/* Navbar */}
      <Navbar 
        currentView={currentView}
        setCurrentView={setCurrentView}
        searchQuery={searchQuery}
        setSearchQuery={(value) => { setSearchQuery(value); setSearchPage(1); }}
        user={user}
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
