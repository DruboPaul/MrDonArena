'use client';

import i18n from '@/i18n/config';
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
    const { i18n: i18nInstance } = useTranslation();

    const toggleLanguage = () => {
        const nextLang = i18nInstance.language === 'bn' ? 'en' : 'bn';
        i18nInstance.changeLanguage(nextLang);
    };

    return (
        <button
            onClick={toggleLanguage}
            className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2"
        >
            {i18nInstance.language === 'bn' ? 'English' : 'বাংলা'}
        </button>
    );
}
