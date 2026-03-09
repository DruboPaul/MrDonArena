"use client";

import React, { useState, useEffect } from 'react';
import { Search, GraduationCap, Globe, ExternalLink, Filter, Loader2, BookOpen } from 'lucide-react';
import api from '@/lib/api';

interface Resource {
    id: number;
    category: string;
    name: string;
    country: string;
    details: string;
    link: string;
}

export default function PhDExplorer() {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('');

    const fetchResources = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (query) params.append('query', query);
            if (category) params.append('category', category);

            const res = await api.get(`/explorer/resources?${params.toString()}`);
            setResources(res.data);
        } catch (err) {
            console.error("Failed to fetch resources", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, [category]);

    return (
        <div className="space-y-6">
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] p-6 rounded-2xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Globe className="w-6 h-6 text-blue-500" />
                            Global PhD Explorer
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm mt-1">Discover curated universities, professors, and scholarships worldwide.</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search resources..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchResources()}
                                className="bg-[#09090b] border border-[var(--border-color)] rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                            />
                        </div>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="bg-[#09090b] border border-[var(--border-color)] rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Categories</option>
                            <option value="University">Universities</option>
                            <option value="Professor">Professors</option>
                            <option value="Scholarship">Scholarships</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.length > 0 ? resources.map((res) => (
                        <div key={res.id} className="bg-[var(--card-bg)] border border-[var(--border-color)] p-6 rounded-2xl hover:border-blue-500/50 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${res.category === 'University' ? 'bg-purple-500/10 text-purple-500' :
                                        res.category === 'Professor' ? 'bg-emerald-500/10 text-emerald-500' :
                                            'bg-orange-500/10 text-orange-500'
                                    }`}>
                                    {res.category === 'University' ? <GraduationCap className="w-6 h-6" /> :
                                        res.category === 'Professor' ? <BookOpen className="w-6 h-6" /> :
                                            <Globe className="w-6 h-6" />}
                                </div>
                                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{res.country}</span>
                            </div>

                            <h4 className="text-lg font-bold mb-1">{res.name}</h4>
                            <p className="text-[var(--text-secondary)] text-xs mb-4 uppercase tracking-tighter font-semibold">{res.category}</p>

                            <p className="text-[var(--text-secondary)] text-sm mb-6 line-clamp-3 h-15">
                                {res.details}
                            </p>

                            <div className="pt-4 border-t border-[var(--border-color)]">
                                <a
                                    href={res.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between text-blue-500 hover:text-blue-400 font-bold text-xs"
                                >
                                    Visit Official Website
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-20 text-center bg-[var(--card-bg)] border border-dashed border-[var(--border-color)] rounded-3xl">
                            <Globe className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-[var(--text-secondary)]">No resources found</h3>
                            <p className="text-[var(--text-secondary)] text-sm">Try adjusting your search or filters.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
