"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    GripVertical, Plus, Save, Trash2, ChevronDown, ChevronRight,
    X, User, Users, Mail, Linkedin, Microscope, FileText, Loader2,
    MapPin, Calendar, Target, ExternalLink, Link as LinkIcon,
    DollarSign, Clock, Edit3, PenTool, File as FileIcon, Bell
} from 'lucide-react';
import QuickReminderSettings from './QuickReminderSettings';
import { Application, ApplicationCreate, ApplicationService } from '../services/applicationService';
import { ApplicationProfessor, ApplicationProfessorCreate, ApplicationProfessorService } from '../services/applicationProfessorService';
import CountryAutocomplete from './CountryAutocomplete';
import DocumentManager from './DocumentManager';
import RichTextEditor from './RichTextEditor';

interface Props {
    applications: Application[];
    onRefresh: () => void;
    triggerAdd?: number;
}

const STATUS_OPTIONS = ['Not Started', 'Applied', 'In Progress', 'Interview', 'Accepted', 'Rejected'];
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    'Applied': { bg: 'var(--badge-safe-bg)', text: 'var(--badge-safe-text)', border: 'var(--badge-safe-border)' },
    'In Progress': { bg: 'var(--badge-urgent-bg)', text: 'var(--badge-urgent-text)', border: 'var(--badge-urgent-border)' },
    'Interview': { bg: 'var(--primary-soft)', text: 'var(--primary)', border: 'var(--primary-border)' },
    'Accepted': { bg: 'var(--badge-safe-bg)', text: 'var(--badge-safe-text)', border: 'var(--badge-safe-border)' },
    'Rejected': { bg: 'var(--badge-critical-bg)', text: 'var(--badge-critical-text)', border: 'var(--badge-critical-border)' },
    'Not Started': { bg: '#e2e8f0', text: '#475569', border: '#cbd5e1' },
};

