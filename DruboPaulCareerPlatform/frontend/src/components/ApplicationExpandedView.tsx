import React, { useState } from 'react';
import {
    FileText, User, Microscope, ExternalLink, Sparkles, Trash, Mail, PenTool, Type, File as FileIcon, Link as LinkIcon, Info
} from 'lucide-react';
import DocumentManager from './DocumentManager';

// We import the ApplicationData type definition (assuming it's defined and exported, or we inline it for now if needed. Let's inline the relevant parts to not break anything if it's not exported.)
export interface ApplicationData {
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
    application_type?: string;
    supervisor?: {
        name: string;
        email?: string;
        research_interests?: string;
        lab_website?: string;
    };
    sop_draft?: string;
    cover_letter_draft?: string;
    eoi_draft?: string;
    reminders_enabled?: boolean;
    reminder_days?: string | null;
}

import QuickReminderSettings from './QuickReminderSettings';

interface Props {
    app: ApplicationData;
    onUpdate?: (id: number, field: string, value: any) => void;
    onDelete?: (ids: number[]) => void;
}

type TabType = 'Overview' | 'SOP' | 'Cover Letter' | 'EOI Email' | 'Documents';

export default function ApplicationExpandedView({ app, onUpdate, onDelete }: Props) {
    const [activeTab, setActiveTab] = useState<TabType>('Overview');

    // Auto-save logic for editors
    const handleDocumentUpdate = (field: string, value: string) => {
        if (onUpdate) {
            onUpdate(app.id, field, value);
        }
    };

    const TABS: { id: TabType; label: string; icon: React.ReactNode }[] = [
        { id: 'Overview', label: 'Overview', icon: <Info className="w-3 h-3" /> },
        { id: 'SOP', label: 'Statement of Purpose', icon: <PenTool className="w-3 h-3" /> },
        { id: 'Cover Letter', label: 'Cover Letter', icon: <FileText className="w-3 h-3" /> },
        { id: 'EOI Email', label: 'EOI Email', icon: <Mail className="w-3 h-3" /> },
        { id: 'Documents', label: 'Documents & Links', icon: <LinkIcon className="w-3 h-3" /> },
    ];

    const EditorComponent = ({ field, defaultValue, placeholder }: { field: string, defaultValue: string, placeholder: string }) => {
        const [value, setValue] = useState(defaultValue);
        let timeout: NodeJS.Timeout;

        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            const val = e.target.value;
            setValue(val);
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                handleDocumentUpdate(field, val);
            }, 1000); // Auto save after 1 second of typing
        };

        return (
            <div className="flex flex-col h-full rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
                <div className="p-2 border-b flex items-center gap-1 bg-[var(--bg-secondary)]" style={{ borderColor: 'var(--border-color)' }}>
                    <button className="p-1.5 rounded hover:bg-zinc-500/10 transition-colors" title="Bold" style={{ color: 'var(--text-secondary)' }}><strong className="font-serif">B</strong></button>
                    <button className="p-1.5 rounded hover:bg-zinc-500/10 transition-colors" title="Italic" style={{ color: 'var(--text-secondary)' }}><em className="font-serif">I</em></button>
                    <div className="w-px h-4 bg-zinc-500/20 mx-1" />
                    <button className="p-1.5 rounded hover:bg-zinc-500/10 transition-colors" title="Heading" style={{ color: 'var(--text-secondary)' }}><Type className="w-3.5 h-3.5" /></button>
                    <div className="w-px h-4 bg-zinc-500/20 mx-1" />
                    <span className="text-[10px] text-[var(--text-secondary)] ml-auto mr-2">Auto-saving enabled</span>
                </div>
                <textarea
                    value={value}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className="w-full flex-1 p-4 bg-transparent outline-none resize-none text-sm leading-relaxed"
                    style={{ minHeight: '300px', color: 'var(--text-primary)' }}
                />
            </div>
        );
    };

    const InlineInput = ({ field, defaultValue, placeholder }: { field: string, defaultValue: string, placeholder: string }) => {
        const [val, setVal] = useState(defaultValue);
        return (
            <input
                value={val}
                onChange={e => setVal(e.target.value)}
                onBlur={() => {
                    if (val !== defaultValue && onUpdate) {
                        onUpdate(app.id, field, val);
                        if (field === 'funding_info') onUpdate(app.id, 'funding_amount', val);
                    }
                }}
                placeholder={placeholder}
                className="w-full bg-transparent border-b border-transparent focus:border-border-color outline-none text-sm transition-colors py-1"
                style={{ color: 'var(--text-secondary)' }}
            />
        );
    };

    return (
        <td colSpan={20} className="px-6 py-5 bg-bg-tertiary border-b border-border-color">
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 hide-scrollbar">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                            ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]'
                            : 'bg-transparent text-text-secondary hover:text-text-secondary hover:bg-zinc-500/5'
                            }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            <div className="mt-4">
                {activeTab === 'Overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            {app.application_type === 'Professor-Led' && app.supervisor && (
                                <div className="rounded-xl p-4 bg-amber-500/5 border border-amber-500/10">
                                    <h4 className="text-sm font-bold mb-3 flex items-center gap-2 text-amber-500">
                                        <User className="w-4 h-4" /> Supervisor Profile
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-text-secondary">Contact</span>
                                            <span className="font-medium text-text-secondary">{app.supervisor.email || 'N/A'}</span>
                                        </div>
                                        {app.supervisor.research_interests && (
                                            <div className="pt-2">
                                                <p className="text-[10px] font-bold uppercase text-text-secondary tracking-widest mb-1 flex items-center gap-1">
                                                    <Microscope className="w-3 h-3" /> Research Wisdom
                                                </p>
                                                <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed">
                                                    {app.supervisor.research_interests}
                                                </p>
                                            </div>
                                        )}
                                        {app.supervisor.lab_website && (
                                            <a href={app.supervisor.lab_website} target="_blank" rel="noopener noreferrer" className="text-[10px] text-amber-500 hover:underline flex items-center gap-1 pt-1">
                                                <ExternalLink className="w-3 h-3" /> Visit Lab Website
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                            <div className="rounded-xl p-4 theme-card-container">
                                <h4 className="text-sm font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>💰 Declared Funding</h4>
                                <InlineInput field="funding_info" defaultValue={app.funding_info || ''} placeholder="e.g. $35,000/yr (Click to edit)" />
                            </div>
                            <div className="rounded-xl p-4 theme-card-container">
                                <h4 className="text-sm font-bold mb-3" style={{ color: 'var(--text-secondary)' }}>🔔 Notification Preferences</h4>
                                <QuickReminderSettings
                                    enabled={app.reminders_enabled !== false}
                                    days={app.reminder_days || null}
                                    onToggle={(val) => onUpdate?.(app.id, 'reminders_enabled', val)}
                                    onDaysChange={(val) => onUpdate?.(app.id, 'reminder_days', val)}
                                    label="Phd Deadline Alert"
                                />
                            </div>
                            {app.ai_fit_score !== null && app.ai_fit_score !== undefined && (
                                <div className="rounded-xl p-4 theme-card-container">
                                    <h4 className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}><Sparkles className="w-4 h-4" style={{ color: 'var(--primary)' }} /> AI Fit Score</h4>
                                    <div className="flex items-center gap-3">
                                        <div className="w-full rounded-full h-3" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                                            <div className="h-3 rounded-full transition-all" style={{ width: `${app.ai_fit_score}%`, backgroundColor: app.ai_fit_score >= 80 ? 'var(--badge-safe-text)' : app.ai_fit_score >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)' }} />
                                        </div>
                                        <span className="text-lg font-bold">{app.ai_fit_score}%</span>
                                    </div>
                                </div>
                            )}
                            {app.interview_date && <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--primary-soft)', border: '1px solid var(--primary-border)' }}><h4 className="text-sm font-bold mb-1" style={{ color: 'var(--primary)' }}>🎤 Interview Scheduled</h4><p className="text-sm font-mono">{app.interview_date}</p></div>}
                            {app.description && <div className="rounded-xl p-4 theme-card-container"><h4 className="text-sm font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>📝 Notes</h4><p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{app.description}</p></div>}
                            {app.source_link && <a href={app.source_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm transition-colors" style={{ color: 'var(--primary)' }}><ExternalLink className="w-4 h-4" /> View Source</a>}
                        </div>
                        <div>
                            {/* We can put DocumentManager here too or strictly in Documents tab */}
                            <div className="rounded-xl p-4 theme-card-container h-full">
                                <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                                    <FileIcon className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Quick Documents
                                </h4>
                                <DocumentManager applicationId={app.id} />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'SOP' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <EditorComponent
                                field="sop_draft"
                                defaultValue={app.sop_draft || ''}
                                placeholder="Start drafting your Statement of Purpose here. My research interests align perfectly with..."
                            />
                        </div>
                        <div className="lg:col-span-1 rounded-xl p-4 theme-card-container h-fit">
                            <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                                <LinkIcon className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Attached Files
                            </h4>
                            <p className="text-xs text-text-secondary mb-4">Files related to this application.</p>
                            <DocumentManager applicationId={app.id} />
                        </div>
                    </div>
                )}

                {activeTab === 'Cover Letter' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <EditorComponent
                                field="cover_letter_draft"
                                defaultValue={app.cover_letter_draft || ''}
                                placeholder="Start drafting your Cover Letter here..."
                            />
                        </div>
                        <div className="lg:col-span-1 rounded-xl p-4 theme-card-container h-fit">
                            <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                                <LinkIcon className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Attached Files
                            </h4>
                            <DocumentManager applicationId={app.id} />
                        </div>
                    </div>
                )}

                {activeTab === 'EOI Email' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <EditorComponent
                                field="eoi_draft"
                                defaultValue={app.eoi_draft || ''}
                                placeholder="Draft your Expression of Interest email to the Professor here..."
                            />
                        </div>
                        <div className="lg:col-span-1 border rounded-xl p-4 theme-card-container h-fit">
                            <h4 className="text-sm font-bold mb-3 flex items-center gap-2 text-amber-500">
                                <User className="w-4 h-4" /> Target Supervisor
                            </h4>
                            {app.supervisor ? (
                                <div className="space-y-2 text-xs">
                                    <span className="font-bold text-text-secondary block pb-1">{app.supervisor.name}</span>
                                    <span className="text-text-secondary block">{app.supervisor.email}</span>
                                </div>
                            ) : (
                                <p className="text-xs text-text-secondary italic">No supervisor linked to application to email.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'Documents' && (
                    <div className="rounded-xl p-4 theme-card-container min-h-[300px]">
                        <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                            <FileIcon className="w-4 h-4" style={{ color: 'var(--primary)' }} /> Document Checklist & Links
                        </h4>
                        <div className="max-w-xl">
                            <DocumentManager applicationId={app.id} />
                        </div>
                    </div>
                )}

                <div className="pt-6 mt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete?.([app.id]);
                        }}
                        className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg transition-colors w-full lg:w-auto justify-center"
                        style={{ backgroundColor: 'var(--badge-critical-bg)', color: 'var(--badge-critical-border)' }}
                    >
                        <Trash className="w-4 h-4" /> Delete Application
                    </button>
                </div>
            </div>
        </td>
    );
}
