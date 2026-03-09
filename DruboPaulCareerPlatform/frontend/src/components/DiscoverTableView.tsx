"use client";

import React, { useState, useMemo } from 'react';
import {
    ArrowUpDown, ArrowUp, ArrowDown, Shield,
    Bookmark, BookmarkCheck, ExternalLink, ArrowRight,
    Heart, DollarSign, Download, Columns3, Lock,
    TrendingUp, Globe, GraduationCap,
} from 'lucide-react';
import {
    daysUntil, getUrgencyLevel, urgencyColors,
    formatDaysLeft, fundingStyles, isTrending,
    isProTier, isPremiumTier,
} from '@/lib/deadline';

interface Opportunity {
    id: number;
    title: string;
    university_name: string;
    country: string;
    department?: string;
    degree_type: string;
    funding_type: string;
    stipend_min?: number;
    stipend_max?: number;
    tuition_covered: boolean;
    health_insurance: boolean;
    deadline?: string;
    start_term?: string;
    contact_person?: string;
    contact_email?: string;
    application_link?: string;
    description?: string;
    is_verified: boolean;
    views_count: number;
    saves_count: number;
    created_at: string;
}

interface Props {
    opportunities: Opportunity[];
    savedIds: Set<number>;
    onSave: (id: number) => void;
    onConvert: (id: number) => void;
    userTier?: string;
}

type SortField = 'university_name' | 'country' | 'degree_type' | 'funding_type' | 'deadline' | 'saves_count';

const ALL_COLUMNS = [
    { key: 'university_name', label: 'University', default: true },
    { key: 'country', label: 'Country', default: true },
    { key: 'degree_type', label: 'Degree', default: true },
    { key: 'funding_type', label: 'Funding', default: true },
    { key: 'stipend', label: 'Stipend', default: true },
    { key: 'deadline', label: 'Deadline', default: true },
    { key: 'days_left', label: 'Days Left', default: true },
    { key: 'verified', label: 'Verified', default: true },
    { key: 'saves_count', label: 'Saves', default: true },
    { key: 'actions', label: 'Actions', default: true },
] as const;

