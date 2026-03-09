import React, { useState, useEffect } from 'react';
import {
    FileText,
    ExternalLink,
    Search,
    Filter,
    ArrowUpRight,
    Shield,
    Download,
    Info,
    Clock,
    Briefcase
} from 'lucide-react';
import { documentLinkService, DocumentLink } from '../services/documentLinkService';

export default function DocumentLinksBoard() {
    const [links, setLinks] = useState<DocumentLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    useEffect(() => {
        fetchGlobalLinks();
    }, []);

    const fetchGlobalLinks = async () => {
        setLoading(true);
        try {
            const data = await documentLinkService.getAll();
            setLinks(data); // Showing all for now, as is_global is not present
        } catch (err) {
            console.error('Failed to fetch global links', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredLinks = links.filter(l => {
        const matchesSearch = l.title.toLowerCase().includes(filter.toLowerCase()) ||
            (l.category || '').toLowerCase().includes(filter.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || l.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const categories = ['All', ...Array.from(new Set(links.map(l => l.category || 'Other')))];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black tracking-tight mb-1">Resource Repository</h2>
                    <p className="text-sm text-muted-foreground">Official documents, templates, and curated guides</p>
                </div>
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-2 flex items-center gap-2 text-amber-700 dark:text-amber-400">
                    <Shield className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">System Resources</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                        type="text"
                        placeholder="Search documents or categories..."
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition-all shadow-sm"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <select
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition-all shadow-sm appearance-none"
                        value={selectedCategory}
                        onChange={e => setSelectedCategory(e.target.value)}
                    >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLinks.map((link) => (
                    <div key={link.id} className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden hover:border-amber-400 dark:hover:border-amber-600 transition-all flex flex-col h-full shadow-sm hover:shadow-md">
                        <div className="p-5 flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
                                    <FileText className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full">
                                    {link.category}
                                </span>
                            </div>

                            <h3 className="font-bold text-lg mb-2 leading-tight group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">{link.title}</h3>
                            {link.notes && <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{link.notes}</p>}
                        </div>

                        <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800 mt-auto flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400">
                                <Clock className="w-3 h-3" /> Updated 2024
                            </div>
                            <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-zinc-500/10"
                            >
                                Access File <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>

            {links.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-muted-foreground bg-zinc-50/50 dark:bg-zinc-900/30">
                    <Info className="w-12 h-12 mb-4 opacity-10" />
                    <p className="font-medium text-sm">No official resources available yet.</p>
                    <p className="text-xs mt-1">Admin will upload files here soon.</p>
                </div>
            )}

            {/* Quick Help Card */}
            <div className="p-8 rounded-3xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 dark:bg-black/5 rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110" />
                <div className="relative z-10 max-w-2xl">
                    <h4 className="text-xl font-bold mb-2">Need specific templates?</h4>
                    <p className="text-sm opacity-80 mb-6">If you can't find the documentation you need for your university or job applications, contact the administration or check the help center.</p>
                    <button className="px-6 py-2.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-xl text-sm font-bold hover:opacity-90 transition-all">
                        Request Resource
                    </button>
                </div>
                <Briefcase className="absolute bottom-6 right-8 w-16 h-16 opacity-10" />
            </div>
        </div>
    );
}
