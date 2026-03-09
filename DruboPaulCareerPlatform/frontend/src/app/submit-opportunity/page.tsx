"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import axios from 'axios';
import {
    ChevronLeft,
    Send,
    Plus,
    X,
    Globe,
    GraduationCap,
    DollarSign,
    Calendar,
    FileText,
    User,
    Mail,
    Link2,
    Loader2,
    CheckCircle2,
} from 'lucide-react';

const API = 'https://laudable-clarity-production.up.railway.app/api/v1';

export default function SubmitOpportunityPage() {
    const router = useRouter();
    const token = Cookies.get('token');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [universityName, setUniversityName] = useState('');
    const [country, setCountry] = useState('');
    const [department, setDepartment] = useState('');
    const [degreeType, setDegreeType] = useState('PhD');
    const [fundingType, setFundingType] = useState('Unknown');
    const [stipendMin, setStipendMin] = useState('');
    const [stipendMax, setStipendMax] = useState('');
    const [tuitionCovered, setTuitionCovered] = useState(false);
    const [healthInsurance, setHealthInsurance] = useState(false);
    const [deadline, setDeadline] = useState('');
    const [startTerm, setStartTerm] = useState('');
    const [contactPerson, setContactPerson] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [applicationLink, setApplicationLink] = useState('');
    const [description, setDescription] = useState('');
    const [sourceType, setSourceType] = useState('');
    const [sourceUrl, setSourceUrl] = useState('');
    const [requiredDocs, setRequiredDocs] = useState<string[]>([]);
    const [newDoc, setNewDoc] = useState('');

    useEffect(() => {
        if (!token) router.push('/login');
    }, [token, router]);

    const addDoc = () => {
        if (newDoc.trim() && !requiredDocs.includes(newDoc.trim())) {
            setRequiredDocs([...requiredDocs, newDoc.trim()]);
            setNewDoc('');
        }
    };

    const removeDoc = (doc: string) => {
        setRequiredDocs(requiredDocs.filter(d => d !== doc));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !universityName || !country) {
            alert('Please fill in Title, University, and Country.');
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(`${API}/opportunities/submit`, {
                title,
                university_name: universityName,
                country,
                department: department || undefined,
                degree_type: degreeType,
                funding_type: fundingType,
                stipend_min: stipendMin ? parseFloat(stipendMin) : undefined,
                stipend_max: stipendMax ? parseFloat(stipendMax) : undefined,
                tuition_covered: tuitionCovered,
                health_insurance: healthInsurance,
                deadline: deadline || undefined,
                start_term: startTerm || undefined,
                contact_person: contactPerson || undefined,
                contact_email: contactEmail || undefined,
                application_link: applicationLink || undefined,
                description: description || undefined,
                source_type: sourceType || undefined,
                source_url: sourceUrl || undefined,
            }, {
                headers: { Authorization: `Bearer ${token}` },
                params: { required_documents: requiredDocs.length > 0 ? requiredDocs : undefined },
            });
            setSubmitted(true);
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-white p-6">
                <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-10 text-center max-w-md">
                    <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    </div>
                    <h2 className="text-2xl font-bold mb-3">Submission Received!</h2>
                    <p className="text-[var(--text-secondary)] mb-8">Your opportunity is pending admin review. It will appear on the Discover page once approved.</p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => router.push('/discover')}
                            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-sm"
                        >
                            Back to Discover
                        </button>
                        <button
                            onClick={() => { setSubmitted(false); setTitle(''); setUniversityName(''); setCountry(''); setDepartment(''); setDescription(''); setRequiredDocs([]); }}
                            className="bg-zinc-800 text-white px-6 py-3 rounded-xl font-bold text-sm"
                        >
                            Submit Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[#09090b]/90 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => router.push('/discover')} className="text-[var(--text-secondary)] hover:text-white">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <h1 className="text-lg font-bold">Submit an Opportunity</h1>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] hidden md:block">Submissions are reviewed before publishing</p>
                </div>
            </header>

            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column */}
                    <div className="space-y-6">
                        <SectionHeader icon={GraduationCap} title="Program Details" />

                        <Field label="Title *" placeholder="e.g. PhD in Computer Science" value={title} onChange={setTitle} />
                        <Field label="University *" placeholder="e.g. MIT" value={universityName} onChange={setUniversityName} />
                        <Field label="Country *" placeholder="e.g. USA" value={country} onChange={setCountry} />
                        <Field label="Department" placeholder="e.g. Electrical Engineering" value={department} onChange={setDepartment} />

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Degree Type</label>
                                <select value={degreeType} onChange={(e) => setDegreeType(e.target.value)}
                                    className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm">
                                    <option>PhD</option>
                                    <option>Masters</option>
                                    <option>PostDoc</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Start Term</label>
                                <input type="text" placeholder="e.g. Fall 2026"
                                    value={startTerm} onChange={(e) => setStartTerm(e.target.value)}
                                    className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none" />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Deadline</label>
                            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)}
                                className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none" />
                        </div>

                        <div>
                            <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Description</label>
                            <textarea placeholder="Describe the opportunity, research focus, requirements..."
                                rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none resize-none" />
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        <SectionHeader icon={DollarSign} title="Funding & Benefits" />

                        <div>
                            <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Funding Type</label>
                            <select value={fundingType} onChange={(e) => setFundingType(e.target.value)}
                                className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm">
                                <option>Unknown</option>
                                <option>Fully Funded</option>
                                <option>Partial</option>
                                <option>Self-Funded</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Stipend Min ($/yr)" placeholder="e.g. 25000" value={stipendMin} onChange={setStipendMin} />
                            <Field label="Stipend Max ($/yr)" placeholder="e.g. 35000" value={stipendMax} onChange={setStipendMax} />
                        </div>

                        <div className="flex gap-6">
                            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                                <input type="checkbox" checked={tuitionCovered} onChange={(e) => setTuitionCovered(e.target.checked)}
                                    className="rounded bg-[#09090b] border-[#27272a]" />
                                Tuition Covered
                            </label>
                            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                                <input type="checkbox" checked={healthInsurance} onChange={(e) => setHealthInsurance(e.target.checked)}
                                    className="rounded bg-[#09090b] border-[#27272a]" />
                                Health Insurance
                            </label>
                        </div>

                        <SectionHeader icon={User} title="Contact & Source" />

                        <Field label="Contact Person" placeholder="e.g. Prof. Jane Smith" value={contactPerson} onChange={setContactPerson} />
                        <Field label="Contact Email" placeholder="e.g. jane@university.edu" value={contactEmail} onChange={setContactEmail} />
                        <Field label="Application Link" placeholder="https://..." value={applicationLink} onChange={setApplicationLink} />

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">Source Type</label>
                                <select value={sourceType} onChange={(e) => setSourceType(e.target.value)}
                                    className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm">
                                    <option value="">—</option>
                                    <option>website</option>
                                    <option>email</option>
                                    <option>social_media</option>
                                    <option>personal</option>
                                </select>
                            </div>
                            <Field label="Source URL" placeholder="https://..." value={sourceUrl} onChange={setSourceUrl} />
                        </div>

                        <SectionHeader icon={FileText} title="Required Documents" />

                        <div className="flex gap-2">
                            <input type="text" placeholder="e.g. CV, Research Proposal" value={newDoc}
                                onChange={(e) => setNewDoc(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDoc())}
                                className="flex-1 bg-[#09090b] border border-[#27272a] text-white px-3 py-2 rounded-xl text-sm focus:outline-none" />
                            <button type="button" onClick={addDoc}
                                className="bg-zinc-800 hover:bg-zinc-700 text-white p-2 rounded-xl">
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>

                        {requiredDocs.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {requiredDocs.map(doc => (
                                    <span key={doc} className="bg-zinc-800 text-zinc-300 px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1">
                                        {doc}
                                        <button type="button" onClick={() => removeDoc(doc)} className="text-[var(--text-secondary)] hover:text-red-400 ml-1">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit */}
                <div className="mt-10 flex justify-end">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
                    >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {submitting ? 'Submitting...' : 'Submit for Review'}
                    </button>
                </div>
            </form>
        </div>
    );
}

// ─── Reusable components ─────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title }: { icon: any; title: string }) {
    return (
        <div className="flex items-center gap-2 text-sm font-bold text-zinc-300 border-b border-[#27272a] pb-2">
            <Icon className="w-4 h-4 text-blue-500" />
            {title}
        </div>
    );
}

function Field({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (v: string) => void }) {
    return (
        <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)] font-bold mb-1 block">{label}</label>
            <input type="text" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
                className="w-full bg-[#09090b] border border-[#27272a] text-white px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:border-blue-500/50" />
        </div>
    );
}
