"use client";

import React, { useState, useMemo } from 'react';
import {
    Calendar as CalendarIcon, Link as LinkIcon, ExternalLink, GraduationCap,
    MapPin, AlertCircle, FileText, User, Microscope, Mail,
    Clock, Sparkles, Flag, AlertTriangle, ArrowUp, ArrowDown, ArrowUpDown, Lock, Columns3, Download,
    ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Trash, Search
} from 'lucide-react';
import DocumentManager from './DocumentManager';
import CountryAutocomplete from './CountryAutocomplete';
import ApplicationExpandedView from './ApplicationExpandedView';
import ProfessorManagerModal from './ProfessorManagerModal';
import {
    daysUntil, getUrgencyLevel, urgencyColors,
    formatDaysLeft, statusStyles, priorityStyles,
    priorityOrder, isProTier, isPremiumTier,
} from '@/lib/deadline';

interface ApplicationData {
    id: number;
    title: string;
    category: string;
    status: string;
    deadline: string | null;
    priority: string;
    funding_info: string | null;
    ai_fit_score: number | null;
    source_link: string | null;
    description: string | null;
    feedback: string | null;
    interview_date: string | null;
    university_id?: number;
    supervisor_id?: number;
    application_type?: string;
    country?: string;
    phd_topic?: string;
    email_deadline?: string;
    supervisor?: {
        name: string;
        email?: string;
        university?: string;
        research_interests?: string;
        lab_website?: string;
    };
    completion_pct?: number;
    sop_draft?: string;
    cover_letter_draft?: string;
    eoi_draft?: string;
    reminders_enabled?: boolean;
    reminder_days?: string | null;
}

interface Props {
    applications: ApplicationData[];
    onRefresh?: () => void;
    onStatusUpdate?: (id: number, status: string) => void;
    onUpdate?: (id: number, field: string, value: any) => void;
    onDelete?: (ids: number[]) => void;
    userTier?: string;
}

const PAGE_SIZE = 20;

const ALL_COLUMNS = [
    { key: 'title', label: 'University', default: true },
    { key: 'category', label: 'Category', default: true },
    { key: 'country', label: 'Country', default: true },
    { key: 'deadline', label: 'Deadline', default: true },
    { key: 'days_left', label: 'Days Left', default: true },
    { key: 'supervisor', label: 'Professor', default: true },
    { key: 'status', label: 'Status', default: true },
    { key: 'priority', label: 'Priority', default: true },
    { key: 'funding', label: 'Funding', default: false },
    { key: 'ai_score', label: 'AI Score', default: false },
    { key: 'actions', label: 'Details', default: true },
] as const;

type SortField = 'title' | 'deadline' | 'priority' | 'status' | 'ai_score';

