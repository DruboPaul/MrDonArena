import React, { useState, useEffect } from 'react';
import {
    Link as LinkIcon,
    Plus,
    Trash2,
    Globe,
    ExternalLink,
    Search,
    Tag,
    Clock,
    CheckCircle2,
    Calendar,
    AlertCircle
} from 'lucide-react';
import { documentLinkService, DocumentLink, DocumentLinkCreate } from '../services/documentLinkService';

export default function LinkSaver() {
    const [links, setLinks] = useState<DocumentLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [filter, setFilter] = useState('');

    const [newLink, setNewLink] = useState<DocumentLinkCreate>({
        title: '',
        url: '',
        category: 'Research',
        notes: ''
    });

    useEffect(() => {
        fetchLinks();
    }, []);

    const fetchLinks = async () => {
        setLoading(true);
        try {
            const data = await documentLinkService.getAll();
            setLinks(data); // In MargaDeep, DocumentLink seems to be per-user
        } catch (err) {
            console.error('Failed to fetch links', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await documentLinkService.create(newLink);
            setNewLink({ title: '', url: '', category: 'Research', notes: '' });
            setShowAdd(false);
            fetchLinks();
        } catch (err) {
            console.error('Failed to add link', err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this link?')) return;
        try {
            await documentLinkService.delete(id);
            setLinks(prev => prev.filter(l => l.id !== id));
        } catch (err) {
            console.error('Failed to delete', err);
        }
    };

    const filteredLinks = links.filter(l =>
        l.title.toLowerCase().includes(filter.toLowerCase()) ||
        l.url.toLowerCase().includes(filter.toLowerCase()) ||
        (l.category || '').toLowerCase().includes(filter.toLowerCase())
    );

    const categories = ['Research', 'Reference', 'Tools', 'Tutorials', 'Inspiration', 'Job Boards'];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black tracking-tight mb-1">Knowledge Bucket</h2>
                    <p className="text-sm text-muted-foreground">Save your research links and resources in one place</p>
                </div>
                <button
                    onClick={() => setShowAdd(!showAdd)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                >
                    <Plus className="w-5 h-5" /> Save New Link
                </button>
            </div>

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                    type="text"
                    placeholder="Search your bucket..."
                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                />
            </div>

            {showAdd && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xl animate-in zoom-in-95 duration-200">
                    <form onSubmit={handleAdd} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block px-1">Resource Title</label>
                                <input required className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2.5 px-3.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="e.g. Stanford AI Lab News" value={newLink.title} onChange={e => setNewLink({ ...newLink, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block px-1">Category</label>
                                <select className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2.5 px-3.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    value={newLink.category} onChange={e => setNewLink({ ...newLink, category: e.target.value })}>
                                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block px-1">Resource URL</label>
                            <input required type="url" className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2.5 px-3.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                placeholder="https://..." value={newLink.url} onChange={e => setNewLink({ ...newLink, url: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block px-1">Quick Notes</label>
                            <textarea className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2.5 px-3.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] transition-all"
                                placeholder="Add some context why you saved this..." value={newLink.notes || ''} onChange={e => setNewLink({ ...newLink, notes: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setShowAdd(false)} className="px-5 py-2 text-sm font-bold text-muted-foreground">Cancel</button>
                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all">Save Link</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLinks.map((link) => (
                    <div key={link.id} className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 hover:border-blue-400 transition-all flex flex-col h-full shadow-sm hover:shadow-md relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleDelete(link.id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600">
                                    <LinkIcon className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{link.category}</span>
                            </div>

                            <h3 className="font-bold text-base leading-snug pr-8 line-clamp-2">{link.title}</h3>
                            {link.notes && <p className="text-xs text-muted-foreground line-clamp-2 italic">"{link.notes}"</p>}
                        </div>

                        <div className="pt-4 mt-auto flex items-center justify-between gap-3">
                            <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Saved on {new Date(link.created_at || Date.now()).toLocaleDateString()}
                            </span>
                            <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-blue-600 hover:underline"
                            >
                                Open Resource <ExternalLink className="w-3 h-3" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>

            {links.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-muted-foreground">
                    <LinkIcon className="w-12 h-12 mb-4 opacity-10" />
                    <p className="font-medium text-sm">Your knowledge bucket is empty.</p>
                    <p className="text-xs mt-1">Start saving links for your PhD research or job hunt!</p>
                </div>
            )}
        </div>
    );
}
