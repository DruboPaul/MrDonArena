"use client";

import React, { useState, useEffect } from 'react';
import { Search, Briefcase, Globe, ExternalLink, Loader2, Building2, Users } from 'lucide-react';
import api from '@/lib/api';

interface Resource {
    id: number;
    category: string;
    name: string;
    country: string;
    industry: string;
    details: string;
    link: string;
}

export default function JobExplorer() {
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

            const res = await api.get(`/job-explorer/resources?${params.toString()}`);
            setResources(res.data);
        } catch (err) {
            console.error("Failed to fetch job resources", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, [category]);

    const getCategoryIcon = (cat: string) => {
        switch (cat) {
            case 'Company': return <Building2 className="w-6 h-6" />;
            case 'Recruiter': return <Users className="w-6 h-6" />;
            default: return <Globe className="w-6 h-6" />;
        }
    };

    const getCategoryStyle = (cat: string) => {
        switch (cat) {
            case 'Company': return 'bg-teal-500/10 text-teal-500';
            case 'Recruiter': return 'bg-amber-500/10 text-amber-500';
            default: return 'bg-cyan-500/10 text-cyan-500';
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Briefcase className="w-6 h-6 text-teal-500" />
                            Job Explorer
                        </h2>
                        <p className="text-zinc-400 text-sm mt-1">Discover curated companies, recruiters, and job boards worldwide.</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search jobs..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchResources()}
                                className="bg-[#09090b] border border-[#27272a] rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                            />
                        </div>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="bg-[#09090b] border border-[#27272a] rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        >
                            <option value="">All Categories</option>
                            <option value="Company">Companies</option>
                            <option value="Recruiter">Recruiters</option>
                            <option value="Job Board">Job Boards</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-teal-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.length > 0 ? resources.map((res) => (
                        <div key={res.id} className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl hover:border-teal-500/50 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${getCategoryStyle(res.category)}`}>
                                    {getCategoryIcon(res.category)}
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">{res.country}</span>
                                    {res.industry && (
                                        <span className="text-[10px] font-medium text-zinc-600 block mt-0.5">{res.industry}</span>
                                    )}
                                </div>
                            </div>

                            <h4 className="text-lg font-bold mb-1">{res.name}</h4>
                            <p className="text-zinc-500 text-xs mb-4 uppercase tracking-tighter font-semibold">{res.category}</p>

                            <p className="text-zinc-400 text-sm mb-6 line-clamp-3 h-15">
                                {res.details}
                            </p>

                            <div className="pt-4 border-t border-[#27272a]">
                                <a
                                    href={res.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between text-teal-500 hover:text-teal-400 font-bold text-xs"
                                >
                                    Visit Website
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-20 text-center bg-[#18181b] border border-dashed border-[#27272a] rounded-3xl">
                            <Briefcase className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-zinc-400">No job resources found</h3>
                            <p className="text-zinc-500 text-sm">Try adjusting your search or filters.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
