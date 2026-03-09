"use client";

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import axios from 'axios';
import {
    Search, Globe, GraduationCap, DollarSign,
    Bookmark, BookmarkCheck, Shield, Eye, Calendar,
    ArrowRight, ChevronLeft, ChevronRight, Loader2,
    Filter, X, ArrowUpDown, Heart, ExternalLink,
    Plus, TrendingUp,
} from 'lucide-react';
import ViewToggle from '@/components/ViewToggle';
import DiscoverTableView from '@/components/DiscoverTableView';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { SkeletonCardGrid, SkeletonTableBody } from '@/components/SkeletonLoaders';
import {
    daysUntil, getUrgencyLevel, urgencyColors,
    formatDaysLeft, fundingStyles, isTrending,
} from '@/lib/deadline';

const API = 'https://laudable-clarity-production.up.railway.app/api/v1';

interface Opportunity {
    id: number;
    title: string;
    university_name: string;
    country: string;
    department?: string;
    degree_type: string;
    funding_type: string;
    stipend_min?: number;
    stipend_max?: number;
    tuition_covered: boolean;
    health_insurance: boolean;
    deadline?: string;
    start_term?: string;
    contact_person?: string;
    contact_email?: string;
    application_link?: string;
    description?: string;
    is_verified: boolean;
    views_count: number;
    saves_count: number;
    created_at: string;
}

