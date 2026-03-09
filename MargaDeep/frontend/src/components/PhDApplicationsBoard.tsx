import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Target,
    Plus,
    PlusCircle,
    Trash2,
    Target as TargetIcon,
    Search,
    Filter,
    ArrowUpRight,
    ExternalLink,
    Mail,
    Linkedin,
    Trash,
    Calendar,
    Clock,
    DollarSign,
    Link as LinkIcon,
    CheckCircle,
    User,
    ChevronDown,
    ChevronUp,
    MoreVertical,
    Edit3,
    Check,
    PenSquare,
    Loader2,
    AlertCircle,
    ArrowUpDown,
    CheckCircle2,
    Microscope,
    FileText
} from 'lucide-react';
import { Application, ApplicationCreate, ApplicationService } from '../services/applicationService';
import { ApplicationProfessor, ApplicationProfessorCreate, ApplicationProfessorService } from '../services/applicationProfessorService';
import QuickReminderSettings from './QuickReminderSettings';
import CountryAutocomplete from './CountryAutocomplete';
import DocumentManager from './DocumentManager';
import RichTextEditor from './RichTextEditor';

const STATUS_OPTIONS = ['Interested', 'Contacted', 'Applied', 'Interviewing', 'Accepted', 'Rejected', 'Waitlisted', 'Ghosted'];
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];
interface Props {
    applications: Application[];
    onRefresh: () => void;
    triggerAdd?: number;
}

