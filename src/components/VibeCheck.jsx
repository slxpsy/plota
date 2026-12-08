import { useEffect, useState } from 'react';
import { 
  CloudRain, 
  Hourglass, 
  Swords,
  Scale,
  Sparkles, 
  Shuffle,
  BookOpen, 
  Coffee, 
  Users, 
  Sprout,
  Eye, 
  Disc3,
  X 
} from 'lucide-react';
import { MediaCard } from './MediaCard';
import { useLanguage } from '../context/LanguageContext';

// Розширений список вайбчеків та тропів
const VIBECHECK_TAGS = [
  {
    id: 'rainy-lofi',
    label: 'Rainy Night / Lo-Fi',
    icon: CloudRain,
    matchKeyword: 'дощ',
    descriptionUk: 'Спокійна, трохи меланхолійна атмосфера для дощового вечора.',
    descriptionEn: 'A calm, slightly melancholic mood for a rainy evening.'
  },
  {
    id: 'morally-grey',
    label: 'Morally Grey Lead',
    icon: Scale,
    matchKeyword: 'нуар',
    descriptionUk: 'Головний герой робить суперечливі вчинки: він не однозначно добрий чи злий.',
    descriptionEn: 'The main character makes questionable choices and is neither clearly good nor evil.'
  },
  {
    id: 'slow-burn',
    label: 'Slow Burn',
    icon: Hourglass,
    matchKeyword: 'драма',
    descriptionUk: 'Історія розвивається неспішно й поступово нарощує напругу.',
    descriptionEn: 'The story unfolds slowly and gradually builds tension.'
  },
  {
    id: 'mind-games',
    label: 'Mind Games & Duels',
    icon: Swords,
    matchKeyword: 'психологічний',
    descriptionUk: 'Психологічне протистояння, хитрі плани та інтелектуальні двобої.',
    descriptionEn: 'Psychological rivalry, clever plans, and battles of wits.'
  },
  {
    id: 'dark-academia',
    label: 'Dark Academia',
    icon: BookOpen,
    matchKeyword: 'історичний',
    descriptionUk: 'Похмура естетика навчання, книжок, старих будівель і таємниць.',
    descriptionEn: 'A moody world of study, books, old buildings, and secrets.'
  },
  {
    id: 'plot-twist',
    label: 'Mindfuck / Plot Twist',
    icon: Shuffle,
    matchKeyword: 'трилер',
    descriptionUk: 'Неочікувані сюжетні повороти, які змінюють уявлення про історію.',
    descriptionEn: 'Unexpected twists that change how you see the story.'
  },
  {
    id: 'cozy-nostalgia',
    label: 'Cozy & Nostalgic',
    icon: Coffee,
    matchKeyword: 'меланхолія',
    descriptionUk: 'Затишний настрій і теплі спогади, навіть якщо історія трохи сумна.',
    descriptionEn: 'A comforting mood and warm memories, even if the story is a little sad.'
  },
  {
    id: 'found-family',
    label: 'Found Family',
    icon: Users,
    matchKeyword: 'пригоди',
    descriptionUk: 'Герої знаходять близьких людей поза своєю рідною сім’єю.',
    descriptionEn: 'Characters find a sense of family with people they meet along the way.'
  },
  {
    id: 'coming-of-age',
    label: 'Indie / Coming-of-Age',
    icon: Sprout,
    matchKeyword: 'мелодрама',
    descriptionUk: 'Особиста історія про дорослішання, пошук себе та зміни.',
    descriptionEn: 'A personal story about growing up, finding yourself, and changing.'
  },
  {
    id: 'unreliable-narrator',
    label: 'Unreliable Narrator',
    icon: Eye,
    matchKeyword: 'детектив',
    descriptionUk: 'Оповідач може помилятися, приховувати правду або вводити глядача в оману.',
    descriptionEn: 'The storyteller may be mistaken, hide the truth, or mislead the viewer.'
  },
  {
    id: 'synthwave-retro',
    label: 'Neon / 80s Retro',
    icon: Disc3,
    matchKeyword: 'неоновий',
    descriptionUk: 'Неонові кольори, синтезаторна музика й естетика 1980-х.',
    descriptionEn: 'Neon colors, synth music, and a look inspired by the 1980s.'
  }
];

