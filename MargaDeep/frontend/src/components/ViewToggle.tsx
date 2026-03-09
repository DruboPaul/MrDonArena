"use client";

import React, { useEffect, useState } from 'react';
import { LayoutGrid, Table2 } from 'lucide-react';

interface ViewToggleProps {
    storageKey: string;
    onChange: (view: 'card' | 'table') => void;
    defaultView?: 'card' | 'table';
}

export default function ViewToggle({ storageKey, onChange, defaultView = 'card' }: ViewToggleProps) {
    const [view, setView] = useState<'card' | 'table'>(defaultView);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(storageKey) as 'card' | 'table' | null;
        const isMobile = window.innerWidth < 768;
        const initial = isMobile ? 'card' : (saved || defaultView);
        setView(initial as 'card' | 'table');
        onChange(initial as 'card' | 'table');
        setMounted(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const switchView = (newView: 'card' | 'table') => {
        setView(newView);
        localStorage.setItem(storageKey, newView);
        onChange(newView);
    };

    if (!mounted) return null;

    return (
        <div className="flex items-center p-1 gap-0.5 rounded-xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            <button
                onClick={() => switchView('card')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                style={{
                    backgroundColor: view === 'card' ? 'var(--primary)' : 'transparent',
                    color: view === 'card' ? '#fff' : 'var(--text-secondary)',
                    boxShadow: view === 'card' ? 'var(--shadow-md)' : 'none',
                }}
                title="Card View"
            >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
            </button>
            <button
                onClick={() => switchView('table')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                style={{
                    backgroundColor: view === 'table' ? 'var(--primary)' : 'transparent',
                    color: view === 'table' ? '#fff' : 'var(--text-secondary)',
                    boxShadow: view === 'table' ? 'var(--shadow-md)' : 'none',
                }}
                title="Table View"
            >
                <Table2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table</span>
            </button>
        </div>
    );
}