export default function ApplicationsTable({ applications, onRefresh, onStatusUpdate, onUpdate, onDelete, userTier = 'Free' }: Props) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [editingCell, setEditingCell] = useState<{ id: number, field: string } | null>(null);
    const [editingProfessorAppId, setEditingProfessorAppId] = useState<number | null>(null);
    const [sortField, setSortField] = useState<SortField>('deadline');
    const [sortAsc, setSortAsc] = useState(true);
    const [page, setPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [showColumnPicker, setShowColumnPicker] = useState(false);
    const [visibleCols, setVisibleCols] = useState<Set<string>>(
        new Set(ALL_COLUMNS.filter(c => c.default).map(c => c.key))
    );
    const [bulkStatus, setBulkStatus] = useState('');

    const isPro = isProTier(userTier);
    const isPremium = isPremiumTier(userTier);

    const handleSort = (field: SortField) => {
        if (sortField === field) setSortAsc(!sortAsc);
        else { setSortField(field); setSortAsc(true); }
    };

    const sortedApps = useMemo(() => {
        return [...applications].sort((a, b) => {
            let valA: any, valB: any;
            switch (sortField) {
                case 'deadline': valA = daysUntil(a.deadline) ?? 9999; valB = daysUntil(b.deadline) ?? 9999; break;
                case 'priority': valA = priorityOrder[a.priority] ?? 1; valB = priorityOrder[b.priority] ?? 1; break;
                case 'title': valA = a.title.toLowerCase(); valB = b.title.toLowerCase(); break;
                case 'status': valA = a.status; valB = b.status; break;
                case 'ai_score': valA = a.ai_fit_score ?? 0; valB = b.ai_fit_score ?? 0; break;
                default: valA = a.title; valB = b.title;
            }
            if (valA < valB) return sortAsc ? -1 : 1;
            if (valA > valB) return sortAsc ? 1 : -1;
            return 0;
        });
    }, [applications, sortField, sortAsc]);

    const totalPages = Math.ceil(sortedApps.length / PAGE_SIZE);
    const paginatedApps = sortedApps.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const toggleSelect = (id: number) => {
        setSelectedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    };
    const toggleSelectAll = () => {
        selectedIds.size === paginatedApps.length ? setSelectedIds(new Set()) : setSelectedIds(new Set(paginatedApps.map(a => a.id)));
    };
    const handleBulkStatusUpdate = () => {
        if (!bulkStatus || selectedIds.size === 0) return;
        selectedIds.forEach(id => onStatusUpdate?.(id, bulkStatus));
        setSelectedIds(new Set());
        setBulkStatus('');
    };

    const handleCellUpdate = (id: number, field: string, value: any) => {
        onUpdate?.(id, field, value);
        setEditingCell(null);
    };

    const exportCSV = () => {
        const headers = ['Title', 'Category', 'Country', 'Professor', 'Status', 'Priority', 'Deadline', 'Days Left', 'Funding', 'AI Score'];
        const rows = sortedApps.map(a => [a.title, a.category, a.country || '', a.supervisor?.name || '', a.status, a.priority, a.deadline || '', String(daysUntil(a.deadline) ?? ''), a.funding_info || '', String(a.ai_fit_score ?? '')]);
        const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'applications.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
        return sortAsc ? <ArrowUp className="w-3 h-3" style={{ color: 'var(--primary)' }} /> : <ArrowDown className="w-3 h-3" style={{ color: 'var(--primary)' }} />;
    };

    const isCol = (key: string) => visibleCols.has(key);
    const thBtnClass = "flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider";

    if (applications.length === 0) {
        return (
            <div className="text-center py-16 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px dashed var(--border-color)' }}>
                <GraduationCap className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-secondary)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-secondary)' }}>No Applications Yet</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Start your PhD journey by adding your first application.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                    {isPremium && selectedIds.size > 0 && (
                        <div className="flex items-center gap-2">
                            <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)} className="px-2 py-1.5 rounded-lg text-xs theme-input">
                                <option value="">Bulk Status...</option>
                                <option>Drafting</option><option>Applied</option><option>Under Review</option><option>Interview</option><option>Accepted</option><option>Rejected</option><option>Withdrawn</option>
                            </select>
                            <button onClick={handleBulkStatusUpdate} disabled={!bulkStatus} className="px-3 py-1.5 text-xs font-bold text-white rounded-lg disabled:opacity-40 transition-all" style={{ backgroundColor: 'var(--primary)' }}>
                                Update {selectedIds.size}
                            </button>
                            <button
                                onClick={() => { onDelete?.(Array.from(selectedIds)); setSelectedIds(new Set()); }}
                                className="px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-all"
                                style={{ backgroundColor: 'var(--badge-critical-border)' }}
                            >
                                <Trash className="w-3.5 h-3.5 mr-1 inline-block" /> Delete Selected
                            </button>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <button onClick={() => { if (isPro) setShowColumnPicker(!showColumnPicker); }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all"
                            style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: isPro ? 'var(--text-secondary)' : 'var(--text-secondary)', cursor: isPro ? 'pointer' : 'not-allowed' }}
                            title={isPro ? 'Toggle columns' : 'Pro feature'}>
                            {!isPro && <Lock className="w-3 h-3" />}<Columns3 className="w-3.5 h-3.5" /> Columns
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
                    <button onClick={() => isPro && exportCSV()} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all"
                        style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: isPro ? 'var(--text-secondary)' : 'var(--text-secondary)', cursor: isPro ? 'pointer' : 'not-allowed' }}
                        title={isPro ? 'Export CSV' : 'Pro feature'}>
                        {!isPro && <Lock className="w-3 h-3" />}<Download className="w-3.5 h-3.5" /> CSV
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                        <thead className="sticky top-0 z-10">
                            <tr style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                                <th className="px-4 py-3 text-left w-10 sticky left-0 z-20" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                                    {isPremium ? <input type="checkbox" checked={selectedIds.size === paginatedApps.length && paginatedApps.length > 0} onChange={toggleSelectAll} /> : <Lock className="w-3 h-3" style={{ color: 'var(--text-secondary)' }} />}
                                </th>
                                {isCol('title') && <th className="px-4 py-3 text-left sticky left-10 z-20 min-w-[200px]" style={{ backgroundColor: 'var(--bg-tertiary)' }}><button onClick={() => handleSort('title')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>University <SortIcon field="title" /></button></th>}
                                {isCol('category') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Category</span></th>}
                                {isCol('country') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Country</span></th>}
                                {isCol('deadline') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('deadline')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Deadline <SortIcon field="deadline" /></button></th>}
                                {isCol('days_left') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Days Left</span></th>}
                                {isCol('supervisor') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Professor</span></th>}
                                {isCol('status') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('status')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Status <SortIcon field="status" /></button></th>}
                                {isCol('priority') && <th className="px-4 py-3 text-left"><button onClick={() => handleSort('priority')} className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Priority <SortIcon field="priority" /></button></th>}
                                {isCol('funding') && <th className="px-4 py-3 text-left"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Funding</span></th>}
                                {isCol('ai_score') && <th className="px-4 py-3 text-center"><button onClick={() => handleSort('ai_score')} className={`${thBtnClass} mx-auto`} style={{ color: 'var(--text-secondary)' }}>AI Score <SortIcon field="ai_score" /></button></th>}
                                <th className="px-4 py-3 text-right"><span className={thBtnClass} style={{ color: 'var(--text-secondary)' }}>Details</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedApps.map((app) => {
                                const days = daysUntil(app.deadline);
                                const level = getUrgencyLevel(days);
                                const colors = urgencyColors[level];
                                const sStyle = statusStyles[app.status] || statusStyles['Drafting'];
                                const pStyle = priorityStyles[app.priority] || priorityStyles['Medium'];
                                const isExpanded = expandedId === app.id;
                                const isSelected = selectedIds.has(app.id);
                                const completion = app.completion_pct ?? 0;

                                return (
                                    <React.Fragment key={app.id}>
                                        <tr
                                            className="transition-colors cursor-pointer"
                                            style={{
                                                borderBottom: '1px solid var(--border-color)',
                                                backgroundColor: isSelected ? 'var(--primary-soft)' : (level === 'critical' || level === 'urgent') ? 'var(--badge-critical-bg)' : 'transparent',
                                            }}
                                            onClick={() => setExpandedId(isExpanded ? null : app.id)}
                                        >
                                            <td className="px-4 py-3 sticky left-0 z-10" style={{ backgroundColor: 'var(--card-bg)' }} onClick={(e) => e.stopPropagation()}>
                                                {isPremium ? <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(app.id)} /> : <span className="block w-4" />}
                                            </td>
                                            {isCol('title') && (
                                                <td className="px-4 py-3 sticky left-10 z-10" style={{ backgroundColor: 'var(--card-bg)' }}>
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-2">
                                                            <GraduationCap className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--primary)' }} />
                                                            {editingCell?.id === app.id && editingCell?.field === 'title' ? (
                                                                <input
                                                                    autoFocus
                                                                    defaultValue={app.title}
                                                                    onBlur={(e) => handleCellUpdate(app.id, 'title', e.target.value)}
                                                                    onKeyDown={(e) => e.key === 'Enter' && handleCellUpdate(app.id, 'title', e.currentTarget.value)}
                                                                    onClick={e => e.stopPropagation()}
                                                                    className="theme-input px-2 py-1 text-sm font-bold rounded border border-primary outline-none w-full"
                                                                />
                                                            ) : (
                                                                <p
                                                                    className="font-bold text-sm truncate max-w-[200px] cursor-pointer hover:text-primary transition-colors"
                                                                    onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'title' }); }}
                                                                >
                                                                    {app.title}
                                                                </p>
                                                            )}
                                                        </div>
                                                        {app.category === 'PhD' && (
                                                            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                                                {app.country && (
                                                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-bg-tertiary text-text-secondary border border-border-color flex items-center gap-1">
                                                                        <MapPin className="w-2.5 h-2.5" /> {app.country}
                                                                    </span>
                                                                )}
                                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter ${app.application_type === 'Professor-Led' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'}`}>
                                                                    {app.application_type === 'Professor-Led' ? 'Project' : 'Central'}
                                                                </span>
                                                                {app.supervisor && (
                                                                    <span className="text-[10px] text-text-secondary flex items-center gap-1">
                                                                        • {app.supervisor.name}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                        {app.category === 'PhD' && app.phd_topic && (
                                                            <p className="text-[10px] text-primary font-medium mt-1 italic line-clamp-1 max-w-[200px]">
                                                                Topic: {app.phd_topic}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                            {isCol('category') && (
                                                <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                                                    {editingCell?.id === app.id && editingCell?.field === 'category' ? (
                                                        <select
                                                            autoFocus
                                                            defaultValue={app.category}
                                                            onBlur={(e) => handleCellUpdate(app.id, 'category', e.target.value)}
                                                            onClick={e => e.stopPropagation()}
                                                            className="theme-input px-2 py-1 text-xs rounded border border-primary outline-none"
                                                        >
                                                            {['MSc', 'PhD'].map(c => <option key={c} value={c}>{c}</option>)}
                                                        </select>
                                                    ) : (
                                                        <span className="cursor-pointer hover:text-primary transition-colors block" onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'category' }); }}>
                                                            {app.category}
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {isCol('country') && (
                                                <td className="px-4 py-3 text-xs">
                                                    {editingCell?.id === app.id && editingCell?.field === 'country' ? (
                                                        <div className="min-w-[200px]" onClick={e => e.stopPropagation()}>
                                                            <CountryAutocomplete
                                                                value={app.country || ''}
                                                                onChange={(val) => handleCellUpdate(app.id, 'country', val)}
                                                                placeholder="Search or type country..."
                                                            />
                                                        </div>
                                                    ) : app.country ? (
                                                        <span
                                                            className="cursor-pointer font-medium whitespace-nowrap px-2 py-1 rounded bg-bg-tertiary text-text-secondary border border-border-color hover:border-primary transition-colors"
                                                            onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'country' }); }}
                                                        >
                                                            {app.country}
                                                        </span>
                                                    ) : (
                                                        <span className="cursor-pointer hover:text-primary transition-colors block" style={{ color: 'var(--text-secondary)' }} onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'country' }); }}>—</span>
                                                    )}
                                                </td>
                                            )}
                                            {isCol('deadline') && (
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-1.5 font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
                                                            <CalendarIcon className="w-3 h-3 text-text-secondary" />
                                                            {editingCell?.id === app.id && editingCell?.field === 'deadline' ? (
                                                                <input
                                                                    type="date"
                                                                    autoFocus
                                                                    defaultValue={app.deadline || ''}
                                                                    onBlur={(e) => handleCellUpdate(app.id, 'deadline', e.target.value)}
                                                                    onClick={e => e.stopPropagation()}
                                                                    className="theme-input px-2 py-1 text-xs rounded border border-primary outline-none"
                                                                />
                                                            ) : (
                                                                <span className="cursor-pointer hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'deadline' }); }}>
                                                                    {app.deadline || '—'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {app.category === 'PhD' && app.email_deadline && (
                                                            <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-500">
                                                                <Mail className="w-3 h-3" /> {app.email_deadline}
                                                                <span className="uppercase text-[8px] font-bold px-1 bg-amber-500/10 rounded">Email</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                            {isCol('days_left') && (
                                                <td className="px-4 py-3">
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border} whitespace-nowrap ${level === 'critical' ? 'animate-pulse' : ''}`}>
                                                        {level === 'critical' && '🔥 '}{formatDaysLeft(days)}
                                                    </span>
                                                </td>
                                            )}
                                            {isCol('supervisor') && (
                                                <td className="px-4 py-3">
                                                    {app.supervisor ? (
                                                        <span
                                                            className="cursor-pointer font-medium hover:text-primary transition-colors flex items-center gap-1.5 text-xs bg-bg-tertiary px-2 py-1 rounded border border-border-color w-fit"
                                                            title="Click to view/change Professor"
                                                            onClick={(e) => { e.stopPropagation(); setEditingProfessorAppId(app.id); }}
                                                        >
                                                            <User className="w-3 h-3 text-primary" /> {app.supervisor.name}
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className="cursor-pointer text-xs hover:text-primary transition-colors block italic"
                                                            title="Click to link a professor"
                                                            style={{ color: 'var(--text-secondary)' }}
                                                            onClick={(e) => { e.stopPropagation(); setEditingProfessorAppId(app.id); }}
                                                        >
                                                            + Add
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {isCol('status') && (
                                                <td className="px-4 py-3">
                                                    {editingCell?.id === app.id && editingCell?.field === 'status' ? (
                                                        <select
                                                            autoFocus
                                                            defaultValue={app.status}
                                                            onBlur={(e) => handleCellUpdate(app.id, 'status', e.target.value)}
                                                            onClick={e => e.stopPropagation()}
                                                            className="theme-input px-2 py-1 text-[10px] font-bold rounded border border-primary outline-none"
                                                        >
                                                            {['Drafting', 'Applied', 'Under Review', 'Interview', 'Accepted', 'Rejected', 'Withdrawn'].map(s => <option key={s} value={s}>{s}</option>)}
                                                        </select>
                                                    ) : (
                                                        <span
                                                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${sStyle.bg} ${sStyle.color} cursor-pointer hover:border-primary transition-colors block w-fit`}
                                                            onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'status' }); }}
                                                        >
                                                            {app.status}
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {isCol('priority') && (
                                                <td className="px-4 py-3">
                                                    {editingCell?.id === app.id && editingCell?.field === 'priority' ? (
                                                        <select
                                                            autoFocus
                                                            defaultValue={app.priority}
                                                            onBlur={(e) => handleCellUpdate(app.id, 'priority', e.target.value)}
                                                            onClick={e => e.stopPropagation()}
                                                            className="theme-input px-2 py-1 text-[10px] font-bold rounded border border-primary outline-none"
                                                        >
                                                            {['Low', 'Medium', 'High', 'Critical'].map(p => <option key={p} value={p}>{p}</option>)}
                                                        </select>
                                                    ) : (
                                                        <span
                                                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${pStyle.bg} ${pStyle.color} cursor-pointer hover:border-primary transition-colors block w-fit`}
                                                            onClick={(e) => { e.stopPropagation(); setEditingCell({ id: app.id, field: 'priority' }); }}
                                                        >
                                                            {app.priority}
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {isCol('funding') && <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{app.funding_info || '—'}</td>}
                                            {isCol('ai_score') && (
                                                <td className="px-4 py-3 text-center">
                                                    {app.ai_fit_score !== null && app.ai_fit_score !== undefined ? (
                                                        <span className="text-xs font-bold" style={{ color: app.ai_fit_score >= 80 ? 'var(--badge-safe-text)' : app.ai_fit_score >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)' }}>{app.ai_fit_score}%</span>
                                                    ) : <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                                                </td>
                                            )}
                                            <td className="px-4 py-3 text-right">
                                                {isExpanded ? <ChevronUp className="w-4 h-4 ml-auto" style={{ color: 'var(--text-secondary)' }} /> : <ChevronDown className="w-4 h-4 ml-auto" style={{ color: 'var(--text-secondary)' }} />}
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr>
                                                <ApplicationExpandedView app={app} onUpdate={onUpdate} onDelete={onDelete} />
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-3 text-xs flex justify-between items-center" style={{ color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)' }}>
                    <span>{selectedIds.size > 0 ? `${selectedIds.size} selected of ${applications.length}` : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, applications.length)} of ${applications.length}`}</span>
                    {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed theme-card-container"><ChevronLeft className="w-4 h-4" /></button>
                            <span style={{ color: 'var(--text-secondary)' }}>{page}/{totalPages}</span>
                            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed theme-card-container"><ChevronRight className="w-4 h-4" /></button>
                        </div>
                    )}
                </div>
            </div>
            {editingProfessorAppId && (
                <ProfessorManagerModal
                    isOpen={true}
                    onClose={() => setEditingProfessorAppId(null)}
                    currentSupervisorId={applications.find(a => a.id === editingProfessorAppId)?.supervisor_id || null}
                    onSelect={(profId) => {
                        handleCellUpdate(editingProfessorAppId, 'supervisor_id', profId);
                        // Force a refresh of the applications list by triggering the parent onUpdate or local updates
                        // Currently handled in handleCellUpdate for local state updates
                        setEditingProfessorAppId(null);
                    }}
                />
            )}
        </div>
    );
}
