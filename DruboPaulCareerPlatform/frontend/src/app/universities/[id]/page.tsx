'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { University, Professor, ProfessorCreate } from '../../../types';
import { UniversityService, ProfessorService } from '../../../services/universityService';
import api from '../../../lib/api';
import {
    Trash, Mail, User, GraduationCap, Calendar,
    Globe, Award, Plus, ChevronLeft, ExternalLink,
    Info, Layers
} from 'lucide-react';

export default function UniversityDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const universityId = parseInt(id);

    const [university, setUniversity] = useState<University | null>(null);
    const [professors, setProfessors] = useState<Professor[]>([]);
    const [loading, setLoading] = useState(true);
    const [showProfForm, setShowProfForm] = useState(false);
    const [editingProfId, setEditingProfId] = useState<number | null>(null);
    const [newProf, setNewProf] = useState<ProfessorCreate>({
        name: '',
        email: '',
        research_area: '',
        project_topic: '',
        status: 'Open',
        university_id: universityId,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [uniData, profsData] = await Promise.all([
                    UniversityService.get(universityId),
                    ProfessorService.getAll(universityId)
                ]);
                setUniversity(uniData);
                setProfessors(profsData);
            } catch (error) {
                console.error('Failed to fetch details', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [universityId]);

    const handleDeleteUniversity = async () => {
        if (confirm('Are you sure you want to delete this university?')) {
            await UniversityService.delete(universityId);
            router.push('/');
        }
    };

    const handleDeleteProfessor = async (profId: number) => {
        if (confirm('Delete this professor?')) {
            await ProfessorService.delete(profId);
            setProfessors(professors.filter(p => p.id !== profId));
        }
    };

    const handleEditProfessor = (prof: Professor) => {
        setEditingProfId(prof.id);
        setNewProf({
            name: prof.name,
            email: prof.email || '',
            research_area: prof.research_area || '',
            project_topic: prof.project_topic || '',
            status: prof.status,
            university_id: universityId,
        });
        setShowProfForm(true);
    };

    const handleCancelForm = () => {
        setShowProfForm(false);
        setEditingProfId(null);
        setNewProf({
            name: '',
            email: '',
            research_area: '',
            project_topic: '',
            status: 'Open',
            university_id: universityId,
        });
    };

    const handleSubmitProfessor = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingProfId) {
                const updated = await ProfessorService.update(editingProfId, newProf);
                setProfessors(professors.map(p => p.id === editingProfId ? updated : p));
            } else {
                const created = await ProfessorService.create({ ...newProf, university_id: universityId });
                setProfessors([...professors, created]);
            }
            handleCancelForm();
        } catch (error) {
            console.error("Failed to submit professor", error);
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center theme-bg theme-text">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );
    if (!university) return (
        <div className="flex h-screen items-center justify-center theme-bg theme-text">
            <div className="text-center">
                <h2 className="text-2xl font-bold mb-4">University not found</h2>
                <button onClick={() => router.back()} className="text-blue-500 hover:underline">Go Back</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen theme-bg theme-text" style={{ padding: '2rem' }}>
            <div className="max-w-7xl mx-auto">
                {/* Header/Nav */}
                <div className="flex justify-between items-center mb-10">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 theme-text-secondary hover:text-primary transition-colors group"
                    >
                        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </button>
                    <div className="flex gap-4">
                        <button
                            onClick={handleDeleteUniversity}
                            className="p-3 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-all"
                        >
                            <Trash className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Info Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* University Card */}
                        <div className="theme-card-container rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <GraduationCap className="w-32 h-32" />
                            </div>

                            <div className="flex items-start justify-between mb-8">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${university.status === 'Submitted' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                            university.status === 'In Progress' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                                                'bg-zinc-500/20 text-[var(--text-secondary)] border border-zinc-500/30'
                                            }`}>
                                            {university.status}
                                        </span>
                                        {university.ranking && (
                                            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center gap-1">
                                                <Award className="w-3 h-3" />
                                                Rank {university.ranking}
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-4xl font-bold tracking-tight">{university.name}</h1>
                                    <p className="text-[var(--text-secondary)] mt-2 flex items-center gap-2">
                                        <Globe className="w-4 h-4" />
                                        {university.country}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 theme-border pt-8" style={{ borderTopWidth: '1px', borderTopStyle: 'solid', paddingTop: '2rem' }}>
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-sm font-medium theme-text-muted uppercase tracking-wider mb-3">Timelines</h3>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="theme-text-secondary flex items-center gap-2"><Calendar className="w-4 h-4 text-orange-400" /> Deadline</span>
                                                <span className="font-medium theme-text">{university.application_deadline || 'No deadline'}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="theme-text-secondary flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-400" /> Applied On</span>
                                                <span className="font-medium theme-text">{university.application_date || 'Not applied yet'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-sm font-medium theme-text-muted uppercase tracking-wider mb-3">Resources</h3>
                                        {university.website ? (
                                            <a
                                                href={university.website}
                                                target="_blank"
                                                className="flex items-center justify-between p-4 theme-card-container rounded-2xl hover:border-blue-500/50 transition-all group"
                                            >
                                                <span className="text-sm font-medium">Official Website</span>
                                                <ExternalLink className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-blue-400 transition-colors" />
                                            </a>
                                        ) : (
                                            <p className="text-zinc-600 italic text-sm">No website provided</p>
                                        )}
                                    </div>

                                    {university.custom_data && Object.keys(university.custom_data).length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-3">Custom Details</h3>
                                            <div className="bg-[#1c1c21] p-4 rounded-2xl border border-[#27272a] space-y-3">
                                                {Object.entries(university.custom_data).map(([key, value]) => (
                                                    <div key={key} className="flex justify-between text-sm">
                                                        <span className="text-[var(--text-secondary)] capitalize">{key.replace(/_/g, ' ')}</span>
                                                        <span className="font-medium">{String(value)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Professors Section */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center px-4">
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <User className="w-6 h-6 text-purple-400" />
                                    Potential Supervisors
                                </h2>
                                <button
                                    onClick={() => {
                                        if (showProfForm) handleCancelForm();
                                        else setShowProfForm(true);
                                    }}
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-purple-900/20"
                                >
                                    <Plus className="w-4 h-4" />
                                    {showProfForm ? 'Cancel' : 'Add Professor'}
                                </button>
                            </div>

                            {showProfForm && (
                                <div className="theme-card-container p-6 rounded-3xl shadow-xl">
                                    <h3 className="text-lg font-bold mb-4 text-purple-400">
                                        {editingProfId ? 'Edit Professor Details' : 'Add New Potential Supervisor'}
                                    </h3>
                                    <form onSubmit={handleSubmitProfessor} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-medium theme-text-secondary mb-2">Name</label>
                                                <input required type="text" className="theme-input w-full rounded-xl py-3 px-4 focus:ring-2 focus:ring-purple-500 transition-all outline-none border"
                                                    value={newProf.name} onChange={e => setNewProf({ ...newProf, name: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium theme-text-secondary mb-2">Email</label>
                                                <input type="email" className="theme-input w-full rounded-xl py-3 px-4 focus:ring-2 focus:ring-purple-500 transition-all outline-none border"
                                                    value={newProf.email} onChange={e => setNewProf({ ...newProf, email: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium theme-text-secondary mb-2">Research Area</label>
                                                <input type="text" className="theme-input w-full rounded-xl py-3 px-4 focus:ring-2 focus:ring-purple-500 transition-all outline-none border"
                                                    placeholder="General Research Area (e.g. AI, Climate Science)"
                                                    value={newProf.research_area} onChange={e => setNewProf({ ...newProf, research_area: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium theme-text-secondary mb-2">Specific Project Topic</label>
                                                <input type="text" className="theme-input w-full rounded-xl py-3 px-4 focus:ring-2 focus:ring-purple-500 transition-all outline-none border"
                                                    placeholder="Specific research project of interest"
                                                    value={newProf.project_topic} onChange={e => setNewProf({ ...newProf, project_topic: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="flex justify-end pt-2 gap-4">
                                            <button type="button" onClick={handleCancelForm} className="px-8 py-3 rounded-xl font-bold theme-text-secondary hover:theme-text transition-all">
                                                Cancel
                                            </button>
                                            <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-purple-900/40">
                                                {editingProfId ? 'Update Information' : 'Save Professor'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {professors.map(prof => (
                                    <div key={prof.id} className="theme-card-container p-6 rounded-2xl hover:border-purple-500/50 transition-all group relative">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="bg-purple-500/10 p-3 rounded-xl text-purple-400">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{prof.name}</h3>
                                                <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest">{prof.status}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-3 mb-6">
                                            {prof.research_area && (
                                                <div className="flex items-start gap-3 text-sm">
                                                    <Layers className="w-4 h-4 theme-text-muted mt-0.5" />
                                                    <span className="theme-text-secondary">{prof.research_area}</span>
                                                </div>
                                            )}
                                            {prof.email && (
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Mail className="w-4 h-4 theme-text-muted" />
                                                    <span className="theme-text-secondary truncate">{prof.email}</span>
                                                </div>
                                            )}
                                            {prof.project_topic && (
                                                <div className="flex items-start gap-3 text-sm italic">
                                                    <Info className="w-4 h-4 theme-text-muted mt-0.5" />
                                                    <span className="theme-text-muted line-clamp-2">{prof.project_topic}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex justify-between items-center pt-4 theme-border" style={{ borderTopWidth: '1px', borderTopStyle: 'solid' }}>
                                            <button
                                                onClick={() => handleEditProfessor(prof)}
                                                className="text-zinc-600 hover:text-blue-400 transition-colors text-xs font-bold"
                                            >
                                                Edit Details
                                            </button>
                                            <button
                                                onClick={() => handleDeleteProfessor(prof.id)}
                                                className="text-zinc-600 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10"
                                            >
                                                <Trash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {professors.length === 0 && !showProfForm && (
                                    <div className="col-span-full py-12 text-center theme-card rounded-3xl" style={{ border: '2px dashed var(--border-color)' }}>
                                        <p className="text-zinc-600">No supervisors added yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-8">
                        {/* Quick Stats/Info Card */}
                        <div className="theme-card-container rounded-3xl p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <Info className="w-5 h-5 text-blue-400" />
                                Quick Reference
                            </h3>
                            <div className="space-y-6">
                                {university.requirements && (
                                    <div>
                                        <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] mb-2 block">Requirements</label>
                                        <p className="text-sm text-zinc-300 bg-[#09090b] p-3 rounded-xl border border-[#27272a]">{university.requirements}</p>
                                    </div>
                                )}
                                {university.notes && (
                                    <div className="p-4 theme-card-container rounded-2xl relative group/notes">
                                        <span className="text-[10px] font-bold theme-text-muted uppercase block mb-2 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-secondary)' }} />
                                            Access Details & Notes
                                        </span>
                                        <p className="text-sm theme-text-secondary whitespace-pre-wrap font-mono">{university.notes}</p>
                                    </div>
                                )}
                                <div className="pt-4 theme-border" style={{ borderTopWidth: '1px', borderTopStyle: 'solid' }}>
                                    <div className="flex items-center justify-between p-4 bg-blue-600/5 rounded-2xl border border-blue-500/10">
                                        <div>
                                            <span className="text-xs text-[var(--text-secondary)] block">Current Status</span>
                                            <span className="font-bold text-blue-400">{university.status}</span>
                                        </div>
                                        <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
