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
} from 'lucide-react';
import api from '@/lib/api';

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
};

const sentimentConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    'Positive': { icon: CheckCircle2, label: 'Positive', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    'Neutral': { icon: MessageSquare, label: 'Neutral', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    'Negative': { icon: XCircle, label: 'Negative', color: 'text-red-400', bg: 'bg-red-500/10' },
    'No Response': { icon: Clock, label: 'No Response', color: 'text-zinc-400', bg: 'bg-zinc-500/10' },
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
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this supervisor?')) {
            try {
                await api.delete(`supervisors/${id}`);
                fetchAll();
            } catch (err) {
                console.error("Failed to delete supervisor", err);
            }
        }
    };

    const isFollowUpDue = (date: string | null) => {
        if (!date) return false;
        return new Date(date) <= new Date();
    };

    if (loading) {
        return <div className="text-center py-8 text-zinc-500">Loading supervisors...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Stats Bar */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4">
                        <p className="text-zinc-500 text-xs font-bold uppercase">Total</p>
                        <p className="text-2xl font-bold mt-1">{stats.total}</p>
                    </div>
                    <div className="bg-[#18181b] border border-emerald-500/20 rounded-xl p-4">
                        <p className="text-emerald-400 text-xs font-bold uppercase">Positive</p>
                        <p className="text-2xl font-bold mt-1 text-emerald-400">{stats.positive_responses}</p>
                    </div>
                    <div className="bg-[#18181b] border border-amber-500/20 rounded-xl p-4">
                        <p className="text-amber-400 text-xs font-bold uppercase">Awaiting</p>
                        <p className="text-2xl font-bold mt-1 text-amber-400">{stats.awaiting_response}</p>
                    </div>
                    <div className="bg-[#18181b] border border-red-500/20 rounded-xl p-4">
                        <p className="text-red-400 text-xs font-bold uppercase">Follow-ups Due</p>
                        <p className="text-2xl font-bold mt-1 text-red-400">{stats.follow_ups_due}</p>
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
                <div className="text-center py-12 bg-[#18181b] border border-dashed border-[#27272a] rounded-2xl">
                    <BookOpen className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-zinc-300">No Supervisors Yet</h3>
                    <p className="text-zinc-500 text-sm mt-1">Start tracking potential PhD supervisors.</p>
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
                                className={`bg-[#18181b] border rounded-2xl p-5 transition-all hover:border-zinc-600 ${needsFollowUp ? 'border-amber-500/40' : 'border-[#27272a]'
                                    }`}
                            >
                                {needsFollowUp && (
                                    <div className="flex items-center gap-2 mb-3 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                                        <span className="text-xs font-bold text-amber-400">Follow-up Recommended</span>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="font-bold text-lg">{sup.name}</h3>
                                        {sup.university && (
                                            <p className="text-zinc-500 text-sm flex items-center gap-1">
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
                                    <p className="text-xs text-zinc-400 mb-3 line-clamp-2">
                                        <span className="text-zinc-600 font-bold">Research: </span>{sup.research_area}
                                    </p>
                                )}

                                <div className="grid grid-cols-2 gap-3 text-xs text-zinc-500 mb-4">
                                    {sup.email && (
                                        <div className="flex items-center gap-1.5">
                                            <Mail className="w-3 h-3" />
                                            <span className="truncate">{sup.email}</span>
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
                                            <span className={needsFollowUp ? 'text-amber-400 font-bold' : ''}>
                                                Follow-up: {sup.follow_up_due_date}
                                            </span>
                                        </div>
                                    )}
                                    {sup.website && (
                                        <a href={sup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300">
                                            <ExternalLink className="w-3 h-3" />
                                            <span>Profile</span>
                                        </a>
                                    )}
                                </div>

                                {sup.notes && (
                                    <p className="text-xs text-zinc-500 bg-zinc-900/50 p-2 rounded-lg mb-3 line-clamp-2">
                                        {sup.notes}
                                    </p>
                                )}

                                <div className="flex gap-2 pt-3 border-t border-[#27272a]">
                                    <button
                                        onClick={() => handleEdit(sup)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-zinc-400 hover:text-blue-400 hover:bg-blue-500/5 rounded-lg transition-all"
                                    >
                                        <Edit3 className="w-3 h-3" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(sup.id)}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-zinc-500 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all"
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
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                    <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">
                                {editingId ? 'Edit Supervisor' : 'Add Supervisor'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Name *</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="Prof. John Smith"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">University</label>
                                    <input
                                        type="text"
                                        value={form.university}
                                        onChange={(e) => setForm({ ...form, university: e.target.value })}
                                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        placeholder="MIT"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        placeholder="prof@uni.edu"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Research Area</label>
                                <input
                                    type="text"
                                    value={form.research_area}
                                    onChange={(e) => setForm({ ...form, research_area: e.target.value })}
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="Machine Learning, Climate Science..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Email Sent Date</label>
                                    <input
                                        type="date"
                                        value={form.email_sent_date}
                                        onChange={(e) => setForm({ ...form, email_sent_date: e.target.value })}
                                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Follow-up Due</label>
                                    <input
                                        type="date"
                                        value={form.follow_up_due_date}
                                        onChange={(e) => setForm({ ...form, follow_up_due_date: e.target.value })}
                                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Response Sentiment</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(sentimentConfig).map(([key, config]) => {
                                        const Icon = config.icon;
                                        return (
                                            <button
                                                key={key}
                                                onClick={() => setForm({ ...form, response_sentiment: key })}
                                                className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-xs font-bold transition-all ${form.response_sentiment === key
                                                    ? `${config.bg} ${config.color} border-current`
                                                    : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                                                    }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                <span className="text-[10px]">{config.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Website</label>
                                <input
                                    type="url"
                                    value={form.website}
                                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="https://..."
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Notes</label>
                                <textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    rows={3}
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                    placeholder="Meeting notes, research alignment..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#27272a]">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-zinc-400 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!form.name}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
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
