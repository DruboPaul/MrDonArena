"use client";

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Moon, Sun, CloudSun } from 'lucide-react';

/**
 * Compact theme toggle button for navigation headers.
 * Cycles through Dark -> White -> Off-White.
 */
export default function ThemeSwitcher() {
    const { theme, toggleTheme } = useTheme();

    const getTooltipText = () => {
        if (theme === 'dark') return 'Switch to White Mode';
        if (theme === 'light') return 'Switch to Off-White Mode';
        return 'Switch to Dark Mode';
    };

    return (
        <button
            onClick={toggleTheme}
            className="relative p-2 rounded-xl border transition-all duration-200 hover:scale-105"
            style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
            }}
            title={getTooltipText()}
            aria-label={getTooltipText()}
        >
            <div className="relative w-5 h-5">
                {/* Sun icon — visible in dark mode (switching to light) */}
                <Sun
                    className={`w-5 h-5 absolute inset-0 transition-all duration-200 ${theme === 'dark'
                        ? 'opacity-100 rotate-0 scale-100 text-amber-400'
                        : 'opacity-0 rotate-90 scale-0'
                        }`}
                />
                {/* CloudSun icon — visible in light mode (switching to off-white) */}
                <CloudSun
                    className={`w-5 h-5 absolute inset-0 transition-all duration-200 ${theme === 'light'
                        ? 'opacity-100 rotate-0 scale-100 text-[var(--text-secondary)]'
                        : 'opacity-0 rotate-90 scale-0'
                        }`}
                />
                {/* Moon icon — visible in off-white mode (switching to dark) */}
                <Moon
                    className={`w-5 h-5 absolute inset-0 transition-all duration-200 ${theme === 'off-white'
                        ? 'opacity-100 rotate-0 scale-100 text-blue-500'
                        : 'opacity-0 -rotate-90 scale-0'
                        }`}
                />
            </div>
        </button>
    );
}
