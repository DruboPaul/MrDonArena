"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, ExternalLink, Loader2, Link as LinkIcon, LayoutGrid, List } from 'lucide-react';
import api from '@/lib/api';

export default function MyDocuments() {
    const [docs, setDocs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [formData, setFormData] = useState({ name: '', url: '', notes: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchDocs();
    }, []);

    const fetchDocs = async () => {
        setLoading(true);
        try {
            const res = await api.get('global-documents');
            setDocs(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch documents", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await api.post('/global-documents', formData);
            setDocs([res.data, ...docs]);
            setFormData({ name: '', url: '', notes: '' });
        } catch (err) {
            console.error("Failed to save document", err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/global-documents/${id}`);
            setDocs(docs.filter(d => d.id !== id));
        } catch (err) {
            console.error("Failed to delete document", err);
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="rounded-2xl p-6 theme-card-container flex-1 w-full max-w-2xl">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Add To My Documents
                    </h2>
                    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
                        <input
                            type="text"
                            placeholder="Name (e.g. My SOP, PhD CV)"
                            className="theme-input px-4 py-2 rounded-xl text-sm flex-1"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <input
                            type="url"
                            placeholder="Document URL (GDrive, Dropbox, etc.)"
                            className="theme-input px-4 py-2 rounded-xl text-sm flex-1"
                            value={formData.url}
                            onChange={e => setFormData({ ...formData, url: e.target.value })}
                            required
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="theme-btn-primary px-6 py-2 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        </button>
                    </form>
                </div>

                <div className="flex bg-bg-tertiary p-1 rounded-xl shrink-0">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'grid' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        <List className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {docs.map(doc => (
                        <div key={doc.id} className="p-6 rounded-2xl theme-card-container border border-transparent hover:border-sidebar-border transition-all group relative overflow-hidden">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                    onClick={() => handleDelete(doc.id)}
                                    className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-500 text-muted transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-primary-soft flex items-center justify-center shrink-0">
                                    <FileText className="w-6 h-6 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-base truncate pr-6">{doc.name}</h3>
                                    <p className="text-[10px] text-muted mb-4">Saved on {new Date(doc.created_at).toLocaleDateString()}</p>
                                    <a
                                        href={doc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-tertiary text-xs font-bold hover:bg-bg-secondary transition-colors"
                                    >
                                        <ExternalLink className="w-3 h-3" /> View Document
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="theme-card-container rounded-2xl overflow-hidden border theme-border">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-text-secondary border-b theme-border">
                                <th className="px-6 py-4">Document Name</th>
                                <th className="px-6 py-4">Added Date</th>
                                <th className="px-6 py-4">URL</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y theme-border">
                            {docs.map((doc) => (
                                <tr key={doc.id} className="hover:bg-bg-tertiary/30 transition-colors group">
                                    <td className="px-6 py-4 text-sm font-medium">{doc.name}</td>
                                    <td className="px-6 py-4 text-xs text-text-secondary">
                                        {new Date(doc.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                                            <ExternalLink className="w-3 h-3" /> Visit Source
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleDelete(doc.id)}
                                            className="p-2 rounded-lg hover:bg-red-500/10 hover:text-red-500 text-text-secondary opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {docs.length === 0 && viewMode === 'grid' && (
                <div className="py-20 text-center border-2 border-dashed theme-border rounded-3xl">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-muted opacity-20" />
                    <p className="text-sm text-muted">No personal documents linked yet.</p>
                </div>
            )}
        </div>
    );
}
