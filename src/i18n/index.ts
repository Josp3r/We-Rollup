import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';

import {storageHelper} from '../storage';
import {STORAGE_KEYS} from '../constants';

import en from './locales/en';
import zh from './locales/zh';

const resources = {
  en: {translation: en},
  zh: {translation: zh},
};

// Get stored language or default to 'zh'
const getStoredLanguage = (): string => {
  return storageHelper.getString(STORAGE_KEYS.LANGUAGE) || 'zh';
};

i18n.use(initReactI18next).init({
  resources,
  lng: getStoredLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

// Function to change language and persist
export const changeLanguage = (lang: 'en' | 'zh'): void => {
  i18n.changeLanguage(lang);
  storageHelper.setString(STORAGE_KEYS.LANGUAGE, lang);
};

export default i18n;
