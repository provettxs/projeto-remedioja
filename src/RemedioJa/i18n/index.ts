import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

// Aplica o idioma salvo pelo usuário assim que disponível
AsyncStorage.getItem('@config_idioma').then((lang) => {
  if (lang && lang !== i18n.language) {
    i18n.changeLanguage(lang);
  }
}).catch(() => {});

export default i18n;
