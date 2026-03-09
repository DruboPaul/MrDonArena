"use client";

import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Building2, Globe, Lock, ExternalLink, Briefcase } from 'lucide-react';
import api from '@/lib/api';

interface Offer {
    offer_id: number;
    type: string;
    title: string;
    preview?: string;
    action_text?: string;
    is_limited: boolean;
    resource?: {
        category: string;
        name: string;
        country: string;
        industry: string;
        details: string;
        link: string;
    };
}

export default function JobOfferWidget({ userTier }: { userTier: string }) {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOffers = async () => {
            try {
                const res = await api.get('job-explorer/offers');
                setOffers(res.data);
            } catch (err) {
                console.error("Failed to fetch job offers", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOffers();
    }, []);

    if (loading) return (
        <div className="animate-pulse bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 h-48">
            <div className="h-4 w-32 bg-zinc-800 rounded mb-4"></div>
            <div className="h-8 w-full bg-zinc-800 rounded mb-2"></div>
            <div className="h-8 w-full bg-zinc-800 rounded"></div>
        </div>
    );

    if (offers.length === 0) return null;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Briefcase className="w-16 h-16 text-teal-500" />
            </div>

            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
                Job Recommendations
            </h2>

            <div className="space-y-4">
                {offers.map((offer) => (
                    <div
                        key={offer.offer_id}
                        className={`p-4 rounded-xl border transition-all ${offer.is_limited
                            ? 'bg-zinc-900/50 border-zinc-800 hover:border-teal-500/30'
                            : 'bg-teal-600/5 border-teal-500/20 hover:border-teal-500/50'
                            }`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${offer.is_limited ? 'bg-zinc-800 text-[var(--text-secondary)]' : 'bg-teal-500/20 text-teal-400'
                                }`}>
                                {offer.type}
                            </span>
                            {offer.resource?.category === 'Company' && <Building2 className="w-4 h-4 text-zinc-600" />}
                            {offer.resource?.category === 'Recruiter' && <Globe className="w-4 h-4 text-zinc-600" />}
                        </div>

                        <h3 className="font-bold text-sm mb-1">{offer.title}</h3>

                        {offer.is_limited ? (
                            <p className="text-xs text-[var(--text-secondary)] mb-3 line-clamp-2 italic">
                                {offer.preview}
                            </p>
                        ) : (
                            <div className="mb-3">
                                <p className="text-xs text-zinc-300 font-medium">{offer.resource?.name}</p>
                                <p className="text-[11px] text-[var(--text-secondary)]">{offer.resource?.country}{offer.resource?.industry ? ` • ${offer.resource.industry}` : ''}</p>
                            </div>
                        )}

                        {offer.is_limited ? (
                            <button className="text-teal-500 text-[11px] font-bold flex items-center gap-1 hover:underline">
                                <Lock className="w-3 h-3" />
                                {offer.action_text || "Upgrade to view"}
                                <ArrowRight className="w-3 h-3" />
                            </button>
                        ) : (
                            <a
                                href={offer.resource?.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-amber-400 text-[11px] font-bold flex items-center gap-1 hover:underline"
                            >
                                <ExternalLink className="w-3 h-3" />
                                Explore Opportunity
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
