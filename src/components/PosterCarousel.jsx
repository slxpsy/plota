import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Play, Bookmark, Check, Star, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const FEATURED_SLIDES = [
  {
    tmdbId: 807,
    tagUk: 'Культовий трилер',
    tagEn: 'Cult thriller',
    backdrop: 'https://image.tmdb.org/t/p/w1280/iwgl8zlrrfvfWp9k9Paj8lvFEvS.jpg',
  },
  { tmdbId: 153, tagUk: 'Атмосферна історія', tagEn: 'Atmospheric story' },
  {
    tmdbId: 244786,
    tagUk: 'Музична драма',
    tagEn: 'Music drama',
    backdrop: 'https://image.tmdb.org/t/p/w1280/bF8eIIIJJoMZf2mFibAejqEGQcX.jpg',
  },
];

export const PosterCarousel = ({
  allMedia = [],
  watchlist = [],
  onToggleWatchlist,
  onSelectMedia,
}) => {
  const { t, language, movieTitle, movieSynopsis, movieDuration } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [transitioningIndex, setTransitioningIndex] = useState(null);

  const slides = useMemo(
    () =>
      FEATURED_SLIDES.map((featured) => {
        const media = allMedia.find((item) => Number(item.tmdbId) === featured.tmdbId);

        return media ? {
          ...media,
          backdrop: featured.backdrop || media.backdrop,
          tag: language === 'en' ? featured.tagEn : featured.tagUk,
        } : null;
      }).filter(Boolean),
    [allMedia, language]
  );

  const currentSlide = slides[currentIndex] || slides[0];
  const isInWatchlist = watchlist.some((item) => String(item.id) === String(currentSlide?.id));

  const goToSlide = (index) => {
    if (index === currentIndex) return;
    setCurrentIndex(index);
    setTransitioningIndex(index);
    window.setTimeout(() => {
      setTransitioningIndex((activeIndex) => (activeIndex === index ? null : activeIndex));
    }, 220);
  };

  const prevSlide = () => goToSlide(currentIndex === 0 ? slides.length - 1 : currentIndex - 1);

  const nextSlide = () => {
    goToSlide(currentIndex === slides.length - 1 ? 0 : currentIndex + 1);
  };

  if (!currentSlide) return null;

  return (
    <section className="relative isolate w-full overflow-hidden bg-[#090909] text-white">
      <div
        key={currentSlide.id}
        className={`absolute inset-0 hidden bg-cover bg-center md:block ${Number(currentSlide.tmdbId) === 807 ? 'opacity-100' : 'opacity-90'} ${transitioningIndex === currentIndex ? 'carousel-backdrop-enter' : ''}`}
        style={{ backgroundImage: currentSlide.backdrop ? `url("${currentSlide.backdrop}")` : undefined }}
        aria-hidden="true"
      />
      <div
        className={`absolute inset-0 hidden md:block ${Number(currentSlide.tmdbId) === 807
          ? 'bg-[linear-gradient(90deg,rgba(5,5,7,0.72)_0%,rgba(5,5,7,0.6)_35%,rgba(5,5,7,0.22)_75%,rgba(5,5,7,0.1)_100%)]'
          : 'bg-[linear-gradient(90deg,rgba(5,5,7,0.94)_0%,rgba(5,5,7,0.78)_35%,rgba(5,5,7,0.26)_75%,rgba(5,5,7,0.12)_100%)]'}`}
        aria-hidden="true"
      />
      <div className="absolute inset-0 hidden bg-gradient-to-t from-black/75 via-transparent to-black/15 md:block" aria-hidden="true" />

      <div className="relative h-44 overflow-hidden md:hidden" aria-hidden="true">
        <img
          key={currentSlide.id}
          src={currentSlide.backdrop || currentSlide.poster}
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-black/10 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-4 sm:px-6 md:flex md:min-h-[calc(100svh-4rem)] md:flex-col md:justify-center md:pb-28 md:pt-20">
        <div
          key={currentSlide.id}
          className={`${transitioningIndex === currentIndex ? 'carousel-slide-enter' : ''}`}
        >
          <div className="max-w-[760px] space-y-4 md:space-y-5">
            <div className="relative -mt-14 flex items-end gap-4 md:hidden">
              <img
                src={currentSlide.poster || currentSlide.backdrop}
                alt=""
                className="h-36 w-24 shrink-0 rounded-sm border border-white/20 bg-zinc-900 object-cover shadow-xl"
              />
              <div className="min-w-0 pb-1">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-300">{t(currentSlide.tag)}</p>
                <h1 className="break-words text-lg font-extrabold leading-tight text-white sm:text-2xl">
                  {movieTitle(currentSlide)}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-300">
                  {Number(currentSlide.rating) > 0 && <span className="font-semibold text-white">★ {currentSlide.ratingSource} {Number(currentSlide.rating).toFixed(1)}</span>}
                  <span>{currentSlide.year}</span>
                  <span>{movieDuration(currentSlide.duration)}</span>
                </div>
              </div>
            </div>

            <div className="hidden flex-wrap items-center gap-x-3 gap-y-2 text-xs text-zinc-200 sm:text-sm md:flex">
              <span className="border-l-2 border-yellow-400 pl-3 font-bold uppercase tracking-[0.12em] text-white">
                {t(currentSlide.tag)}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-100">
                <Star className="h-3.5 w-3.5 fill-current text-yellow-400" /> {currentSlide.ratingSource} {Number(currentSlide.rating).toFixed(1)}
              </span>
              <span aria-hidden="true">•</span>
              <span>{currentSlide.year}</span>
              <span aria-hidden="true">•</span>
              <span>{movieDuration(currentSlide.duration)}</span>
            </div>

            <div className="hidden md:block">
              <p className="mb-2 text-xs font-medium tracking-wide text-zinc-300 sm:text-sm">
                {currentSlide.genres?.slice(0, 2).map((genre) => t(genre)).join(' · ') || t(currentSlide.tag)}
              </p>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {movieTitle(currentSlide)}
              </h1>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-100 line-clamp-4 sm:text-base sm:leading-7 md:line-clamp-3">
              {movieSynopsis(currentSlide)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveTrailer(currentSlide)}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{t('Трейлер')}</span>
              </button>

              {onToggleWatchlist && (
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(currentSlide)}
                  aria-pressed={isInWatchlist}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-sm px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                    isInWatchlist
                      ? 'bg-white/20'
                      : 'bg-black/20 hover:bg-white/15'
                  }`}
                >
                  {isInWatchlist ? <Check className="h-4 w-4 text-yellow-400" /> : <Bookmark className="h-4 w-4" />}
                  <span>{isInWatchlist ? t('У списку') : t('У список')}</span>
                </button>
              )}
              {onSelectMedia && (
                <button
                  type="button"
                  onClick={() => onSelectMedia(currentSlide)}
                  className="inline-flex min-h-12 items-center rounded-sm px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
                >
                  {t('Детальніше')}
                </button>
              )}
            </div>
          </div>

        </div>

        <div className="mt-5 border-t border-white/15 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:border-0">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex items-center gap-2" aria-label={`${t('Слайд')} ${currentIndex + 1} ${t('із')} ${slides.length}`}>
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`${t('Показати слайд')} ${index + 1}`}
                  aria-current={index === currentIndex ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all ${index === currentIndex ? 'w-9 bg-yellow-400' : 'w-2 bg-white/35 hover:bg-white/60'}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label={t('Попередній фільм')}
                className="rounded-sm bg-black/25 p-2.5 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label={t('Наступний фільм')}
                className="rounded-sm bg-black/25 p-2.5 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeTrailer && createPortal(
        <div
          onClick={() => setActiveTrailer(null)}
          role="presentation"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fadeIn"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${t('Трейлер:')} ${movieTitle(activeTrailer)}`}
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-bold text-white">{movieTitle(activeTrailer)}</h3>
                <span className="font-mono text-xs text-yellow-400">{t('Трейлер')}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTrailer(null)}
                aria-label={t('Закрити трейлер')}
                className="rounded p-1 text-zinc-400 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={activeTrailer.trailerUrl}
                title={`${t('Трейлер:')} ${movieTitle(activeTrailer)}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};
