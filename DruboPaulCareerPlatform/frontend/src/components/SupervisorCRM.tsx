"use client";

import React, { useState, useEffect } from 'react';
import {
    UserPlus,
    Mail,
    Calendar,
    MessageSquare,
    AlertTriangle,
    CheckCircle2,
    Clock,
    XCircle,
    Edit3,
    Trash2,
    X,
    Globe,
    BookOpen,
    ExternalLink,
    Bell,
} from 'lucide-react';
import api from '@/lib/api';
import QuickReminderSettings from './QuickReminderSettings';

interface SupervisorData {
    id: number;
    name: string;
    university: string | null;
    email: string | null;
    email_sent_date: string | null;
    response_sentiment: string;
    follow_up_due_date: string | null;
    notes: string | null;
    research_area: string | null;
    website: string | null;
    reminders_enabled?: boolean;
    reminder_days?: string;
    user_id: number;
    created_at: string;
    updated_at: string;
}

interface SupervisorForm {
    name: string;
    university: string;
    email: string;
    email_sent_date: string;
    response_sentiment: string;
    follow_up_due_date: string;
    notes: string;
    research_area: string;
    website: string;
    reminders_enabled: boolean;
    reminder_days: string;
}

const emptySupervisorForm: SupervisorForm = {
    name: '',
    university: '',
    email: '',
    email_sent_date: '',
    response_sentiment: 'No Response',
    follow_up_due_date: '',
    notes: '',
    research_area: '',
    website: '',
    reminders_enabled: true,
    reminder_days: '',
};

const sentimentConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    'Positive': { icon: CheckCircle2, label: 'Positive', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    'Neutral': { icon: MessageSquare, label: 'Neutral', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    'Negative': { icon: XCircle, label: 'Negative', color: 'text-red-400', bg: 'bg-red-500/10' },
    'No Response': { icon: Clock, label: 'No Response', color: 'text-[var(--text-secondary)]', bg: 'bg-zinc-500/10' },
};

export default function SupervisorCRM() {
    const [supervisors, setSupervisors] = useState<SupervisorData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<SupervisorForm>(emptySupervisorForm);
    const [stats, setStats] = useState<any>(null);

    const fetchAll = async () => {
        try {
            const [supRes, statsRes] = await Promise.all([
                api.get('supervisors/'),
                api.get('supervisors/stats'),
            ]);
            setSupervisors(supRes.data);
            setStats(statsRes.data);
        } catch (err) {
            console.error("Failed to fetch supervisors", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleSubmit = async () => {
        try {
            const payload: any = { ...form };
            if (!payload.email_sent_date) delete payload.email_sent_date;
            if (!payload.follow_up_due_date) delete payload.follow_up_due_date;

            if (editingId) {
                await api.put(`supervisors/${editingId}`, payload);
            } else {
                await api.post('supervisors/', payload);
            }
            setShowModal(false);
            setEditingId(null);
            setForm(emptySupervisorForm);
            fetchAll();
        } catch (err) {
            console.error("Failed to save supervisor", err);
        }
    };

    const handleEdit = (sup: SupervisorData) => {
        setEditingId(sup.id);
        setForm({
            name: sup.name,
            university: sup.university || '',
            email: sup.email || '',
            email_sent_date: sup.email_sent_date || '',
            response_sentiment: sup.response_sentiment,
            follow_up_due_date: sup.follow_up_due_date || '',
            notes: sup.notes || '',
            research_area: sup.research_area || '',
            website: sup.website || '',
            reminders_enabled: sup.reminders_enabled ?? true,
            reminder_days: sup.reminder_days || '',
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`supervisors/${id}`);
            fetchAll();
        } catch (err) {
            console.error("Failed to delete supervisor", err);
        }
    };

    const isFollowUpDue = (date: string | null) => {
        if (!date) return false;
        return new Date(date) <= new Date();
    };

    if (loading) {
        return <div className="text-center py-8 text-[var(--text-secondary)]">Loading supervisors...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Stats Bar */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl p-4 shadow-sm">
                        <p className="text-[var(--text-secondary)] text-xs font-bold uppercase">Total</p>
                        <p className="text-2xl font-bold mt-1 text-[var(--text-primary)]">{stats.total}</p>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-emerald-500/20 rounded-xl p-4 shadow-sm">
                        <p className="text-emerald-500 text-xs font-bold uppercase">Positive</p>
                        <p className="text-2xl font-bold mt-1 text-emerald-500">{stats.positive_responses}</p>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-amber-500/20 rounded-xl p-4 shadow-sm">
                        <p className="text-amber-500 text-xs font-bold uppercase">Awaiting</p>
                        <p className="text-2xl font-bold mt-1 text-amber-500">{stats.awaiting_response}</p>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-red-500/20 rounded-xl p-4 shadow-sm">
                        <p className="text-red-500 text-xs font-bold uppercase">Follow-ups Due</p>
                        <p className="text-2xl font-bold mt-1 text-red-500">{stats.follow_ups_due}</p>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Supervisor CRM</h2>
                <button
                    onClick={() => { setForm(emptySupervisorForm); setEditingId(null); setShowModal(true); }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm transition-all"
                >
                    <UserPlus className="w-4 h-4" />
                    Add Supervisor
                </button>
            </div>

            {/* Supervisor Cards */}
            {supervisors.length === 0 ? (
                <div className="text-center py-12 bg-[var(--card-bg)] border border-dashed border-[var(--border-color)] rounded-2xl">
                    <BookOpen className="w-10 h-10 text-[var(--text-secondary)] mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">No Supervisors Yet</h3>
                    <p className="text-[var(--text-secondary)] text-sm mt-1">Start tracking potential PhD supervisors.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {supervisors.map((sup) => {
                        const sentiment = sentimentConfig[sup.response_sentiment] || sentimentConfig['No Response'];
                        const SentimentIcon = sentiment.icon;
                        const needsFollowUp = isFollowUpDue(sup.follow_up_due_date) && sup.response_sentiment !== 'Positive';

                        return (
                            <div
                                key={sup.id}
                                className={`bg-[var(--card-bg)] border rounded-2xl p-5 transition-all hover:border-gray-400 shadow-sm ${needsFollowUp ? 'border-amber-500/40' : 'border-[var(--border-color)]'
                                    }`}
                            >
                                {needsFollowUp && (
                                    <div className="flex items-center gap-2 mb-3 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                        <span className="text-xs font-bold text-amber-500">Follow-up Recommended</span>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="font-bold text-lg text-[var(--text-primary)]">{sup.name}</h3>
                                        {sup.university && (
                                            <p className="text-[var(--text-secondary)] text-sm flex items-center gap-1 mt-1">
                                                <Globe className="w-3 h-3" />
                                                {sup.university}
                                            </p>
                                        )}
                                    </div>
                                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${sentiment.bg}`}>
                                        <SentimentIcon className={`w-3.5 h-3.5 ${sentiment.color}`} />
                                        <span className={`text-xs font-bold ${sentiment.color}`}>{sentiment.label}</span>
                                    </div>
                                </div>

                                {sup.research_area && (
                                    <p className="text-xs text-[var(--text-secondary)] mb-3 line-clamp-2 mt-2">
                                        <span className="text-[var(--text-primary)] font-bold">Research: </span>{sup.research_area}
                                    </p>
                                )}

                                <div className="grid grid-cols-2 gap-3 text-xs text-[var(--text-secondary)] mb-4 mt-4">
                                    {sup.email && (
                                        <div className="flex items-center gap-1.5">
                                            <Mail className="w-3 h-3" />
                                            <span className="truncate lg:max-w-[200px]">{sup.email}</span>
                                        </div>
                                    )}
                                    {sup.email_sent_date && (
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-3 h-3" />
                                            <span>Sent: {sup.email_sent_date}</span>
                                        </div>
                                    )}
                                    {sup.follow_up_due_date && (
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3 h-3" />
                                            <span className={needsFollowUp ? 'text-amber-500 font-bold' : ''}>
                                                Follow-up: {sup.follow_up_due_date}
                                            </span>
                                        </div>
                                    )}
                                    {sup.website && (
                                        <a href={sup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-500 hover:text-blue-400">
                                            <ExternalLink className="w-3 h-3" />
                                            <span>Profile</span>
                                        </a>
                                    )}
                                </div>

                                {sup.notes && (
                                    <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] border border-[var(--border-color)] p-2 rounded-lg mb-3 line-clamp-2">
                                        {sup.notes}
                                    </p>
                                )}

                                <div className="mt-4 mb-4 p-3 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border-color)]">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                                                <Bell className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-xs font-bold text-[var(--text-primary)]">Follow-up Reminder</span>
                                        </div>
                                    </div>
                                    <QuickReminderSettings
                                        enabled={sup.reminders_enabled ?? true}
                                        days={sup.reminder_days || ''}
                                        onToggle={async (enabled: boolean) => {
                                            try {
                                                await api.put(`supervisors/${sup.id}`, {
                                                    reminders_enabled: enabled,
                                                });
                                                fetchAll();
                                            } catch (err) {
                                                console.error("Failed to update reminder settings", err);
                                            }
                                        }}
                                        onDaysChange={async (days: string | null) => {
                                            try {
                                                await api.put(`supervisors/${sup.id}`, {
                                                    reminder_days: days
                                                });
                                                fetchAll();
                                            } catch (err) {
                                                console.error("Failed to update reminder settings", err);
                                            }
                                        }}
                                    />
                                </div>

                                <div className="flex gap-2 pt-3 border-t border-[var(--border-color)]">
                                    <button
                                        onClick={() => handleEdit(sup)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-blue-500 hover:bg-blue-500/5 rounded-lg transition-all"
                                    >
                                        <Edit3 className="w-3 h-3" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(sup.id)}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-[var(--card-bg)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">
                                {editingId ? 'Edit Supervisor' : 'Add Supervisor'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Name *</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="Prof. John Smith"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">University</label>
                                    <input
                                        type="text"
                                        value={form.university}
                                        onChange={(e) => setForm({ ...form, university: e.target.value })}
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        placeholder="MIT"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        placeholder="prof@uni.edu"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Research Area</label>
                                <input
                                    type="text"
                                    value={form.research_area}
                                    onChange={(e) => setForm({ ...form, research_area: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="Machine Learning, Climate Science..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Email Sent Date</label>
                                    <input
                                        type="date"
                                        value={form.email_sent_date}
                                        onChange={(e) => setForm({ ...form, email_sent_date: e.target.value })}
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Follow-up Due</label>
                                    <input
                                        type="date"
                                        value={form.follow_up_due_date}
                                        onChange={(e) => setForm({ ...form, follow_up_due_date: e.target.value })}
                                        className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Response Sentiment</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(sentimentConfig).map(([key, config]) => {
                                        const Icon = config.icon;
                                        return (
                                            <button
                                                key={key}
                                                onClick={() => setForm({ ...form, response_sentiment: key })}
                                                className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-xs font-bold transition-all ${form.response_sentiment === key
                                                    ? `${config.bg} ${config.color} border-current ring-1 ring-current`
                                                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-blue-500/50'
                                                    }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                <span className="text-[10px] text-center">{config.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Website</label>
                                <input
                                    type="url"
                                    value={form.website}
                                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="https://..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2 py-2">
                                    <input
                                        type="checkbox"
                                        id="reminders_enabled"
                                        checked={form.reminders_enabled}
                                        onChange={(e) => setForm({ ...form, reminders_enabled: e.target.checked })}
                                        className="w-4 h-4 rounded border-[var(--border-color)] text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="reminders_enabled" className="text-sm font-bold text-[var(--text-secondary)]">Enable Reminders</label>
                                </div>
                            </div>

                            {form.reminders_enabled && (
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-2">Custom Reminder Days</label>
                                    <QuickReminderSettings
                                        enabled={form.reminders_enabled}
                                        days={form.reminder_days}
                                        onToggle={(enabled: boolean) => setForm({ ...form, reminders_enabled: enabled })}
                                        onDaysChange={(days: string | null) => setForm({ ...form, reminder_days: days || '' })}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Notes</label>
                                <textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    rows={3}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                    placeholder="Meeting notes, research alignment..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--border-color)]">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors font-bold text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!form.name}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 text-sm"
                            >
                                {editingId ? 'Update' : 'Add Supervisor'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
