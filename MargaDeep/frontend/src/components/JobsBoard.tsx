import React, { useState, useEffect } from 'react';
import {
    Briefcase,
    Plus,
    Search,
    Filter,
    ArrowUpRight,
    PenSquare,
    Trash2,
    Calendar,
    Globe,
    ExternalLink,
    Link as LinkIcon,
    ChevronDown,
    ChevronUp,
    MoreVertical,
    Clock,
    User,
    Linkedin,
    Trash,
    CheckCircle,
    UserCircle,
    Building2,
    Mail,
    FileText as FileTextIcon
} from 'lucide-react';
import { JobService, JobApplication, JobApplicationCreate, HRContact, HRContactCreate } from '../services/jobService';
import HRManagerModal from './HRManagerModal';
import QuickReminderSettings from './QuickReminderSettings';
import CountryAutocomplete from './CountryAutocomplete';
import DocumentManager from './DocumentManager';
import RichTextEditor from './RichTextEditor';

const STATUS_OPTIONS = ['Interested', 'Contacted', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Ghosted'];

export default function JobsBoard() {
    const [jobs, setJobs] = useState<JobApplication[]>([]);
    const [hrContacts, setHrContacts] = useState<HRContact[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('');
    const [isHRModalOpen, setIsHRModalOpen] = useState(false);

    // Form state
    const [newJob, setNewJob] = useState<JobApplicationCreate>({
        title: '',
        organization: '',
        job_type: 'Full-time',
        country: '',
        status: 'Interested',
        requirements: '',
        notes: '',
        url: '',
        source_link: '',
        application_link: '',
    });

    // Inline HR creation state
    const [showInlineHR, setShowInlineHR] = useState(false);
    const [inlineHR, setInlineHR] = useState<HRContactCreate>({
        name: '',
        company: '',
        email: '',
        linkedin_url: '',
        notes: ''
    });

    const [newSop, setNewSop] = useState('');
    const [newCoverLetterDraft, setNewCoverLetterDraft] = useState('');
    const [newEmailDraft, setNewEmailDraft] = useState('');
    const [newReferralDraft, setNewReferralDraft] = useState('');
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [newHrContactId, setNewHrContactId] = useState<number | undefined>(undefined);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [jobsData, hrData] = await Promise.all([
                JobService.getAllJobs(),
                JobService.getAllHRContacts()
            ]);
            setJobs(jobsData);
            setHrContacts(hrData);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            let hrId = newHrContactId;

            // Handle inline HR creation if requested and not selecting existing
            if (showInlineHR && !hrId && inlineHR.name) {
                const createdHR = await JobService.createHR({
                    ...inlineHR,
                    company: inlineHR.company || newJob.organization
                });
                hrId = createdHR.id;
            }

            await JobService.createJob({
                ...newJob,
                hr_contact_id: hrId,
                sop_draft: newSop,
                cover_letter_draft: newCoverLetterDraft,
                email_draft: newEmailDraft,
                referral_draft: newReferralDraft
            });

            setShowForm(false);
            setNewJob({
                title: '',
                organization: '',
                job_type: 'Full-time',
                country: '',
                status: 'Interested',
                requirements: '',
                notes: '',
                url: '',
                source_link: '',
                application_link: '',
            });
            setNewSop('');
            setNewCoverLetterDraft('');
            setNewEmailDraft('');
            setNewReferralDraft('');
            setNewHrContactId(undefined);
            setShowInlineHR(false);
            fetchData();
        } catch (error) {
            console.error("Failed to create job", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this job application?")) return;
        try {
            await JobService.deleteJob(id);
            setJobs(jobs.filter(j => j.id !== id));
        } catch (error) {
            console.error("Failed to delete job", error);
        }
    };

    const handleUpdateJobInList = (updatedJob: JobApplication) => {
        setJobs(jobs.map(j => j.id === updatedJob.id ? updatedJob : j));
    };

    const filteredJobs = jobs.filter(job =>
        job.title.toLowerCase().includes(filter.toLowerCase()) ||
        job.organization.toLowerCase().includes(filter.toLowerCase()) ||
        job.status.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-[var(--text-primary)] mb-1">Job Applications</h2>
                    <p className="text-[var(--text-secondary)]">Manage your career opportunities and track application progress</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsHRModalOpen(true)}
                        className="px-4 py-2.5 rounded-xl font-bold text-sm bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-zinc-50 transition-all flex items-center gap-2"
                    >
                        <UserCircle className="w-4 h-4" /> HR Manager
                    </button>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                    >
                        <Plus className="w-5 h-5" /> New Job
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                        type="text"
                        placeholder="Search company, position, or status..."
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>

                {showForm && (
                    <div className="bg-white dark:bg-[var(--bg-secondary)] border-2 border-blue-500/30 rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
                        <form onSubmit={handleCreateJob} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Job Title / Position</label>
                                    <input autoFocus required className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="e.g. Software Engineer" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Organization / Company</label>
                                    <input required className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="e.g. Google" value={newJob.organization} onChange={e => setNewJob({ ...newJob, organization: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Job Type</label>
                                    <select className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        value={newJob.job_type} onChange={e => setNewJob({ ...newJob, job_type: e.target.value })}>
                                        <option>Full-time</option>
                                        <option>Part-time</option>
                                        <option>Contract</option>
                                        <option>Internship</option>
                                        <option>Remote</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Country</label>
                                    <CountryAutocomplete value={newJob.country} onChange={val => setNewJob({ ...newJob, country: val })} placeholder="Select country" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Application URL</label>
                                    <input className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="https://..." value={newJob.url || ''} onChange={e => setNewJob({ ...newJob, url: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">Status</label>
                                    <select className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-2.5 px-3.5 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        value={newJob.status} onChange={e => setNewJob({ ...newJob, status: e.target.value })}>
                                        {STATUS_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Drafting Space</h4>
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

// Inner Component: JobRow
function JobRow({ job, onDelete, onUpdate }: { job: JobApplication, onDelete: (id: number) => void, onUpdate: (job: JobApplication) => void }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [hrContact, setHrContact] = useState<HRContact | null>(null);

    useEffect(() => {
        if (job.hr_contact_id) {
            JobService.getAllHRContacts().then(contacts => {
                const found = contacts.find(c => c.id === job.hr_contact_id);
                if (found) setHrContact(found);
            });
        }
    }, [job.hr_contact_id]);

    const handleUpdateField = async (field: string, value: any) => {
        try {
            const updated = await JobService.updateJob(job.id, { [field]: value });
            onUpdate(updated);
        } catch (error) {
            console.error("Failed to update job", error);
        }
    };

    return (
        <React.Fragment>
            <tr className="hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors group cursor-pointer border-b border-[var(--border-color)] last:border-0" onClick={() => setIsExpanded(!isExpanded)}>
                <td className="px-2 py-4">
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                </td>
                <td className="px-3 py-4">
                    <div className="flex flex-col">
                        <span className="font-bold text-[var(--text-primary)]">{job.organization}</span>
                        {job.source_link && (
                            <a href={job.source_link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-500 hover:underline flex items-center gap-0.5 mt-0.5" onClick={e => e.stopPropagation()}>
                                <ExternalLink className="w-2.5 h-2.5" /> Company Web
                            </a>
                        )}
                    </div>
                </td>
                <td className="px-3 py-4">
                    <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 font-medium">
                        <Globe className="w-3.5 h-3.5" /> {job.country}
                    </span>
                </td>
                <td className="px-3 py-4">
                    <span className="text-sm font-medium text-[var(--text-primary)]">{job.title}</span>
                </td>
                <td className="px-3 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-100 dark:bg-white/10 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800">
                        {job.job_type}
                    </span>
                </td>
                <td className="px-3 py-4">
                    {hrContact ? (
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-[var(--text-primary)]">{hrContact.name}</span>
                            {hrContact.linkedin_url && (
                                <a href={hrContact.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-[#0a66c2] hover:underline" onClick={e => e.stopPropagation()}>
                                    <Linkedin className="w-3 h-3" />
                                </a>
                            )}
                        </div>
                    ) : (
                        <span className="text-[10px] text-zinc-400 italic">Not assigned</span>
                    )}
                </td>
                <td className="px-3 py-4 text-center">
                    <select
                        onClick={e => e.stopPropagation()}
                        className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border-0 cursor-pointer transition-all ${job.status === 'Offer' ? 'bg-green-100 text-green-700' :
                            job.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                job.status === 'Interviewing' ? 'bg-purple-100 text-purple-700' :
                                    job.status === 'Applied' ? 'bg-blue-100 text-blue-700' :
                                        'bg-zinc-100 text-zinc-700'
                            }`}
                        value={job.status}
                        onChange={e => handleUpdateField('status', e.target.value)}
                    >
                        {STATUS_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                    </select>
                </td>
                <td className="px-3 py-4 text-center">
                    <div className="flex justify-center">
                        <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-white/5 px-2 py-0.5 rounded-md">
                            {isExpanded ? 'Full Info' : 'View'}
                        </span>
                    </div>
                </td>
                <td className="px-3 py-4 text-right">
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(job.id); }}
                        className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-all border border-transparent hover:border-red-200 dark:hover:border-red-900/50"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </td>
            </tr>

            {isExpanded && (
                <tr className="bg-zinc-50/50 dark:bg-white/5 border-b border-[var(--border-color)]">
                    <td colSpan={9} className="p-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-top-4 duration-300">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-sm">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Calendar className="w-4 h-4 text-blue-500" />
                                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">Important Dates</h4>
                                        </div>
                                        <div className="space-y-3">
                                            <div>
                                                <label className="text-[10px] text-zinc-400 block mb-1">Deadline</label>
                                                <input type="date" className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-1.5 px-3 text-xs text-[var(--text-primary)] [color-scheme:light]"
                                                    value={job.deadline || ''} onChange={e => handleUpdateField('deadline', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-zinc-400 block mb-1">Interview Date</label>
                                                <input type="date" className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-1.5 px-3 text-xs text-[var(--text-primary)] [color-scheme:light]"
                                                    value={job.interview_date || ''} onChange={e => handleUpdateField('interview_date', e.target.value)} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-sm">
                                        <div className="flex items-center gap-2 mb-3">
                                            <LinkIcon className="w-4 h-4 text-purple-500" />
                                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">External Links</h4>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex flex-col gap-2">
                                                {job.application_link && (
                                                    <a href={job.application_link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1.5">
                                                        <ExternalLink className="w-3.5 h-3.5" /> Portal Link
                                                    </a>
                                                )}
                                                {job.url && (
                                                    <a href={job.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5">
                                                        <LinkIcon className="w-3.5 h-3.5" /> Listing URL
                                                    </a>
                                                )}
                                                <div className="pt-2">
                                                    <label className="text-[10px] text-zinc-400 block mb-1">Update Application Link</label>
                                                    <input type="url" placeholder="https://..." className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg py-1.5 px-3 text-xs text-[var(--text-primary)]"
                                                        value={job.application_link || ''} onChange={e => handleUpdateField('application_link', e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 px-1">
                                        <FileTextIcon className="w-4 h-4 text-blue-500" />
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Drafting Space</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">SOP / Motivation Letter</label>
                                            <RichTextEditor value={job.sop_draft || ''} onChange={val => handleUpdateField('sop_draft', val)} placeholder="Write your SOP draft..." />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">Cover Letter Draft</label>
                                            <RichTextEditor value={job.cover_letter_draft || ''} onChange={val => handleUpdateField('cover_letter_draft', val)} placeholder="Write your cover letter draft..." />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">Email Draft</label>
                                            <RichTextEditor value={job.email_draft || ''} onChange={val => handleUpdateField('email_draft', val)} placeholder="Draft your outreach email..." />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">Referral Request</label>
                                            <RichTextEditor value={job.referral_draft || ''} onChange={val => handleUpdateField('referral_draft', val)} placeholder="Draft your referral request..." />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-2">Job Requirements & Details</label>
                                    <textarea className="w-full bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[120px] transition-all"
                                        placeholder="Paste job description or specific requirements..." value={job.requirements || ''} onChange={e => handleUpdateField('requirements', e.target.value)} />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <QuickReminderSettings
                                    entityType="job"
                                    entityId={job.id}
                                    isEnabled={job.reminders_enabled}
                                    reminderDays={job.reminder_days || ''}
                                    onUpdate={(enabled, days) => handleUpdateField('reminders_enabled', enabled).then(() => handleUpdateField('reminder_days', days))}
                                />

                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Document Checklist</h4>
                                    <DocumentManager entityType="job" entityId={job.id} />
                                </div>

                                {hrContact && (
                                    <div className="p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 shadow-sm relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110" />
                                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-blue-500 dark:text-blue-400 mb-4 flex items-center gap-2">
                                            <UserCircle className="w-4 h-4" /> HR Contact Details
                                        </h4>
                                        <div className="space-y-3 relative">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400">
                                                    {hrContact.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <span className="text-sm font-bold text-[var(--text-primary)] block">{hrContact.name}</span>
                                                    <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                                                        <Building2 className="w-3 h-3" /> {hrContact.company || job.organization}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                                {hrContact.email && (
                                                    <a href={`mailto:${hrContact.email}`} className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 hover:underline">
                                                        <Mail className="w-4 h-4" /> {hrContact.email}
                                                    </a>
                                                )}
                                                {hrContact.linkedin_url && (
                                                    <a href={hrContact.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-[#0a66c2] hover:underline">
                                                        <Linkedin className="w-4 h-4" /> LinkedIn Profile
                                                    </a>
                                                )}
                                            </div>
                                            {hrContact.notes && (
                                                <div className="pt-2 border-t border-blue-100 dark:border-blue-900/30">
                                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">"{hrContact.notes}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-2">Private Notes</label>
                                    <textarea className="w-full bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl py-3 px-4 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] transition-all"
                                        placeholder="Any private notes about interviews, company culture, or feedback..." value={job.notes || ''} onChange={e => handleUpdateField('notes', e.target.value)} />
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>
            )}
        </React.Fragment>
    );
}
