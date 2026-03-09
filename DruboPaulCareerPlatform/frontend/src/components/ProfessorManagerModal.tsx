import React, { useState, useEffect } from 'react';
import { X, User, Mail, Building2, Microscope, Link as LinkIcon, Plus, Check, ArrowLeft, Linkedin, Trash2, Calendar, MessageSquare, Clock, FileText } from 'lucide-react';
import { Supervisor, SupervisorCreate, SupervisorService } from '../services/supervisorService';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    currentSupervisorId?: number | null;
    onSelect: (professorId: number | null) => void;
}

export default function ProfessorManagerModal({ isOpen, onClose, currentSupervisorId, onSelect }: Props) {
    const [professors, setProfessors] = useState<Supervisor[]>([]);
    const [mode, setMode] = useState<'select' | 'create' | 'edit'>('select');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState<SupervisorCreate>({
        name: '',
        email: '',
        university: '',
        research_interests: '',
        lab_website: '',
        linkedin_url: '',
        response_sentiment: 'No Response'
    });

    useEffect(() => {
        if (isOpen) {
            fetchProfessors();
        }
    }, [isOpen]);

    const fetchProfessors = async () => {
        try {
            const data = await SupervisorService.getAll();
            setProfessors(data);
        } catch (error) {
            console.error("Failed to fetch professors", error);
        }
    };

    const handleEditClick = (prof: Supervisor) => {
        setFormData({
            name: prof.name,
            email: prof.email || '',
            university: prof.university || '',
            research_interests: prof.research_interests || '',
            lab_website: prof.lab_website || '',
            linkedin_url: prof.linkedin_url || '',
            response_sentiment: prof.response_sentiment || 'No Response'
        });
        setEditingId(prof.id!);
        setMode('edit');
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId || !formData.name) return;
        setLoading(true);
        try {
            const updated = await SupervisorService.update(editingId, formData);
            setProfessors(professors.map(p => p.id === editingId ? updated : p));
            setMode('select');
        } catch (error) {
            console.error("Failed to update professor", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!editingId || !window.confirm("Are you sure you want to delete this professor?")) return;
        setLoading(true);
        try {
            await SupervisorService.delete(editingId);
            setProfessors(professors.filter(p => p.id !== editingId));
            if (currentSupervisorId === editingId) {
                onSelect(null);
            }
            setMode('select');
        } catch (error) {
            console.error("Failed to delete professor", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) return;

        setLoading(true);
        try {
            const newProf = await SupervisorService.create(formData);
            setProfessors([...professors, newProf]);
            onSelect(newProf.id);
            setMode('select');
            setFormData({ name: '', email: '', university: '', research_interests: '', lab_website: '', linkedin_url: '', response_sentiment: 'No Response' });
        } catch (error) {
            console.error("Failed to create professor", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProfessors = professors;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-bg-primary border border-border-color rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border-color bg-gray-50 dark:bg-bg-secondary w-full">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        {mode === 'edit' ? <ArrowLeft className="w-5 h-5 text-text-secondary cursor-pointer hover:text-text-primary" onClick={() => setMode('select')} /> : <User className="w-5 h-5 text-primary" />}
                        {mode === 'select' ? 'Select Professor' : mode === 'create' ? 'New Professor' : 'Professor Details'}
                    </h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-zinc-500/10 text-text-secondary transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {mode === 'select' ? (
                        <>

                            <div className="space-y-2 max-h-[40vh] overflow-y-auto hide-scrollbar">
                                <button
                                    onClick={() => { onSelect(null); onClose(); }}
                                    className={`w-full text-left p-3 rounded-lg border text-sm transition-all flex items-center justify-between ${!currentSupervisorId ? 'bg-blue-50 dark:bg-primary/10 border-primary text-primary' : 'bg-white dark:bg-bg-secondary border-gray-200 dark:border-border-color text-text-secondary hover:border-primary/50'}`}
                                >
                                    <span>-- No Professor --</span>
                                    {!currentSupervisorId && <Check className="w-4 h-4" />}
                                </button>
                                {filteredProfessors.map(prof => (
                                    <button
                                        key={prof.id}
                                        onClick={() => handleEditClick(prof)}
                                        className={`w-full text-left p-3 rounded-lg border text-sm transition-all flex flex-col gap-1 ${currentSupervisorId === prof.id ? 'bg-blue-50 dark:bg-primary/10 border-primary text-primary' : 'bg-white dark:bg-bg-secondary border-gray-200 dark:border-border-color text-text-secondary hover:border-primary/50'}`}
                                    >
                                        <div className="flex justify-between items-center w-full">
                                            <span className="font-bold">{prof.name}</span>
                                            {currentSupervisorId === prof.id && <Check className="w-4 h-4" />}
                                        </div>
                                        {prof.university && <span className="text-xs text-text-secondary flex items-center gap-1"><Building2 className="w-3 h-3" /> {prof.university}</span>}
                                        {prof.email && <span className="text-xs text-text-secondary flex items-center gap-1"><Mail className="w-3 h-3" /> {prof.email}</span>}
                                        {prof.research_interests && <span className="text-xs text-text-secondary flex items-center gap-1"><Microscope className="w-3 h-3" /> <span className="truncate">{prof.research_interests}</span></span>}
                                    </button>
                                ))}
                                {filteredProfessors.length === 0 && (
                                    <div className="text-center p-4 text-sm text-text-secondary italic">
                                        No professors found.
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => setMode('create')}
                                className="w-full mt-2 flex items-center justify-center gap-2 py-2 border border-dashed border-primary text-primary rounded-lg text-sm font-bold hover:bg-primary/5 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add New Professor
                            </button>
                        </>
                    ) : (
                        <form id={mode === 'create' ? "prof-form" : "prof-edit-form"} onSubmit={mode === 'create' ? handleCreate : handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><User className="w-3 h-3" /> Name *</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="Dr. John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</label>
                                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="john.doe@university.edu" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Building2 className="w-3 h-3" /> University</label>
                                <input type="text" value={formData.university} onChange={e => setFormData({ ...formData, university: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="Stanford University" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Microscope className="w-3 h-3" /> Research Interests</label>
                                <textarea value={formData.research_interests} onChange={e => setFormData({ ...formData, research_interests: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color min-h-[80px] bg-white dark:bg-bg-secondary" placeholder="Machine Learning, Computer Vision..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><LinkIcon className="w-3 h-3" /> Lab Website</label>
                                <input type="url" value={formData.lab_website} onChange={e => setFormData({ ...formData, lab_website: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="https://..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1 text-[#0a66c2]"><Linkedin className="w-3 h-3" /> LinkedIn Profile</label>
                                <input type="url" value={formData.linkedin_url} onChange={e => setFormData({ ...formData, linkedin_url: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="https://linkedin.com/in/..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> Email Sent Date</label>
                                    <input type="date" value={formData.email_sent_date || ''} onChange={e => setFormData({ ...formData, email_sent_date: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Follow-Up Due</label>
                                    <input type="date" value={formData.follow_up_due_date || ''} onChange={e => setFormData({ ...formData, follow_up_due_date: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Response Sentiment</label>
                                <select value={formData.response_sentiment} onChange={e => setFormData({ ...formData, response_sentiment: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary">
                                    <option value="No Response">No Response</option>
                                    <option value="Positive">Positive</option>
                                    <option value="Neutral">Neutral</option>
                                    <option value="Negative">Negative</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><FileText className="w-3 h-3" /> Notes</label>
                                <textarea value={formData.notes || ''} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color min-h-[80px] bg-white dark:bg-bg-secondary" placeholder="Private notes..." />
                            </div>
                        </form>
                    )}
                </div>

                <div className="p-4 border-t border-border-color bg-gray-50 dark:bg-bg-secondary flex justify-between gap-2 w-full">
                    {mode === 'edit' && (
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shadow-sm border border-red-200 dark:border-red-900/50 flex items-center justify-center"
                                title="Delete Professor"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => { onSelect(editingId); onClose(); }}
                                className="px-4 py-2 rounded-lg text-sm font-bold bg-green-500 text-white hover:bg-green-600 transition-colors shadow-sm"
                            >
                                Select Professor
                            </button>
                        </div>
                    )}
                    <div className="flex justify-end gap-2 flex-1">
                        {mode === 'select' ? (
                            <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm">Done</button>
                        ) : (
                            <>
                                <button onClick={() => setMode('select')} className="px-4 py-2 rounded-lg text-sm font-bold text-text-secondary hover:bg-zinc-500/10 transition-colors">Cancel</button>
                                <button form={mode === 'create' ? "prof-form" : "prof-edit-form"} type="submit" disabled={loading} className="px-4 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm">
                                    {loading ? 'Saving...' : (mode === 'create' ? 'Save Professor' : 'Save Details')}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
