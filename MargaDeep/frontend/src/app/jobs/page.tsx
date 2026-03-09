'use client';

import { useEffect, useState } from 'react';
import { Job, JobCreate } from '../../types';
import { JobService } from '../../services/universityService';
import { Plus, Briefcase, MapPin, Globe, Trash, Building2, Calendar, ChevronLeft, Search, Link2, FileEdit, ChevronDown, ChevronUp } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import CountryAutocomplete from '../../components/CountryAutocomplete';
import ProgressStepper from '../../components/ProgressStepper';
import JobDrafts from '../../components/JobDrafts';

function JobsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const typeParam = searchParams.get('type');

    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(!!typeParam);
    const [newJob, setNewJob] = useState<JobCreate>({
        title: '',
        organization: '',
        job_type: (typeParam as any) || 'Private_National',
        country: 'Australia',
        status: 'Applied'
    });
    const [customFields, setCustomFields] = useState<{ key: string, value: string }[]>([]);
    const [expandedJobId, setExpandedJobId] = useState<number | null>(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const data = await JobService.getAll();
                setJobs(data);
            } catch (error) {
                console.error('Failed to fetch jobs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const getLabels = (type: string) => {
        switch (type) {
            case 'Undergrad':
                return { title: 'Exam / Task Name', org: 'Course Code' };
            case 'Masters':
                return { title: 'PHD TOPIC / PROJECT', org: 'UNIVERSITY NAME' };
            case 'PostDoc':
                return { title: 'Project / Grant', org: 'Funding Body / PI' };
            case 'PhD':
                return { title: 'PHD TOPIC / PROJECT', org: 'UNIVERSITY NAME' };
            default:
                return { title: 'Job Title', org: 'Organization' };
        }
    };

    const getStatusOptions = (type: string) => {
        switch (type) {
            case 'Undergrad':
                return ['Upcoming', 'Prep', 'Revision', 'Done', 'Retake'];
            case 'Masters':
                return ['Proposal', 'Drafting', 'Defense', 'Internship Applied'];
            case 'PostDoc':
                return ['Proposal', 'Under Review', 'Interview', 'Awarded'];
            case 'PhD':
                return ['Drafting', 'Submitted', 'Under Review', 'Revision', 'Accepted'];
            case 'Govt':
                return ['Not Started', 'Applied', 'Preliminary', 'Written', 'Viva', 'Recommended', 'Rejected'];
            default:
                return ['Not Started', 'In Progress', 'Applied', 'Interview', 'Offered', 'Rejected'];
        }
    };

    const getActivityTypes = (type: string) => {
        switch (type) {
            case 'Undergrad':
                return ['Semester Final', 'Class Test', 'Assignment', 'Project', 'Quiz', 'Backlog Exam'];
            case 'Masters':
                return ['Thesis', 'Project Paper', 'Assignment', 'Internship', 'Coursework'];
            case 'PhD':
            case 'PostDoc':
                return ['Research Paper', 'Conference Paper', 'Thesis Submission', 'Grant Proposal', 'Journal Article'];
            default:
                return [];
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const customData = customFields.reduce((acc, field) => {
                if (field.key) acc[field.key] = field.value;
                return acc;
            }, {} as Record<string, string>);

            const created = await JobService.create({ ...newJob, custom_data: customData });
            setJobs([...jobs, created]);
            setShowForm(false);
            setNewJob({ title: '', organization: '', job_type: 'Private_National', country: 'Australia', status: 'Applied' });
            setCustomFields([]);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Delete this job?')) {
            await JobService.delete(id);
            setJobs(jobs.filter(j => j.id !== id));
        }
    }

    const addCustomField = () => {
        setCustomFields([...customFields, { key: '', value: '' }]);
    };

    const updateCustomField = (index: number, key: string, value: string) => {
        const newFields = [...customFields];
        newFields[index] = { key, value };
        setCustomFields(newFields);
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-[#09090b] text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#09090b] text-white p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => router.push('/')}
                            className="p-2 bg-[#18181b] border border-[#27272a] rounded-xl hover:bg-[#27272a] transition-all"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <h1 className="text-4xl font-bold tracking-tight">PhD & Career Tracker</h1>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        {showForm ? 'Cancel' : 'Add New Application'}
                    </button>
                </div>

                {showForm && (
                    <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-3xl shadow-2xl mb-12 animate-in fade-in slide-in-from-top-4 duration-300">
                        <form onSubmit={handleCreate} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Application Type</label>
                                    <div className="flex gap-2">
                                        {['PhD', 'Masters', 'Govt', 'Private_National', 'Private_Intl'].map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => setNewJob({ ...newJob, job_type: type, status: getStatusOptions(type)[0] })}
                                                className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all border ${newJob.job_type === type
                                                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/40'
                                                        : 'bg-[#09090b] border-[#27272a] text-zinc-500 hover:border-zinc-700'
                                                    }`}
                                            >
                                                {type === 'Masters' ? 'MSc' : type === 'Private_National' ? 'National' : type === 'Private_Intl' ? 'International' : type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {getActivityTypes(newJob.job_type).length > 0 && (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Activity Type</label>
                                        <select
                                            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
                                            value={customFields.find(f => f.key === 'activity_type')?.value || ''}
                                            onChange={e => {
                                                const val = e.target.value;
                                                const existingIndex = customFields.findIndex(f => f.key === 'activity_type');
                                                if (existingIndex >= 0) {
                                                    updateCustomField(existingIndex, 'activity_type', val);
                                                } else {
                                                    setCustomFields([...customFields, { key: 'activity_type', value: val }]);
                                                }
                                            }}
                                        >
                                            <option value="">Select Activity...</option>
                                            {getActivityTypes(newJob.job_type).map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">{getLabels(newJob.job_type).title.toUpperCase()} (REQUIRED)</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input required placeholder="..." className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">{getLabels(newJob.job_type).org.toUpperCase()}</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input required placeholder="..." className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.organization} onChange={e => setNewJob({ ...newJob, organization: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Country</label>
                                    <CountryAutocomplete
                                        value={newJob.country}
                                        onChange={(val: string) => setNewJob({ ...newJob, country: val })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Application Link</label>
                                    <div className="relative">
                                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input placeholder="https://..." className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.url || ''} onChange={e => setNewJob({ ...newJob, url: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Application Source Link</label>
                                    <div className="relative">
                                        <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input placeholder="https://linkedin.com/..." className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.source_link || ''} onChange={e => setNewJob({ ...newJob, source_link: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Apply Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input type="date" className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.apply_date || ''} onChange={e => setNewJob({ ...newJob, apply_date: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Deadline (Date & Time)</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                                        <input type="datetime-local" className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                            value={newJob.deadline || ''} onChange={e => setNewJob({ ...newJob, deadline: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Status</label>
                                    <select className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
                                        value={newJob.status} onChange={e => setNewJob({ ...newJob, status: e.target.value })}>
                                        {getStatusOptions(newJob.job_type).map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Notes / Access Details (Credentials, etc.)</label>
                                    <textarea
                                        placeholder="Username: ..., Pass: ..., Application ID: ..."
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-xl py-4 px-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none min-h-[100px] resize-none"
                                        value={newJob.notes || ''}
                                        onChange={e => setNewJob({ ...newJob, notes: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Custom Fields</label>
                                    <button type="button" onClick={addCustomField} className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium">
                                        <Plus className="w-4 h-4" /> Add Field
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {customFields.map((field, index) => (
                                        <div key={index} className="flex gap-3 animate-in fade-in slide-in-from-left-2 transition-all">
                                            <input placeholder="Label (e.g. Salary)" className="bg-[#09090b] border border-[#27272a] rounded-xl p-3 flex-1 text-white outline-none focus:ring-1 focus:ring-blue-500" value={field.key} onChange={e => updateCustomField(index, e.target.value, field.value)} />
                                            <input placeholder="Value" className="bg-[#09090b] border border-[#27272a] rounded-xl p-3 flex-1 text-white outline-none focus:ring-1 focus:ring-blue-500" value={field.value} onChange={e => updateCustomField(index, field.key, e.target.value)} />
                                            <button type="button" onClick={() => setCustomFields(customFields.filter((_, i) => i !== index))} className="p-3 text-zinc-500 hover:text-red-500 transition-colors">
                                                <Trash className="w-5 h-5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold transition-all shadow-xl shadow-blue-900/20 active:scale-[0.98]">
                                Save Application
                            </button>
                        </form>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {jobs.map((job) => (
                        <div key={job.id} className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 hover:border-blue-500/50 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
                                <Briefcase className="w-24 h-24" />
                            </div>

                            <div className="flex justify-between items-start mb-6">
                                <div className="space-y-1">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${job.job_type === 'Govt' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                        job.job_type === 'Private_National' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                        }`}>
                                        {job.job_type.replace('_', ' ')}
                                    </span>
                                    {job.custom_data?.activity_type && (
                                        <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-zinc-800 text-zinc-400 border-zinc-700">
                                            {job.custom_data.activity_type}
                                        </span>
                                    )}
                                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{job.title}</h3>
                                    <p className="text-zinc-400 font-medium text-sm">{job.organization}</p>
                                </div>
                            </div>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-center text-sm text-zinc-500 gap-3">
                                    <MapPin className="w-4 h-4 text-zinc-600" />
                                    <span>{job.country}</span>
                                </div>
                                {job.apply_date && (
                                    <div className="flex items-center text-sm text-zinc-500 gap-3">
                                        <Calendar className="w-4 h-4 text-emerald-600" />
                                        <span>Applied: {job.apply_date}</span>
                                    </div>
                                )}
                                {job.deadline && (
                                    <div className="flex items-center text-sm text-zinc-500 gap-3">
                                        <Calendar className="w-4 h-4 text-orange-600" />
                                        <span>Deadline: {job.deadline}</span>
                                    </div>
                                )}
                            </div>

                            <ProgressStepper currentStatus={job.status} jobType={job.job_type} />

                            {job.custom_data && Object.keys(job.custom_data).length > 0 && (
                                <div className="grid grid-cols-2 gap-3 mb-8">
                                    {Object.entries(job.custom_data).map(([key, value]) => (
                                        <div key={key} className="bg-[#09090b] border border-[#27272a] rounded-xl p-3">
                                            <span className="text-[10px] font-bold text-zinc-600 uppercase block mb-1">{key}</span>
                                            <span className="text-sm font-medium text-zinc-300 truncate block">{String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {job.notes && (
                                <div className="mb-8 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl relative group/notes">
                                    <span className="text-[10px] font-bold text-zinc-600 uppercase block mb-2 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                                        Access Details & Notes
                                    </span>
                                    <p className="text-sm text-zinc-400 whitespace-pre-wrap font-mono">{job.notes}</p>
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-6 border-t border-[#27272a]">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${job.status === 'Applied' ? 'bg-blue-500' :
                                        ['Interview', 'Preliminary', 'Written', 'Viva'].includes(job.status) ? 'bg-orange-500 animate-pulse' :
                                            ['Offered', 'Recommended'].includes(job.status) ? 'bg-emerald-500' :
                                                'bg-zinc-600'
                                        }`} />
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{job.status}</span>
                                </div>
                                <div className="flex gap-2">
                                    {job.source_link && (
                                        <a href={job.source_link} target="_blank" className="p-2 text-zinc-500 hover:text-purple-400 transition-colors" title="Source Link">
                                            <Link2 className="w-4 h-4" />
                                        </a>
                                    )}
                                    {job.url && (
                                        <a href={job.url} target="_blank" className="p-2 text-zinc-500 hover:text-white transition-colors">
                                            <Globe className="w-4 h-4" />
                                        </a>
                                    )}
                                    <button
                                        onClick={() => setExpandedJobId(expandedJobId === job.id ? null : job.id)}
                                        className="p-2 text-zinc-500 hover:text-blue-400 transition-colors"
                                        title="Drafts"
                                    >
                                        <FileEdit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(job.id)} className="p-2 text-zinc-500 hover:text-red-500 transition-colors">
                                        <Trash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Expandable Drafts Section */}
                            {expandedJobId === job.id && (
                                <div className="mt-4 pt-4 border-t border-zinc-800 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <h4 className="text-sm font-bold text-zinc-300 mb-3 flex items-center gap-2">
                                        <FileEdit className="w-4 h-4 text-blue-400" />
                                        Document Drafts
                                    </h4>
                                    <JobDrafts jobId={job.id} />
                                </div>
                            )}
                        </div>
                    ))}

                    {jobs.length === 0 && !loading && (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 bg-[#18181b] border border-dashed border-[#27272a] rounded-3xl text-zinc-600">
                            <Search className="w-12 h-12 mb-4 opacity-20" />
                            <p className="font-medium">No job entries found. Start by adding one!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function JobsPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center bg-[#09090b] text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        }>
            <JobsContent />
        </Suspense>
    );
}
