"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Cookies from 'js-cookie';

type Theme = 'dark' | 'light' | 'off-white';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    resolvedTheme: Theme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// v2 key — forces all browsers to forget old 'dark' default
const THEME_KEY = 'careernav-theme-v2';
const DEFAULT_THEME: Theme = 'off-white';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
    const [mounted, setMounted] = useState(false);

    // Initialize theme from localStorage v2 → default (off-white)
    useEffect(() => {
        const saved = localStorage.getItem(THEME_KEY) as Theme | null;
        if (saved === 'dark' || saved === 'light' || saved === 'off-white') {
            setThemeState(saved);
        } else {
            // No saved preference (or old key) → use off-white default
            setThemeState(DEFAULT_THEME);
        }
        setMounted(true);
    }, []);

    // Apply theme to DOM
    useEffect(() => {
        if (!mounted) return;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);

        // Removed fire-and-forget backend call as the endpoint does not exist and causes 404s/CORS errors

    }, [theme, mounted]);

    const setTheme = useCallback((t: Theme) => {
        setThemeState(t);
    }, []);

    const toggleTheme = useCallback(() => {
        setThemeState(prev => prev === 'off-white' ? 'light' : prev === 'light' ? 'dark' : 'off-white');
    }, []);

    // Prevent flash: render children only after mount (theme applied)
    if (!mounted) {
        return (
            <ThemeContext.Provider value={{ theme: DEFAULT_THEME, setTheme, toggleTheme, resolvedTheme: DEFAULT_THEME }}>
                <div style={{ visibility: 'hidden' }}>{children}</div>
            </ThemeContext.Provider>
        );
    }

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, resolvedTheme: theme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
