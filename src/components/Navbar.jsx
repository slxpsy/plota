import { useEffect, useRef, useState } from 'react';
import { Search, User, LogOut, Dice5, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useLanguage } from '../context/LanguageContext';

const PlotaLogo = () => (
  <span className="inline-flex items-center font-black text-2xl tracking-tight text-light-textPrimary dark:text-dark-textPrimary select-none">
    <span>PL</span>
    <svg
      viewBox="0 0 28 28"
      className="w-[22px] h-[22px] mx-[1px] text-yellow-500 dark:text-yellow-400 transition-transform duration-500 group-hover:rotate-90"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="11.5" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="14" cy="14" r="3" fill="currentColor" />
      <circle cx="14" cy="7.2" r="1.6" fill="currentColor" />
      <circle cx="14" cy="20.8" r="1.6" fill="currentColor" />
      <circle cx="7.2" cy="14" r="1.6" fill="currentColor" />
      <circle cx="20.8" cy="14" r="1.6" fill="currentColor" />
    </svg>
    <span>TA</span>
  </span>
);

export const Navbar = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery,
  user,
  authReady = true,
  onLogout,
  onOpenRoulette,
}) => {
  const { language, toggleLanguage, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const closeOnOutsideClick = (event) => {
      if (!mobileMenuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 w-full bg-light-bg/90 dark:bg-dark-bg/90 backdrop-blur-md border-b border-light-border dark:border-dark-border transition-colors duration-200 z-40">
      <div ref={mobileMenuRef} className="relative mx-auto max-w-6xl px-4 sm:px-6 md:hidden">
        <div className="flex h-14 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => { setCurrentView('home'); setMenuOpen(false); }}
            className="group shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-accent"
            aria-label="Plota — головна"
          >
            <PlotaLogo />
          </button>
          <nav className="flex items-center gap-3 text-xs font-semibold" aria-label={language === 'uk' ? 'Основна навігація' : 'Main navigation'}>
            {['home', 'catalog'].map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => { setCurrentView(view); setMenuOpen(false); }}
                className={`border-b-2 pb-1 pt-1 transition-colors ${currentView === view
                  ? 'border-yellow-400 text-light-textPrimary dark:text-dark-textPrimary'
                  : 'border-transparent text-light-textSecondary dark:text-dark-textSecondary'}`}
              >
                {t(view === 'home' ? 'Головна' : 'Каталог')}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={language === 'uk' ? 'Меню' : 'Menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="relative z-50 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-light-border bg-light-surface text-light-textPrimary dark:border-dark-border dark:bg-dark-surface dark:text-dark-textPrimary"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="absolute right-4 top-14 z-50 w-60 max-w-[calc(100vw-2rem)] rounded-md border border-light-border bg-light-surface p-2 shadow-xl dark:border-dark-border dark:bg-dark-surface sm:right-6">
              <button
                type="button"
                onClick={() => { onOpenRoulette(); setMenuOpen(false); }}
                className="w-full rounded-sm px-3 py-2.5 text-left text-sm font-semibold hover:bg-light-bg dark:hover:bg-dark-bg"
              >
                Movie Hunter
              </button>
              {authReady && (
                <button
                  type="button"
                  onClick={() => { setCurrentView(user ? 'profile' : 'login'); setMenuOpen(false); }}
                  className="w-full rounded-sm px-3 py-2.5 text-left text-sm font-semibold hover:bg-light-bg dark:hover:bg-dark-bg"
                >
                  {user ? user.name : t('Увійти')}
                </button>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => { onLogout(); setMenuOpen(false); }}
                  className="w-full rounded-sm px-3 py-2.5 text-left text-sm hover:bg-light-bg dark:hover:bg-dark-bg"
                >
                  {t('Вийти')}
                </button>
              )}
              <div className="mt-1 flex items-center justify-between gap-2 border-t border-light-border px-3 pt-3 pb-1 dark:border-dark-border">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => { toggleLanguage(); setMenuOpen(false); }}
                  aria-label={language === 'uk' ? 'Switch language to English' : 'Змінити мову на українську'}
                  className="min-w-10 rounded-xs border border-light-border bg-light-bg px-2.5 py-1.5 text-xs font-bold dark:border-dark-border dark:bg-dark-bg"
                >
                  {language === 'uk' ? 'EN' : 'УК'}
                </button>
              </div>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto hidden h-16 items-center justify-between gap-4 px-6 md:flex">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex shrink-0 items-center cursor-pointer group focus:outline-none"
        >
          <PlotaLogo />
        </button>

        <nav className="flex shrink-0 items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className={`relative py-1 transition-colors cursor-pointer ${
              currentView === 'home'
                ? 'text-light-textPrimary dark:text-dark-textPrimary font-semibold'
                : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
            }`}
          >
            {t('Головна')}
            {currentView === 'home' && (
              <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-yellow-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('catalog')}
            className={`relative py-1 transition-colors cursor-pointer ${
              currentView === 'catalog'
                ? 'text-light-textPrimary dark:text-dark-textPrimary font-semibold'
                : 'text-light-textSecondary dark:text-dark-textSecondary hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
            }`}
          >
            {t('Каталог')}
            {currentView === 'catalog' && (
              <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-yellow-400" />
            )}
          </button>
        </nav>

        <div className="relative flex-1 max-w-xs hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-light-textSecondary dark:text-dark-textSecondary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (currentView !== 'catalog') setCurrentView('catalog');
            }}
            placeholder={t('Пошук фільму...')}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md
                       bg-light-surface dark:bg-dark-surface
                       border border-light-border dark:border-dark-border
                       text-light-textPrimary dark:text-dark-textPrimary placeholder-light-textSecondary dark:placeholder-dark-textSecondary
                       focus:outline-none focus:border-yellow-400 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenRoulette}
            title={t('Випадковий фільм')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md
                       border border-light-border dark:border-dark-border
                       bg-light-surface dark:bg-dark-surface
                       text-light-textPrimary dark:text-dark-textPrimary
                       hover:border-yellow-400 transition-colors cursor-pointer"
          >
            <Dice5 className="w-3.5 h-3.5 text-yellow-500 dark:text-yellow-400 shrink-0" />
            <span className="hidden sm:inline">Movie Hunter</span>
          </button>

          {!authReady ? <span className="w-20" aria-hidden="true" /> : user ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentView('profile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  currentView === 'profile'
                    ? 'bg-yellow-400 text-zinc-950 border-yellow-400'
                    : 'bg-light-surface dark:bg-dark-surface border-light-border dark:border-dark-border text-light-textPrimary dark:text-dark-textPrimary hover:border-yellow-400'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{user.name}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                title={t('Вийти')}
                className="p-1.5 text-light-textSecondary dark:text-dark-textSecondary hover:text-red-500 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-yellow-400 text-zinc-950 hover:bg-yellow-300 transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t('Увійти')}</span>
            </button>
          )}

          <ThemeToggle />
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'uk' ? 'Switch language to English' : 'Змінити мову на українську'}
            title={language === 'uk' ? 'Switch language to English' : 'Змінити мову на українську'}
            className="min-w-10 px-2.5 py-1.5 text-xs font-bold rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-textPrimary dark:text-dark-textPrimary hover:border-yellow-400 transition-colors cursor-pointer"
          >
            {language === 'uk' ? 'EN' : 'УК'}
          </button>
        </div>
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pb-3 sm:px-6 md:hidden">
        <Search className="absolute left-7 top-2.5 w-3.5 h-3.5 text-light-textSecondary dark:text-dark-textSecondary sm:left-9" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            if (currentView !== 'catalog') setCurrentView('catalog');
          }}
          placeholder={t('Пошук фільму...')}
          aria-label={t('Пошук фільму...')}
          className="w-full rounded-md border border-light-border bg-light-surface py-2 pl-9 pr-3 text-xs text-light-textPrimary placeholder-light-textSecondary focus:border-yellow-400 focus:outline-none dark:border-dark-border dark:bg-dark-surface dark:text-dark-textPrimary dark:placeholder-dark-textSecondary"
        />
      </div>
    </header>
  );
};
