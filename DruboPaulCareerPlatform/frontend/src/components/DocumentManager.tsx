"use client";

import React, { useState, useEffect } from 'react';
import {
    CheckCircle2,
    XCircle,
    Clock,
    Plus,
    Link as LinkIcon,
    Trash2,
    ExternalLink,
    FileText,
    ChevronDown,
    ChevronUp,
} from 'lucide-react';
import api from '@/lib/api';

interface DocumentItem {
    id: number;
    name: string;
    status: 'ready' | 'missing' | 'pending';
    cloud_link: string | null;
    is_default: boolean;
    order: number;
    notes: string | null;
    application_id: number;
}

interface Props {
    applicationId?: number;
    jobId?: number;
    onCompletionChange?: (pct: number) => void;
}

const statusConfig = {
    ready: { icon: CheckCircle2, label: 'Ready', color: 'var(--badge-safe-text)', bg: 'var(--badge-safe-bg)', borderColor: 'var(--badge-safe-border)' },
    missing: { icon: XCircle, label: 'Missing', color: 'var(--badge-critical-text)', bg: 'var(--badge-critical-bg)', borderColor: 'var(--badge-critical-border)' },
    pending: { icon: Clock, label: 'Pending', color: 'var(--badge-urgent-text)', bg: 'var(--badge-urgent-bg)', borderColor: 'var(--badge-urgent-border)' },
};

