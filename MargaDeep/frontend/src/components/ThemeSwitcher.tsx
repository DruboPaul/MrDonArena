"use client";

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Moon, Sun } from 'lucide-react';

/**
 * Compact theme toggle button for navigation headers.
 * Shows Sun icon in dark mode (to switch to light) and Moon icon in light mode (to switch to dark).
 */
export default function ThemeSwitcher() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="relative p-2 rounded-xl border transition-all duration-200 hover:scale-105"
            style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
            }}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            <div className="relative w-5 h-5">
                {/* Sun icon — visible in dark mode */}
                <Sun
                    className={`w-5 h-5 absolute inset-0 transition-all duration-200 ${theme === 'dark'
                            ? 'opacity-100 rotate-0 scale-100 text-amber-400'
                            : 'opacity-0 rotate-90 scale-0'
                        }`}
                />
                {/* Moon icon — visible in light mode */}
                <Moon
                    className={`w-5 h-5 absolute inset-0 transition-all duration-200 ${theme === 'light'
                            ? 'opacity-100 rotate-0 scale-100 text-blue-500'
                            : 'opacity-0 -rotate-90 scale-0'
                        }`}
                />
            </div>
        </button>
    );
}