export default function DiscoverTableView({ opportunities, savedIds, onSave, onConvert, userTier = 'Free' }: Props) {
    const [sortField, setSortField] = useState<SortField>('deadline');
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [showColumnPicker, setShowColumnPicker] = useState(false);
    const [visibleCols, setVisibleCols] = useState<Set<string>>(
        new Set(ALL_COLUMNS.filter(c => c.default).map(c => c.key))
    );

    const isPro = isProTier(userTier);
    const isPremium = isPremiumTier(userTier);

    const handleSort = (field: SortField) => {
        if (sortField === field) setSortAsc(!sortAsc);
        else { setSortField(field); setSortAsc(true); }
    };

    const sorted = useMemo(() => {
        return [...opportunities].sort((a, b) => {
            let valA: any, valB: any;
            switch (sortField) {
                case 'deadline': valA = daysUntil(a.deadline) ?? 9999; valB = daysUntil(b.deadline) ?? 9999; break;
                case 'saves_count': valA = a.saves_count; valB = b.saves_count; break;
                case 'university_name': valA = a.university_name.toLowerCase(); valB = b.university_name.toLowerCase(); break;
                case 'country': valA = a.country.toLowerCase(); valB = b.country.toLowerCase(); break;
                case 'degree_type': valA = a.degree_type; valB = b.degree_type; break;
                case 'funding_type': valA = a.funding_type; valB = b.funding_type; break;
                default: valA = a.title; valB = b.title;
            }
            if (valA < valB) return sortAsc ? -1 : 1;
            if (valA > valB) return sortAsc ? 1 : -1;
            return 0;
        });
    }, [opportunities, sortField, sortAsc]);

    const toggleSelect = (id: number) => {
        setSelectedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    };
    const toggleSelectAll = () => {
        selectedIds.size === sorted.length ? setSelectedIds(new Set()) : setSelectedIds(new Set(sorted.map(o => o.id)));
    };
    const handleBulkSave = () => {
        selectedIds.forEach(id => { if (!savedIds.has(id)) onSave(id); });
        setSelectedIds(new Set());
    };
    const exportCSV = () => {
        const headers = ['Title', 'University', 'Country', 'Degree', 'Funding', 'Deadline', 'Days Left', 'Verified', 'Saves', 'Link'];
        const rows = sorted.map(o => [o.title, o.university_name, o.country, o.degree_type, o.funding_type, o.deadline || '', String(daysUntil(o.deadline) ?? ''), o.is_verified ? 'Yes' : 'No', String(o.saves_count), o.application_link || '']);
        const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'opportunities.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
        return sortAsc ? <ArrowUp className="w-3 h-3" style={{ color: 'var(--primary)' }} /> : <ArrowDown className="w-3 h-3" style={{ color: 'var(--primary)' }} />;
    };

    const isCol = (key: string) => visibleCols.has(key);

    // Shared styles via CSS vars
    const thBtnClass = "flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider";

    return (
        <div className="space-y-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                    {isPremium && selectedIds.size > 0 && (
                        <button onClick={handleBulkSave} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-all" style={{ backgroundColor: 'var(--primary)' }}>
                            <Bookmark className="w-3.5 h-3.5" /> Save {selectedIds.size} selected
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <button
                            onClick={() => { if (isPro) setShowColumnPicker(!showColumnPicker); }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all"
                            style={{
                                backgroundColor: 'var(--card-bg)',
                                border: '1px solid var(--border-color)',
                                color: isPro ? 'var(--text-secondary)' : 'var(--text-secondary)',
                                cursor: isPro ? 'pointer' : 'not-allowed',
                            }}
                            title={isPro ? 'Toggle columns' : 'Pro feature'}
                        >
                            {!isPro && <Lock className="w-3 h-3" />}
                            <Columns3 className="w-3.5 h-3.5" /> Columns
                        </button>
                        {showColumnPicker && isPro && (
                            <div className="absolute right-0 top-full mt-1 rounded-xl p-3 z-50 min-w-[180px]" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)' }}>
                                {ALL_COLUMNS.filter(c => c.key !== 'actions').map(col => (
                                    <label key={col.key} className="flex items-center gap-2 py-1.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                                        <input type="checkbox" checked={visibleCols.has(col.key)} onChange={() => { setVisibleCols(prev => { const s = new Set(prev); s.has(col.key) ? s.delete(col.key) : s.add(col.key); return s; }); }} />
                                        {col.label}
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => isPro && exportCSV()}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all"
                        style={{
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border-color)',
                            color: isPro ? 'var(--text-secondary)' : 'var(--text-secondary)',
                            cursor: isPro ? 'pointer' : 'not-allowed',
                        }}
                        title={isPro ? 'Export CSV' : 'Pro feature'}
                    >
                        {!isPro && <Lock className="w-3 h-3" />}
                        <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead className="sticky top-0 z-10">
                            <tr style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                                <th className="px-4 py-3 text-left w-10 sticky left-0 z-20" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                                    {isPremium ? (
                                        <input type="checkbox" checked={selectedIds.size === sorted.length && sorted.length > 0} onChange={toggleSelectAll} />
                                    ) : (
                                        <Lock className="w-3 h-3" style={{ color: 'var(--text-secondary)' }} />
                                    )}
                                </th>
                                {isCol('university_name') && (
                                    <th className="px-4 py-3 text-left sticky left-10 z-20 min-w-[200px]" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                                        <button onClick={() => handleSort('university_name')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>University <SortIcon field="university_name" /></button>
                                    </th>
                                )}
                                {isCol('country') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('country')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Country <SortIcon field="country" /></button></th>}
                                {isCol('degree_type') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('degree_type')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Degree <SortIcon field="degree_type" /></button></th>}
                                {isCol('funding_type') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('funding_type')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Funding <SortIcon field="funding_type" /></button></th>}
                                {isCol('stipend') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Stipend</span></th>}
                                {isCol('deadline') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('deadline')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Deadline <SortIcon field="deadline" /></button></th>}
                                {isCol('days_left') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Days Left</span></th>}
                                {isCol('verified') && <th className="px-4 py-3 text-center"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Verified</span></th>}
                                {isCol('saves_count') && <th className="px-4 py-3 text-center"><button onClick={() => handleSort('saves_count')} className={`${thBtnClass} mx-auto`} style={{ color: 'var(--text-secondary)' }}>Saves <SortIcon field="saves_count" /></button></th>}
                                <th className="px-4 py-3 text-right"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {sorted.map((opp) => {
                                const days = daysUntil(opp.deadline);
                                const isRolling = opp.deadline?.toLowerCase().includes('rolling');
                                const level = getUrgencyLevel(days, isRolling);
                                const colors = urgencyColors[level];
                                const isSaved = savedIds.has(opp.id);
                                const trending = isTrending(opp.saves_count);
                                const isSelected = selectedIds.has(opp.id);
                                const fStyle = fundingStyles[opp.funding_type] || fundingStyles['Unknown'];

                                return (
                                    <tr
                                        key={opp.id}
                                        className="transition-colors"
                                        style={{
                                            borderBottom: '1px solid var(--border-color)',
                                            backgroundColor: isSelected ? 'var(--primary-soft)' : level === 'critical' ? 'var(--badge-critical-bg)' : 'transparent',
                                        }}
                                    >
                                        <td className="px-4 py-3 sticky left-0 z-10" style={{ backgroundColor: 'var(--card-bg)' }}>
                                            {isPremium ? <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(opp.id)} /> : <span className="block w-4" />}
                                        </td>
                                        {isCol('university_name') && (
                                            <td className="px-4 py-3 sticky left-10 z-10" style={{ backgroundColor: 'var(--card-bg)' }}>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <p className="font-bold text-sm truncate max-w-[220px]">{opp.title}</p>
                                                        {trending && <TrendingUp className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--badge-urgent-text)' }} />}
                                                    </div>
                                                    <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{opp.university_name}</p>
                                                </div>
                                            </td>
                                        )}
                                        {isCol('country') && <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}><span className="flex items-center gap-1"><Globe className="w-3 h-3" />{opp.country}</span></td>}
                                        {isCol('degree_type') && <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}><span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{opp.degree_type}</span></td>}
                                        {isCol('funding_type') && <td className="px-4 py-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fStyle}`}>{opp.funding_type}</span></td>}
                                        {isCol('stipend') && (
                                            <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--badge-safe-text)' }}>
                                                {opp.stipend_min || opp.stipend_max ? (
                                                    <span className="flex items-center gap-0.5">
                                                        <DollarSign className="w-3 h-3" />
                                                        {opp.stipend_min && opp.stipend_max ? `${(opp.stipend_min / 1000).toFixed(0)}k–${(opp.stipend_max / 1000).toFixed(0)}k` : opp.stipend_max ? `≤${(opp.stipend_max / 1000).toFixed(0)}k` : `≥${((opp.stipend_min || 0) / 1000).toFixed(0)}k`}
                                                    </span>
                                                ) : <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                                            </td>
                                        )}
                                        {isCol('deadline') && <td className="px-4 py-3 text-sm font-mono whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{opp.deadline || '—'}</td>}
                                        {isCol('days_left') && (
                                            <td className="px-4 py-3">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border} whitespace-nowrap`}>
                                                    {level === 'critical' && '🔥 '}{formatDaysLeft(days, isRolling)}
                                                </span>
                                            </td>
                                        )}
                                        {isCol('verified') && <td className="px-4 py-3 text-center">{opp.is_verified ? <Shield className="w-4 h-4 mx-auto" style={{ color: 'var(--badge-verified-text)' }} /> : <span style={{ color: 'var(--text-secondary)' }}>—</span>}</td>}
                                        {isCol('saves_count') && <td className="px-4 py-3 text-center text-sm" style={{ color: 'var(--text-secondary)' }}><span className="flex items-center justify-center gap-1"><Heart className="w-3 h-3" /> {opp.saves_count}</span></td>}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => onSave(opp.id)}
                                                    className="p-1.5 rounded-lg transition-all"
                                                    style={{ backgroundColor: isSaved ? 'var(--primary-soft)' : 'var(--bg-tertiary)', color: isSaved ? 'var(--primary)' : 'var(--text-secondary)' }}
                                                    title={isSaved ? 'Unsave' : 'Save'}
                                                >
                                                    {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                                                </button>
                                                <button onClick={() => onConvert(opp.id)} className="text-white px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all" style={{ backgroundColor: 'var(--primary)' }}>
                                                    Apply <ArrowRight className="w-3 h-3" />
                                                </button>
                                                {opp.application_link && (
                                                    <a href={opp.application_link} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg transition-all" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} title="External link">
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-3 text-xs flex justify-between items-center" style={{ color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)' }}>
                    <span>{selectedIds.size > 0 ? `${selectedIds.size} selected of ${sorted.length}` : `${sorted.length} opportunities`}</span>
                    <span>Sorted by {sortField.replace('_', ' ')} {sortAsc ? '↑' : '↓'}</span>
                </div>
            </div>
        </div>
    );
}
