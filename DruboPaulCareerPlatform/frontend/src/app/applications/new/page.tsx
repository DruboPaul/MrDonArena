"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApplicationService, ApplicationCreate } from '../../../services/applicationService';
import {
    ChevronLeft, Plus, Save, Loader2, Globe, GraduationCap,
    Briefcase, ShieldCheck, Link as LinkIcon, Calendar, Target,
    FileText, User, Microscope, Info, MapPin, Mail, Pencil, ExternalLink
} from 'lucide-react';
import { ProfessorService } from '../../../services/universityService';
import { Professor } from '../../../types';
import CountryAutocomplete from '../../../components/CountryAutocomplete';

const categories = [
    { id: 'PhD', label: 'PhD Application', icon: GraduationCap },
    { id: 'International Job', label: 'International Job', icon: Globe },
    { id: 'National Corporate Job', label: 'National Corporate', icon: Briefcase },
    { id: 'National Govt. Job', label: 'National Govt.', icon: ShieldCheck },
];

const priorityCountries = [
    "Australia", "USA", "UK", "Canada", "Germany", "Belgium", "Japan", "South Korea", "Other"
];

function NewApplicationForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get('category') || 'PhD';

    const [formData, setFormData] = useState<ApplicationCreate>({
        category: initialCategory,
        title: '',
        role: '',
        source_link: '',
        status: 'Applied',
        deadline: '',
        description: '',
        priority: 'Medium',
        application_type: 'Central',
        supervisor_id: undefined,
        professor_name: '',
    });

    const [professors, setProfessors] = useState<Professor[]>([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchProfessors = async () => {
            try {
                const data = await ProfessorService.getAll();
                setProfessors(data);
            } catch (err) {
                console.error("Failed to fetch professors", err);
            }
        };
        fetchProfessors();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await ApplicationService.create(formData);
            router.push('/dashboard');
        } catch (err) {
            console.error("Failed to create application", err);
        } finally {
            setSubmitting(false);
        }
    };

    const activeCategory = categories.find(c => c.id === formData.category) || categories[0];

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary p-4 md:p-8">
            <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-top-4 duration-700">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 mb-6 text-sm font-medium hover:text-primary transition-colors text-text-secondary"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back to Dashboard
                </button>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary-soft flex items-center justify-center">
                            <activeCategory.icon className="w-6 h-6 text-primary" />
                        </div>
                        New {activeCategory.label}
                    </h1>
                    <p className="text-sm text-text-secondary">Track your progress and stay organized.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Category</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, category: cat.id })}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-[10px] font-bold transition-all gap-1.5 ${formData.category === cat.id
                                            ? 'border-primary bg-primary-soft text-primary'
                                            : 'border-border-color bg-bg-tertiary text-text-secondary hover:border-sidebar-border'
                                            }`}
                                    >
                                        <cat.icon className="w-4 h-4" />
                                        {cat.label.split(' ')[0]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Application Title</label>
                            <div className="relative">
                                <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                <input
                                    type="text"
                                    placeholder="e.g. Google Software Engineering, Stanford PhD"
                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
                                {formData.category === 'PhD' ? 'University Name' : 'Role / Position'}
                            </label>
                            <input
                                type="text"
                                placeholder={formData.category === 'PhD' ? "e.g. University of Melbourne" : "e.g. PhD Candidate, Full-time SWE"}
                                className="theme-input w-full py-3 px-4 rounded-xl text-sm"
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                            />
                        </div>

                        {formData.category === 'PhD' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Target Country</label>
                                    <CountryAutocomplete
                                        value={formData.country || ''}
                                        onChange={(val: string) => setFormData({ ...formData, country: val })}
                                        placeholder="e.g. Australia"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">PhD Topic / Project</label>
                                    <div className="relative">
                                        <Pencil className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                        <input
                                            type="text"
                                            placeholder="e.g. Multi-Omics Research"
                                            className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm"
                                            value={formData.phd_topic || ''}
                                            onChange={e => setFormData({ ...formData, phd_topic: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Declared Funding Amount</label>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary font-bold">$</div>
                                        <input
                                            type="text"
                                            placeholder="e.g. 35,000 AUD/yr or Full Ride"
                                            className="theme-input w-full py-3 pl-8 pr-4 rounded-xl text-sm"
                                            value={formData.funding_amount || formData.funding_info || ''}
                                            onChange={e => setFormData({ ...formData, funding_amount: e.target.value, funding_info: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Source Link</label>
                            <div className="relative">
                                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                <input
                                    type="url"
                                    placeholder="https://... (job post / announcement URL)"
                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm"
                                    value={formData.source_link}
                                    onChange={e => setFormData({ ...formData, source_link: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Application Link</label>
                            <div className="relative">
                                <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                <input
                                    type="url"
                                    placeholder="https://... (application portal / submission URL)"
                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm"
                                    value={formData.application_link || ''}
                                    onChange={e => setFormData({ ...formData, application_link: e.target.value })}
                                />
                            </div>
                        </div>

                        {formData.category === 'PhD' && (
                            <div className="md:col-span-2 space-y-4 animate-in slide-in-from-left-2 duration-300">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-3">Track Type</label>
                                    <div className="flex bg-bg-tertiary p-1 rounded-xl w-fit">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, application_type: 'Central', supervisor_id: undefined })}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${formData.application_type === 'Central' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                                        >
                                            Central University
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, application_type: 'Professor-Led' })}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${formData.application_type === 'Professor-Led' ? 'bg-bg-primary shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                                        >
                                            Professor-Led Project
                                        </button>
                                    </div>
                                </div>

                                {formData.application_type === 'Professor-Led' && (
                                    <div className="animate-in fade-in slide-in-from-top-2 space-y-4">
                                        {/* Free-text Professor Name input */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Professor Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Prof. John Smith"
                                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm"
                                                    value={formData.professor_name || ''}
                                                    onChange={e => setFormData({ ...formData, professor_name: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        {/* CRM Linked Supervisor (optional) */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2 font-mono">Link to CRM Profile <span className="normal-case font-normal">(optional)</span></label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                                <select
                                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm appearance-none"
                                                    value={formData.supervisor_id || ''}
                                                    onChange={e => setFormData({ ...formData, supervisor_id: Number(e.target.value) || undefined })}
                                                >
                                                    <option value="">Select from CRM (optional)...</option>
                                                    {professors.map(prof => (
                                                        <option key={prof.id} value={prof.id}>{prof.name} ({prof.university || 'No University'})</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <p className="text-[10px] text-text-secondary mt-2 ml-1 italic">Link to a CRM profile to track relationship sentiment and research fit.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
                                {formData.category === 'PhD' ? 'Portal Deadline' : 'Deadline'}
                            </label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                <input
                                    type="date"
                                    className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm [color-scheme:dark]"
                                    value={formData.deadline}
                                    onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                                />
                            </div>
                        </div>

                        {formData.category === 'PhD' && (
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Email to Prof. Deadline</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                    <input
                                        type="date"
                                        className="theme-input w-full py-3 pl-10 pr-4 rounded-xl text-sm [color-scheme:dark]"
                                        value={formData.email_deadline || ''}
                                        onChange={e => setFormData({ ...formData, email_deadline: e.target.value })}
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Status</label>
                            <select
                                className="theme-input w-full py-3 px-4 rounded-xl text-sm"
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="Not Started">Not Started</option>
                                <option value="Applied">Applied</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Interview">Interview</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Notes / Description</label>
                            <textarea
                                placeholder="Any specific details, requirements, or progress notes..."
                                className="theme-input w-full py-4 px-4 rounded-xl text-sm min-h-[120px] resize-none"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-bg-tertiary hover:bg-bg-secondary transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-[2] py-3 px-4 rounded-xl font-bold text-sm theme-btn-primary shadow-lg transition-all flex items-center justify-center gap-2"
                            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Create Application</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function NewApplication() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg-primary text-text-primary p-4 md:p-8 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
            <NewApplicationForm />
        </Suspense>
    );
}
