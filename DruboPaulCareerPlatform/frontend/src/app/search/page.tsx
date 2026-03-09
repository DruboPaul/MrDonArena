'use client';
import { useState } from 'react';
import { SearchService } from '../../services/universityService';
import { SearchResult } from '../../types';
import Link from 'next/link';
import { Search, ChevronLeft, GraduationCap, Briefcase, User, StickyNote, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SearchPage() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        try {
            const data = await SearchService.search(query);
            setResults(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#09090b] text-white p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-6 mb-10">
                    <button
                        onClick={() => router.push('/')}
                        className="p-2 bg-[#18181b] border border-[#27272a] rounded-xl hover:bg-[#27272a] transition-all"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-4xl font-bold tracking-tight">Advanced Search</h1>
                </div>

                <form onSubmit={handleSearch} className="mb-16">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                            <Search className="w-6 h-6 text-[var(--text-secondary)] group-focus-within:text-blue-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Try 'Australia AND PhD' or 'Software AND Private'..."
                            className="w-full bg-[#18181b] border-2 border-[#27272a] rounded-2xl py-6 pl-14 pr-32 text-xl text-white focus:border-blue-500 focus:outline-none transition-all placeholder:text-zinc-600 shadow-2xl"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="absolute right-3 top-1/2 -translate-y-1/2 px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-blue-900/20"
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1.5 rounded-full text-xs font-medium">
                            <Info className="w-3 h-3" />
                            <span>Use <b>AND</b> for precise matches (e.g. 'Australia AND PhD')</span>
                        </div>
                        <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 px-3 py-1.5 rounded-full text-xs font-medium">
                            <Info className="w-3 h-3" />
                            <span>Use <b>OR</b> for broader results (e.g. 'Govt OR Private')</span>
                        </div>
                    </div>
                </form>

                {results && (
                    <div className="space-y-12">
                        {/* Universities */}
                        {results.universities.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <GraduationCap className="w-6 h-6 text-blue-400" />
                                    <h2 className="text-2xl font-bold">Universities ({results.universities.length})</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {results.universities.map(u => (
                                        <Link href={`/universities/${u.id}`} key={u.id} className="block bg-[#18181b] border border-[#27272a] p-6 rounded-2xl hover:border-blue-500/50 transition-all group">
                                            <h3 className="font-bold text-lg mb-1 group-hover:text-blue-400 transition-colors">{u.name}</h3>
                                            <p className="text-sm text-[var(--text-secondary)] flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                {u.country}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Jobs */}
                        {results.jobs.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
                                <div className="flex items-center gap-3 mb-6">
                                    <Briefcase className="w-6 h-6 text-emerald-400" />
                                    <h2 className="text-2xl font-bold">Jobs ({results.jobs.length})</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {results.jobs.map(j => (
                                        <div key={j.id} className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl">
                                            <h3 className="font-bold text-lg mb-1">{j.job_position}</h3>
                                            <p className="text-sm text-[var(--text-secondary)] mb-4">{j.company_name}</p>
                                            <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-full">{j.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Professors */}
                        {results.professors.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                                <div className="flex items-center gap-3 mb-6">
                                    <User className="w-6 h-6 text-purple-400" />
                                    <h2 className="text-2xl font-bold">Professors ({results.professors.length})</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {results.professors.map(p => (
                                        <div key={p.id} className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl">
                                            <h3 className="font-bold text-lg mb-1">{p.name}</h3>
                                            <p className="text-sm text-[var(--text-secondary)]">{p.research_area}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Notes */}
                        {results.notes.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                                <div className="flex items-center gap-3 mb-6">
                                    <StickyNote className="w-6 h-6 text-yellow-400" />
                                    <h2 className="text-2xl font-bold">Notebook ({results.notes.length})</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {results.notes.map(n => (
                                        <div key={n.id} className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl border-l-4 border-l-yellow-500/50">
                                            <h3 className="font-bold text-lg mb-2">{n.title}</h3>
                                            <p className="text-sm text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{n.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {results.universities.length === 0 && results.jobs.length === 0 && results.professors.length === 0 && results.notes.length === 0 && (
                            <div className="text-center py-24 bg-[#18181b] border border-dashed border-[#27272a] rounded-3xl">
                                <Search className="w-16 h-16 text-zinc-800 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-[var(--text-secondary)] mb-2">No results found</h3>
                                <p className="text-zinc-600">Try adjusting your query or keywords</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
