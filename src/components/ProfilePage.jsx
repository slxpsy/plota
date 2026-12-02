import { useState } from 'react';
import { 
  Calendar, 
  Heart, 
  Bookmark, 
  MessageSquare, 
  Star, 
  Trash2, 
  Film, 
  ListFilter, 
  Plus, 
  Download, 
  Upload, 
  X,
  RotateCw,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import { MediaCard } from './MediaCard';
import { useLanguage } from '../context/LanguageContext';

const EmptyProfileState = ({ icon: Icon, title, description, actionLabel, onAction }) => {
  const { t } = useLanguage();
  return (
  <div className="flex min-h-[230px] flex-col items-center justify-center rounded-lg border border-dashed border-light-border dark:border-dark-border bg-light-surface/60 dark:bg-dark-surface/60 px-6 py-9 text-center">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-dark-accent/25 bg-dark-accent/10 text-dark-accent">
      <Icon className="h-5 w-5" />
    </div>
    <h2 className="font-heading text-base font-bold uppercase tracking-wide text-light-textPrimary dark:text-dark-textPrimary">
      {t(title)}
    </h2>
    <p className="mt-1 max-w-md text-sm leading-relaxed text-light-textSecondary dark:text-dark-textSecondary">
      {t(description)}
    </p>
    {onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-sm bg-dark-accent px-4 py-2 text-xs font-bold uppercase text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-accent"
      >
        {t(actionLabel)}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    )}
  </div>
  );
};

const parseDurationInMinutes = (durationStr) => {
  if (!durationStr) return 0;
  const nums = String(durationStr).match(/\d+/g);
  if (!nums || nums.length === 0) return 0;
  if (nums.length === 1) return parseInt(nums[0], 10);
  if (nums.length >= 2) return parseInt(nums[0], 10) * 60 + parseInt(nums[1], 10);
  return 0;
};