export default function PhDApplicationsBoard({ applications, onRefresh, triggerAdd }: Props) {
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
    const [showNewRow, setShowNewRow] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingCell, setEditingCell] = useState<{ id: number; field: string } | null>(null);
    const [editValue, setEditValue] = useState('');
    const [error, setError] = useState<string | null>(null);

    // Drag state
    const [draggedId, setDraggedId] = useState<number | null>(null);
    const [dragOverId, setDragOverId] = useState<number | null>(null);

    // Listen for external trigger to open new row
    useEffect(() => {
        if (triggerAdd && triggerAdd > 0) {
            setShowNewRow(true);
        }
    }, [triggerAdd]);

    // New row form
    const [newRow, setNewRow] = useState<ApplicationCreate>({
        category: 'PhD',
        title: '',
        role: '',
        country: '',
        phd_topic: '',
        status: 'Not Started',
        deadline: '',
        priority: 'Medium',
        application_type: 'Central',
        source_link: '',
        application_link: '',
        funding_amount: '',
        email_deadline: '',
        description: '',
        sort_order: applications.length + 1,
    });

    const [newProfessors, setNewProfessors] = useState<Partial<ApplicationProfessorCreate>[]>([]);
    const [expandedTabs, setExpandedTabs] = useState<Record<number, string>>({});

    type DraftTabType = 'SOP' | 'Cover Letter' | 'EOI Email' | 'LOR' | 'Documents';
    const DRAFT_TABS: { id: DraftTabType; label: string; icon: React.ReactNode }[] = [
        { id: 'SOP', label: 'Statement of Purpose', icon: <PenTool className="w-3 h-3" /> },
        { id: 'Cover Letter', label: 'Cover Letter', icon: <FileText className="w-3 h-3" /> },
        { id: 'EOI Email', label: 'EOI Email', icon: <Mail className="w-3 h-3" /> },
        { id: 'LOR', label: 'LOR', icon: <PenTool className="w-3 h-3" /> },
        { id: 'Documents', label: 'Documents & Links', icon: <FileIcon className="w-3 h-3" /> },
    ];


    const [category, setCategory] = useState<'PhD' | 'MSc'>('PhD');

    const resetNewRow = () => {
        setNewRow({
            category: 'PhD', title: '', role: '', country: '', phd_topic: '',
            status: 'Not Started', deadline: '', priority: 'Medium',
            application_type: 'Central', source_link: '', application_link: '',
            funding_amount: '', email_deadline: '', description: '',
            sort_order: applications.length + 1,
        });
        setNewProfessors([]);
        setCategory('PhD');
    };

    // --- Inline Add ---
    const handleCreateApplication = async () => {
        if (!newRow.title.trim()) return;
        setSaving(true);
        setError(null);
        try {
            const createdApp = await ApplicationService.create({ ...newRow, category });

            // Create professors if any
            if (newProfessors.length > 0) {
                for (const prof of newProfessors) {
                    if (prof.name?.trim()) {
                        await ApplicationProfessorService.create(createdApp.id, prof as ApplicationProfessorCreate);
                    }
                }
            }

            setShowNewRow(false);
            resetNewRow();
            onRefresh();
        } catch (err: any) {
            const msg = err.response?.data?.detail || err.message || 'Failed to create application';
            setError(msg);
            alert(`Error: ${msg}`);
            console.error('Failed to create application', err);
        } finally {
            setSaving(false);
        }
    };

    const addLocalProfessor = () => {
        setNewProfessors([...newProfessors, { name: '', email: '', linkedin_url: '', research_interest: '', note: '' }]);
    };

    const updateLocalProfessor = (index: number, field: string, value: string) => {
        const updated = [...newProfessors];
        updated[index] = { ...updated[index], [field]: value };
        setNewProfessors(updated);
    };

    const removeLocalProfessor = (index: number) => {
        setNewProfessors(newProfessors.filter((_, i) => i !== index));
    };

    // --- Inline Edit ---
    const handleCellClick = (id: number, field: string, currentValue: string | undefined | null) => {
        setEditingCell({ id, field });
        setEditValue(currentValue || '');
    };

    const handleCellSave = async () => {
        if (!editingCell) return;
        try {
            await ApplicationService.update(editingCell.id, { [editingCell.field]: editValue } as any);
            onRefresh();
        } catch (err) {
            console.error('Failed to update', err);
        }
        setEditingCell(null);
    };

    const handleCellKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleCellSave();
        if (e.key === 'Escape') setEditingCell(null);
    };

    const formatDateTime = (val: string | undefined | null) => {
        if (!val) return '—';
        try {
            const d = new Date(val);
            if (isNaN(d.getTime())) return val;
            return d.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        } catch (e) {
            return val;
        }
    };

    const DateTimeInput = ({ initialValue, onSave, onCancel }: { initialValue: string | undefined | null, onSave: (val: string) => void, onCancel: () => void }) => {
        const [date, setDate] = useState('');
        const [hours, setHours] = useState('12');
        const [minutes, setMinutes] = useState('00');
        const [ampm, setAmpm] = useState('AM');

        useEffect(() => {
            if (initialValue) {
                const [d, t] = initialValue.split(/[T ]/);
                setDate(d || '');
                if (t) {
                    const [h, m] = t.split(':');
                    let hNum = parseInt(h);
                    const ampmVal = hNum >= 12 ? 'PM' : 'AM';
                    hNum = hNum % 12 || 12;
                    setHours(hNum.toString().padStart(2, '0'));
                    setMinutes(m ? m.substring(0, 2) : '00');
                    setAmpm(ampmVal);
                }
            }
        }, [initialValue]);

        const handleSave = () => {
            if (!date) {
                onSave('');
                return;
            }
            let hNum = parseInt(hours);
            if (ampm === 'PM' && hNum < 12) hNum += 12;
            if (ampm === 'AM' && hNum === 12) hNum = 0;
            const timeStr = `${hNum.toString().padStart(2, '0')}:${minutes.padStart(2, '0')}`;
            onSave(`${date}T${timeStr}`);
        };

        return (
            <div className="flex flex-col gap-3 p-4 rounded-2xl shadow-2xl min-w-[260px] z-50 animate-fadeIn"
                style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Select Date</label>
                    <input
                        type="date"
                        className="theme-input px-3 py-2 rounded-xl text-xs w-full [color-scheme:light]"
                        style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-tertiary)' }}
                        value={date}
                        onChange={e => setDate(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Select Time</label>
                    <div className="flex gap-2">
                        <select
                            className="theme-input px-2 py-2 rounded-xl text-xs flex-1"
                            style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-tertiary)' }}
                            value={hours}
                            onChange={e => setHours(e.target.value)}
                        >
                            {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(h => (
                                <option key={h} value={h}>{h}</option>
                            ))}
                        </select>
                        <span className="self-center font-bold" style={{ color: 'var(--text-secondary)' }}>:</span>
                        <select
                            className="theme-input px-2 py-2 rounded-xl text-xs flex-1"
                            style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-tertiary)' }}
                            value={minutes}
                            onChange={e => setMinutes(e.target.value)}
                        >
                            {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                        <div className="flex rounded-xl overflow-hidden p-1 gap-1" style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-tertiary)' }}>
                            {['AM', 'PM'].map(a => (
                                <button
                                    key={a}
                                    onClick={() => setAmpm(a)}
                                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${ampm === a ? 'bg-blue-600 text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-zinc-700'}`}
                                >
                                    {a}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 mt-2 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <button
                        onClick={handleSave}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                    >
                        Save
                    </button>
                    <button
                        onClick={onCancel}
                        className="flex-1 px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95"
                        style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    };

    // --- Status/Priority quick update ---
    const handleQuickUpdate = async (id: number, field: string, value: string) => {
        try {
            await ApplicationService.patch(id, { [field]: value });
            onRefresh();
        } catch (err) {
            console.error('Failed to update', err);
        }
    };

    // --- Delete ---
    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this application?')) return;
        try {
            await ApplicationService.delete(id);
            onRefresh();
        } catch (err) {
            console.error('Failed to delete', err);
        }
    };

    // --- Expand/Collapse ---
    const toggleExpand = (id: number) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    // --- Drag & Drop ---
    const handleDragStart = (e: React.DragEvent, id: number) => {
        setDraggedId(id);
        e.dataTransfer.effectAllowed = 'move';
        const el = e.currentTarget as HTMLElement;
        el.style.opacity = '0.5';
    };

    const handleDragEnd = (e: React.DragEvent) => {
        (e.currentTarget as HTMLElement).style.opacity = '1';
        setDraggedId(null);
        setDragOverId(null);
    };

    const handleDragOver = (e: React.DragEvent, id: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (id !== draggedId) {
            setDragOverId(id);
        }
    };

    const handleDrop = async (e: React.DragEvent, targetId: number) => {
        e.preventDefault();
        if (draggedId === null || draggedId === targetId) return;

        const sorted = [...applications];
        const dragIdx = sorted.findIndex(a => a.id === draggedId);
        const dropIdx = sorted.findIndex(a => a.id === targetId);
        if (dragIdx === -1 || dropIdx === -1) return;

        const [moved] = sorted.splice(dragIdx, 1);
        sorted.splice(dropIdx, 0, moved);

        const reorderItems = sorted.map((app, i) => ({ id: app.id, sort_order: i }));
        try {
            await ApplicationService.reorder(reorderItems);
            onRefresh();
        } catch (err) {
            console.error('Reorder failed', err);
        }

        setDraggedId(null);
        setDragOverId(null);
    };

    const isEditing = (id: number, field: string) =>
        editingCell?.id === id && editingCell?.field === field;

    // Editable cell helper
    const EditableCell = ({ app, field, placeholder, className = '', bold = false }: { app: Application; field: string; placeholder?: string; className?: string; bold?: boolean }) => {
        const val = (app as any)[field] || '';
        if (isEditing(app.id, field)) {
            return (
                <input
                    autoFocus
                    className={`theme-input px-2 py-1 rounded-lg text-sm ${className} ${bold ? 'font-bold' : ''}`}
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={handleCellSave}
                    onKeyDown={handleCellKeyDown}
                />
            );
        }
        return (
            <span
                className={`cursor-pointer text-xs hover:underline break-all ${bold ? 'font-bold' : ''}`}
                onClick={() => handleCellClick(app.id, field, val)}
                style={{ color: val ? 'var(--text-primary)' : 'var(--text-secondary)' }}
            >
                {val || placeholder || '—'}
            </span>
        );
    };

    return (
        <div className="space-y-4">
            {/* Table */}
            <div className="rounded-2xl overflow-hidden theme-card-container" style={{ border: '1px solid var(--border-color)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                                <th className="px-2 py-3 text-left w-8"></th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>University</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Country</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>PhD Topic</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Status</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Priority</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Deadline</th>
                                <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Details</th>
                                <th className="px-3 py-3 text-center font-bold text-xs uppercase tracking-wider w-20" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map((app) => (
                                <React.Fragment key={app.id}>
                                    {/* Main Row */}
                                    <tr
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, app.id)}
                                        onDragEnd={handleDragEnd}
                                        onDragOver={(e) => handleDragOver(e, app.id)}
                                        onDrop={(e) => handleDrop(e, app.id)}
                                        className="transition-all group"
                                        style={{
                                            borderBottom: '1px solid var(--border-color)',
                                            backgroundColor: dragOverId === app.id ? 'var(--primary-soft)' : 'transparent',
                                            opacity: draggedId === app.id ? 0.4 : 1,
                                        }}
                                    >
                                        {/* Drag Handle */}
                                        <td className="px-2 py-3 cursor-grab active:cursor-grabbing">
                                            <GripVertical className="w-4 h-4 opacity-30 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--text-secondary)' }} />
                                        </td>

                                        {/* University */}
                                        <td className="px-3 py-3">
                                            <EditableCell app={app} field="role" placeholder="University" className="max-w-[180px]" bold={true} />
                                        </td>

                                        {/* Country */}
                                        <td className="px-3 py-3">
                                            <EditableCell app={app} field="country" className="w-24" />
                                        </td>

                                        {/* PhD Topic */}
                                        <td className="px-3 py-3">
                                            {isEditing(app.id, 'title') ? (
                                                <input
                                                    autoFocus
                                                    className="theme-input px-2 py-1 rounded-lg text-sm w-full"
                                                    value={editValue}
                                                    onChange={e => setEditValue(e.target.value)}
                                                    onBlur={handleCellSave}
                                                    onKeyDown={handleCellKeyDown}
                                                />
                                            ) : (
                                                <div
                                                    className="cursor-pointer hover:underline font-normal"
                                                    onClick={() => handleCellClick(app.id, 'title', app.title)}
                                                    style={{ color: 'var(--text-primary)' }}
                                                >
                                                    {app.title || '—'}
                                                </div>
                                            )}
                                        </td>

                                        {/* Status */}
                                        <td className="pl-1 pr-3 py-3">
                                            <select
                                                className="text-[11px] font-bold px-2.5 py-1.5 rounded-full border-none cursor-pointer outline-none"
                                                value={app.status}
                                                onChange={e => handleQuickUpdate(app.id, 'status', e.target.value)}
                                                style={{
                                                    backgroundColor: statusColors[app.status]?.bg || 'var(--bg-tertiary)',
                                                    color: statusColors[app.status]?.text || 'var(--text-secondary)',
                                                }}
                                            >
                                                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>

                                        {/* Priority */}
                                        <td className="px-3 py-3">
                                            <select
                                                className="text-[11px] font-bold px-2.5 py-1.5 rounded-full border-none cursor-pointer outline-none"
                                                value={app.priority}
                                                onChange={e => handleQuickUpdate(app.id, 'priority', e.target.value)}
                                                style={{
                                                    backgroundColor: app.priority === 'High' ? 'var(--badge-critical-bg)' : app.priority === 'Low' ? 'var(--badge-safe-bg)' : 'var(--badge-urgent-bg)',
                                                    color: app.priority === 'High' ? 'var(--badge-critical-text)' : app.priority === 'Low' ? 'var(--badge-safe-text)' : 'var(--badge-urgent-text)',
                                                }}
                                            >
                                                {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                            </select>
                                        </td>

                                        {/* Deadline */}
                                        <td className="px-3 py-3">
                                            {isEditing(app.id, 'deadline') ? (
                                                <DateTimeInput
                                                    initialValue={editValue}
                                                    onSave={(val) => {
                                                        setEditValue(val);
                                                        // We need a way to trigger handleCellSave with the new value
                                                        // Since handleCellSave uses the current state 'editValue', 
                                                        // we should probably pass the value directly to a modified save function
                                                        (async () => {
                                                            try {
                                                                await ApplicationService.patch(app.id, { deadline: val });
                                                                onRefresh();
                                                            } catch (err) {
                                                                console.error('Failed to update', err);
                                                            }
                                                            setEditingCell(null);
                                                        })();
                                                    }}
                                                    onCancel={() => setEditingCell(null)}
                                                />
                                            ) : (
                                                <span
                                                    className="cursor-pointer text-xs"
                                                    onClick={() => handleCellClick(app.id, 'deadline', app.deadline || '')}
                                                    style={{ color: 'var(--text-secondary)' }}
                                                >
                                                    {formatDateTime(app.deadline)}
                                                </span>
                                            )}
                                        </td>

                                        {/* Details (expand) — shows professors + links count */}
                                        <td className="px-3 py-3">
                                            <button
                                                onClick={() => toggleExpand(app.id)}
                                                className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg transition-all"
                                                style={{
                                                    backgroundColor: 'var(--primary-soft)',
                                                    color: 'var(--primary)',
                                                }}
                                            >
                                                {expandedRows.has(app.id) ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                                {app.professors?.length || 0} 👨‍🏫
                                                {(app.source_link || app.application_link) && <LinkIcon className="w-3 h-3 ml-1" />}
                                            </button>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-3 py-3 text-center">
                                            <button
                                                onClick={() => handleDelete(app.id)}
                                                className="p-1.5 rounded-lg transition-colors opacity-30 hover:opacity-100"
                                                style={{ color: 'var(--badge-critical-text)' }}
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>

                                    {/* Expanded Section: Application Details + Professors */}
                                    {expandedRows.has(app.id) && (
                                        <tr>
                                            <td colSpan={9} style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                                                <div className="px-8 py-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                                    {/* Application Details Grid */}
                                                    <div>
                                                        <h4 className="text-xs font-extrabold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                                                            Application Details
                                                        </h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                            {/* Source Link */}
                                                            <div className="rounded-xl p-3 overflow-hidden" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <ExternalLink className="w-3 h-3" /> Source Link
                                                                </label>
                                                                <EditableCell app={app} field="source_link" placeholder="Add source link" className="w-full" />
                                                                {app.source_link && (
                                                                    <a href={app.source_link.startsWith('http') ? app.source_link : `https://${app.source_link}`} target="_blank" rel="noopener noreferrer"
                                                                        className="text-[10px] mt-1 block hover:underline" style={{ color: 'var(--primary)' }}>
                                                                        Open ↗
                                                                    </a>
                                                                )}
                                                            </div>

                                                            {/* Application Link */}
                                                            <div className="rounded-xl p-3 overflow-hidden" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <LinkIcon className="w-3 h-3" /> Application Link
                                                                </label>
                                                                <EditableCell app={app} field="application_link" placeholder="Add application link" className="w-full" />
                                                                {app.application_link && (
                                                                    <a href={app.application_link.startsWith('http') ? app.application_link : `https://${app.application_link}`} target="_blank" rel="noopener noreferrer"
                                                                        className="text-[10px] mt-1 block hover:underline" style={{ color: 'var(--primary)' }}>
                                                                        Open ↗
                                                                    </a>
                                                                )}
                                                            </div>

                                                            {/* Funding Amount */}
                                                            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <DollarSign className="w-3 h-3" /> Funding Amount
                                                                </label>
                                                                <EditableCell app={app} field="funding_amount" placeholder="Add funding info" className="w-full" />
                                                            </div>

                                                            {/* Email to Prof Deadline */}
                                                            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <Clock className="w-3 h-3" /> Email to Prof Deadline
                                                                </label>
                                                                {isEditing(app.id, 'email_deadline') ? (
                                                                    <DateTimeInput
                                                                        initialValue={editValue}
                                                                        onSave={(val) => {
                                                                            (async () => {
                                                                                try {
                                                                                    await ApplicationService.patch(app.id, { email_deadline: val });
                                                                                    onRefresh();
                                                                                } catch (err) {
                                                                                    console.error('Failed to update', err);
                                                                                }
                                                                                setEditingCell(null);
                                                                            })();
                                                                        }}
                                                                        onCancel={() => setEditingCell(null)}
                                                                    />
                                                                ) : (
                                                                    <span className="cursor-pointer text-xs hover:underline"
                                                                        onClick={() => handleCellClick(app.id, 'email_deadline', app.email_deadline || '')}
                                                                        style={{ color: app.email_deadline ? 'var(--text-secondary)' : 'var(--text-secondary)', opacity: app.email_deadline ? 1 : 0.6 }}>
                                                                        {formatDateTime(app.email_deadline) === '—' ? 'Set date' : formatDateTime(app.email_deadline)}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Application Type */}
                                                            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <Target className="w-3 h-3" /> Track Type
                                                                </label>
                                                                <div className="flex gap-1 mt-1">
                                                                    {['Central', 'Professor-Led'].map(t => (
                                                                        <button key={t}
                                                                            onClick={() => handleQuickUpdate(app.id, 'application_type', t === 'Professor-Led' ? 'Professor' : t)}
                                                                            className="text-[10px] font-bold px-2 py-1 rounded-full transition-all"
                                                                            style={{
                                                                                backgroundColor: (app.application_type === t || (app.application_type === 'Professor' && t === 'Professor-Led'))
                                                                                    ? 'var(--primary)' : 'var(--bg-tertiary)',
                                                                                color: (app.application_type === t || (app.application_type === 'Professor' && t === 'Professor-Led'))
                                                                                    ? '#fff' : 'var(--text-secondary)',
                                                                            }}
                                                                        >
                                                                            {t}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {/* Notes */}
                                                            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <FileText className="w-3 h-3" /> Notes
                                                                </label>
                                                                <EditableCell app={app} field="description" placeholder="Add notes..." className="w-full" />
                                                            </div>

                                                            {/* Reminder Policy */}
                                                            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <label className="text-[10px] font-extrabold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                                    <Bell className="w-3 h-3" /> Reminder Policy
                                                                </label>
                                                                <div className="mt-1">
                                                                    <QuickReminderSettings
                                                                        enabled={app.reminders_enabled !== false}
                                                                        days={app.reminder_days || null}
                                                                        onToggle={async (val) => {
                                                                            await ApplicationService.patch(app.id, { reminders_enabled: val });
                                                                            onRefresh();
                                                                        }}
                                                                        onDaysChange={async (val) => {
                                                                            await ApplicationService.patch(app.id, { reminder_days: val || undefined });
                                                                            onRefresh();
                                                                        }}
                                                                        label="App Alert"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Draft Documents Section — SOP, Cover Letter, EOI Email, Documents */}
                                                    <div>
                                                        <h4 className="text-xs font-extrabold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                                                            Draft Documents
                                                        </h4>
                                                        <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1">
                                                            {DRAFT_TABS.map(tab => (
                                                                <button
                                                                    key={tab.id}
                                                                    onClick={() => setExpandedTabs(prev => ({ ...prev, [app.id]: tab.id }))}
                                                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all whitespace-nowrap`}
                                                                    style={{
                                                                        backgroundColor: (expandedTabs[app.id] || 'SOP') === tab.id ? 'var(--primary-soft)' : 'transparent',
                                                                        color: (expandedTabs[app.id] || 'SOP') === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                                                                        border: (expandedTabs[app.id] || 'SOP') === tab.id ? '1px solid var(--primary-border)' : '1px solid transparent',
                                                                    }}
                                                                >
                                                                    {tab.icon} {tab.label}
                                                                </button>
                                                            ))}
                                                        </div>

                                                        {(expandedTabs[app.id] || 'SOP') === 'SOP' && (
                                                            <RichTextEditor
                                                                value={app.sop_draft || ''}
                                                                onChange={(val) => handleQuickUpdate(app.id, 'sop_draft', val)}
                                                                placeholder="Start drafting your Statement of Purpose here..."
                                                            />
                                                        )}

                                                        {expandedTabs[app.id] === 'Cover Letter' && (
                                                            <RichTextEditor
                                                                value={app.cover_letter_draft || ''}
                                                                onChange={(val) => handleQuickUpdate(app.id, 'cover_letter_draft', val)}
                                                                placeholder="Start drafting your Cover Letter here..."
                                                            />
                                                        )}

                                                        {expandedTabs[app.id] === 'EOI Email' && (
                                                            <RichTextEditor
                                                                value={app.eoi_draft || ''}
                                                                onChange={(val) => handleQuickUpdate(app.id, 'eoi_draft', val)}
                                                                placeholder="Draft your Expression of Interest email to the Professor here..."
                                                            />
                                                        )}
                                                        {expandedTabs[app.id] === 'LOR' && (
                                                            <RichTextEditor
                                                                value={app.lor_draft || ''}
                                                                onChange={(val) => handleQuickUpdate(app.id, 'lor_draft', val)}
                                                                placeholder="Draft your Letter of Recommendation here..."
                                                            />
                                                        )}

                                                        {expandedTabs[app.id] === 'Documents' && (
                                                            <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                                <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                                                                    <FileIcon className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Document Checklist & Links
                                                                </h4>
                                                                <div className="max-w-xl">
                                                                    <DocumentManager applicationId={app.id} />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Professor Section */}
                                                    <ProfessorSection applicationId={app.id} professors={app.professors || []} onRefresh={onRefresh} />
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}

                            {/* New Row (Inline Add) — expanded form */}
                            {showNewRow && (
                                <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--primary-soft)' }}>
                                    <td colSpan={9} className="p-4">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                                                    <Plus className="w-4 h-4" /> New PhD Application
                                                </h4>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={handleCreateApplication}
                                                        disabled={saving || !newRow.title.trim()}
                                                        className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1"
                                                        style={{ backgroundColor: 'var(--primary)', opacity: saving || !newRow.title.trim() ? 0.5 : 1 }}
                                                    >
                                                        {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (
                                                            <>
                                                                <Save className="w-3.5 h-3.5" />
                                                                Save Application
                                                            </>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => { setShowNewRow(false); resetNewRow(); }}
                                                        className="px-3 py-2 rounded-lg text-xs font-bold"
                                                        style={{ color: 'var(--text-secondary)' }}
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Row 1: Core fields */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Application Type</label>
                                                    <div className="flex gap-1">
                                                        {['PhD', 'MSc'].map(c => (
                                                            <button key={c}
                                                                type="button"
                                                                onClick={() => setCategory(c as any)}
                                                                className="text-[11px] font-bold px-3 py-2 rounded-lg transition-all flex-1"
                                                                style={{
                                                                    backgroundColor: category === c ? 'var(--primary)' : 'var(--card-bg)',
                                                                    color: category === c ? '#fff' : 'var(--text-secondary)',
                                                                    border: '1px solid var(--border-color)',
                                                                }}
                                                            >
                                                                {c}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>University Name</label>
                                                    <input type="text" placeholder="e.g. Stanford University"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.role || ''} onChange={e => setNewRow({ ...newRow, role: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Country</label>
                                                    <CountryAutocomplete
                                                        value={newRow.country || ''}
                                                        onChange={(val) => setNewRow({ ...newRow, country: val })}
                                                        placeholder="Select Country"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>PhD Topic / Project (Required)</label>
                                                    <input autoFocus type="text" placeholder="e.g. NLP Research"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.title} onChange={e => setNewRow({ ...newRow, title: e.target.value })}
                                                        onKeyDown={e => e.key === 'Enter' && handleCreateApplication()} />
                                                </div>
                                            </div>

                                            {/* Row 2: Links + Funding */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <ExternalLink className="w-3 h-3" /> Source Link
                                                    </label>
                                                    <input type="url" placeholder="https://..."
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.source_link || ''} onChange={e => setNewRow({ ...newRow, source_link: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <LinkIcon className="w-3 h-3" /> Application Link
                                                    </label>
                                                    <input type="url" placeholder="https://..."
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.application_link || ''} onChange={e => setNewRow({ ...newRow, application_link: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <DollarSign className="w-3 h-3" /> Funding Amount
                                                    </label>
                                                    <input type="text" placeholder="e.g. $30,000/yr or Full Ride"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.funding_amount || ''} onChange={e => setNewRow({ ...newRow, funding_amount: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Application Type</label>
                                                    <div className="flex gap-1">
                                                        {['Central', 'Professor-Led'].map(t => (
                                                            <button key={t}
                                                                type="button"
                                                                onClick={() => setNewRow({ ...newRow, application_type: t === 'Professor-Led' ? 'Professor' : t })}
                                                                className="text-[11px] font-bold px-3 py-2 rounded-lg transition-all flex-1"
                                                                style={{
                                                                    backgroundColor: (newRow.application_type === t || (newRow.application_type === 'Professor' && t === 'Professor-Led'))
                                                                        ? 'var(--primary)' : 'var(--card-bg)',
                                                                    color: (newRow.application_type === t || (newRow.application_type === 'Professor' && t === 'Professor-Led'))
                                                                        ? '#fff' : 'var(--text-secondary)',
                                                                    border: '1px solid var(--border-color)',
                                                                }}
                                                            >
                                                                {t}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Row 3: Deadlines + Status + Priority */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <Calendar className="w-3 h-3" /> Portal Deadline
                                                    </label>
                                                    <input type="date" className="theme-input px-3 py-2 rounded-lg text-sm w-full [color-scheme:dark]"
                                                        value={newRow.deadline || ''} onChange={e => setNewRow({ ...newRow, deadline: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <Clock className="w-3 h-3" /> Email to Prof Deadline
                                                    </label>
                                                    <input type="date" className="theme-input px-3 py-2 rounded-lg text-sm w-full [color-scheme:dark]"
                                                        value={newRow.email_deadline || ''} onChange={e => setNewRow({ ...newRow, email_deadline: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Status</label>
                                                    <select className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.status} onChange={e => setNewRow({ ...newRow, status: e.target.value })}>
                                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Priority</label>
                                                    <select className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.priority} onChange={e => setNewRow({ ...newRow, priority: e.target.value })}>
                                                        {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Row 4: Notes */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Notes / Description</label>
                                                <textarea placeholder="Any specific details, requirements, or progress notes..."
                                                    className="theme-input px-3 py-2 rounded-lg text-sm w-full min-h-[60px] resize-none"
                                                    value={newRow.description || ''} onChange={e => setNewRow({ ...newRow, description: e.target.value })} />
                                            </div>

                                            {/* Row 5: Professor Section (New Row Version) */}
                                            <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                                <div className="flex items-center justify-between mb-4">
                                                    <h5 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Professor Information</h5>
                                                    <button type="button" onClick={addLocalProfessor} className="text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                                                        <Plus className="w-3 h-3" /> Add Professor
                                                    </button>
                                                </div>

                                                {newProfessors.map((prof, idx) => (
                                                    <div key={idx} className="mb-4 p-4 rounded-xl relative" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                        <button onClick={() => removeLocalProfessor(idx)} className="absolute top-3 right-3 p-1 rounded-lg opacity-30 hover:opacity-100 hover:bg-red-50 text-red-500 transition-all">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <h6 className="text-[10px] font-bold uppercase mb-3" style={{ color: 'var(--primary)' }}>Professor {idx + 1}</h6>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Name *</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="Prof. Name" value={prof.name} onChange={e => updateLocalProfessor(idx, 'name', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                                                                <input type="email" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="email@uni.edu" value={prof.email} onChange={e => updateLocalProfessor(idx, 'email', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="linkedin.com/in/..." value={prof.linkedin_url} onChange={e => updateLocalProfessor(idx, 'linkedin_url', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="e.g. NLP" value={prof.research_interest} onChange={e => updateLocalProfessor(idx, 'research_interest', e.target.value)} />
                                                            </div>
                                                        </div>
                                                        <div className="mt-3">
                                                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                                                            <textarea className="theme-input px-3 py-1.5 rounded-lg text-xs w-full min-h-[40px] resize-none" placeholder="Notes..." value={prof.note} onChange={e => updateLocalProfessor(idx, 'note', e.target.value)} />
                                                        </div>
                                                    </div>
                                                ))}

                                                {newProfessors.length === 0 && (
                                                    <div className="text-center py-4 rounded-xl bg-white/30 border-dashed border" style={{ borderColor: 'var(--border-color)' }}>
                                                        <p className="text-[10px] text-muted-foreground">Add professor information by clicking the button above</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add New Button */}
            {!showNewRow && (
                <button
                    onClick={() => setShowNewRow(true)}
                    className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                        border: '2px dashed var(--primary)',
                        color: 'var(--primary)',
                        backgroundColor: 'transparent',
                    }}
                >
                    <Plus className="w-4 h-4" /> Add New PhD Application
                </button>
            )}

            {/* Empty State */}
            {applications.length === 0 && !showNewRow && (
                <div className="text-center py-16 rounded-2xl" style={{ border: '1px dashed var(--border-color)' }}>
                    <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'var(--primary-soft)' }}>
                        <Target className="w-8 h-8" style={{ color: 'var(--primary)' }} />
                    </div>
                    <h3 className="text-lg font-bold mb-2">No PhD Applications Yet</h3>
                    <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Start tracking your PhD applications by adding your first one.</p>
                    <button
                        onClick={() => setShowNewRow(true)}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm text-white"
                        style={{ backgroundColor: 'var(--primary)' }}
                    >
                        <Plus className="w-4 h-4 inline mr-2" /> Add First Application
                    </button>
                </div>
            )}
        </div>
    );
}


// =============================================
// Professor Section (expanded inside each row)
// =============================================

interface ProfessorSectionProps {
    applicationId: number;
    professors: ApplicationProfessor[];
    onRefresh: () => void;
}

function ProfessorSection({ applicationId, professors, onRefresh }: ProfessorSectionProps) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingProfId, setEditingProfId] = useState<number | null>(null);
    const [editData, setEditData] = useState<Partial<ApplicationProfessorCreate>>({});
    const [newProf, setNewProf] = useState<ApplicationProfessorCreate>({
        name: '',
        email: '',
        linkedin_url: '',
        research_interest: '',
        note: '',
        sort_order: professors.length,
    });

    const handleAddProfessor = async () => {
        if (!newProf.name.trim()) return;
        setSaving(true);
        try {
            await ApplicationProfessorService.create(applicationId, newProf);
            setShowAddForm(false);
            setNewProf({ name: '', email: '', linkedin_url: '', research_interest: '', note: '', sort_order: professors.length + 1 });
            onRefresh();
        } catch (err) {
            console.error('Failed to add professor', err);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateProfessor = async (profId: number) => {
        setSaving(true);
        try {
            await ApplicationProfessorService.update(applicationId, profId, editData);
            setEditingProfId(null);
            setEditData({});
            onRefresh();
        } catch (err) {
            console.error('Failed to update professor', err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteProfessor = async (profId: number) => {
        if (!confirm('Remove this professor?')) return;
        try {
            await ApplicationProfessorService.delete(applicationId, profId);
            onRefresh();
        } catch (err) {
            console.error('Failed to delete professor', err);
        }
    };

    const startEditing = (prof: ApplicationProfessor) => {
        setEditingProfId(prof.id);
        setEditData({
            name: prof.name,
            email: prof.email || '',
            linkedin_url: prof.linkedin_url || '',
            research_interest: prof.research_interest || '',
            note: prof.note || '',
        });
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Professors ({professors.length})
                </h4>
                {!showAddForm && (
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition-all"
                        style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
                    >
                        <Plus className="w-3 h-3" /> Add Professor
                    </button>
                )}
            </div>

            {/* Existing Professors */}
            {professors.map((prof, idx) => (
                <div
                    key={prof.id}
                    className="rounded-xl p-4 transition-all"
                    style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                            Professor {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                            {editingProfId !== prof.id && (
                                <button
                                    onClick={() => startEditing(prof)}
                                    className="text-xs px-2 py-1 rounded-lg transition-all flex items-center gap-1"
                                    style={{ color: 'var(--primary)' }}
                                >
                                    <Edit3 className="w-3 h-3" /> Edit
                                </button>
                            )}
                            <button
                                onClick={() => handleDeleteProfessor(prof.id)}
                                className="p-1 rounded-lg transition-all opacity-50 hover:opacity-100"
                                style={{ color: 'var(--badge-critical-text)' }}
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {editingProfId === prof.id ? (
                        /* Edit Mode */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Professor Name *</label>
                                <div className="relative">
                                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.name || ''} onChange={e => setEditData({ ...editData, name: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.email || ''} onChange={e => setEditData({ ...editData, email: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn ID</label>
                                <div className="relative">
                                    <Linkedin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="linkedin.com/in/..." value={editData.linkedin_url || ''} onChange={e => setEditData({ ...editData, linkedin_url: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                                <div className="relative">
                                    <Microscope className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.research_interest || ''} onChange={e => setEditData({ ...editData, research_interest: e.target.value })} />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                                <div className="relative">
                                    <FileText className="absolute left-2.5 top-3 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <textarea className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm min-h-[60px] resize-none" value={editData.note || ''} onChange={e => setEditData({ ...editData, note: e.target.value })} />
                                </div>
                            </div>
                            <div className="md:col-span-2 flex gap-2 justify-end">
                                <button onClick={() => setEditingProfId(null)} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                                <button onClick={() => handleUpdateProfessor(prof.id)} disabled={saving} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{ backgroundColor: 'var(--primary)' }}>
                                    {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* View Mode */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                            <div className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                <span className="text-sm font-medium">{prof.name}</span>
                            </div>
                            {prof.email && (
                                <div className="flex items-center gap-2">
                                    <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <a href={`mailto:${prof.email}`} className="text-sm hover:underline" style={{ color: 'var(--primary)' }}>{prof.email}</a>
                                </div>
                            )}
                            {prof.linkedin_url && (
                                <div className="flex items-center gap-2">
                                    <Linkedin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <a href={prof.linkedin_url.startsWith('http') ? prof.linkedin_url : `https://${prof.linkedin_url}`} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline" style={{ color: 'var(--primary)' }}>
                                        {prof.linkedin_url.replace(/^https?:\/\/(www\.)?/, '')}
                                    </a>
                                </div>
                            )}
                            {prof.research_interest && (
                                <div className="flex items-center gap-2">
                                    <Microscope className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{prof.research_interest}</span>
                                </div>
                            )}
                            {prof.note && (
                                <div className="flex items-start gap-2 md:col-span-2 lg:col-span-3">
                                    <FileText className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: 'var(--text-secondary)' }} />
                                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{prof.note}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}

            {/* Add Professor Form */}
            {showAddForm && (
                <div className="rounded-xl p-4 animate-in fade-in slide-in-from-top-2 duration-300" style={{ backgroundColor: 'var(--card-bg)', border: '2px dashed var(--primary)' }}>
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                            New Professor {professors.length + 1}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Professor Name *</label>
                            <div className="relative">
                                <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input autoFocus className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="e.g. Prof. John Smith"
                                    value={newProf.name} onChange={e => setNewProf({ ...newProf, name: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                            <div className="relative">
                                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="john.smith@university.edu"
                                    value={newProf.email || ''} onChange={e => setNewProf({ ...newProf, email: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn ID</label>
                            <div className="relative">
                                <Linkedin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="linkedin.com/in/johnsmith"
                                    value={newProf.linkedin_url || ''} onChange={e => setNewProf({ ...newProf, linkedin_url: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                            <div className="relative">
                                <Microscope className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="e.g. Natural Language Processing"
                                    value={newProf.research_interest || ''} onChange={e => setNewProf({ ...newProf, research_interest: e.target.value })} />
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                            <div className="relative">
                                <FileText className="absolute left-2.5 top-3 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <textarea className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm min-h-[60px] resize-none" placeholder="Any notes about this professor..."
                                    value={newProf.note || ''} onChange={e => setNewProf({ ...newProf, note: e.target.value })} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 justify-end mt-3">
                        <button onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-lg text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                        <button
                            onClick={handleAddProfessor}
                            disabled={saving || !newProf.name.trim()}
                            className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1"
                            style={{ backgroundColor: 'var(--primary)', opacity: saving || !newProf.name.trim() ? 0.5 : 1 }}
                        >
                            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                            Add Professor
                        </button>
                    </div>
                </div>
            )}

            {/* Empty Professors State */}
            {professors.length === 0 && !showAddForm && (
                <div className="text-center py-4 rounded-xl" style={{ border: '1px dashed var(--border-color)' }}>
                    <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>No professors added yet</p>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="text-xs font-bold px-3 py-1 rounded-lg"
                        style={{ color: 'var(--primary)' }}
                    >
                        <Plus className="w-3 h-3 inline mr-1" /> Add First Professor
                    </button>
                </div>
            )}
        </div>
    );
}
