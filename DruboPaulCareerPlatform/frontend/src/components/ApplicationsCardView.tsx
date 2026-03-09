"use client";

import React, { useState } from 'react';
import {
    GraduationCap, Calendar, CheckCircle2,
    ExternalLink, FileText, Sparkles, Trash
} from 'lucide-react';
import {
    daysUntil, getUrgencyLevel, urgencyColors,
    formatDaysLeft, statusStyles, priorityStyles,
} from '@/lib/deadline';
import DocumentManager from './DocumentManager';

interface ApplicationData {
    id: number;
    title: string;
    category: string;
    status: string;
    deadline: string | null;
    priority: string;
    funding_info: string | null;
    ai_fit_score: number | null;
    source_link: string | null;
    description: string | null;
    feedback: string | null;
    interview_date: string | null;
    university_id?: number;
    completion_pct?: number;
    supervisor?: {
        name: string;
        email?: string;
        research_interests?: string;
        lab_website?: string;
    };
}

interface Props {
    applications: ApplicationData[];
    onRefresh?: () => void;
    onStatusUpdate?: (id: number, status: string) => void;
    onUpdate?: (id: number, field: string, value: any) => void;
    onDelete?: (ids: number[]) => void;
}

export default function ApplicationsCardView({ applications, onRefresh, onStatusUpdate, onUpdate, onDelete }: Props) {
    const [expandedId, setExpandedId] = useState<number | null>(null);

    if (applications.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                    <GraduationCap className="w-10 h-10" style={{ color: 'var(--text-secondary)' }} />
                </div>
                <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>No Applications Yet</h3>
                <p className="text-sm mb-6 max-w-md" style={{ color: 'var(--text-secondary)' }}>
                    Start your PhD journey by adding your first application or discover opportunities.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {applications.map((app) => {
                const days = daysUntil(app.deadline);
                const level = getUrgencyLevel(days);
                const colors = urgencyColors[level];
                const sStyle = statusStyles[app.status] || statusStyles['Drafting'];
                const pStyle = priorityStyles[app.priority] || priorityStyles['Medium'];
                const completion = app.completion_pct ?? 0;
                const isExpanded = expandedId === app.id;

                return (
                    <div
                        key={app.id}
                        className="rounded-2xl overflow-hidden transition-all flex flex-col theme-card-container"
                        style={{
                            borderLeft: (level === 'critical' || level === 'urgent')
                                ? `3px solid ${level === 'critical' ? 'var(--badge-critical-text)' : 'var(--badge-urgent-text)'}`
                                : undefined,
                        }}
                    >
                        <div className="p-5 flex-1 flex flex-col">
                            {/* Status + Priority + Urgency */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${sStyle.bg} ${sStyle.color}`}>
                                        {app.status}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${pStyle.bg} ${pStyle.color}`}>
                                        {app.priority}
                                    </span>
                                </div>
                                {days !== null && (
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border} whitespace-nowrap ${level === 'critical' ? 'animate-pulse' : ''}`}>
                                        {level === 'critical' && '🔥 '}{formatDaysLeft(days)}
                                    </span>
                                )}
                            </div>

                            <h3 className="font-bold text-base mb-1 leading-snug">{app.title}</h3>
                            <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>{app.category}</p>

                            <div className="flex items-center gap-3 text-[11px] mb-4" style={{ color: 'var(--text-secondary)' }}>
                                {app.deadline && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {app.deadline}</span>}
                                {app.funding_info && <span className="flex items-center gap-1" style={{ color: 'var(--badge-safe-text)' }}>💰 {app.funding_info}</span>}
                            </div>

                            {/* Professor Details */}
                            {app.supervisor ? (
                                <div className="mb-4">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Professor</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                                        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                                            {app.supervisor.name.charAt(0)}
                                        </div>
                                        <span className="truncate">{app.supervisor.name}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="mb-4">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Professor</span>
                                    </div>
                                    <span className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>Not linked</span>
                                </div>
                            )}

                            {app.ai_fit_score !== null && app.ai_fit_score !== undefined && (
                                <div className="flex items-center gap-2 mb-4 text-xs">
                                    <Sparkles className="w-3 h-3" style={{ color: 'var(--primary)' }} />
                                    <span style={{ color: 'var(--text-secondary)' }}>AI Fit:</span>
                                    <span className="font-bold" style={{
                                        color: app.ai_fit_score >= 80 ? 'var(--badge-safe-text)' : app.ai_fit_score >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)',
                                    }}>{app.ai_fit_score}%</span>
                                </div>
                            )}

                            <div className="flex-1" />

                            <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setExpandedId(isExpanded ? null : app.id)}
                                        className="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-all"
                                        style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                                    >
                                        <FileText className="w-3 h-3" /> Details
                                    </button>
                                    {app.source_link && (
                                        <a href={app.source_link} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-all"
                                            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                                            <ExternalLink className="w-3 h-3" /> Source
                                        </a>
                                    )}
                                </div>
                                {app.status !== 'Applied' && app.status !== 'Accepted' && app.status !== 'Rejected' && (
                                    <button
                                        onClick={() => onStatusUpdate?.(app.id, 'Applied')}
                                        className="text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                                        style={{ backgroundColor: 'var(--primary)' }}
                                    >
                                        <CheckCircle2 className="w-3 h-3" /> Mark Applied
                                    </button>
                                )}
                            </div>
                        </div>

                        {isExpanded && (
                            <div className="px-5 pb-5 pt-2 space-y-4" style={{ backgroundColor: 'var(--bg-tertiary)', borderTop: '1px solid var(--border-color)' }}>
                                <div className="rounded-xl p-4 theme-card-container">
                                    <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                                        <FileText className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Document Checklist
                                    </h4>
                                    <DocumentManager applicationId={app.id} />
                                </div>
                                {app.description && (
                                    <div className="rounded-xl p-4 theme-card-container">
                                        <h4 className="text-sm font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>📝 Notes</h4>
                                        <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{app.description}</p>
                                    </div>
                                )}
                                {app.interview_date && (
                                    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--primary-soft)', border: '1px solid var(--primary-border)' }}>
                                        <h4 className="text-sm font-bold mb-1" style={{ color: 'var(--primary)' }}>🎤 Interview Scheduled</h4>
                                        <p className="text-sm font-mono">{app.interview_date}</p>
                                    </div>
                                )}
                                <div className="pt-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDelete?.([app.id]); }}
                                        className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg transition-colors w-full justify-center"
                                        style={{ backgroundColor: 'var(--badge-critical-bg)', color: 'var(--badge-critical-border)' }}
                                    >
                                        <Trash className="w-4 h-4" /> Delete Application
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
