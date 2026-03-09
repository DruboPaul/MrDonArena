'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Globe } from 'lucide-react';
import { countries } from '../lib/countries';

interface Props {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function CountryAutocomplete({ value, onChange, placeholder = "Select Country", className = "" }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState(value || '');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setInputValue(value || '');
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInputValue(val);
        onChange(val);

        if (val.trim().length > 0) {
            const filtered = countries.filter(c =>
                c.toLowerCase().includes(val.toLowerCase())
            );
            setSuggestions(filtered);
            setIsOpen(filtered.length > 0);
        } else {
            setSuggestions(countries);
            setIsOpen(true);
        }
    };

    const selectSuggestion = (country: string) => {
        setInputValue(country);
        onChange(country);
        setIsOpen(false);
    };

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            <div className="relative">
                <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" style={{ color: 'var(--text-secondary)' }} />
                <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={() => {
                        if (inputValue.trim().length > 0) {
                            const filtered = countries.filter(c =>
                                c.toLowerCase().includes(inputValue.toLowerCase())
                            );
                            setSuggestions(filtered);
                            setIsOpen(filtered.length > 0);
                        } else {
                            setSuggestions(countries);
                            setIsOpen(true);
                        }
                    }}
                    placeholder={placeholder}
                    className="w-full rounded-xl py-2 pl-8 pr-3 text-sm transition-all focus:ring-2 focus:ring-primary outline-none"
                    style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
            </div>

            {isOpen && suggestions.length > 0 && (
                <div
                    className="absolute z-50 w-full mt-1.5 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                    style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}
                >
                    {suggestions.map((country, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => selectSuggestion(country)}
                            className="w-full px-3 py-2 text-left text-sm transition-colors last:border-0 hover:-translate-y-0.5"
                            style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                            onMouseOver={(e) => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.backgroundColor = 'var(--primary-soft)'; }}
                            onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                        >
                            {country}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
