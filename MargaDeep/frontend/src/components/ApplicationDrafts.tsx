"use client";

import React, { useState, useEffect, useCallback } from 'react';
import {
    FileText, GraduationCap, Mail, ScrollText, FileCheck,
    BookOpen, Loader2, Plus,
} from 'lucide-react';
import api from '@/lib/api';
import DraftEditor from './DraftEditor';

interface Draft {
    id: number;
    draft_type: string;
    title: string;
    content: string;
    application_id: number | null;
    job_id: number | null;
    created_at: string;
    updated_at: string;
}

interface Props {
    applicationId: number;
}

const TAB_CONFIG = [
    { key: 'cv', label: 'CV', icon: FileText, color: 'text-blue-400' },
    { key: 'sop', label: 'SOP', icon: ScrollText, color: 'text-purple-400' },
    { key: 'lor', label: 'LOR', icon: BookOpen, color: 'text-amber-400' },
    { key: 'cover_letter', label: 'Cover Letter', icon: FileCheck, color: 'text-emerald-400' },
    { key: 'eoi', label: 'EOI', icon: GraduationCap, color: 'text-cyan-400' },
    { key: 'professor_email', label: 'Email for Prof.', icon: Mail, color: 'text-rose-400' },
];

export default function ApplicationDrafts({ applicationId }: Props) {
    const [drafts, setDrafts] = useState<Draft[]>([]);
    const [activeTab, setActiveTab] = useState('cv');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState('');

    const fetchDrafts = useCallback(async () => {
        try {
            const res = await api.get(`/drafts/application/${applicationId}`);
            setDrafts(res.data);
        } catch {
            // No drafts yet
            setDrafts([]);
        } finally {
            setLoading(false);
        }
    }, [applicationId]);

    useEffect(() => {
        fetchDrafts();
    }, [fetchDrafts]);

    const handleInitDrafts = async () => {
        setLoading(true);
        try {
            const res = await api.post(`/drafts/application/${applicationId}/init`);
            setDrafts(res.data);
        } catch (err: any) {
            if (err.response?.status === 400) {
                // Already initialized, just fetch
                await fetchDrafts();
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSave = useCallback(async (draftId: number, html: string) => {
        setSaving(true);
        try {
            await api.put(`/drafts/${draftId}`, { content: html });
            setSaveStatus('Saved!');
            setTimeout(() => setSaveStatus(''), 2000);
            setDrafts(prev => prev.map(d => d.id === draftId ? { ...d, content: html } : d));
        } catch {
            setSaveStatus('Save failed');
            setTimeout(() => setSaveStatus(''), 3000);
        } finally {
            setSaving(false);
        }
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
            </div>
        );
    }

    if (drafts.length === 0) {
        return (
            <div className="text-center py-8 space-y-4">
                <FileText className="w-10 h-10 mx-auto text-zinc-600" />
                <p className="text-sm text-zinc-500">No document drafts yet for this application.</p>
                <button
                    onClick={handleInitDrafts}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center gap-2 mx-auto"
                >
                    <Plus className="w-4 h-4" />
                    Initialize Draft Templates
                </button>
            </div>
        );
    }

    const activeDraft = drafts.find(d => d.draft_type === activeTab);

    return (
        <div className="space-y-4">
            {/* Tab Bar */}
            <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-thin">
                {TAB_CONFIG.map(tab => {
                    const Icon = tab.icon;
                    const draft = drafts.find(d => d.draft_type === tab.key);
                    const hasContent = draft && draft.content && draft.content !== '<p></p>' && draft.content.length > 0;

                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap relative
                                ${activeTab === tab.key
                                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-transparent'
                                }`}
                        >
                            <Icon className={`w-3.5 h-3.5 ${activeTab === tab.key ? tab.color : ''}`} />
                            {tab.label}
                            {hasContent && (
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Save Status */}
            {(saving || saveStatus) && (
                <div className={`text-xs font-medium px-3 py-1 rounded-lg inline-flex items-center gap-1 ${saving ? 'text-blue-400 bg-blue-500/10' : saveStatus === 'Saved!' ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'
                    }`}>
                    {saving ? <><Loader2 className="w-3 h-3 animate-spin" /> Saving...</> : saveStatus}
                </div>
            )}

            {/* Editor */}
            {activeDraft ? (
                <DraftEditor
                    key={activeDraft.id}
                    content={activeDraft.content}
                    onSave={(html) => handleSave(activeDraft.id, html)}
                    placeholder={`Write your ${TAB_CONFIG.find(t => t.key === activeTab)?.label || 'draft'} here...`}
                />
            ) : (
                <div className="text-center py-6 text-sm text-zinc-500">
                    No draft found for this type.
                </div>
            )}
        </div>
    );
}