export default function DocumentManager({ applicationId, jobId, onCompletionChange }: Props) {
    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newDocName, setNewDocName] = useState('');
    const [editingLink, setEditingLink] = useState<number | null>(null);
    const [linkInput, setLinkInput] = useState('');

    const getBasePath = () => {
        if (applicationId) return `/documents/applications/${applicationId}`;
        if (jobId) return `/documents/jobs/${jobId}`;
        return '';
    };

    const fetchDocuments = async () => {
        const basePath = getBasePath();
        if (!basePath) return;

        try {
            const res = await api.get(`${basePath}/documents`);
            setDocuments(res.data);
            calculateCompletion(res.data);
        } catch (err) {
            console.error("Failed to fetch documents", err);
        } finally {
            setLoading(false);
        }
    };

    const initDefaults = async () => {
        const basePath = getBasePath();
        if (!basePath) return;

        try {
            const res = await api.post(`${basePath}/documents/init`);
            setDocuments(res.data);
            calculateCompletion(res.data);
        } catch (err) {
            // Already initialized, just fetch
            fetchDocuments();
        }
    };

    const calculateCompletion = (docs: DocumentItem[]) => {
        if (!docs.length) return;
        const ready = docs.filter(d => d.status === 'ready').length;
        const pct = Math.round((ready / docs.length) * 100);
        onCompletionChange?.(pct);
    };

    useEffect(() => {
        fetchDocuments();
    }, [applicationId, jobId]);

    const handleStatusCycle = async (doc: DocumentItem) => {
        const cycle: ('missing' | 'pending' | 'ready')[] = ['missing', 'pending', 'ready'];
        const nextIdx = (cycle.indexOf(doc.status) + 1) % cycle.length;
        const newStatus = cycle[nextIdx];

        try {
            await api.put(`/documents/documents/${doc.id}`, { status: newStatus });
            const updated = documents.map(d =>
                d.id === doc.id ? { ...d, status: newStatus } : d
            );
            setDocuments(updated);
            calculateCompletion(updated);
        } catch (err) {
            console.error("Failed to update status", err);
        }
    };

    const handleAddDocument = async () => {
        if (!newDocName.trim()) return;
        try {
            const res = await api.post(`/documents/applications/${applicationId}/documents`, {
                name: newDocName.trim(),
            });
            setDocuments([...documents, res.data]);
            setNewDocName('');
            setShowAddForm(false);
        } catch (err) {
            console.error("Failed to add document", err);
        }
    };

    const handleDeleteDocument = async (docId: number) => {
        try {
            await api.delete(`/documents/documents/${docId}`);
            const updated = documents.filter(d => d.id !== docId);
            setDocuments(updated);
            calculateCompletion(updated);
        } catch (err) {
            console.error("Failed to delete document", err);
        }
    };

    const handleSaveLink = async (docId: number) => {
        try {
            await api.put(`/documents/documents/${docId}`, { cloud_link: linkInput });
            setDocuments(documents.map(d =>
                d.id === docId ? { ...d, cloud_link: linkInput } : d
            ));
            setEditingLink(null);
            setLinkInput('');
        } catch (err) {
            console.error("Failed to save link", err);
        }
    };

    const readyCount = documents.filter(d => d.status === 'ready').length;
    const completionPct = documents.length > 0 ? Math.round((readyCount / documents.length) * 100) : 0;

    if (loading) {
        return (
            <div className="space-y-3 animate-pulse">
                <div className="flex items-center justify-between">
                    <div className="h-4 w-36 rounded" style={{ backgroundColor: 'var(--bg-tertiary)' }} />
                    <div className="h-4 w-16 rounded" style={{ backgroundColor: 'var(--bg-tertiary)' }} />
                </div>
                <div className="h-2 w-full rounded-full" style={{ backgroundColor: 'var(--bg-tertiary)' }} />
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-12 rounded-xl" style={{ backgroundColor: 'var(--bg-tertiary)' }} />
                ))}
            </div>
        );
    }

    if (documents.length === 0) {
        return (
            <div className="p-6 text-center">
                <FileText className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                <p className="text-[var(--text-secondary)] text-sm mb-4">No document checklist yet.</p>
                <button
                    onClick={initDefaults}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors"
                >
                    Initialize Default Checklist
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
            {/* Progress Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>Document Readiness</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full`}
                        style={{
                            backgroundColor: completionPct === 100 ? 'var(--badge-safe-bg)' : completionPct >= 50 ? 'var(--badge-urgent-bg)' : 'var(--badge-critical-bg)',
                            color: completionPct === 100 ? 'var(--badge-safe-text)' : completionPct >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)',
                        }}>
                        {completionPct}%
                    </span>
                </div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {readyCount}/{documents.length} ready
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full rounded-full h-2" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                        width: `${completionPct}%`,
                        backgroundColor: completionPct === 100 ? 'var(--badge-safe-text)' : completionPct >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)',
                    }}
                />
            </div>

            {/* Document List */}
            <div className="space-y-2">
                {documents.map((doc) => {
                    const config = statusConfig[doc.status];
                    const StatusIcon = config.icon;

                    return (
                        <div
                            key={doc.id}
                            className="flex items-center gap-3 p-3 rounded-xl border transition-all hover:opacity-90"
                            style={{
                                backgroundColor: config.bg,
                                borderColor: config.borderColor,
                            }}
                        >
                            <button
                                onClick={() => handleStatusCycle(doc)}
                                className="flex-shrink-0"
                                title={`Status: ${config.label} — Click to cycle`}
                            >
                                <StatusIcon className="w-5 h-5" style={{ color: config.color }} />
                            </button>

                            <div className="flex-1 min-w-0">
                                <span className="text-sm font-medium truncate block" style={{ color: 'var(--text-primary)' }}>
                                    {doc.name}
                                </span>
                                {doc.cloud_link && (
                                    <a
                                        href={doc.cloud_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[11px] flex items-center gap-1 mt-0.5 hover:underline"
                                        style={{ color: 'var(--primary)' }}
                                    >
                                        <ExternalLink className="w-3 h-3" />
                                        <span className="truncate">{doc.cloud_link}</span>
                                    </a>
                                )}
                            </div>

                            <div className="flex items-center gap-1">
                                {editingLink === doc.id ? (
                                    <div className="flex gap-1">
                                        <input
                                            type="url"
                                            value={linkInput}
                                            onChange={(e) => setLinkInput(e.target.value)}
                                            placeholder="Google Drive URL..."
                                            className="w-40 rounded px-2 py-1 text-xs"
                                            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSaveLink(doc.id)}
                                        />
                                        <button
                                            onClick={() => handleSaveLink(doc.id)}
                                            className="p-1"
                                            style={{ color: 'var(--badge-safe-text)' }}
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => { setEditingLink(doc.id); setLinkInput(doc.cloud_link || ''); }}
                                        className="p-1 transition-colors"
                                        style={{ color: 'var(--text-secondary)' }}
                                        title="Add/Edit cloud link"
                                    >
                                        <LinkIcon className="w-4 h-4" />
                                    </button>
                                )}

                                {!doc.is_default && (
                                    <button
                                        onClick={() => handleDeleteDocument(doc.id)}
                                        className="p-1 transition-colors"
                                        style={{ color: 'var(--text-secondary)' }}
                                        title="Delete"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Custom Document */}
            {showAddForm ? (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        placeholder="Document name..."
                        className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddDocument()}
                    />
                    <button
                        onClick={handleAddDocument}
                        className="px-3 py-2 text-white text-sm font-bold rounded-xl transition-colors"
                        style={{ backgroundColor: 'var(--primary)' }}
                    >
                        Add
                    </button>
                    <button
                        onClick={() => { setShowAddForm(false); setNewDocName(''); }}
                        className="px-3 py-2 text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        Cancel
                    </button>
                </div>
            ) : (
                <button
                    onClick={() => setShowAddForm(true)}
                    className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed transition-all text-sm"
                    style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
                >
                    <Plus className="w-4 h-4" />
                    Add Custom Requirement
                </button>
            )}
        </div>
    );
}
