'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { JobApplication, JobApplicationCreate, HRContact, HRContactCreate } from '../types';
import { JobService } from '@/services/jobService';
import {
    Plus, Search, Filter, MoreVertical, GripVertical, ChevronDown, ChevronRight,
    ExternalLink, Mail, Linkedin, Building2, MapPin, Briefcase, Calendar,
    Edit3, Trash2, X, Check, Save, AlertTriangle, User, Globe, FileText,
    MessageSquare, Copy, Share2, Sparkles, BookOpen, Clock, CheckCircle2,
    XCircle, Info, ChevronUp, Bell, PenSquare, Eye, Trash, ChevronLeft, Link as LinkIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import HRManagerModal from '@/components/HRManagerModal';
import DocumentManager from '@/components/DocumentManager';
import RichTextEditor from '@/components/RichTextEditor';
import QuickReminderSettings from '@/components/QuickReminderSettings';

const STATUS_OPTIONS = [
    'Draft', 'Applied', 'Interviewing', 'Offered', 'Rejected', 'Accepted'
];

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    'Applied': { bg: 'var(--badge-safe-bg)', text: 'var(--badge-safe-text)', border: 'var(--badge-safe-border)' },
    'Interviewing': { bg: 'var(--primary-soft)', text: 'var(--primary)', border: 'var(--primary-border)' },
    'Offered': { bg: 'var(--badge-safe-bg)', text: 'var(--badge-safe-text)', border: 'var(--badge-safe-border)' },
    'Accepted': { bg: 'var(--badge-safe-bg)', text: 'var(--badge-safe-text)', border: 'var(--badge-safe-border)' },
    'Rejected': { bg: 'var(--badge-critical-bg)', text: 'var(--badge-critical-text)', border: 'var(--badge-critical-border)' },
    'Draft': { bg: '#e2e8f0', text: '#475569', border: '#cbd5e1' },
};

