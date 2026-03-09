"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Cookies from 'js-cookie';

type Theme = 'dark' | 'light';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    resolvedTheme: Theme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): Theme {
    if (typeof window === 'undefined') return 'dark';
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('dark');
    const [mounted, setMounted] = useState(false);

    // Initialize theme from: localStorage → system preference → dark
    useEffect(() => {
        const saved = localStorage.getItem('careernav-theme') as Theme | null;
        if (saved === 'dark' || saved === 'light') {
            setThemeState(saved);
        } else {
            setThemeState(getSystemTheme());
        }
        setMounted(true);
    }, []);

    // Listen for system preference changes
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: light)');
        const handler = (e: MediaQueryListEvent) => {
            // Only auto-follow system if no explicit user preference
            const saved = localStorage.getItem('careernav-theme');
            if (!saved) {
                setThemeState(e.matches ? 'light' : 'dark');
            }
        };
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, []);

    // Apply theme to DOM
    useEffect(() => {
        if (!mounted) return;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('careernav-theme', theme);

        // Also try to persist to backend user settings (fire-and-forget)
        const token = Cookies.get('token');
        if (token) {
            const API = 'https://laudable-clarity-production.up.railway.app/api/v1';
            fetch(`${API}/users/me/settings`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ theme_preference: theme }),
            }).catch(() => { }); // Silently fail — localStorage is fallback
        }
    }, [theme, mounted]);

    const setTheme = useCallback((t: Theme) => {
        setThemeState(t);
    }, []);

    const toggleTheme = useCallback(() => {
        setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
    }, []);

    // Prevent flash: render children only after mount (theme applied)
    if (!mounted) {
        return (
            <ThemeContext.Provider value={{ theme: 'dark', setTheme, toggleTheme, resolvedTheme: 'dark' }}>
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
