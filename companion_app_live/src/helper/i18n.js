import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import en from '../locales/en.json';
import hi from '../locales/hi.json';

const resources = {
    en: { translation: en },
    hi: { translation: hi },
};

const languageDetector = {
    type: 'languageDetector',
    async: true,
    detect: (callback) => {
        const bestLanguage = RNLocalize.findBestLanguageTag(Object.keys(resources));
        console.log(bestLanguage);

        callback(bestLanguage?.languageTag || 'en');
    },
    init: () => { },
    cacheUserLanguage: () => { },
};

i18n
    .use(languageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'hi',
        interpolation: {
            escapeValue: false, // React already does escaping
        },
    });

export default i18n;