function JobRow({ job, onDelete, onUpdate }: { job: JobApplication, onDelete: (id: number) => void, onUpdate: (job: JobApplication) => void }) {
    const [expanded, setExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'cover_letter' | 'referral' | 'email' | 'sop' | 'documents'>('overview');

    // Draft states
    const [isSaving, setIsSaving] = useState(false);
    const [coverLetterDraft, setCoverLetterDraft] = useState(job.cover_letter_draft || '');
    const [emailDraft, setEmailDraft] = useState(job.email_draft || '');
    const [referralDraft, setReferralDraft] = useState(job.referral_draft || '');
    const [sopDraft, setSopDraft] = useState(job.sop_draft || '');

    // HR popover
    const [showHRPopover, setShowHRPopover] = useState(false);

    // Overview form states
    const [cvLink, setCvLink] = useState(job.cv_link || '');
    const [jobDescription, setJobDescription] = useState(job.job_description || '');
    const [interviewDate, setInterviewDate] = useState(job.interview_date || '');
    const [applicationDate, setApplicationDate] = useState(job.application_date || '');
    const [companyWebsite, setCompanyWebsite] = useState(job.company_website || '');
    const [companyLinkedin, setCompanyLinkedin] = useState(job.company_linkedin || '');
    const [sourceLink, setSourceLink] = useState(job.source_link || '');
    const [applicationLink, setApplicationLink] = useState(job.application_link || '');
    const [isEditingOverview, setIsEditingOverview] = useState(false);

    // Status update
    const [status, setStatus] = useState(job.status);

    // HR Modal
    const [isHRModalOpen, setIsHRModalOpen] = useState(false);

    // Auto-save debouncer
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (coverLetterDraft !== job.cover_letter_draft || emailDraft !== job.email_draft || referralDraft !== job.referral_draft) {
                setIsSaving(true);
                try {
                    const updated = await JobService.updateJob(job.id, {
                        cover_letter_draft: coverLetterDraft,
                        email_draft: emailDraft,
                        referral_draft: referralDraft
                    });
                    onUpdate(updated);
                } catch (e) { console.error(e); }
                setIsSaving(false);
            }
        }, 1500);
        return () => clearTimeout(timeoutId);
    }, [coverLetterDraft, emailDraft, referralDraft, sopDraft]);

    const handleSaveOverview = async () => {
        setIsSaving(true);
        try {
            const updated = await JobService.updateJob(job.id, {
                cv_link: cvLink,
                job_description: jobDescription,
                interview_date: interviewDate,
                application_date: applicationDate,
                company_website: companyWebsite,
                company_linkedin: companyLinkedin,
                source_link: sourceLink,
                application_link: applicationLink,
                sop_draft: sopDraft,
                cover_letter_draft: coverLetterDraft,
                email_draft: emailDraft,
                referral_draft: referralDraft
            });
            onUpdate(updated);
            setIsEditingOverview(false);
        } catch (e) { console.error(e); }
        setIsSaving(false);
    };

    const handleStatusChange = async (newStatus: string) => {
        setStatus(newStatus);
        try {
            const updated = await JobService.updateJob(job.id, { status: newStatus });
            onUpdate(updated);
        } catch (e) {
            console.error(e);
            setStatus(job.status); // revert
        }
    };

    const handleHRAssigned = async (hrId: number | null) => {
        try {
            const updated = await JobService.updateJob(job.id, { hr_contact_id: hrId });
            onUpdate(updated);
        } catch (e) { console.error(e); }
    };

    return (
        <React.Fragment>
            {/* Main Row */}
            <tr
                className="transition-all group"
                style={{
                    borderBottom: '1px solid var(--border-color)',
                    backgroundColor: expanded ? 'var(--bg-tertiary)' : 'transparent',
                }}
            >
                {/* Drag Handle */}
                <td className="px-2 py-3 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4 opacity-30 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--text-secondary)' }} />
                </td>

                {/* Company Name */}
                <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 shrink-0">
                            <Briefcase className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-[var(--text-primary)] text-sm truncate" title={job.company_name}>{job.company_name}</span>
                    </div>
                </td>

                {/* Country */}
                <td className="px-3 py-3">
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{job.country || 'Remote'}</span>
                </td>

                {/* Job Position */}
                <td className="px-3 py-3">
                    <span className="text-sm font-bold truncate block" style={{ color: 'var(--text-secondary)' }} title={job.job_position}>{job.job_position}</span>
                </td>

                {/* Job Type */}
                <td className="px-3 py-3">
                    {job.job_type ? (
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold tracking-widest uppercase truncate shrink-0
                            ${job.job_type === 'International' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                job.job_type === 'Govt' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}
                        >
                            {job.job_type.replace('Private_', '')}
                        </span>
                    ) : (
                        <span className="text-[11px] text-[var(--text-secondary)] italic">N/A</span>
                    )}
                </td>

                {/* HR */}
                <td className="px-3 py-3 relative">
                    {job.hr_contact ? (
                        <div className="relative">
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowHRPopover(!showHRPopover); }}
                                className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-80 transition-opacity"
                            >
                                <div className="w-5 h-5 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shrink-0">
                                    <User className="w-2.5 h-2.5 text-indigo-500" />
                                </div>
                                <span className="text-xs text-[var(--text-secondary)] font-medium truncate" title={job.hr_contact.name}>{job.hr_contact.name}</span>
                            </button>
                            {showHRPopover && (
                                <div className="absolute left-0 top-full mt-1 z-50 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl p-4 min-w-[220px] animate-in fade-in slide-in-from-top-1 duration-200"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-sm text-[var(--text-primary)]">{job.hr_contact.name}</span>
                                        <button onClick={() => setShowHRPopover(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs">✕</button>
                                    </div>
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-secondary)] block mb-2">{job.hr_contact.company}</span>
                                    <div className="space-y-1.5">
                                        {job.hr_contact.email && (
                                            <a href={`mailto:${job.hr_contact.email}`} className="text-xs text-[var(--text-secondary)] flex items-center gap-2 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/5">
                                                <Mail className="w-3 h-3" /> {job.hr_contact.email}
                                            </a>
                                        )}
                                        {job.hr_contact.linkedin_url && (
                                            <a href={job.hr_contact.linkedin_url} target="_blank" className="text-xs text-[#0077b5] flex items-center gap-2 hover:underline p-1.5 rounded-lg hover:bg-blue-500/5">
                                                <Linkedin className="w-3 h-3" /> LinkedIn Profile
                                            </a>
                                        )}
                                        {!job.hr_contact.email && !job.hr_contact.linkedin_url && (
                                            <span className="text-[11px] text-[var(--text-secondary)] italic">No contact details added</span>
                                        )}
                                    </div>
                                    <button onClick={() => { setShowHRPopover(false); setIsHRModalOpen(true); }} className="mt-3 w-full text-[10px] text-blue-500 hover:text-blue-400 font-extrabold tracking-wider uppercase text-center py-1.5 border border-blue-500/20 rounded-lg hover:bg-blue-500/5 transition-all">
                                        Switch HR
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsHRModalOpen(true)}
                            className="text-[11px] text-[var(--text-secondary)] italic hover:text-blue-400 transition-colors cursor-pointer"
                        >
                            + Assign
                        </button>
                    )}
                </td>

                {/* Status */}
                <td className="px-3 py-3">
                    <select
                        onClick={e => e.stopPropagation()}
                        value={status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-full border-none cursor-pointer outline-none w-full appearance-none text-center"
                        style={{
                            backgroundColor: statusColors[status]?.bg || 'var(--bg-tertiary)',
                            color: statusColors[status]?.text || 'var(--text-secondary)',
                            border: `1px solid ${statusColors[status]?.border || 'var(--border-color)'}`
                        }}
                    >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s} className="bg-[var(--card-bg)] text-[var(--text-primary)]">{s}</option>)}
                    </select>
                </td>

                {/* Details toggle button (parity with PhD) */}
                <td className="px-3 py-3">
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all"
                        style={{
                            backgroundColor: 'var(--primary-soft)',
                            color: 'var(--primary)',
                        }}
                    >
                        {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        <span className="flex items-center gap-1">
                            {[job.source_link, job.application_link, job.cv_link, job.company_website].filter(Boolean).length} 🔗
                            {job.hr_contact && <span className="ml-0.5">👷‍♂️</span>}
                        </span>
                    </button>
                </td>

                {/* Actions */}
                <td className="px-3 py-3 text-right pr-4">
                    <button
                        onClick={() => onDelete(job.id)}
                        className="p-1.5 rounded-lg transition-colors opacity-30 hover:opacity-100"
                        style={{ color: 'var(--badge-critical-text)' }}
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </td>
            </tr>

            {/* Expanded Section */}
            {expanded && (
                <tr className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <td colSpan={9} style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                        <div className="px-10 py-6">
                            {/* Tabs */}
                            <div className="flex border-b border-[var(--border-color)] pb-0 pt-0 gap-6 mb-6">
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'overview' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('sop')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'sop' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    SOP
                                </button>
                                <button
                                    onClick={() => setActiveTab('cover_letter')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'cover_letter' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    Cover Letter
                                </button>
                                <button
                                    onClick={() => setActiveTab('referral')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'referral' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    Referral Request
                                </button>
                                <button
                                    onClick={() => setActiveTab('email')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'email' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    Email Draft
                                </button>
                                <button
                                    onClick={() => setActiveTab('documents')}
                                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'documents' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-secondary)]'}`}
                                >
                                    Documents
                                </button>
                            </div>

                            {activeTab === 'overview' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Left Column: Vital Stats & Links */}
                                    <div className="space-y-6">
                                        <div className="w-full">
                                            <div className="flex justify-between items-center mb-3">
                                                <h4 className="text-xs font-extrabold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
                                                    <Building2 className="w-3.5 h-3.5" /> Vital Details
                                                </h4>
                                                {!isEditingOverview && (
                                                    <button onClick={() => setIsEditingOverview(true)} className="text-[10px] text-blue-500 hover:text-blue-400 font-extrabold tracking-wider uppercase flex items-center gap-1">
                                                        <PenSquare className="w-3 h-3" /> Edit
                                                    </button>
                                                )}
                                            </div>

                                            {isEditingOverview ? (
                                                <div className="space-y-3 bg-[var(--card-bg)] p-4 rounded-xl border border-[var(--border-color)]">
                                                    <div>
                                                        <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">CV Link</label>
                                                        <input value={cvLink} onChange={e => setCvLink(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" placeholder="https://" />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">Source Link</label>
                                                            <input value={sourceLink} onChange={e => setSourceLink(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" placeholder="https://" />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">Application Link</label>
                                                            <input value={applicationLink} onChange={e => setApplicationLink(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" placeholder="https://" />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">App Date</label>
                                                            <input type="date" value={applicationDate} onChange={e => setApplicationDate(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">Interview</label>
                                                            <input type="date" value={interviewDate} onChange={e => setInterviewDate(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)] mb-1 block">Company Website</label>
                                                        <input value={companyWebsite} onChange={e => setCompanyWebsite(e.target.value)} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)]" placeholder="https://" />
                                                    </div>
                                                    <div className="flex gap-2 justify-end pt-2">
                                                        <button onClick={() => setIsEditingOverview(false)} className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Cancel</button>
                                                        <button onClick={handleSaveOverview} disabled={isSaving} className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-colors">Save Changes</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div className="bg-[var(--card-bg)] p-3 rounded-xl border border-[var(--border-color)]">
                                                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase block mb-1">Applied</span>
                                                            <span className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-2"><Calendar className="w-3 h-3" /> {job.application_date || '—'}</span>
                                                        </div>
                                                        <div className="bg-[var(--card-bg)] p-3 rounded-xl border border-[var(--border-color)]">
                                                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase block mb-1">Interview</span>
                                                            <span className="text-xs font-bold text-orange-400 flex items-center gap-2"><Calendar className="w-3 h-3 text-orange-500" /> {job.interview_date || '—'}</span>
                                                        </div>
                                                    </div>

                                                    {/* Links Grid */}
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {job.source_link && (
                                                            <a href={job.source_link.startsWith('http') ? job.source_link : `https://${job.source_link}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-emerald-500/30 rounded-xl transition-all text-xs text-emerald-500 font-bold">
                                                                <ExternalLink className="w-3.5 h-3.5" /> Source Link
                                                                <span className="ml-auto text-[10px] text-[var(--text-secondary)] font-normal truncate max-w-[150px]">{job.source_link}</span>
                                                            </a>
                                                        )}
                                                        {job.application_link && (
                                                            <a href={job.application_link.startsWith('http') ? job.application_link : `https://${job.application_link}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-blue-500/30 rounded-xl transition-all text-xs text-blue-400 font-bold">
                                                                <LinkIcon className="w-3.5 h-3.5" /> Application Link
                                                                <span className="ml-auto text-[10px] text-[var(--text-secondary)] font-normal truncate max-w-[150px]">{job.application_link}</span>
                                                            </a>
                                                        )}
                                                        {job.cv_link ? (
                                                            <a href={job.cv_link} target="_blank" className="flex items-center gap-3 p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 rounded-xl transition-all text-xs font-extrabold uppercase tracking-wider">
                                                                <FileText className="w-3.5 h-3.5" /> View Submitted CV
                                                            </a>
                                                        ) : (
                                                            <div className="flex items-center gap-3 p-3 bg-[var(--card-bg)] border border-dashed border-[var(--border-color)] text-[var(--text-secondary)] rounded-xl text-xs italic">
                                                                No CV added
                                                            </div>
                                                        )}

                                                        {job.company_website && (
                                                            <a href={job.company_website} target="_blank" className="flex items-center gap-3 p-3 bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-blue-500/30 rounded-xl transition-all text-xs text-[var(--text-secondary)] font-bold">
                                                                <Globe className="w-3.5 h-3.5" /> Company Website
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* HR Contact */}
                                        <div className="w-full">
                                            <h4 className="text-xs font-extrabold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2 mb-3">
                                                <User className="w-3.5 h-3.5" /> HR Contact
                                            </h4>
                                            {job.hr_contact ? (
                                                <div className="bg-[var(--card-bg)] p-4 rounded-xl border border-[var(--border-color)]">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="font-bold text-[var(--text-primary)] text-sm block">{job.hr_contact.name}</span>
                                                        <button onClick={() => setIsHRModalOpen(true)} className="text-[10px] text-blue-500 hover:text-blue-400 font-extrabold tracking-wider uppercase">Switch</button>
                                                    </div>
                                                    <div className="space-y-1 my-3">
                                                        {job.hr_contact.email && <a href={`mailto:${job.hr_contact.email}`} className="text-xs text-[var(--text-secondary)] flex items-center gap-2 hover:text-blue-400 transition-colors"><Mail className="w-3 h-3" /> {job.hr_contact.email}</a>}
                                                        {job.hr_contact.linkedin_url && <a href={job.hr_contact.linkedin_url} target="_blank" className="text-xs text-[#0077b5] flex items-center gap-2 hover:underline"><Linkedin className="w-3 h-3" /> LinkedIn Profile</a>}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-[var(--card-bg)] p-4 rounded-xl border border-dashed border-[var(--border-color)] hover:border-blue-500/50 hover:bg-blue-500/5 cursor-pointer transition-all flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
                                                    <User className="w-5 h-5 opacity-40" />
                                                    <span className="text-[10px] font-extrabold uppercase tracking-wider">Assign HR Contact</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Reminders section in Overview */}
                                        <div className="w-full">
                                            <h4 className="text-xs font-extrabold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2 mb-3">
                                                <Bell className="w-3.5 h-3.5" /> Reminder Policy
                                            </h4>
                                            <div className="bg-[var(--card-bg)] p-4 rounded-xl border border-[var(--border-color)]">
                                                <QuickReminderSettings
                                                    enabled={job.reminders_enabled !== false}
                                                    days={job.reminder_days || null}
                                                    onToggle={async (val) => {
                                                        const updated = await JobService.updateJob(job.id, { reminders_enabled: val });
                                                        onUpdate(updated);
                                                    }}
                                                    onDaysChange={async (val) => {
                                                        const updated = await JobService.updateJob(job.id, { reminder_days: val || undefined });
                                                        onUpdate(updated);
                                                    }}
                                                    label="Job Alert"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Middle & Right Columns: Requirements */}
                                    <div className="lg:col-span-2 flex flex-col">
                                        <h4 className="text-xs font-extrabold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2 mb-3">
                                            <PenSquare className="w-3.5 h-3.5" /> Job Description & Requirements
                                        </h4>
                                        <div className="flex-1 min-h-[300px] bg-[var(--card-bg)] rounded-xl border border-[var(--border-color)] p-1 flex flex-col relative">
                                            <textarea
                                                value={jobDescription}
                                                onChange={(e) => setJobDescription(e.target.value)}
                                                onBlur={handleSaveOverview}
                                                placeholder="Paste the job responsibilities here..."
                                                className="w-full h-full bg-transparent resize-none outline-none text-[var(--text-secondary)] text-sm p-4 leading-relaxed font-sans"
                                            />
                                            {isSaving && <span className="absolute bottom-4 right-4 text-[10px] font-extrabold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">Syncing...</span>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'sop' && (
                                <div className="flex flex-col">
                                    <div className="flex justify-between items-center mb-4">
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">Statement of Purpose (SOP)</p>
                                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isSaving ? 'text-blue-500 animate-pulse' : 'text-[var(--text-secondary)]'}`}>
                                            {isSaving ? 'Saving Draft...' : 'Changes Saved'}
                                        </span>
                                    </div>
                                    <RichTextEditor value={sopDraft} onChange={setSopDraft} placeholder="Write your SOP draft for this job..." />
                                </div>
                            )}

                            {activeTab === 'cover_letter' && (
                                <div className="flex flex-col">
                                    <div className="flex justify-between items-center mb-4">
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">Cover Letter Draft</p>
                                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isSaving ? 'text-blue-500 animate-pulse' : 'text-[var(--text-secondary)]'}`}>
                                            {isSaving ? 'Saving Draft...' : 'Changes Saved'}
                                        </span>
                                    </div>
                                    <RichTextEditor value={coverLetterDraft} onChange={setCoverLetterDraft} placeholder="Write your cover letter..." />
                                </div>
                            )}

                            {activeTab === 'referral' && (
                                <div className="flex flex-col">
                                    <div className="flex justify-between items-center mb-4">
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">Referral Message Draft</p>
                                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isSaving ? 'text-blue-500 animate-pulse' : 'text-[var(--text-secondary)]'}`}>
                                            {isSaving ? 'Saving Draft...' : 'Changes Saved'}
                                        </span>
                                    </div>
                                    <RichTextEditor value={referralDraft} onChange={setReferralDraft} placeholder="Draft your referral message..." />
                                </div>
                            )}

                            {activeTab === 'email' && (
                                <div className="flex flex-col">
                                    <div className="flex justify-between items-center mb-4">
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">Cold Outreach Email</p>
                                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isSaving ? 'text-blue-500 animate-pulse' : 'text-[var(--text-secondary)]'}`}>
                                            {isSaving ? 'Saving Draft...' : 'Changes Saved'}
                                        </span>
                                    </div>
                                    <RichTextEditor value={emailDraft} onChange={setEmailDraft} placeholder="Write your cold email draft..." />
                                </div>
                            )}

                            {activeTab === 'documents' && (
                                <div className="min-h-[400px]">
                                    <DocumentManager jobId={job.id} />
                                </div>
                            )}
                        </div>
                    </td>
                </tr>
            )}

            <HRManagerModal
                isOpen={isHRModalOpen}
                onClose={() => setIsHRModalOpen(false)}
                currentHRId={job.hr_contact_id}
                onSelect={(id) => {
                    handleHRAssigned(id);
                    setIsHRModalOpen(false);
                }}
            />
        </React.Fragment>
    );
}

export function JobsBoard() {
    const router = useRouter();

    const [jobs, setJobs] = useState<JobApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const [newCompany, setNewCompany] = useState('');
    const [newPosition, setNewPosition] = useState('');
    const [newCountry, setNewCountry] = useState('');
    const [newJobType, setNewJobType] = useState('National Corporate');
    const [newUrl, setNewUrl] = useState('');
    const [newCompanyUrl, setNewCompanyUrl] = useState('');
    const [newSourceLink, setNewSourceLink] = useState('');
    const [newApplicationLink, setNewApplicationLink] = useState('');
    const [newRequirements, setNewRequirements] = useState('');
    const [newHrContactId, setNewHrContactId] = useState<number | undefined>(undefined);
    const [hrContacts, setHrContacts] = useState<HRContact[]>([]);
    const [isHRModalOpen, setIsHRModalOpen] = useState(false);

    // New states for form expansion
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [newSop, setNewSop] = useState('');
    const [newCoverLetterDraft, setNewCoverLetterDraft] = useState('');
    const [newEmailDraft, setNewEmailDraft] = useState('');
    const [newReferralDraft, setNewReferralDraft] = useState('');
    const [showInlineHR, setShowInlineHR] = useState(false);
    const [inlineHR, setInlineHR] = useState<HRContactCreate>({
        name: '',
        company: '',
        email: '',
        linkedin_url: '',
        notes: ''
    });

    useEffect(() => {
        const fetchHRContacts = async () => {
            try {
                const contacts = await JobService.getAllHRContacts();
                setHrContacts(contacts);
            } catch (error) {
                console.error('Failed to fetch HR contacts', error);
            }
        };

        const fetchJobs = async () => {
            try {
                const data = await JobService.getAllJobs();
                setJobs(data);
                await fetchHRContacts();
            } catch (error) {
                console.error('Failed to fetch jobs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            let finalHrId = newHrContactId;

            // Handle inline HR creation if requested
            if (showInlineHR && inlineHR.name.trim()) {
                const createdHr = await JobService.createHR({
                    ...inlineHR,
                    company: inlineHR.company || newCompany // Default to current company if empty
                });
                finalHrId = createdHr.id;
                // Add to local list so dropdown is updated
                setHrContacts(prev => [...prev, createdHr]);
            }

            const jobData: JobApplicationCreate = {
                company_name: newCompany,
                job_position: newPosition,
                country: newCountry,
                job_type: newJobType,
                cv_link: newUrl || undefined,
                company_website: newCompanyUrl || undefined,
                source_link: newSourceLink || undefined,
                application_link: newApplicationLink || undefined,
                job_description: newRequirements || undefined,
                hr_contact_id: finalHrId,
                status: 'Applied',
                sop_draft: newSop,
                cover_letter_draft: newCoverLetterDraft,
                email_draft: newEmailDraft,
                referral_draft: newReferralDraft
            };
            const newJob = await JobService.createJob(jobData);
            setJobs([newJob, ...jobs]);

            // Reset form
            setShowForm(false);
            setNewCompany('');
            setNewPosition('');
            setNewCountry('');
            setNewJobType('National Corporate');
            setNewUrl('');
            setNewCompanyUrl('');
            setNewSourceLink('');
            setNewApplicationLink('');
            setNewRequirements('');
            setNewHrContactId(undefined);

            // Reset expansion states
            setIsDetailsOpen(false);
            setNewSop('');
            setNewCoverLetterDraft('');
            setNewEmailDraft('');
            setNewReferralDraft('');
            setShowInlineHR(false);
            setInlineHR({ name: '', company: '', email: '', linkedin_url: '', notes: '' });

        } catch (error) {
            console.error('Failed to create job', error);
            alert('Failed to create job application. Please check all fields.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this job application?')) {
            await JobService.deleteJob(id);
            setJobs(jobs.filter(j => j.id !== id));
        }
    };

    const handleUpdateJobInList = (updated: JobApplication) => {
        setJobs(jobs.map(j => j.id === updated.id ? updated : j));
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-[var(--card-bg)] text-[var(--text-primary)]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="bg-[var(--card-bg)] text-[var(--text-primary)] rounded-[2rem] p-6 lg:p-10 border border-[var(--border-color)] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="max-w-6xl mx-auto relative z-10">
                <div className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => router.push('/')}
                            className="p-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl hover:bg-[var(--hover-bg)] transition-all"
                        >
                            <ChevronLeft className="w-5 h-5 cursor-pointer" />
                        </button>
                        <div>
                            <h1 className="text-4xl font-bold tracking-tight">Job Applications</h1>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-[var(--text-primary)] px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-lg active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        {showForm ? 'Cancel' : 'New Job'}
                    </button>
                </div>

                {showForm && (
                    <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-3xl shadow-xl mb-12 animate-in fade-in slide-in-from-top-4 duration-300 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-blue-500" /> New Job Application
                        </h3>
                        <form onSubmit={handleCreate} className="space-y-6">
                            {/* Row 1: Core fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Company Name *</label>
                                    <input required placeholder="e.g. Google" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        value={newCompany} onChange={e => setNewCompany(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Job Position *</label>
                                    <input required placeholder="e.g. Software Engineer" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        value={newPosition} onChange={e => setNewPosition(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Country / Location</label>
                                    <input placeholder="e.g. Australia" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        value={newCountry} onChange={e => setNewCountry(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Job Type *</label>
                                    <select required className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none appearance-none transition-all"
                                        value={newJobType} onChange={e => setNewJobType(e.target.value)}
                                    >
                                        <option value="National Corporate">National Corporate</option>
                                        <option value="International">International</option>
                                        <option value="Govt">Government</option>
                                    </select>
                                </div>
                            </div>

                            {/* Row 2: Links */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Source Link</label>
                                    <div className="relative">
                                        <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                                        <input placeholder="https://..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 pl-11 pr-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={newSourceLink} onChange={e => setNewSourceLink(e.target.value)} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Application Link</label>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                                        <input placeholder="https://..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 pl-11 pr-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={newApplicationLink} onChange={e => setNewApplicationLink(e.target.value)} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Company Website</label>
                                    <div className="relative">
                                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                                        <input placeholder="https://..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 pl-11 pr-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                            value={newCompanyUrl} onChange={e => setNewCompanyUrl(e.target.value)} />
                                    </div>
                                </div>
                            </div>

                            {/* Row 3: Requirements */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-extrabold text-[var(--text-secondary)] uppercase tracking-widest px-1">Notes / Description</label>
                                <textarea
                                    placeholder="Any specific details, requirements, or progress notes..."
                                    className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] transition-all resize-none"
                                    value={newRequirements} onChange={e => setNewRequirements(e.target.value)}
                                />
                            </div>

                            {/* APPLICATION DRAFTS SECTION (PhD Style) */}
                            <div className="pt-6 border-t border-[var(--border-color)]">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Application Drafts</h4>
                                    <button
                                        type="button"
                                        onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                                        className="text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                                        style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
                                    >
                                        <PenSquare className="w-3 h-3" /> {isDetailsOpen ? 'Hide Details' : 'Details'}
                                    </button>
                                </div>

                                {isDetailsOpen && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">SOP Draft</label>
                                            <textarea placeholder="Write SOP draft..." className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2 px-3 text-xs text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] transition-all resize-none"
                                                value={newSop} onChange={e => setNewSop(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Cover Letter Draft</label>
                                            <textarea placeholder="Write cover letter draft..." className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2 px-3 text-xs text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] transition-all resize-none"
                                                value={newCoverLetterDraft} onChange={e => setNewCoverLetterDraft(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Email Draft</label>
                                            <textarea placeholder="Write email outreach draft..." className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2 px-3 text-xs text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] transition-all resize-none"
                                                value={newEmailDraft} onChange={e => setNewEmailDraft(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Referral Draft</label>
                                            <textarea placeholder="Write referral request draft..." className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2 px-3 text-xs text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] transition-all resize-none"
                                                value={newReferralDraft} onChange={e => setNewReferralDraft(e.target.value)} />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* HR INFORMATION SECTION (PhD Style) */}
                            <div className="pt-6 border-t border-[var(--border-color)]">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">HR Information</h4>
                                    <button
                                        type="button"
                                        onClick={() => setShowInlineHR(!showInlineHR)}
                                        className="text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                                        style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
                                    >
                                        <Plus className="w-3 h-3" /> Add HR
                                    </button>
                                </div>

                                {showInlineHR ? (
                                    <div className="p-4 rounded-xl relative border border-[var(--border-color)] bg-[var(--card-bg)] animate-in fade-in slide-in-from-top-2 duration-300">
                                        <button onClick={() => setShowInlineHR(false)} className="absolute top-3 right-3 p-1 rounded-lg opacity-30 hover:opacity-100 hover:bg-red-50 text-red-500 transition-all">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                        <h6 className="text-[10px] font-bold uppercase mb-3 text-blue-500">New HR Contact Details</h6>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block text-[var(--text-secondary)]">Full Name *</label>
                                                <input autoFocus className="theme-input px-3 py-1.5 rounded-lg text-xs w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)]" placeholder="e.g. John Doe" value={inlineHR.name} onChange={e => setInlineHR({ ...inlineHR, name: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block text-[var(--text-secondary)]">Email</label>
                                                <input type="email" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)]" placeholder="hr@company.com" value={inlineHR.email || ''} onChange={e => setInlineHR({ ...inlineHR, email: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block text-[var(--text-secondary)]">LinkedIn</label>
                                                <input className="theme-input px-3 py-1.5 rounded-lg text-xs w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)]" placeholder="linkedin.com/..." value={inlineHR.linkedin_url || ''} onChange={e => setInlineHR({ ...inlineHR, linkedin_url: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block text-[var(--text-secondary)]">Select Existing</label>
                                                <select
                                                    className="theme-input px-3 py-1.5 rounded-lg text-xs w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)]"
                                                    value={newHrContactId || ''}
                                                    onChange={e => {
                                                        const id = e.target.value ? Number(e.target.value) : undefined;
                                                        setNewHrContactId(id);
                                                        const existing = hrContacts.find(h => h.id === id);
                                                        if (existing) {
                                                            setInlineHR({
                                                                name: existing.name,
                                                                company: existing.company,
                                                                email: existing.email || '',
                                                                linkedin_url: existing.linkedin_url || '',
                                                                notes: existing.notes || ''
                                                            });
                                                        }
                                                    }}
                                                >
                                                    <option value="">-- Select from Contacts --</option>
                                                    {hrContacts.map(hr => <option key={hr.id} value={hr.id}>{hr.name}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <label className="text-[10px] font-bold uppercase mb-1 block text-[var(--text-secondary)]">Private Notes</label>
                                            <textarea className="theme-input px-3 py-1.5 rounded-lg text-xs w-full min-h-[40px] resize-none bg-[var(--bg-tertiary)] border border-[var(--border-color)]" placeholder="Notes..." value={inlineHR.notes || ''} onChange={e => setInlineHR({ ...inlineHR, notes: e.target.value })} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 rounded-xl border border-dashed border-[var(--border-color)] bg-white/5">
                                        <p className="text-[10px] text-[var(--text-secondary)]">Add HR information by clicking the button above</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
                                    Cancel
                                </button>
                                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2">
                                    <Plus className="w-5 h-5" /> Add Job
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="rounded-2xl overflow-hidden theme-card-container border border-[var(--border-color)]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                                    <th className="px-2 py-3 text-left w-8"></th>
                                    <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Company</th>
                                    <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Country</th>
                                    <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Position</th>
                                    <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Type</th>
                                    <th className="px-3 py-3 text-left font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>HR</th>
                                    <th className="px-3 py-3 text-center font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Status</th>
                                    <th className="px-3 py-3 text-center font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Details</th>
                                    <th className="px-3 py-3 text-right font-bold text-xs uppercase tracking-wider w-16" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map((job) => (
                                    <JobRow key={job.id} job={job} onDelete={handleDelete} onUpdate={handleUpdateJobInList} />
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {jobs.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[var(--border-color)] rounded-3xl text-[var(--text-secondary)] bg-[var(--bg-secondary)]/50 mx-4 my-4">
                            <Briefcase className="w-12 h-12 mb-4 opacity-20" />
                            <p className="font-medium">No job applications yet. Click "New Job" to track your first one!</p>
                        </div>
                    )}
                </div>

                <HRManagerModal
                    isOpen={isHRModalOpen}
                    onClose={() => setIsHRModalOpen(false)}
                    currentHRId={newHrContactId}
                    onSelect={(id) => {
                        setNewHrContactId(id || undefined);
                        // Refresh contacts list to include the new one
                        JobService.getAllHRContacts().then(setHrContacts);
                    }}
                />
            </div>
        </div>
    );
}