export default function PhDApplicationsBoard({ applications, onRefresh, triggerAdd }: Props) {
    const [filter, setFilter] = useState('');
    const [category, setCategory] = useState<'PhD' | 'MSc'>('PhD');
    const [showNewRow, setShowNewRow] = useState(false);
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

    // New application form state
    const [newRow, setNewRow] = useState<ApplicationCreate>({
        category: 'PhD',
        title: '',
        role: '',
        status: 'Interested',
        priority: 'Medium',
        application_type: 'Central',
        country: '',
        sop_draft: '',
        cover_letter_draft: '',
        lor_draft: '',
    });

    const [newProfessors, setNewProfessors] = useState<ApplicationProfessorCreate[]>([]);

    useEffect(() => {
        if (triggerAdd && triggerAdd > 0) {
            setShowNewRow(true);
        }
    }, [triggerAdd]);

    const handleCreateApplication = async () => {
        if (!newRow.title) return;
        try {
            const created = await ApplicationService.create({
                ...newRow,
                category
            });
            // Create professors if added
            for (const prof of newProfessors) {
                await ApplicationProfessorService.create(created.id, prof);
            }
            setShowNewRow(false);
            setNewRow({
                category: 'PhD',
                title: '',
                role: '',
                status: 'Interested',
                priority: 'Medium',
                application_type: 'Central',
                country: '',
                sop_draft: '',
                cover_letter_draft: '',
                lor_draft: '',
            });
            setNewProfessors([]);
            onRefresh();
        } catch (err) {
            console.error('Failed to create application', err);
        }
    };

    const handleUpdateApplication = async (id: number, updates: Partial<Application>) => {
        try {
            await ApplicationService.update(id, updates);
            onRefresh();
        } catch (err) {
            console.error('Failed to update application', err);
        }
    };

    const handleDeleteApplication = async (id: number) => {
        if (!confirm('Are you sure you want to delete this application?')) return;
        try {
            await ApplicationService.delete(id);
            onRefresh();
        } catch (err) {
            console.error('Failed to delete application', err);
        }
    };

    const toggleRow = (id: number) => {
        const next = new Set(expandedRows);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedRows(next);
    };

    const addLocalProfessor = () => {
        setNewProfessors([...newProfessors, { name: '', email: '', linkedin_url: '', research_interest: '', note: '', sort_order: newProfessors.length }]);
    };

    const removeLocalProfessor = (idx: number) => {
        setNewProfessors(newProfessors.filter((_, i) => i !== idx));
    };

    const updateLocalProfessor = (idx: number, field: keyof ApplicationProfessorCreate, value: string) => {
        const next = [...newProfessors];
        next[idx] = { ...next[idx], [field]: value };
        setNewProfessors(next);
    };

    const filteredApps = applications.filter(app =>
        app.title.toLowerCase().includes(filter.toLowerCase()) ||
        app.role?.toLowerCase().includes(filter.toLowerCase()) ||
        app.status.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header / Stats */}
            <div className="flex flex-col md:flex-row md:items-center justify-end gap-4">
                <div className="flex items-center gap-2 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                    {['PhD', 'MSc'].map(c => (
                        <button key={c}
                            onClick={() => setCategory(c as any)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${category === c ? 'bg-white shadow-sm' : 'text-muted-foreground hover:bg-white/50'}`}
                            style={category === c ? { color: 'var(--primary)' } : {}}
                        >
                            {c} Applications
                        </button>
                    ))}
                </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search universities, topics, or status..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all focus:ring-2"
                        style={{
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border-color)',
                            outline: 'none'
                        }}
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
                <button
                    onClick={() => setShowNewRow(!showNewRow)}
                    className="px-6 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-95"
                    style={{ backgroundColor: 'var(--primary)' }}
                >
                    <Plus className="w-4 h-4" /> New Application
                </button>
            </div>

            {/* Main Table */}
            <div className="rounded-2xl border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                                <th className="p-4 text-left w-10"></th>
                                <th className="p-4 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>University & Course</th>
                                <th className="p-4 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Status</th>
                                <th className="p-4 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Deadline</th>
                                <th className="p-4 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Type</th>
                                <th className="p-4 text-right text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredApps.map(app => (
                                <React.Fragment key={app.id}>
                                    <tr className="hover:bg-white/50 transition-colors group cursor-pointer" onClick={() => toggleRow(app.id)}>
                                        <td className="p-4">
                                            {expandedRows.has(app.id) ? <ChevronUp className="w-4 h-4 opacity-50" /> : <ChevronDown className="w-4 h-4 opacity-50" />}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-sm tracking-tight">{app.role || 'Untitled University'}</span>
                                                <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>{app.title}</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    {app.country && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>{app.country}</span>}
                                                    {app.priority === 'High' && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-red-100 text-red-600">High Priority</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <select
                                                onClick={e => e.stopPropagation()}
                                                value={app.status}
                                                onChange={e => handleUpdateApplication(app.id, { status: e.target.value })}
                                                className="text-[11px] font-bold px-3 py-1.5 rounded-lg border-none focus:ring-0 cursor-pointer transition-all"
                                                style={{
                                                    backgroundColor: app.status === 'Accepted' ? '#dcfce7' : app.status === 'Rejected' ? '#fee2e2' : 'var(--bg-secondary)',
                                                    color: app.status === 'Accepted' ? '#166534' : app.status === 'Rejected' ? '#991b1b' : 'var(--text-primary)'
                                                }}
                                            >
                                                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                {app.deadline ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                                        <span className="text-[11px] font-bold">{new Date(app.deadline).toLocaleDateString()}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] opacity-40">No Deadline</span>
                                                )}
                                                {app.email_deadline && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail className="w-3.5 h-3.5 text-purple-500" />
                                                        <span className="text-[10px] font-medium opacity-70">Email: {new Date(app.email_deadline).toLocaleDateString()}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                                                {app.application_type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={e => {
                                                    e.stopPropagation();
                                                    handleDeleteApplication(app.id);
                                                }}
                                                className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-red-500 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>

                                    {/* Expanded Detail View */}
                                    {expandedRows.has(app.id) && (
                                        <tr>
                                            <td colSpan={6} className="p-0 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                                <div className="bg-zinc-50/50 p-6 space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
                                                    {/* Top Section: Links & Info Cards */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                        <div className="p-4 rounded-xl space-y-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                            <h5 className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Quick Links</h5>
                                                            <div className="flex flex-col gap-2">
                                                                {app.source_link && (
                                                                    <a href={app.source_link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold flex items-center gap-2 hover:underline" style={{ color: 'var(--primary)' }}>
                                                                        <ExternalLink className="w-3.5 h-3.5" /> Source Listing
                                                                    </a>
                                                                )}
                                                                {app.application_link && (
                                                                    <a href={app.application_link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold flex items-center gap-2 hover:underline text-purple-600">
                                                                        <LinkIcon className="w-3.5 h-3.5" /> Portal Link
                                                                    </a>
                                                                )}
                                                                {!app.source_link && !app.application_link && <span className="text-xs opacity-40">No links added</span>}
                                                            </div>
                                                        </div>

                                                        <div className="p-4 rounded-xl space-y-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                            <h5 className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Funding Profile</h5>
                                                            <div className="space-y-1">
                                                                <span className="text-sm font-bold block">{app.funding_amount || 'Not Specified'}</span>
                                                                <span className="text-[11px] opacity-70 block">{app.funding_info || 'Funding details not provided'}</span>
                                                            </div>
                                                        </div>

                                                        {/* Reminder Settings */}
                                                        <div className="md:col-span-2">
                                                            <QuickReminderSettings
                                                                enabled={!!app.reminders_enabled}
                                                                days={app.reminder_days || ''}
                                                                onToggle={(enabled) => handleUpdateApplication(app.id, { reminders_enabled: enabled })}
                                                                onDaysChange={(days) => handleUpdateApplication(app.id, { reminder_days: days || undefined })}
                                                                label="Application Reminder"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Mid Section: Professors & Documents */}
                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                        {/* Professors Control */}
                                                        <ProfessorSection
                                                            applicationId={app.id}
                                                            professors={app.professors || []}
                                                            onRefresh={onRefresh}
                                                        />

                                                        {/* Document Checklist */}
                                                        <div className="space-y-3">
                                                            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Document Checklist</h4>
                                                            <DocumentManager
                                                                applicationId={app.id}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Bottom Section: Draft Documents */}
                                                    <div className="space-y-4">
                                                        <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Application Documents</h4>
                                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 px-1">
                                                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                                                    <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-secondary)' }}>SOP / Personal Statement</span>
                                                                </div>
                                                                <RichTextEditor
                                                                    value={app.sop_draft || ''}
                                                                    onChange={(val) => handleUpdateApplication(app.id, { sop_draft: val })}
                                                                    placeholder="Draft your Statement of Purpose here..."
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 px-1">
                                                                    <PenSquare className="w-3.5 h-3.5 text-purple-500" />
                                                                    <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-secondary)' }}>Cover Letter / EOI</span>
                                                                </div>
                                                                <RichTextEditor
                                                                    value={app.cover_letter_draft || ''}
                                                                    onChange={(val) => handleUpdateApplication(app.id, { cover_letter_draft: val })}
                                                                    placeholder="Draft your Cover Letter or Expression of Interest..."
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Private Notes */}
                                                    <div className="space-y-2">
                                                        <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Research Notes & Requirements</h4>
                                                        <textarea
                                                            className="w-full p-4 rounded-xl text-sm min-h-[100px] transition-all"
                                                            style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', outline: 'none' }}
                                                            placeholder="Add any specific requirements, research details, or notes about this application..."
                                                            value={app.description || ''}
                                                            onChange={e => handleUpdateApplication(app.id, { description: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}

                            {/* New Application Row Form */}
                            {showNewRow && (
                                <tr className="animate-in fade-in slide-in-from-top-2 duration-300">
                                    <td colSpan={6} className="p-6">
                                        <div className="space-y-4 p-6 rounded-2xl border-2 border-dashed" style={{ borderColor: 'var(--primary)', backgroundColor: 'var(--primary-soft)' }}>
                                            <div className="flex items-center justify-between mb-4">
                                                <h4 className="font-black text-lg flex items-center gap-2">
                                                    <PlusCircle className="w-5 h-5 text-primary" /> New {category} Application
                                                </h4>
                                                <div className="flex gap-2">
                                                    <button onClick={() => setShowNewRow(false)} className="px-4 py-2 rounded-xl text-sm font-bold transition-all hover:bg-white/50">Cancel</button>
                                                    <button
                                                        onClick={handleCreateApplication}
                                                        disabled={!newRow.title}
                                                        className="px-6 py-2 rounded-xl text-sm font-bold text-white transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                                                        style={{ backgroundColor: 'var(--primary)', opacity: !newRow.title ? 0.5 : 1 }}
                                                    >
                                                        Save Application
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Form Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                {/* Category Toggle (Small) */}
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Application Type</label>
                                                    <div className="flex gap-1">
                                                        {['PhD', 'MSc'].map(c => (
                                                            <button key={c}
                                                                type="button"
                                                                onClick={() => setCategory(c as any)}
                                                                className="text-[11px] font-bold px-3 py-2 rounded-lg transition-all flex-1"
                                                                style={{
                                                                    backgroundColor: category === c ? 'var(--primary)' : 'var(--card-bg)',
                                                                    color: category === c ? '#fff' : 'var(--text-secondary)',
                                                                    border: '1px solid var(--border-color)',
                                                                }}
                                                            >
                                                                {c}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>University Name</label>
                                                    <input type="text" placeholder="e.g. Stanford University"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.role || ''} onChange={e => setNewRow({ ...newRow, role: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Country</label>
                                                    <CountryAutocomplete
                                                        value={newRow.country || ''}
                                                        onChange={(val) => setNewRow({ ...newRow, country: val })}
                                                        placeholder="Select Country"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>PhD Topic / Project (Required)</label>
                                                    <input autoFocus type="text" placeholder="e.g. NLP Research"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.title} onChange={e => setNewRow({ ...newRow, title: e.target.value })}
                                                        onKeyDown={e => e.key === 'Enter' && handleCreateApplication()} />
                                                </div>
                                            </div>

                                            {/* Row 2: Links + Funding */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <ExternalLink className="w-3 h-3" /> Source Link
                                                    </label>
                                                    <input type="url" placeholder="https://..."
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.source_link || ''} onChange={e => setNewRow({ ...newRow, source_link: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <LinkIcon className="w-3 h-3" /> Application Link
                                                    </label>
                                                    <input type="url" placeholder="https://..."
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.application_link || ''} onChange={e => setNewRow({ ...newRow, application_link: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <DollarSign className="w-3 h-3" /> Funding Amount
                                                    </label>
                                                    <input type="text" placeholder="e.g. $30,000/yr or Full Ride"
                                                        className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.funding_amount || ''} onChange={e => setNewRow({ ...newRow, funding_amount: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Application Type</label>
                                                    <div className="flex gap-1">
                                                        {['Central', 'Professor-Led'].map(t => (
                                                            <button key={t}
                                                                type="button"
                                                                onClick={() => setNewRow({ ...newRow, application_type: t === 'Professor-Led' ? 'Professor' : t })}
                                                                className="text-[11px] font-bold px-3 py-2 rounded-lg transition-all flex-1"
                                                                style={{
                                                                    backgroundColor: (newRow.application_type === t || (newRow.application_type === 'Professor' && t === 'Professor-Led'))
                                                                        ? 'var(--primary)' : 'var(--card-bg)',
                                                                    color: (newRow.application_type === t || (newRow.application_type === 'Professor' && t === 'Professor-Led'))
                                                                        ? '#fff' : 'var(--text-secondary)',
                                                                    border: '1px solid var(--border-color)',
                                                                }}
                                                            >
                                                                {t}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Row 3: Deadlines + Status + Priority */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <Calendar className="w-3 h-3" /> Portal Deadline
                                                    </label>
                                                    <input type="date" className="theme-input px-3 py-2 rounded-lg text-sm w-full [color-scheme:dark]"
                                                        value={newRow.deadline || ''} onChange={e => setNewRow({ ...newRow, deadline: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <Clock className="w-3 h-3" /> Email to Prof Deadline
                                                    </label>
                                                    <input type="date" className="theme-input px-3 py-2 rounded-lg text-sm w-full [color-scheme:dark]"
                                                        value={newRow.email_deadline || ''} onChange={e => setNewRow({ ...newRow, email_deadline: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Status</label>
                                                    <select className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.status} onChange={e => setNewRow({ ...newRow, status: e.target.value })}>
                                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Priority</label>
                                                    <select className="theme-input px-3 py-2 rounded-lg text-sm w-full"
                                                        value={newRow.priority} onChange={e => setNewRow({ ...newRow, priority: e.target.value })}>
                                                        {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Row 4: Notes */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Notes / Description</label>
                                                <textarea placeholder="Any specific details, requirements, or progress notes..."
                                                    className="theme-input px-3 py-2 rounded-lg text-sm w-full min-h-[60px] resize-none"
                                                    value={newRow.description || ''} onChange={e => setNewRow({ ...newRow, description: e.target.value })} />
                                            </div>

                                            {/* Row 4.5: SOP & Email Drafts */}
                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <FileText className="w-3 h-3 text-blue-500" /> SOP / Personal Statement
                                                    </label>
                                                    <RichTextEditor
                                                        value={newRow.sop_draft || ''}
                                                        onChange={(val) => setNewRow({ ...newRow, sop_draft: val })}
                                                        placeholder="Draft your Statement of Purpose here..."
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                                        <PenSquare className="w-3 h-3 text-purple-500" /> Cover Letter / Email Draft
                                                    </label>
                                                    <RichTextEditor
                                                        value={newRow.cover_letter_draft || ''}
                                                        onChange={(val) => setNewRow({ ...newRow, cover_letter_draft: val })}
                                                        placeholder="Draft your Cover Letter or Email inquiry here..."
                                                    />
                                                </div>
                                            </div>

                                            {/* LOR Status / Draft */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LOR Status / Draft Notes</label>
                                                <textarea placeholder="e.g. Requested from Prof X. or Drafted for Prof Y."
                                                    className="theme-input px-3 py-2 rounded-lg text-sm w-full min-h-[40px] resize-none"
                                                    value={newRow.lor_draft || ''} onChange={e => setNewRow({ ...newRow, lor_draft: e.target.value })} />
                                            </div>

                                            {/* Row 5: Professor Section (New Row Version) */}
                                            <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                                <div className="flex items-center justify-between mb-4">
                                                    <h5 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Professor Information</h5>
                                                    <button type="button" onClick={addLocalProfessor} className="text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                                                        <Plus className="w-3 h-3" /> Add Professor
                                                    </button>
                                                </div>

                                                {newProfessors.map((prof, idx) => (
                                                    <div key={idx} className="mb-4 p-4 rounded-xl relative" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                                        <button onClick={() => removeLocalProfessor(idx)} className="absolute top-3 right-3 p-1 rounded-lg opacity-30 hover:opacity-100 hover:bg-red-50 text-red-500 transition-all">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <h6 className="text-[10px] font-bold uppercase mb-3" style={{ color: 'var(--primary)' }}>Professor {idx + 1}</h6>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Name *</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="Prof. Name" value={prof.name} onChange={e => updateLocalProfessor(idx, 'name', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                                                                <input type="email" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="email@uni.edu" value={prof.email} onChange={e => updateLocalProfessor(idx, 'email', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="linkedin.com/in/..." value={prof.linkedin_url} onChange={e => updateLocalProfessor(idx, 'linkedin_url', e.target.value)} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                                                                <input type="text" className="theme-input px-3 py-1.5 rounded-lg text-xs w-full" placeholder="e.g. NLP" value={prof.research_interest} onChange={e => updateLocalProfessor(idx, 'research_interest', e.target.value)} />
                                                            </div>
                                                        </div>
                                                        <div className="mt-3">
                                                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                                                            <textarea className="theme-input px-3 py-1.5 rounded-lg text-xs w-full min-h-[40px] resize-none" placeholder="Notes..." value={prof.note} onChange={e => updateLocalProfessor(idx, 'note', e.target.value)} />
                                                        </div>
                                                    </div>
                                                ))}

                                                {newProfessors.length === 0 && (
                                                    <div className="text-center py-4 rounded-xl bg-white/30 border-dashed border" style={{ borderColor: 'var(--border-color)' }}>
                                                        <p className="text-[10px] text-muted-foreground">Add professor information by clicking the button above</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add New Button */}
            {!showNewRow && (
                <button
                    onClick={() => setShowNewRow(true)}
                    className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                        border: '2px dashed var(--primary)',
                        color: 'var(--primary)',
                        backgroundColor: 'transparent',
                    }}
                >
                    <Plus className="w-4 h-4" /> Add New Academic Application
                </button>
            )}

            {/* Empty State */}
            {applications.length === 0 && !showNewRow && (
                <div className="text-center py-16 rounded-2xl" style={{ border: '1px dashed var(--border-color)' }}>
                    <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'var(--primary-soft)' }}>
                        <Target className="w-8 h-8" style={{ color: 'var(--primary)' }} />
                    </div>
                    <h3 className="text-lg font-bold mb-2">No Academic Applications Yet</h3>
                    <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Start tracking your academic applications (PhD/MSc) by adding your first one.</p>
                    <button
                        onClick={() => setShowNewRow(true)}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm text-white"
                        style={{ backgroundColor: 'var(--primary)' }}
                    >
                        <Plus className="w-4 h-4 inline mr-2" /> Add First Application
                    </button>
                </div>
            )}
        </div>
    );
}


// =============================================
// Professor Section (expanded inside each row)
// =============================================

interface ProfessorSectionProps {
    applicationId: number;
    professors: ApplicationProfessor[];
    onRefresh: () => void;
}

function ProfessorSection({ applicationId, professors, onRefresh }: ProfessorSectionProps) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingProfId, setEditingProfId] = useState<number | null>(null);
    const [editData, setEditData] = useState<Partial<ApplicationProfessorCreate>>({});
    const [newProf, setNewProf] = useState<ApplicationProfessorCreate>({
        name: '',
        email: '',
        linkedin_url: '',
        research_interest: '',
        note: '',
        sort_order: professors.length,
    });

    const handleAddProfessor = async () => {
        if (!newProf.name.trim()) return;
        setSaving(true);
        try {
            await ApplicationProfessorService.create(applicationId, newProf);
            setShowAddForm(false);
            setNewProf({ name: '', email: '', linkedin_url: '', research_interest: '', note: '', sort_order: professors.length + 1 });
            onRefresh();
        } catch (err) {
            console.error('Failed to add professor', err);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateProfessor = async (profId: number) => {
        setSaving(true);
        try {
            await ApplicationProfessorService.update(applicationId, profId, editData);
            setEditingProfId(null);
            setEditData({});
            onRefresh();
        } catch (err) {
            console.error('Failed to update professor', err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteProfessor = async (profId: number) => {
        if (!confirm('Remove this professor?')) return;
        try {
            await ApplicationProfessorService.delete(applicationId, profId);
            onRefresh();
        } catch (err) {
            console.error('Failed to delete professor', err);
        }
    };

    const startEditing = (prof: ApplicationProfessor) => {
        setEditingProfId(prof.id);
        setEditData({
            name: prof.name,
            email: prof.email || '',
            linkedin_url: prof.linkedin_url || '',
            research_interest: prof.research_interest || '',
            note: prof.note || '',
        });
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Professors ({professors.length})
                </h4>
                {!showAddForm && (
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition-all"
                        style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
                    >
                        <Plus className="w-3 h-3" /> Add Professor
                    </button>
                )}
            </div>

            {/* Existing Professors */}
            {professors.map((prof, idx) => (
                <div
                    key={prof.id}
                    className="rounded-xl p-4 transition-all"
                    style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                            Professor {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                            {editingProfId !== prof.id && (
                                <button
                                    onClick={() => startEditing(prof)}
                                    className="text-xs px-2 py-1 rounded-lg transition-all flex items-center gap-1"
                                    style={{ color: 'var(--primary)' }}
                                >
                                    <Edit3 className="w-3 h-3" /> Edit
                                </button>
                            )}
                            <button
                                onClick={() => handleDeleteProfessor(prof.id)}
                                className="p-1 rounded-lg transition-all opacity-50 hover:opacity-100"
                                style={{ color: 'var(--badge-critical-text)' }}
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {editingProfId === prof.id ? (
                        /* Edit Mode */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Professor Name *</label>
                                <div className="relative">
                                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.name || ''} onChange={e => setEditData({ ...editData, name: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.email || ''} onChange={e => setEditData({ ...editData, email: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn ID</label>
                                <div className="relative">
                                    <Linkedin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="linkedin.com/in/..." value={editData.linkedin_url || ''} onChange={e => setEditData({ ...editData, linkedin_url: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                                <div className="relative">
                                    <Microscope className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" value={editData.research_interest || ''} onChange={e => setEditData({ ...editData, research_interest: e.target.value })} />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                                <div className="relative">
                                    <FileText className="absolute left-2.5 top-3 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                    <textarea className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm min-h-[60px] resize-none" value={editData.note || ''} onChange={e => setEditData({ ...editData, note: e.target.value })} />
                                </div>
                            </div>
                            <div className="md:col-span-2 flex gap-2 justify-end">
                                <button onClick={() => setEditingProfId(null)} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                                <button onClick={() => handleUpdateProfessor(prof.id)} disabled={saving} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{ backgroundColor: 'var(--primary)' }}>
                                    {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* View Mode */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                            <div className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                <span className="text-sm font-medium">{prof.name}</span>
                            </div>
                            {prof.email && (
                                <div className="flex items-center gap-2">
                                    <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <a href={`mailto:${prof.email}`} className="text-sm hover:underline" style={{ color: 'var(--primary)' }}>{prof.email}</a>
                                </div>
                            )}
                            {prof.linkedin_url && (
                                <div className="flex items-center gap-2">
                                    <Linkedin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <a href={prof.linkedin_url.startsWith('http') ? prof.linkedin_url : `https://${prof.linkedin_url}`} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline" style={{ color: 'var(--primary)' }}>
                                        {prof.linkedin_url.replace(/^https?:\/\/(www\.)?/, '')}
                                    </a>
                                </div>
                            )}
                            {prof.research_interest && (
                                <div className="flex items-center gap-2">
                                    <Microscope className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{prof.research_interest}</span>
                                </div>
                            )}
                            {prof.note && (
                                <div className="flex items-start gap-2 md:col-span-2 lg:col-span-3">
                                    <FileText className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: 'var(--text-secondary)' }} />
                                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{prof.note}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}

            {/* Add Professor Form */}
            {showAddForm && (
                <div className="rounded-xl p-4 animate-in fade-in slide-in-from-top-2 duration-300" style={{ backgroundColor: 'var(--card-bg)', border: '2px dashed var(--primary)' }}>
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                            New Professor {professors.length + 1}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Professor Name *</label>
                            <div className="relative">
                                <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input autoFocus className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="e.g. Prof. John Smith"
                                    value={newProf.name} onChange={e => setNewProf({ ...newProf, name: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
                            <div className="relative">
                                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="john.smith@university.edu"
                                    value={newProf.email || ''} onChange={e => setNewProf({ ...newProf, email: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>LinkedIn ID</label>
                            <div className="relative">
                                <Linkedin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="linkedin.com/in/johnsmith"
                                    value={newProf.linkedin_url || ''} onChange={e => setNewProf({ ...newProf, linkedin_url: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Research Interest</label>
                            <div className="relative">
                                <Microscope className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <input className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm" placeholder="e.g. Natural Language Processing"
                                    value={newProf.research_interest || ''} onChange={e => setNewProf({ ...newProf, research_interest: e.target.value })} />
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-secondary)' }}>Note for Professor</label>
                            <div className="relative">
                                <FileText className="absolute left-2.5 top-3 w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                                <textarea className="theme-input w-full py-2 pl-8 pr-3 rounded-lg text-sm min-h-[60px] resize-none" placeholder="Any notes about this professor..."
                                    value={newProf.note || ''} onChange={e => setNewProf({ ...newProf, note: e.target.value })} />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 justify-end mt-3">
                        <button onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-lg text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                        <button
                            onClick={handleAddProfessor}
                            disabled={saving || !newProf.name.trim()}
                            className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1"
                            style={{ backgroundColor: 'var(--primary)', opacity: saving || !newProf.name.trim() ? 0.5 : 1 }}
                        >
                            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                            Add Professor
                        </button>
                    </div>
                </div>
            )}

            {/* Empty Professors State */}
            {professors.length === 0 && !showAddForm && (
                <div className="text-center py-4 rounded-xl" style={{ border: '1px dashed var(--border-color)' }}>
                    <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>No professors added yet</p>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="text-xs font-bold px-3 py-1 rounded-lg"
                        style={{ color: 'var(--primary)' }}
                    >
                        <Plus className="w-3 h-3 inline mr-1" /> Add First Professor
                    </button>
                </div>
            )}
        </div>
    );
}
