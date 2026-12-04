import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import en, { type Copy } from './locales/en';
import id from './locales/id';

export const LANGS = ['en', 'id'] as const;
export type Lang = (typeof LANGS)[number];

const copies: Record<Lang, Copy> = { en, id };
const STORAGE_KEY = 'chordcraft-lang';

/** The home page has one URL per language. */
export const homePath = (lang: Lang) => (lang === 'id' ? '/id/' : '/');

function readSaved(): Lang | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' || saved === 'id' ? saved : null;
  } catch {
    return null;
  }
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // private mode or blocked storage: the choice just won't be remembered
  }
}

/** The page's own language wins (/id/ is always Indonesian); otherwise the saved choice, then the browser. */
function startLang(): Lang {
  const fromPage = document.getElementById('root')?.dataset.lang;
  if (fromPage === 'en' || fromPage === 'id') return fromPage;
  return readSaved() ?? (/^id\b/i.test(navigator.language) ? 'id' : 'en');
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, id: { translation: id } },
  lng: startLang(),
  fallbackLng: 'en',
  supportedLngs: LANGS,
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

/**
 * Copy for the current language. `c` is the whole typed copy object, which
 * suits the structured lists on this page; `t` is there for interpolation.
 */
export function useCopy() {
  const { t, i18n: instance } = useTranslation();
  const lang = (instance.resolvedLanguage ?? 'en') as Lang;
  return { c: copies[lang], t, lang, i18n: instance };
}

export default i18n;
