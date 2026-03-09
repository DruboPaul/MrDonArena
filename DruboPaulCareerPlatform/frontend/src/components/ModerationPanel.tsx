"use client";

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import {
    Shield,
    CheckCircle2,
    XCircle,
    Eye,
    Clock,
    Filter,
    Loader2,
    ChevronDown,
    ChevronUp,
    Globe,
    GraduationCap,
    DollarSign,
    Calendar,
    Edit3,
    ShieldCheck,
    MessageSquare,
    AlertTriangle,
    X,
} from 'lucide-react';

const API = 'https://laudable-clarity-production.up.railway.app/api/v1';

interface Opportunity {
    id: number;
    title: string;
    university_name: string;
    country: string;
    department?: string;
    degree_type: string;
    funding_type: string;
    deadline?: string;
    description?: string;
    submission_status: string;
    is_verified: boolean;
    is_public: boolean;
    views_count: number;
    saves_count: number;
    created_at: string;
    submitter_email?: string;
    review_notes?: string;
    application_link?: string;
    source_url?: string;
    stipend_min?: number;
    stipend_max?: number;
    tuition_covered?: boolean;
    health_insurance?: boolean;
    start_term?: string;
    contact_person?: string;
    contact_email?: string;
}

export default function ModerationPanel() {
    const token = Cookies.get('token');
    const [queue, setQueue] = useState<Opportunity[]>([]);
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, verified: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [reviewNotes, setReviewNotes] = useState<{ [key: number]: string }>({});
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    // Edit modal state
    const [editModal, setEditModal] = useState<Opportunity | null>(null);
    const [editForm, setEditForm] = useState<any>({});

    const headers = { Authorization: `Bearer ${token}` };

    const fetchQueue = useCallback(async () => {
        setLoading(true);
        try {
            const [queueRes, statsRes] = await Promise.all([
                axios.get(`${API}/moderation/queue?status=${filter}&per_page=50`, { headers }),
                axios.get(`${API}/moderation/stats`, { headers }),
            ]);
            setQueue(queueRes.data.items || []);
            setStats(statsRes.data);
        } catch (err) {
            console.error('Failed to fetch moderation data', err);
        } finally {
            setLoading(false);
        }
    }, [filter, token]);

    useEffect(() => { fetchQueue(); }, [fetchQueue]);

    const handleApprove = async (id: number) => {
        setActionLoading(id);
        try {
            await axios.put(`${API}/moderation/${id}/approve`, { review_notes: reviewNotes[id] || null }, { headers });
            await fetchQueue();
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Failed');
        } finally { setActionLoading(null); }
    };

    const handleReject = async (id: number) => {
        if (!reviewNotes[id]) { alert('Please add a review note before rejecting.'); return; }
        setActionLoading(id);
        try {
            await axios.put(`${API}/moderation/${id}/reject`, { review_notes: reviewNotes[id] }, { headers });
            await fetchQueue();
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Failed');
        } finally { setActionLoading(null); }
    };

    const handleVerify = async (id: number) => {
        setActionLoading(id);
        try {
            await axios.put(`${API}/moderation/${id}/verify`, {}, { headers });
            await fetchQueue();
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Failed');
        } finally { setActionLoading(null); }
    };

    const handleEditApprove = async () => {
        if (!editModal) return;
        setActionLoading(editModal.id);
        try {
            await axios.put(`${API}/moderation/${editModal.id}/edit`, editForm, { headers });
            setEditModal(null);
            await fetchQueue();
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Failed');
        } finally { setActionLoading(null); }
    };

    const openEditModal = (opp: Opportunity) => {
        setEditForm({
            title: opp.title,
            university_name: opp.university_name,
            country: opp.country,
            department: opp.department || '',
            degree_type: opp.degree_type,
            funding_type: opp.funding_type,
            deadline: opp.deadline || '',
            description: opp.description || '',
            review_notes: '',
        });
        setEditModal(opp);
    };

    const statusColor = (s: string) => {
        switch (s) {
            case 'pending': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
            case 'approved': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
            case 'rejected': return 'bg-red-500/15 text-red-400 border-red-500/30';
            default: return 'bg-zinc-800 text-[var(--text-secondary)] border-zinc-700';
        }
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                    { label: 'Pending', value: stats.pending, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    { label: 'Approved', value: stats.approved, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                    { label: 'Rejected', value: stats.rejected, color: 'text-red-400', bg: 'bg-red-500/10' },
                    { label: 'Verified', value: stats.verified, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { label: 'Total', value: stats.total, color: 'text-zinc-300', bg: 'bg-zinc-800' },
                ].map(s => (
                    <div key={s.label} className={`${s.bg} rounded-xl p-4 border border-white/5`}>
                        <p className="text-[10px] uppercase font-bold text-[var(--text-secondary)] mb-1">{s.label}</p>
                        <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
                {['pending', 'approved', 'rejected', 'all'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${filter === f ? 'bg-blue-600 text-white' : 'bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-white border border-[var(--border-color)]'
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Queue */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                </div>
            ) : queue.length === 0 ? (
                <div className="text-center py-20">
                    <Shield className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                    <p className="text-[var(--text-secondary)] font-bold">No submissions in this category</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {queue.map(opp => (
                        <div key={opp.id} className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
                            {/* Row Header */}
                            <button
                                onClick={() => setExpandedId(expandedId === opp.id ? null : opp.id)}
                                className="w-full flex items-center gap-4 p-5 hover:bg-[#1f1f23] transition-colors text-left"
                            >
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-sm truncate">{opp.title}</h3>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor(opp.submission_status)}`}>
                                            {opp.submission_status}
                                        </span>
                                        {opp.is_verified && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                                                <ShieldCheck className="w-3 h-3" /> Verified
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                                        <span>🏛 {opp.university_name}</span>
                                        <span>📍 {opp.country}</span>
                                        <span>📧 {opp.submitter_email}</span>
                                        <span>📅 {new Date(opp.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                {expandedId === opp.id ? <ChevronUp className="w-5 h-5 text-[var(--text-secondary)]" /> : <ChevronDown className="w-5 h-5 text-[var(--text-secondary)]" />}
                            </button>

                            {/* Expanded Details */}
                            {expandedId === opp.id && (
                                <div className="border-t border-[var(--border-color)] bg-[#111114] p-6 space-y-4">
                                    {/* Quick Preview */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div><span className="text-[var(--text-secondary)] text-xs block mb-1">Degree</span><span className="font-bold">{opp.degree_type}</span></div>
                                        <div><span className="text-[var(--text-secondary)] text-xs block mb-1">Funding</span><span className="font-bold">{opp.funding_type}</span></div>
                                        <div><span className="text-[var(--text-secondary)] text-xs block mb-1">Deadline</span><span className="font-bold">{opp.deadline || '—'}</span></div>
                                        <div><span className="text-[var(--text-secondary)] text-xs block mb-1">Department</span><span className="font-bold">{opp.department || '—'}</span></div>
                                    </div>

                                    {opp.description && (
                                        <div>
                                            <p className="text-xs text-[var(--text-secondary)] mb-1 font-bold">Description</p>
                                            <p className="text-sm text-zinc-300 bg-[#09090b] p-3 rounded-xl">{opp.description}</p>
                                        </div>
                                    )}

                                    {opp.application_link && (
                                        <p className="text-xs text-blue-400">
                                            🔗 <a href={opp.application_link} target="_blank" rel="noopener noreferrer" className="underline">{opp.application_link}</a>
                                        </p>
                                    )}

                                    {/* Review Notes Input */}
                                    <div>
                                        <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Review Notes</label>
                                        <textarea
                                            rows={2}
                                            placeholder="Add review notes (required for rejection)..."
                                            value={reviewNotes[opp.id] || ''}
                                            onChange={(e) => setReviewNotes({ ...reviewNotes, [opp.id]: e.target.value })}
                                            className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2 rounded-xl text-sm focus:outline-none resize-none"
                                        />
                                    </div>

                                    {opp.review_notes && (
                                        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
                                            <p className="text-[10px] uppercase text-amber-500 font-bold mb-1">Previous Review Notes</p>
                                            <p className="text-sm text-zinc-300">{opp.review_notes}</p>
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-3 pt-2 border-t border-[var(--border-color)]">
                                        {opp.submission_status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(opp.id)}
                                                    disabled={actionLoading === opp.id}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-50"
                                                >
                                                    {actionLoading === opp.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleReject(opp.id)}
                                                    disabled={actionLoading === opp.id}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-red-600/10 text-red-400 hover:bg-red-600 hover:text-white transition-all disabled:opacity-50"
                                                >
                                                    <XCircle className="w-3.5 h-3.5" /> Reject
                                                </button>
                                                <button
                                                    onClick={() => openEditModal(opp)}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white transition-all"
                                                >
                                                    <Edit3 className="w-3.5 h-3.5" /> Edit & Approve
                                                </button>
                                            </>
                                        )}
                                        {opp.submission_status === 'approved' && !opp.is_verified && (
                                            <button
                                                onClick={() => handleVerify(opp.id)}
                                                disabled={actionLoading === opp.id}
                                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all disabled:opacity-50"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" /> Mark Verified
                                            </button>
                                        )}
                                        {opp.submission_status === 'rejected' && (
                                            <button
                                                onClick={() => handleApprove(opp.id)}
                                                disabled={actionLoading === opp.id}
                                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all disabled:opacity-50"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Re-Approve
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Edit & Approve Modal */}
            {editModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <Edit3 className="w-5 h-5 text-blue-500" /> Edit & Approve
                            </h3>
                            <button onClick={() => setEditModal(null)} className="text-[var(--text-secondary)] hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {[
                                { key: 'title', label: 'Title' },
                                { key: 'university_name', label: 'University' },
                                { key: 'country', label: 'Country' },
                                { key: 'department', label: 'Department' },
                                { key: 'deadline', label: 'Deadline', type: 'date' },
                            ].map(f => (
                                <div key={f.key}>
                                    <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">{f.label}</label>
                                    <input
                                        type={f.type || 'text'}
                                        value={editForm[f.key] || ''}
                                        onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })}
                                        className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none"
                                    />
                                </div>
                            ))}

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Degree</label>
                                    <select value={editForm.degree_type} onChange={(e) => setEditForm({ ...editForm, degree_type: e.target.value })}
                                        className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2.5 rounded-xl text-sm">
                                        <option>PhD</option><option>Masters</option><option>PostDoc</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Funding</label>
                                    <select value={editForm.funding_type} onChange={(e) => setEditForm({ ...editForm, funding_type: e.target.value })}
                                        className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2.5 rounded-xl text-sm">
                                        <option>Unknown</option><option>Fully Funded</option><option>Partial</option><option>Self-Funded</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Description</label>
                                <textarea rows={3} value={editForm.description || ''}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none resize-none" />
                            </div>

                            <div>
                                <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Review Notes</label>
                                <textarea rows={2} value={editForm.review_notes || ''} placeholder="Optional notes..."
                                    onChange={(e) => setEditForm({ ...editForm, review_notes: e.target.value })}
                                    className="w-full bg-[#09090b] border border-[var(--border-color)] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none resize-none" />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setEditModal(null)} className="flex-1 px-4 py-3 rounded-xl text-sm font-bold bg-[#27272a] hover:bg-[#333]">
                                Cancel
                            </button>
                            <button
                                onClick={handleEditApprove}
                                disabled={actionLoading !== null}
                                className="flex-1 px-4 py-3 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                Save & Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