export const VibeCheck = ({ allMedia = [], onSelectMedia }) => {
  const { t, language } = useLanguage();
  const [selectedTag, setSelectedTag] = useState(null);
  const [openInfoId, setOpenInfoId] = useState(null);

  useEffect(() => {
    if (!openInfoId) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!event.target.closest('[data-vibe-help]')) setOpenInfoId(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpenInfoId(null);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [openInfoId]);

  // Настрої призначаються фільмам явно, без випадкових збігів у описі.
  const filteredMedia = selectedTag
    ? allMedia.filter((item) => item.moodCodes?.includes(selectedTag.id))
    : [];

  return (
    <section className="bg-light-surface dark:bg-dark-surface p-4 sm:p-5 rounded-md border border-light-border dark:border-dark-border space-y-4 shadow-xs">
      
      {/* Заголовок Vibecheck */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-light-accentInk dark:text-dark-accent" />
          <h2 className="text-sm font-heading font-bold uppercase tracking-wider text-light-textPrimary dark:text-dark-textPrimary">
            Vibecheck <span className="text-xs text-light-textSecondary dark:text-dark-textSecondary font-sans font-normal border-l border-light-border dark:border-dark-border pl-2 ml-1">{t('фільтри під настрій')}</span>
          </h2>
        </div>

        {selectedTag && (
          <button
            onClick={() => setSelectedTag(null)}
            className="flex items-center gap-1 text-[11px] font-sans font-semibold text-light-textSecondary dark:text-dark-textSecondary hover:text-red-500 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>{t('Скинути Vibecheck')}</span>
          </button>
        )}
      </div>

      {/* Розширений масив чипсів/тегів */}
      <div className="flex flex-wrap gap-2">
        {VIBECHECK_TAGS.map((tag) => {
          const Icon = tag.icon;
          const isSelected = selectedTag?.id === tag.id;

          return (
            <div
              key={tag.id}
              data-selected={isSelected}
              className={`vibe-tag group/vibe relative inline-flex items-center rounded-xs border text-xs font-sans font-medium transition-colors duration-150 ${
                isSelected
                  ? 'bg-light-tint text-light-accentInk border-light-accentInk/20 font-bold dark:bg-dark-accent dark:text-white dark:border-dark-accent'
                  : 'bg-light-bg dark:bg-dark-bg border-light-border dark:border-dark-border text-light-textSecondary dark:text-dark-textSecondary hover:border-dark-accent/70 hover:bg-dark-accent/5 hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedTag(isSelected ? null : tag)}
                aria-pressed={isSelected}
                className="flex items-center gap-1.5 py-1.5 pl-3 pr-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-accent"
              >
                <Icon aria-hidden="true" className={`w-3.5 h-3.5 transition-colors duration-150 ${isSelected ? 'text-current' : 'text-light-textSecondary dark:text-dark-textSecondary group-hover/vibe:text-light-accentInk dark:group-hover/vibe:text-dark-accent'}`} />
                <span>{tag.label}</span>
              </button>
              <button
                type="button"
                data-vibe-help
                aria-label={language === 'en' ? `What does ${tag.label} mean?` : `Що означає ${tag.label}?`}
                aria-describedby={openInfoId === tag.id ? `vibe-help-${tag.id}` : undefined}
                onMouseEnter={() => setOpenInfoId(tag.id)}
                onMouseLeave={() => setOpenInfoId(null)}
                onFocus={() => setOpenInfoId(tag.id)}
                onBlur={() => setOpenInfoId(null)}
                onClick={() => setOpenInfoId(tag.id)}
                className={`mr-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold cursor-help focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-accent ${isSelected ? 'bg-slate-950/15 text-current' : 'bg-light-border/70 dark:bg-white/10 text-light-textSecondary dark:text-dark-textSecondary hover:text-dark-accent'}`}
              >
                ?
              </button>
              {openInfoId === tag.id && (
                <span
                  id={`vibe-help-${tag.id}`}
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 w-56 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-md border border-light-border bg-light-surface px-3 py-2 text-left text-xs font-normal leading-relaxed text-light-textPrimary shadow-xl dark:border-dark-border dark:bg-dark-surface dark:text-dark-textPrimary"
                >
                  {language === 'en' ? tag.descriptionEn : tag.descriptionUk}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Результат Vibecheck */}
      {selectedTag && (
        <div className="pt-3 border-t border-light-border dark:border-dark-border space-y-3">
          <div className="flex items-center justify-between text-xs font-sans text-light-textSecondary dark:text-dark-textSecondary">
            <span>
              {t('Результати Vibecheck для')} <strong className="text-dark-accent">{selectedTag.label}</strong>:
            </span>
            <span>{t('Знайдено:')} {filteredMedia.length}</span>
          </div>

          {filteredMedia.length === 0 ? (
            <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary italic py-2">
              {t('Під цей Vibecheck поки немає відповідних фільмів у каталозі.')}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {filteredMedia.map((media) => (
                <MediaCard key={media.id} media={media} onClick={onSelectMedia} />
              ))}
            </div>
          )}
        </div>
      )}

    </section>
  );
};
