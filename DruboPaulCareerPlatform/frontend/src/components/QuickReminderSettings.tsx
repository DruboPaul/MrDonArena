import React, { useState } from 'react';
import { Bell, BellOff, Settings, Shield, X, Check } from 'lucide-react';

interface Props {
    enabled: boolean;
    days: string | null;
    onToggle: (enabled: boolean) => void;
    onDaysChange: (days: string | null) => void;
    label?: string;
}

export default function QuickReminderSettings({ enabled, days, onToggle, onDaysChange, label }: Props) {
    const [isOpen, setIsOpen] = useState(false);

    // Parse days string into array of numbers/strings
    const currentDays = days ? days.split(',').map(d => {
        const n = parseInt(d.trim());
        return isNaN(n) ? d.trim() : n;
    }) : [7, 3, 1, 0]; // Default if null (though backend should handle it)

    const toggleDay = (day: number | string) => {
        let newDays: (number | string)[];
        if (currentDays.includes(day)) {
            newDays = currentDays.filter(d => d !== day);
        } else {
            newDays = [...currentDays, day];
        }
        // Ensure mandatory days are always there if we want to enforce it here too
        // For simplicity, we'll just join and send
        onDaysChange(newDays.join(','));
    };

    const isMandatory = (day: number | string) => [0, 1, 2, 3].includes(day as number);

    return (
        <div className="relative">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onToggle(!enabled)}
                    className={`p-2 rounded-xl transition-all border ${enabled
                            ? 'bg-blue-500/10 border-blue-500/20 text-blue-500 hover:bg-blue-500/20'
                            : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-500 hover:bg-zinc-500/20'
                        }`}
                    title={enabled ? 'Reminders Enabled' : 'Reminders Disabled'}
                >
                    {enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                </button>

                {enabled && (
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider hover:text-[var(--text-primary)] transition-all"
                    >
                        <Settings className="w-3 h-3" />
                        Schedule
                    </button>
                )}

                {label && <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{label}</span>}
            </div>

            {isOpen && (
                <div className="absolute left-0 top-full mt-2 z-[100] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl p-4 w-72 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-secondary)]">Custom Schedule</h4>
                        <button onClick={() => setIsOpen(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 mb-4">
                        {Array.from({ length: 31 }, (_, i) => i).reverse().map((day) => {
                            const isSelected = currentDays.includes(day);
                            const isFixed = isMandatory(day);

                            return (
                                <button
                                    key={day}
                                    onClick={() => isFixed ? null : toggleDay(day)}
                                    className={`aspect-square rounded-lg text-[10px] font-bold transition-all border flex flex-col items-center justify-center gap-0
                                        ${isSelected
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                                            : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-blue-500/50'}
                                        ${isFixed ? 'cursor-default ring-1 ring-blue-500 ring-offset-1 ring-offset-[var(--card-bg)]' : 'cursor-pointer'}
                                    `}
                                >
                                    <span className="text-[11px] leading-none">{day === 0 ? "🔔" : day}</span>
                                    <span className="text-[7px] opacity-60 uppercase">{day === 0 ? "Now" : "D"}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="p-2.5 rounded-lg bg-blue-500/5 border border-blue-500/10">
                        <p className="text-[9px] text-blue-500 leading-relaxed font-medium">
                            <Shield className="w-2.5 h-2.5 inline mr-1" />
                            Highlight indicates mandatory 3, 2, 1, 0 day alerts. Selected days override your global profile settings for this item.
                        </p>
                    </div>

                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-full mt-4 py-2 bg-blue-600 text-white text-[10px] font-extrabold uppercase rounded-lg hover:bg-blue-500 transition-all flex items-center justify-center gap-2"
                    >
                        <Check className="w-3 h-3" /> Done
                    </button>
                </div>
            )}
        </div>
    );
}
