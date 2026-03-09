import React, { useState, useEffect } from 'react';
import { X, User, Mail, Building2, Link as LinkIcon, Plus, Check, ArrowLeft, Linkedin, Trash2, FileText } from 'lucide-react';
import { HRContact, HRContactCreate, JobService } from '../services/jobService';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    currentHRId?: number | null;
    onSelect: (hrId: number | null) => void;
}

export default function HRManagerModal({ isOpen, onClose, currentHRId, onSelect }: Props) {
    const [contacts, setContacts] = useState<HRContact[]>([]);
    const [mode, setMode] = useState<'select' | 'create' | 'edit'>('select');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState<HRContactCreate>({
        name: '',
        email: '',
        company: '',
        linkedin_url: '',
        notes: ''
    });

    useEffect(() => {
        if (isOpen) {
            fetchContacts();
        }
    }, [isOpen]);

    const fetchContacts = async () => {
        try {
            const data = await JobService.getAllHR();
            setContacts(data);
        } catch (error) {
            console.error("Failed to fetch HR contacts", error);
        }
    };

    const handleEditClick = (contact: HRContact) => {
        setFormData({
            name: contact.name,
            email: contact.email || '',
            company: contact.company || '',
            linkedin_url: contact.linkedin_url || '',
            notes: contact.notes || ''
        });
        setEditingId(contact.id);
        setMode('edit');
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId || !formData.name) return;
        setLoading(true);
        try {
            const updated = await JobService.updateHR(editingId, formData);
            setContacts(contacts.map(c => c.id === editingId ? updated : c));
            setMode('select');
        } catch (error) {
            console.error("Failed to update HR contact", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!editingId || !window.confirm("Are you sure you want to delete this HR Contact?")) return;
        setLoading(true);
        try {
            await JobService.deleteHR(editingId);
            setContacts(contacts.filter(c => c.id !== editingId));
            if (currentHRId === editingId) {
                onSelect(null);
            }
            setMode('select');
        } catch (error) {
            console.error("Failed to delete HR contact", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) return;

        setLoading(true);
        try {
            const newContact = await JobService.createHR(formData);
            setContacts([...contacts, newContact]);
            onSelect(newContact.id);
            setMode('select');
            setFormData({ name: '', email: '', company: '', linkedin_url: '', notes: '' });
        } catch (error) {
            console.error("Failed to create HR contact", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-bg-primary border border-border-color rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border-color bg-gray-50 dark:bg-bg-secondary w-full">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        {mode === 'edit' ? <ArrowLeft className="w-5 h-5 text-text-secondary cursor-pointer hover:text-text-primary" onClick={() => setMode('select')} /> : <User className="w-5 h-5 text-primary" />}
                        {mode === 'select' ? 'Select HR Contact' : mode === 'create' ? 'New Contact' : 'Contact Details'}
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
                                    className={`w-full text-left p-3 rounded-lg border text-sm transition-all flex items-center justify-between ${!currentHRId ? 'bg-blue-50 dark:bg-primary/10 border-primary text-primary' : 'bg-white dark:bg-bg-secondary border-gray-200 dark:border-border-color text-text-secondary hover:border-primary/50'}`}
                                >
                                    <span>-- No HR Contact --</span>
                                    {!currentHRId && <Check className="w-4 h-4" />}
                                </button>
                                {contacts.map(contact => (
                                    <button
                                        key={contact.id}
                                        onClick={() => handleEditClick(contact)}
                                        className={`w-full text-left p-3 rounded-lg border text-sm transition-all flex flex-col gap-1 ${currentHRId === contact.id ? 'bg-blue-50 dark:bg-primary/10 border-primary text-primary' : 'bg-white dark:bg-bg-secondary border-gray-200 dark:border-border-color text-text-secondary hover:border-primary/50'}`}
                                    >
                                        <div className="flex justify-between items-center w-full">
                                            <span className="font-bold">{contact.name}</span>
                                            {currentHRId === contact.id && <Check className="w-4 h-4" />}
                                        </div>
                                        {contact.company && <span className="text-xs text-text-secondary flex items-center gap-1"><Building2 className="w-3 h-3" /> {contact.company}</span>}
                                        {contact.email && <span className="text-xs text-text-secondary flex items-center gap-1"><Mail className="w-3 h-3" /> {contact.email}</span>}
                                    </button>
                                ))}
                                {contacts.length === 0 && (
                                    <div className="text-center p-4 text-sm text-text-secondary italic">
                                        No HR contacts found.
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => setMode('create')}
                                className="w-full mt-2 flex items-center justify-center gap-2 py-2 border border-dashed border-primary text-primary rounded-lg text-sm font-bold hover:bg-primary/5 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add New Contact
                            </button>
                        </>
                    ) : (
                        <form id={mode === 'create' ? "hr-form" : "hr-edit-form"} onSubmit={mode === 'create' ? handleCreate : handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><User className="w-3 h-3" /> Name *</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Building2 className="w-3 h-3" /> Company *</label>
                                <input required type="text" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="Google" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</label>
                                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="john.doe@google.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1 flex items-center gap-1 text-[#0a66c2]"><Linkedin className="w-3 h-3" /> LinkedIn Profile</label>
                                <input type="url" value={formData.linkedin_url} onChange={e => setFormData({ ...formData, linkedin_url: e.target.value })} className="w-full theme-input px-3 py-2 rounded-lg text-sm border border-border-color bg-white dark:bg-bg-secondary" placeholder="https://linkedin.com/in/..." />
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
                                title="Delete Contact"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => { onSelect(editingId); onClose(); }}
                                className="px-4 py-2 rounded-lg text-sm font-bold bg-green-500 text-white hover:bg-green-600 transition-colors shadow-sm"
                            >
                                Select Contact
                            </button>
                        </div>
                    )}
                    <div className="flex justify-end gap-2 flex-1">
                        {mode === 'select' ? (
                            <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm">Done</button>
                        ) : (
                            <>
                                <button onClick={() => setMode('select')} className="px-4 py-2 rounded-lg text-sm font-bold text-text-secondary hover:bg-zinc-500/10 transition-colors">Cancel</button>
                                <button form={mode === 'create' ? "hr-form" : "hr-edit-form"} type="submit" disabled={loading} className="px-4 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm">
                                    {loading ? 'Saving...' : (mode === 'create' ? 'Save Contact' : 'Save Details')}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
