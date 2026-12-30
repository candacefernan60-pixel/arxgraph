import en from './en';
import fa from './fa';

type TranslationKeys = typeof en; // استفاده از ساختار en به عنوان پایه

type Translations = {
  en: TranslationKeys;
  fa: TranslationKeys;
};

const translations: Translations = {
  en,
  fa,
};

export type LanguageKey = keyof typeof translations;
export default translations;