"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Plus, ExternalLink, Trash2, Loader2, Link as LinkIcon, Search } from 'lucide-react';
import { DocumentLink, DocumentLinkCreate } from '@/types/documentLink';
import { documentLinkService } from '@/services/documentLinkService';
import { toast } from 'react-hot-toast';

export default function DocumentLinksBoard() {
    const [links, setLinks] = useState<DocumentLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState<DocumentLinkCreate>({
        title: '',
        url: '',
        category: 'Document'
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchLinks();
    }, []);

    const fetchLinks = async () => {
        try {
            const data = await documentLinkService.getAll();
            setLinks(data);
        } catch (error) {
            console.error('Failed to fetch document links:', error);
            toast.error('Failed to load your documents.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const newLink = await documentLinkService.create(formData);
            setLinks([newLink, ...links]);
            setFormData({ title: '', url: '', category: 'Document' });
            toast.success('Document link saved!');
        } catch (error) {
            console.error('Failed to save document link:', error);
            toast.error('Failed to save document. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await documentLinkService.delete(id);
            setLinks(links.filter(l => l.id !== id));
            toast.success('Document deleted.');
        } catch (error) {
            console.error('Failed to delete document link:', error);
            toast.error('Could not delete the document.');
        }
    };

    const filteredLinks = links.filter(link =>
        link.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Header & Add Form */}
            <div className="rounded-2xl p-6 theme-card-container">
                <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            Add Document Link
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">Save your Google Drive/Dropbox links to keep everything centralized.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 theme-card-container p-4 rounded-xl border border-[var(--border)]">
                    <input
                        type="text"
                        placeholder="Document Title (e.g. B.Sc Certificate)"
                        className="theme-input px-4 py-2 rounded-xl text-sm"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        required
                    />
                    <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                        <input
                            type="url"
                            placeholder="File URL (Google Drive, Dropbox, etc.)"
                            className="theme-input pl-9 pr-4 py-2 rounded-xl text-sm w-full"
                            value={formData.url}
                            onChange={e => setFormData({ ...formData, url: e.target.value })}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="theme-btn-primary py-2 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Save Document</>}
                    </button>
                </form>
            </div>

            {/* Documents List */}
            <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        My Saved Documents <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">{filteredLinks.length} Files</span>
                    </h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                        <input
                            type="text"
                            placeholder="Search documents..."
                            className="theme-input pl-9 pr-4 py-1.5 rounded-full text-xs w-48 focus:w-64 transition-all duration-300"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {
                    filteredLinks.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredLinks.map(link => (
                                <div key={link.id} className="p-4 rounded-xl theme-card-container border border-transparent hover:border-sidebar-border transition-all group flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-[var(--text-secondary)]">
                                                <FileText className="w-3 h-3" /> Document
                                            </div>
                                            <button
                                                onClick={() => handleDelete(link.id)}
                                                className="text-muted opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <h4 className="font-bold text-sm line-clamp-1" title={link.title}>{link.title}</h4>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-[var(--border)] flex justify-between items-center">
                                        <p className="text-[10px] text-[var(--text-secondary)]">Added: {new Date(link.created_at).toLocaleDateString()}</p>
                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-bold text-primary hover:text-blue-400 flex items-center gap-1 transition-colors"
                                        >
                                            Open File <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-12 text-center border border-dashed theme-border rounded-2xl text-[12px] text-muted flex flex-col items-center gap-3 bg-[var(--bg-tertiary)]">
                            <FileText className="w-8 h-8 opacity-20" />
                            <p>{searchTerm ? "No documents match your search." : "No documents saved yet. Add your first file above!"}</p>
                        </div>
                    )
                }
            </div >
        </div >
    );
}
