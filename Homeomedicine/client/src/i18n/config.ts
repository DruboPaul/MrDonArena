import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import commonEn from './locales/en/common.json';
import commonBn from './locales/bn/common.json';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { common: commonEn },
            bn: { common: commonBn },
        },
        lng: 'bn',
        fallbackLng: 'bn',
        defaultNS: 'common',
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;

