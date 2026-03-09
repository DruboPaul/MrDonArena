"use client";

import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Plus, Trash2, ExternalLink, Loader2, Globe, GraduationCap, Briefcase, ShieldCheck } from 'lucide-react';
import api from '@/lib/api';

const categories = [
    { id: 'PhD', label: 'PhD', icon: GraduationCap },
    { id: 'International Job', label: 'International', icon: Globe },
    { id: 'National Corporate Job', label: 'Nat. Corporate', icon: Briefcase },
    { id: 'National Govt. Job', label: 'Nat. Govt', icon: ShieldCheck },
];

export default function LinkSaver() {
    const [links, setLinks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ title: '', url: '', category: 'PhD', notes: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchLinks();
    }, []);

    const fetchLinks = async () => {
        try {
            const res = await api.get('saved-links');
            setLinks(res.data);
        } catch (err) {
            console.error("Failed to fetch links", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await api.post('/saved-links', formData);
            setLinks([res.data, ...links]);
            setFormData({ title: '', url: '', category: 'PhD', notes: '' });
        } catch (err) {
            console.error("Failed to save link", err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/saved-links/${id}`);
            setLinks(links.filter(l => l.id !== id));
        } catch (err) {
            console.error("Failed to delete link", err);
        }
    };

    const [viewMode, setViewMode] = useState<'board' | 'table'>('board');

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="rounded-2xl p-6 theme-card-container flex-1 w-full">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <LinkIcon className="w-5 h-5 text-primary" />
                        Save New Job/PhD Link
                    </h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <input
                            type="text"
                            placeholder="Title (e.g. Google SWE Role)"
                            className="theme-input px-4 py-2 rounded-xl text-sm"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                        <input
                            type="url"
                            placeholder="Link URL"
                            className="theme-input px-4 py-2 rounded-xl text-sm"
                            value={formData.url}
                            onChange={e => setFormData({ ...formData, url: e.target.value })}
                            required
                        />
                        <select
                            className="theme-input px-4 py-2 rounded-xl text-sm"
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="theme-btn-primary py-2 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Save Link</>}
                        </button>
                    </form>
                </div>

                <div className="flex bg-bg-tertiary p-1 rounded-xl shrink-0">
                    <button
                        onClick={() => setViewMode('board')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'board' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        Board
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        Table
                    </button>
                </div>
            </div>

            {viewMode === 'board' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map(cat => (
                        <div key={cat.id} className="space-y-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 px-2" style={{ color: 'var(--text-secondary)' }}>
                                <cat.icon className="w-4 h-4" />
                                {cat.label}
                            </h3>
                            <div className="space-y-3">
                                {links.filter(l => l.category === cat.id).map(link => (
                                    <div key={link.id} className="p-4 rounded-2xl theme-card-container border border-transparent hover:border-sidebar-border transition-all group">
                                        <p className="font-bold text-sm mb-2">{link.title}</p>
                                        <div className="flex items-center justify-between">
                                            <a
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[10px] text-primary hover:underline flex items-center gap-1"
                                            >
                                                <ExternalLink className="w-3 h-3" /> Visit Link
                                            </a>
                                            <button
                                                onClick={() => handleDelete(link.id)}
                                                className="text-muted opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {links.filter(l => l.category === cat.id).length === 0 && (
                                    <div className="p-8 text-center border border-dashed theme-border rounded-2xl text-[10px] text-muted">
                                        No links saved
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="theme-card-container rounded-2xl overflow-hidden border theme-border">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-bg-secondary/50 text-[10px] font-bold uppercase tracking-widest text-text-secondary border-b theme-border">
                                <th className="px-6 py-4">Title</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">URL</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y theme-border">
                            {links.map((link) => (
                                <tr key={link.id} className="hover:bg-bg-tertiary/30 transition-colors group">
                                    <td className="px-6 py-4 text-sm font-medium">{link.title}</td>
                                    <td className="px-6 py-4">
                                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-primary-soft text-primary">
                                            {link.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                                            <ExternalLink className="w-3 h-3" /> {new URL(link.url).hostname}
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleDelete(link.id)}
                                            className="p-2 rounded-lg hover:bg-red-500/10 hover:text-red-500 text-text-secondary opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {links.length === 0 && (
                        <div className="py-20 text-center text-text-secondary">
                            <p className="text-sm">No research links saved yet.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
