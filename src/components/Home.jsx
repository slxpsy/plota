import { PosterCarousel } from './PosterCarousel';
import { MediaCard } from './MediaCard';
import { VibeCheck } from './VibeCheck';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Home = ({
  onGoToCatalog,
  trendingMedia,
  onSelectMedia,
  watchlist = [],
  onToggleWatchlist,
}) => {
  const { t } = useLanguage();
  const popularMedia = [...trendingMedia].sort((a, b) => b.rating - a.rating).slice(0, 12);
  const winterMedia = trendingMedia
    .filter((item) => item.moodCodes?.includes('winter-holidays'))
    .sort((a, b) => b.rating - a.rating);
  return (
    <div className="w-full font-sans">
      <PosterCarousel
        allMedia={trendingMedia}
        watchlist={watchlist}
        onToggleWatchlist={onToggleWatchlist}
        onSelectMedia={onSelectMedia}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-8 space-y-6">
        <VibeCheck allMedia={trendingMedia} onSelectMedia={onSelectMedia} />

        {winterMedia.length > 0 && (
          <section className="border-t border-light-border dark:border-dark-border pt-7 space-y-4" aria-labelledby="winter-collection-title">
            <div className="max-w-2xl">
              <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-dark-accent">
                {t('Новорічна добірка')}
              </p>
              <h2 id="winter-collection-title" className="text-xl sm:text-2xl font-bold text-light-textPrimary dark:text-dark-textPrimary">
                {t('Фільми для зимових вечорів')}
              </h2>
              <p className="mt-1 text-sm text-light-textSecondary dark:text-dark-textSecondary">
                {t('Затишні історії, пригоди та святковий настрій — обрані редакцією Plota.')}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {winterMedia.map((item) => (
                <MediaCard key={item.id} media={item} onClick={onSelectMedia} />
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-light-textPrimary dark:text-dark-textPrimary">
                {t('Популярне в каталозі')}
              </h2>
              <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary mt-0.5">
                {t('Стрічки з найвищими оцінками глядачів')}
              </p>
            </div>

            <button
              type="button"
              onClick={onGoToCatalog}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-600 dark:text-yellow-400 hover:underline cursor-pointer"
            >
              <span>{t('Увесь каталог')} ({trendingMedia.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {popularMedia.map((item) => (
              <MediaCard key={item.id} media={item} onClick={onSelectMedia} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