export default function DiscoverPage() {
    const router = useRouter();
    const token = Cookies.get('token');

    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
    const [userTier, setUserTier] = useState('Free');

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [country, setCountry] = useState('');
    const [degreeType, setDegreeType] = useState('');
    const [fundingType, setFundingType] = useState('');
    const [sortBy, setSortBy] = useState('deadline');
    const [showFilters, setShowFilters] = useState(false);

    const [saveAnimId, setSaveAnimId] = useState<number | null>(null);
    const [convertAnimId, setConvertAnimId] = useState<number | null>(null);

    const searchTimer = useRef<NodeJS.Timeout | null>(null);
    useEffect(() => {
        if (searchTimer.current) clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 300);
        return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
    }, [search]);

    const fetchOpportunities = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('page', String(page));
            params.append('per_page', viewMode === 'table' ? '20' : '12');
            params.append('sort_by', sortBy);
            if (debouncedSearch) params.append('search', debouncedSearch);
            if (country) params.append('country', country);
            if (degreeType) params.append('degree_type', degreeType);
            if (fundingType) params.append('funding_type', fundingType);

            const res = await axios.get(`${API}/opportunities/discover?${params.toString()}`);
            setOpportunities(res.data.items || []);
            setTotal(res.data.total || 0);
            setPages(res.data.pages || 1);
        } catch {
            setOpportunities([]);
        } finally {
            setLoading(false);
        }
    }, [page, debouncedSearch, country, degreeType, fundingType, sortBy, viewMode]);

    const fetchSaved = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get(`${API}/opportunities/saved/list`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSavedIds(new Set(res.data.map((o: any) => o.id)));
        } catch { /* ignore */ }
    }, [token]);

    useEffect(() => {
        if (!token) return;
        axios.get(`${API}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setUserTier(res.data.tier || 'Free'))
            .catch(() => { });
    }, [token]);

    useEffect(() => {
        fetchOpportunities();
        fetchSaved();
    }, [fetchOpportunities, fetchSaved]);

    const handleSave = async (id: number) => {
        if (!token) { router.push('/login'); return; }
        try {
            if (savedIds.has(id)) {
                await axios.delete(`${API}/opportunities/${id}/save`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setSavedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
            } else {
                await axios.post(`${API}/opportunities/${id}/save`, {}, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setSavedIds(prev => new Set(prev).add(id));
                setSaveAnimId(id);
                setTimeout(() => setSaveAnimId(null), 600);
            }
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Failed to save');
        }
    };

    const handleConvert = async (id: number) => {
        if (!token) { router.push('/login'); return; }
        try {
            await axios.post(`${API}/opportunities/${id}/convert`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setConvertAnimId(id);
            setTimeout(() => {
                setConvertAnimId(null);
                router.push('/dashboard');
            }, 800);
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Conversion failed');
        }
    };

    const clearFilters = () => {
        setSearch(''); setCountry(''); setDegreeType(''); setFundingType('');
        setSortBy('deadline'); setPage(1);
    };

    const hasActiveFilters = search || country || degreeType || fundingType;

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl" style={{ backgroundColor: 'var(--header-bg)', borderBottom: '1px solid var(--border-color)' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push('/')} style={{ color: 'var(--text-secondary)' }}>
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold flex items-center gap-2">
                                <Globe className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                                Discover Opportunities
                            </h1>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{total} verified PhD opportunities</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <ViewToggle
                            storageKey="discover_view"
                            defaultView="card"
                            onChange={(v) => { setViewMode(v); setPage(1); }}
                        />
                        <ThemeSwitcher />
                        {token && (
                            <button
                                onClick={() => router.push('/submit-opportunity')}
                                className="text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all hidden sm:flex"
                                style={{ backgroundColor: 'var(--primary)' }}
                            >
                                <Plus className="w-4 h-4" /> Submit
                            </button>
                        )}
                        {token ? (
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="text-sm font-bold hidden sm:block"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                Dashboard
                            </button>
                        ) : (
                            <button
                                onClick={() => router.push('/login')}
                                className="px-4 py-2 rounded-xl text-sm font-bold"
                                style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
                            >
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Search & Filters */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Search by university, department, keyword..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-xl text-sm theme-input"
                        />
                        {search && (
                            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
                        style={{
                            backgroundColor: showFilters ? 'var(--primary-soft)' : 'var(--card-bg)',
                            border: `1px solid ${showFilters ? 'var(--primary-border)' : 'var(--border-color)'}`,
                            color: showFilters ? 'var(--primary)' : 'var(--text-secondary)',
                        }}
                    >
                        <Filter className="w-4 h-4" /> Filters
                        {hasActiveFilters && (
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--primary)' }} />
                        )}
                    </button>
                </div>

                {showFilters && (
                    <div className="mt-3 p-4 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-3 animate-in slide-in-from-top-2 duration-200 theme-card-container">
                        <div>
                            <label className="text-[10px] uppercase font-bold mb-1 block" style={{ color: 'var(--text-muted)' }}>Country</label>
                            <input
                                type="text"
                                placeholder="e.g. USA"
                                value={country}
                                onChange={(e) => { setCountry(e.target.value); setPage(1); }}
                                className="w-full px-3 py-2 rounded-lg text-sm theme-input"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold mb-1 block" style={{ color: 'var(--text-muted)' }}>Degree</label>
                            <select
                                value={degreeType}
                                onChange={(e) => { setDegreeType(e.target.value); setPage(1); }}
                                className="w-full px-3 py-2 rounded-lg text-sm theme-input"
                            >
                                <option value="">All</option>
                                <option>PhD</option>
                                <option>Masters</option>
                                <option>PostDoc</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold mb-1 block" style={{ color: 'var(--text-muted)' }}>Funding</label>
                            <select
                                value={fundingType}
                                onChange={(e) => { setFundingType(e.target.value); setPage(1); }}
                                className="w-full px-3 py-2 rounded-lg text-sm theme-input"
                            >
                                <option value="">All</option>
                                <option>Fully Funded</option>
                                <option>Partial</option>
                                <option>Self-Funded</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold mb-1 block" style={{ color: 'var(--text-muted)' }}>Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg text-sm theme-input"
                            >
                                <option value="deadline">Deadline (Soonest)</option>
                                <option value="created_at">Newest</option>
                                <option value="saves_count">Most Saved</option>
                            </select>
                        </div>
                        <button onClick={clearFilters} className="col-span-2 md:col-span-4 text-xs mt-1 transition-colors" style={{ color: 'var(--text-muted)' }}>
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>

            {/* Results */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
                {loading ? (
                    <div className="transition-opacity duration-200">
                        {viewMode === 'card' ? <SkeletonCardGrid count={6} /> : <SkeletonTableBody count={10} />}
                    </div>
                ) : opportunities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                            <Globe className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
                        </div>
                        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>No Opportunities Found</h3>
                        <p className="text-sm mb-6 max-w-md" style={{ color: 'var(--text-muted)' }}>
                            {hasActiveFilters
                                ? 'Try adjusting your filters or clearing them to see all opportunities.'
                                : 'Check back later for new PhD opportunities.'}
                        </p>
                        <div className="flex gap-3">
                            {hasActiveFilters && (
                                <button onClick={clearFilters} className="px-6 py-3 rounded-xl font-bold text-sm theme-card-container">
                                    Clear Filters
                                </button>
                            )}
                            {token && (
                                <button
                                    onClick={() => router.push('/submit-opportunity')}
                                    className="text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    <Plus className="w-4 h-4" /> Submit an Opportunity
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="transition-all duration-300 ease-in-out">
                            {viewMode === 'table' ? (
                                <DiscoverTableView
                                    opportunities={opportunities}
                                    savedIds={savedIds}
                                    onSave={handleSave}
                                    onConvert={handleConvert}
                                    userTier={userTier}
                                />
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {opportunities.map((opp) => {
                                        const days = daysUntil(opp.deadline);
                                        const isRolling = opp.deadline?.toLowerCase().includes('rolling');
                                        const level = getUrgencyLevel(days, isRolling);
                                        const colors = urgencyColors[level];
                                        const isSaved = savedIds.has(opp.id);
                                        const trending = isTrending(opp.saves_count);
                                        const fStyle = fundingStyles[opp.funding_type] || fundingStyles['Unknown'];
                                        const isSaveAnim = saveAnimId === opp.id;
                                        const isConvertAnim = convertAnimId === opp.id;

                                        return (
                                            <div
                                                key={opp.id}
                                                className={`rounded-2xl p-6 transition-all group relative flex flex-col theme-card-container ${isConvertAnim ? 'scale-95 opacity-50' : ''
                                                    }`}
                                            >
                                                {/* Top row: badges */}
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fStyle}`}>
                                                            {opp.funding_type}
                                                        </span>
                                                        {opp.is_verified && (
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1" style={{ backgroundColor: 'var(--badge-verified-bg)', color: 'var(--badge-verified-text)', border: '1px solid var(--badge-verified-border)' }}>
                                                                <Shield className="w-3 h-3" /> Verified
                                                            </span>
                                                        )}
                                                        {trending && (
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1" style={{ backgroundColor: 'var(--badge-urgent-bg)', color: 'var(--badge-urgent-text)', border: '1px solid var(--badge-urgent-border)' }}>
                                                                <TrendingUp className="w-3 h-3" /> Trending
                                                            </span>
                                                        )}
                                                    </div>
                                                    {days !== null && (
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border} ${level === 'critical' ? 'animate-pulse' : ''}`}>
                                                            {level === 'critical' && '🔥 '}{formatDaysLeft(days, isRolling)}
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-lg mb-1 transition-colors leading-snug" style={{ color: 'var(--text-primary)' }}>{opp.title}</h3>
                                                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>🏛 {opp.university_name}</p>
                                                {opp.department && <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{opp.department}</p>}
                                                {!opp.department && <div className="mb-3" />}

                                                <div className="flex items-center gap-3 text-[11px] mb-4 flex-wrap" style={{ color: 'var(--text-muted)' }}>
                                                    <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {opp.country}</span>
                                                    <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {opp.degree_type}</span>
                                                    {opp.start_term && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {opp.start_term}</span>}
                                                </div>

                                                {(opp.stipend_min || opp.stipend_max) && (
                                                    <p className="text-xs mb-3 flex items-center gap-1" style={{ color: 'var(--badge-safe-text)' }}>
                                                        <DollarSign className="w-3 h-3" />
                                                        {opp.stipend_min && opp.stipend_max
                                                            ? `${opp.stipend_min.toLocaleString()} – ${opp.stipend_max.toLocaleString()}/yr`
                                                            : opp.stipend_max ? `Up to ${opp.stipend_max.toLocaleString()}/yr` : `From ${opp.stipend_min?.toLocaleString()}/yr`
                                                        }
                                                    </p>
                                                )}

                                                {opp.description && (
                                                    <p className="text-xs mb-4 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{opp.description}</p>
                                                )}

                                                <div className="flex-1" />

                                                <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                                                    <div className="flex items-center gap-3 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {opp.views_count}</span>
                                                        <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {opp.saves_count}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleSave(opp.id)}
                                                            className={`p-2 rounded-lg transition-all ${isSaveAnim ? 'scale-125' : ''}`}
                                                            style={{
                                                                backgroundColor: isSaved ? 'var(--primary-soft)' : 'var(--bg-tertiary)',
                                                                color: isSaved ? 'var(--primary)' : 'var(--text-secondary)',
                                                            }}
                                                            title={isSaved ? 'Unsave' : 'Save'}
                                                        >
                                                            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                                        </button>
                                                        <button
                                                            onClick={() => handleConvert(opp.id)}
                                                            className="text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                                                            style={{ backgroundColor: 'var(--primary)' }}
                                                        >
                                                            Apply <ArrowRight className="w-3 h-3" />
                                                        </button>
                                                        {opp.application_link && (
                                                            <a
                                                                href={opp.application_link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-2 rounded-lg transition-all"
                                                                style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                                                                title="External link"
                                                            >
                                                                <ExternalLink className="w-4 h-4" />
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {pages > 1 && (
                            <div className="flex items-center justify-center gap-3 mt-10">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="p-2 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors theme-card-container"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                                    Page {page} of {pages}
                                </span>
                                <button
                                    disabled={page >= pages}
                                    onClick={() => setPage(p => p + 1)}
                                    className="p-2 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors theme-card-container"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
