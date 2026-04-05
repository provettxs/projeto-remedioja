import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import pt from '../locales/pt.json';
import en from '../locales/en.json';
import es from '../locales/es.json';

const idiomaCelular = Localization.getLocales()[0]?.languageCode ?? 'pt';

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    lng: idiomaCelular,
    fallbackLng: 'pt',
    resources: {
      pt: { translation: pt },
      en: { translation: en },
      es: { translation: es },
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