export const ProfilePage = ({
  user,
  favoriteMedia = [],
  watchlistMedia = [],
  userReviews = [],
  onSelectMedia,
  onDeleteReviewGlobal,
  allMedia = [],
  customLists = [],
  onCreateList,
  onDeleteList,
  onRemoveFromList,
  onExportUserData,
  onImportUserData,
  onGoToCatalog
}) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('favorites');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListDesc, setNewListDesc] = useState('');

  // Ліміт відображення власних рецензій у профілі
  const [visibleReviewsCount, setVisibleReviewsCount] = useState(10);

  if (!user) return null;

  // Лише оцінені стрічки мають підтверджену взаємодію користувача.
  const reviewedMedia = new Map();
  userReviews.forEach((review) => {
    const movie = allMedia.find((item) => String(item.id) === String(review.mediaId));
    reviewedMedia.set(String(review.mediaId), review.mediaDuration || movie?.duration || '');
  });
  const totalMinutes = [...reviewedMedia.values()].reduce((sum, duration) => sum + parseDurationInMinutes(duration), 0);

  const watchHours = Math.floor(totalMinutes / 60);
  const watchMins = totalMinutes % 60;
  const watchTimeFormatted = language === 'en'
    ? `${watchHours}h ${watchMins}m`
    : (totalMinutes > 0 ? `${watchHours}г ${watchMins}хв` : '0г 0хв');

  const avatarLetter = (user.name || 'U').charAt(0).toUpperCase();

  const handleCreateListSubmit = (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    onCreateList({
      title: newListTitle.trim(),
      description: newListDesc.trim()
    });
    setNewListTitle('');
    setNewListDesc('');
    setShowCreateModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 font-sans animate-fadeIn">
      
      {/* ПАНЕЛЬ ПРОФІЛЮ ТА СТАТИСТИКИ */}
      <div className="bg-light-surface dark:bg-dark-surface rounded-md border border-light-border dark:border-dark-border p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-md bg-dark-accent text-slate-950 font-heading font-bold text-2xl flex items-center justify-center shrink-0 shadow-sm select-none">
            {avatarLetter}
          </div>

          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-heading font-bold uppercase tracking-wide text-light-textPrimary dark:text-dark-textPrimary">
              {user.name}
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-light-textSecondary dark:text-dark-textSecondary font-sans">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('У Plota з Жовтня 2026')}</span>
            </div>
          </div>
        </div>

        <div className="hidden md:block w-px bg-light-border dark:bg-dark-border self-stretch my-1" />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-8 items-center text-center">
          <div className="space-y-0.5">
            <span className="block font-heading font-bold text-lg sm:text-xl text-dark-accent leading-none">
              {watchTimeFormatted}
            </span>
            <span className="block text-[10px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
              {t('ЧАС ОЦІНЕНИХ ФІЛЬМІВ')}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="block font-heading font-bold text-lg sm:text-xl text-dark-accent leading-none">
              {userReviews.length}
            </span>
            <span className="block text-[10px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
              {t('РЕЦЕНЗІЙ')}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="block font-heading font-bold text-lg sm:text-xl text-dark-accent leading-none">
              {watchlistMedia.length}
            </span>
            <span className="block text-[10px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
              {t('У ЗБЕРЕЖЕНИХ')}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="block font-heading font-bold text-lg sm:text-xl text-dark-accent leading-none">
              {favoriteMedia.length}
            </span>
            <span className="block text-[10px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
              {t('В УЛЮБЛЕНИХ')}
            </span>
          </div>
        </div>

      </div>

      {/* Вкладки */}
      <div className="flex items-center gap-2 border-b border-light-border dark:border-dark-border pb-2 text-xs font-sans font-bold uppercase tracking-wider overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xs transition-colors cursor-pointer shrink-0 ${
            activeTab === 'favorites'
              ? 'bg-dark-accent text-slate-950 font-bold'
              : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>{t('Улюблене')} ({favoriteMedia.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('watchlist')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xs transition-colors cursor-pointer shrink-0 ${
            activeTab === 'watchlist'
              ? 'bg-dark-accent text-slate-950 font-bold'
              : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{t('У збережених')} ({watchlistMedia.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xs transition-colors cursor-pointer shrink-0 ${
            activeTab === 'reviews'
              ? 'bg-dark-accent text-slate-950 font-bold'
              : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t('Мої рецензії')} ({userReviews.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lists')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xs transition-colors cursor-pointer shrink-0 ${
            activeTab === 'lists'
              ? 'bg-dark-accent text-slate-950 font-bold'
              : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
          }`}
        >
          <ListFilter className="w-3.5 h-3.5" />
          <span>{t('Персональні добірки')} ({customLists.length})</span>
        </button>
      </div>

      {/* Вкладка Улюблені */}
      {activeTab === 'favorites' && (
        favoriteMedia.length === 0 ? (
          <EmptyProfileState
            icon={Heart}
            title="Список улюбленого поки порожній"
            description="Зберігайте фільми, до яких хочете повернутися, і вони з’являться тут."
            actionLabel="Знайти фільми"
            onAction={onGoToCatalog}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {favoriteMedia.map((media) => (
              <MediaCard key={media.id} media={media} onClick={() => onSelectMedia(media)} />
            ))}
          </div>
        )
      )}

      {/* Вкладка Збережені */}
      {activeTab === 'watchlist' && (
        watchlistMedia.length === 0 ? (
          <EmptyProfileState
            icon={Bookmark}
            title="Список перегляду порожній"
            description="Додавайте сюди фільми, які плануєте подивитися найближчим часом."
            actionLabel="Обрати фільм"
            onAction={onGoToCatalog}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {watchlistMedia.map((media) => (
              <MediaCard key={media.id} media={media} onClick={() => onSelectMedia(media)} />
            ))}
          </div>
        )
      )}

      {/* Вкладка Рецензії із кнопкою "Показати ще" */}
      {activeTab === 'reviews' && (
        userReviews.length === 0 ? (
          <EmptyProfileState
            icon={MessageSquare}
            title="Рецензій поки немає"
            description="Оцініть переглянутий фільм і поділіться враженнями на його сторінці."
            actionLabel="Знайти фільми"
            onAction={onGoToCatalog}
          />
        ) : (
          <div className="space-y-3">
            {userReviews.slice(0, visibleReviewsCount).map((review) => {
              const movieInCatalog = allMedia.find((m) => String(m.id) === String(review.mediaId));
              const movieTitle = review.mediaTitle || movieInCatalog?.title || `Фільм #${review.mediaId}`;
              const moviePoster = review.mediaPoster || movieInCatalog?.poster;

              const targetMedia = movieInCatalog || review.mediaSnapshot || {
                id: review.mediaId,
                title: movieTitle,
                poster: moviePoster
              };

              return (
                <div
                  key={review.id}
                  className="bg-light-surface dark:bg-dark-surface p-4 rounded-md border border-light-border dark:border-dark-border shadow-xs flex flex-col sm:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-3">
                    <button type="button" onClick={() => onSelectMedia(targetMedia)} aria-label={movieTitle} className="w-12 h-16 shrink-0 rounded-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-accent">
                      {moviePoster ? (
                        <img src={moviePoster} alt="" className="w-full h-full object-cover rounded-xs hover:opacity-80" />
                      ) : (
                        <span className="w-full h-full bg-stone-800 rounded-xs flex items-center justify-center text-stone-500"><Film className="w-5 h-5" /></span>
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-heading font-bold uppercase text-light-textPrimary dark:text-dark-textPrimary">
                        <button type="button" onClick={() => onSelectMedia(targetMedia)} className="text-left hover:text-dark-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-accent">
                          {language === 'en'
                            ? (targetMedia.originalTitle || movieTitle).toLocaleUpperCase('en-US')
                            : movieTitle}
                        </button>
                        </h3>

                        {review.isRewatch && (
                          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-dark-accent/10 border border-dark-accent/30 text-dark-accent text-[10px] font-sans font-bold uppercase">
                            <RotateCw className="w-2.5 h-2.5" /> Rewatch
                          </span>
                        )}

                        <span className="text-[10px] font-sans text-light-textSecondary dark:text-dark-textSecondary">
                          • {review.date}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold text-dark-accent">
                        <Star className="w-3.5 h-3.5 fill-dark-accent" />
                        <span>{review.rating}/10</span>
                      </div>

                      <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary leading-relaxed pt-1">
                        {review.text}
                      </p>
                    </div>
                  </div>

                  <div className="self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => onDeleteReviewGlobal(review.id)}
                      className="p-1.5 text-light-textSecondary dark:text-dark-textSecondary hover:text-red-500 transition-colors cursor-pointer"
                      title={t('Видалити відгук')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Кнопка "Показати ще" у профілі */}
            {userReviews.length > visibleReviewsCount && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleReviewsCount((prev) => prev + 10)}
                  className="px-4 py-2 text-xs font-sans font-bold uppercase tracking-wider rounded-xs border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-textPrimary dark:text-dark-textPrimary hover:border-dark-accent transition-colors cursor-pointer"
                >
                  {t('Показати ще')} ({userReviews.length - visibleReviewsCount})
                </button>
              </div>
            )}
          </div>
        )
      )}

      {/* Вкладка Персональні добірки */}
      {activeTab === 'lists' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-sans text-light-textSecondary dark:text-dark-textSecondary">
              {t('Ваші тематичні листи та колекції:')}
            </span>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-bold uppercase bg-dark-accent text-slate-950 rounded-xs hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('Створити список')}</span>
            </button>
          </div>

          {customLists.length === 0 ? (
            <div className="text-center py-10 bg-light-surface dark:bg-dark-surface rounded-md border border-light-border dark:border-dark-border space-y-2">
              <p className="text-xs font-bold uppercase text-light-textPrimary dark:text-dark-textPrimary">
                {t('Немає персональних списків')}
              </p>
              <p className="text-[11px] text-light-textSecondary dark:text-dark-textSecondary">
                {t('Натисніть кнопку вище, щоб створити добірку (наприклад: "Топ 5 нуару").')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {customLists.map((list) => (
                <div
                  key={list.id}
                  className="bg-light-surface dark:bg-dark-surface p-4 rounded-md border border-light-border dark:border-dark-border shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-light-border dark:border-dark-border pb-2">
                    <div>
                      <h3 className="text-sm font-heading font-bold uppercase text-light-textPrimary dark:text-dark-textPrimary">
                        {list.title} <span className="text-dark-accent text-xs">({list.items?.length || 0})</span>
                      </h3>
                      {list.description && (
                        <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary font-sans mt-0.5">
                          {list.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteList(list.id)}
                      className="p-1 text-light-textSecondary dark:text-dark-textSecondary hover:text-red-500 transition-colors cursor-pointer"
                      title={t('Видалити список')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {list.items?.length === 0 ? (
                    <p className="text-[11px] text-light-textSecondary dark:text-dark-textSecondary italic py-2">
                      {t('У цьому списку поки немає фільмів. Додавайте їх зі сторінки будь-якого фільму!')}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {list.items.map((item) => (
                        <div key={item.id} className="relative group">
                          <button type="button" onClick={() => onSelectMedia(item)} aria-label={item.title} className="block w-full rounded-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-accent">
                            <img src={item.poster} alt="" className="w-full aspect-[2/3] object-cover rounded-xs border border-light-border dark:border-dark-border hover:opacity-80" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromList(list.id, item.id)}
                            className="absolute top-1 right-1 p-1 bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-red-600 transition-all cursor-pointer"
                            title={t('Прибрати зі списку')}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Модальне вікно створення списку */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-light-border dark:border-dark-border pb-2">
              <h3 className="text-sm font-heading font-bold uppercase text-light-textPrimary dark:text-dark-textPrimary">
                {t('Створити новий список')}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-light-textSecondary dark:text-dark-textSecondary hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateListSubmit} className="space-y-3">
              <div>
                <label className="text-[10px] font-sans font-bold uppercase text-light-textSecondary dark:text-dark-textSecondary block mb-1">
                  {t('Назва списку *')}
                </label>
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder={t('наприклад: Топ атмосферного нуару')}
                  className="w-full p-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-sans font-bold uppercase text-light-textSecondary dark:text-dark-textSecondary block mb-1">
                  {t("Опис (необов'язково)")}
                </label>
                <textarea
                  rows={2}
                  value={newListDesc}
                  onChange={(e) => setNewListDesc(e.target.value)}
                  placeholder={t('Короткий опис добірки...')}
                  className="w-full p-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 text-xs font-sans font-bold uppercase text-light-textSecondary dark:text-dark-textSecondary hover:underline"
                >
                  {t('Скасувати')}
                </button>
                <button
                  type="submit"
                  disabled={!newListTitle.trim()}
                  className="px-4 py-1.5 text-xs font-sans font-bold uppercase bg-dark-accent text-slate-950 rounded-xs hover:opacity-90 disabled:opacity-50"
                >
                  {t('Створити')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <details className="group rounded-md border border-light-border dark:border-dark-border bg-light-surface/60 dark:bg-dark-surface/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold text-light-textSecondary dark:text-dark-textSecondary marker:hidden [&::-webkit-details-marker]:hidden">
          <span>{t('Резервна копія та дані акаунта')}</span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-light-border dark:border-dark-border px-4 py-4">
          <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary">
            {t('Збережіть свої списки та вподобання або перенесіть їх з іншого пристрою.')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportUserData}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold rounded-xs bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-textPrimary dark:text-dark-textPrimary hover:border-dark-accent transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-dark-accent" />
              <span>{t('Експортувати дані')}</span>
            </button>
            <label className="flex items-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold rounded-xs bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-textPrimary dark:text-dark-textPrimary hover:border-dark-accent transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-dark-accent" />
              <span>{t('Імпортувати дані')}</span>
              <input type="file" accept=".json" onChange={onImportUserData} className="hidden" />
            </label>
          </div>
        </div>
      </details>

    </div>
  );
};
