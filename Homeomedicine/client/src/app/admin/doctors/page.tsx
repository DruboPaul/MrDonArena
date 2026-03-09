'use client';

import { useState, useEffect, useRef } from 'react';
import {
    Users,
    Search,
    MapPin,
    Phone,
    ShieldCheck,
    Trash2,
    PauseCircle,
    PlayCircle,
    Mail,
    Loader2,
    Edit3,
    X,
    Upload,
    Camera,
    Award,
    GraduationCap,
    Clock,
    Save,
    User,
    Plus,
    Eye,
    EyeOff
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5005';

export default function DoctorManagement() {
    const [doctors, setDoctors] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [editingDoctor, setEditingDoctor] = useState<any>(null);
    const [editForm, setEditForm] = useState<any>({});
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const addFileInputRef = useRef<HTMLInputElement>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [addForm, setAddForm] = useState({
        name: '', phone: '',
        qualifications: '', expertise: '', experience: '',
        bio: '', district: '', upazila: ''
    });
    const [addPhotoPreview, setAddPhotoPreview] = useState<string | null>(null);
    const [addPhotoFile, setAddPhotoFile] = useState<File | null>(null);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const { data } = await api.get('/admin/doctors');
            setDoctors(data.doctors);
        } catch (error) {
            toast.error('Failed to load doctors');
        } finally {
            setIsLoading(false);
        }
    };

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            await api.put(`/admin/doctors/${id}/status`, { isActive: !currentStatus });
            toast.success(currentStatus ? 'Doctor suspended' : 'Doctor activated');
            fetchDoctors();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteDoctor = async (id: string) => {
        if (!confirm('Are you sure you want to delete this doctor?')) return;
        try {
            await api.delete(`/admin/doctors/${id}`);
            toast.success('Doctor deleted');
            fetchDoctors();
        } catch (error) {
            toast.error('Failed to delete doctor');
        }
    };

    const openEditModal = (doctor: any) => {
        setEditingDoctor(doctor);
        setEditForm({
            name: doctor.name || '',
            qualifications: doctor.qualifications || '',
            expertise: doctor.expertise || '',
            experience: doctor.experience || '',
            bio: doctor.bio || '',
            district: doctor.district || '',
            upazila: doctor.upazila || ''
        });
        setPhotoPreview(doctor.photoUrl ? `${API_BASE}${doctor.photoUrl}` : null);
        setPhotoFile(null);
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = async () => {
        if (!editingDoctor) return;
        setIsSaving(true);
        try {
            const formData = new FormData();
            Object.entries(editForm).forEach(([key, value]) => {
                formData.append(key, String(value));
            });
            if (photoFile) {
                formData.append('photo', photoFile);
            }

            await api.put(`/admin/doctors/${editingDoctor.id}/profile`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('Profile updated successfully');
            setEditingDoctor(null);
            fetchDoctors();
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAddPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setAddPhotoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleCreateDoctor = async () => {
        if (!addForm.name) {
            toast.error('Name is required');
            return;
        }
        setIsSaving(true);
        try {
            const formData = new FormData();
            Object.entries(addForm).forEach(([key, value]) => {
                if (value) formData.append(key, String(value));
            });
            if (addPhotoFile) {
                formData.append('photo', addPhotoFile);
            }
            await api.post('/admin/doctors', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Doctor created successfully');
            setShowAddModal(false);
            setAddForm({ name: '', phone: '', qualifications: '', expertise: '', experience: '', bio: '', district: '', upazila: '' });
            setAddPhotoPreview(null);
            setAddPhotoFile(null);
            fetchDoctors();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to create doctor');
        } finally {
            setIsSaving(false);
        }
    };

    const filteredDoctors = doctors.filter(d =>
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.email.toLowerCase().includes(search.toLowerCase()) ||
        (d.phone && d.phone.includes(search))
    );

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">Doctor Profiles</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">Manage profiles, qualifications, and photos of doctors</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by name, email or phone..."
                                className="w-full pl-12 pr-4 py-3 bg-white border border-border-soft rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center gap-2 px-5 py-3 bg-primary text-white text-sm font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 whitespace-nowrap"
                        >
                            <Plus size={18} />
                            Add Doctor
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-border-soft overflow-hidden shadow-sm">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-sm font-black uppercase tracking-widest">Accessing records...</p>
                        </div>
                    ) : filteredDoctors.length > 0 ? (
                        <div className="divide-y divide-border-soft">
                            {filteredDoctors.map((doc) => (
                                <div key={doc.id} className="p-6 hover:bg-offwhite/30 transition-colors group">
                                    <div className="flex items-center gap-6">
                                        {/* Photo */}
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary/10 flex items-center justify-center border-2 border-primary/10 flex-shrink-0">
                                            {doc.photoUrl ? (
                                                <img
                                                    src={`${API_BASE}${doc.photoUrl}`}
                                                    alt={doc.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-primary font-black text-xl">{doc.name.charAt(0)}</span>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="font-bold text-text-black group-hover:text-primary transition-colors">{doc.name}</h3>
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1",
                                                    doc.isActive ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                                                )}>
                                                    <div className={cn("w-1 h-1 rounded-full", doc.isActive ? "bg-green-600" : "bg-red-600")} />
                                                    {doc.isActive ? 'Active' : 'Suspended'}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-gray-500">
                                                {doc.qualifications && (
                                                    <span className="flex items-center gap-1">
                                                        <GraduationCap size={12} className="text-primary" />
                                                        <span className="font-bold text-gray-700">{doc.qualifications}</span>
                                                    </span>
                                                )}
                                                {doc.expertise && (
                                                    <span className="flex items-center gap-1">
                                                        <Award size={12} className="text-amber-500" />
                                                        {doc.expertise}
                                                    </span>
                                                )}
                                                {doc.experience && (
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={12} className="text-violet-500" />
                                                        {doc.experience} years exp.
                                                    </span>
                                                )}
                                                {(doc.district || doc.upazila) && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={12} className="text-blue-500" />
                                                        {[doc.upazila, doc.district].filter(Boolean).join(', ')}
                                                    </span>
                                                )}
                                                {doc.phone && (
                                                    <span className="flex items-center gap-1">
                                                        <Phone size={12} />
                                                        {doc.phone}
                                                    </span>
                                                )}
                                                {doc.email && !doc.email.endsWith('@auto.local') && (
                                                    <span className="flex items-center gap-1">
                                                        <Mail size={12} />
                                                        {doc.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                            <button
                                                onClick={() => openEditModal(doc)}
                                                className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-all"
                                                title="Edit Profile"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button
                                                onClick={() => toggleStatus(doc.id, doc.isActive)}
                                                className={cn(
                                                    "p-2 rounded-lg transition-all",
                                                    doc.isActive ? "text-amber-500 hover:bg-amber-50" : "text-green-500 hover:bg-green-50"
                                                )}
                                                title={doc.isActive ? "Suspend" : "Activate"}
                                            >
                                                {doc.isActive ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                                            </button>
                                            <button
                                                onClick={() => deleteDoctor(doc.id)}
                                                className="p-2 text-red-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-4">
                            <Users size={48} className="opacity-10" />
                            <p className="text-sm italic">No healthcare providers found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Profile Modal */}
            {editingDoctor && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white p-6 border-b border-border-soft flex items-center justify-between rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-xl font-black text-text-black tracking-tight">Edit Doctor Profile</h2>
                                <p className="text-xs text-gray-400 font-bold mt-0.5">{editingDoctor.email}</p>
                            </div>
                            <button
                                onClick={() => setEditingDoctor(null)}
                                className="p-2 hover:bg-offwhite rounded-lg transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Photo Upload */}
                            <div className="flex items-center gap-6">
                                <div
                                    className="relative w-28 h-28 rounded-2xl overflow-hidden bg-offwhite border-2 border-dashed border-border-soft flex items-center justify-center cursor-pointer group hover:border-primary transition-colors"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-center">
                                            <Camera size={24} className="text-gray-300 mx-auto mb-1" />
                                            <p className="text-[9px] font-bold text-gray-400 uppercase">Add Photo</p>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Upload size={20} className="text-white" />
                                    </div>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />
                                <div>
                                    <h4 className="font-bold text-text-black">Profile Photo</h4>
                                    <p className="text-xs text-gray-400 mt-0.5">Click to upload. JPG, PNG, WebP. Max 5MB.</p>
                                    {photoPreview && (
                                        <button
                                            onClick={() => { setPhotoPreview(null); setPhotoFile(null); }}
                                            className="text-xs text-red-500 font-bold mt-1 hover:underline"
                                        >
                                            Remove photo
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Form Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.name}
                                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Experience (Years)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.experience}
                                        onChange={e => setEditForm({ ...editForm, experience: e.target.value })}
                                        placeholder="e.g. 15"
                                    />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Qualifications</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.qualifications}
                                        onChange={e => setEditForm({ ...editForm, qualifications: e.target.value })}
                                        placeholder="e.g. DHMS (Dhaka), RHMP"
                                    />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Expertise / Specialization</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.expertise}
                                        onChange={e => setEditForm({ ...editForm, expertise: e.target.value })}
                                        placeholder="e.g. Chronic Disease Specialist"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">District</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.district}
                                        onChange={e => setEditForm({ ...editForm, district: e.target.value })}
                                        placeholder="e.g. Shariatpur"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Upazila / Area</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                        value={editForm.upazila}
                                        onChange={e => setEditForm({ ...editForm, upazila: e.target.value })}
                                        placeholder="e.g. Naria"
                                    />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Short Bio</label>
                                    <textarea
                                        className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none"
                                        rows={3}
                                        value={editForm.bio}
                                        onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                                        placeholder="A brief description about the doctor..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="sticky bottom-0 bg-white p-6 border-t border-border-soft flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setEditingDoctor(null)}
                                className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-offwhite rounded-xl transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveProfile}
                                disabled={isSaving}
                                className="px-6 py-2.5 bg-primary text-white text-sm font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
                            >
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {isSaving ? 'Saving...' : 'Save Profile'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Doctor Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white p-6 border-b border-border-soft flex items-center justify-between rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-xl font-black text-text-black tracking-tight">Add New Doctor</h2>
                                <p className="text-xs text-gray-400 font-bold mt-0.5">Create a new doctor profile</p>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-offwhite rounded-lg transition-all">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Photo Upload */}
                            <div className="flex items-center gap-6">
                                <div
                                    className="relative w-28 h-28 rounded-2xl overflow-hidden bg-offwhite border-2 border-dashed border-border-soft flex items-center justify-center cursor-pointer group hover:border-primary transition-colors"
                                    onClick={() => addFileInputRef.current?.click()}
                                >
                                    {addPhotoPreview ? (
                                        <img src={addPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-center">
                                            <Camera size={24} className="text-gray-300 mx-auto mb-1" />
                                            <p className="text-[9px] font-bold text-gray-400 uppercase">Add Photo</p>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Upload size={20} className="text-white" />
                                    </div>
                                </div>
                                <input ref={addFileInputRef} type="file" accept="image/*" onChange={handleAddPhotoChange} className="hidden" />
                                <div>
                                    <h4 className="font-bold text-text-black">Profile Photo</h4>
                                    <p className="text-xs text-gray-400 mt-0.5">Click to upload. JPG, PNG, WebP. Max 5MB.</p>
                                    {addPhotoPreview && (
                                        <button onClick={() => { setAddPhotoPreview(null); setAddPhotoFile(null); }} className="text-xs text-red-500 font-bold mt-1 hover:underline">
                                            Remove photo
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Required Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Name *</label>
                                    <input type="text" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} placeholder="Dr. Name" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Phone</label>
                                    <input type="tel" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.phone} onChange={e => setAddForm({ ...addForm, phone: e.target.value })} placeholder="01XXXXXXXXX" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Experience (Years)</label>
                                    <input type="number" min="0" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.experience} onChange={e => setAddForm({ ...addForm, experience: e.target.value })} placeholder="e.g. 15" />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Qualifications</label>
                                    <input type="text" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.qualifications} onChange={e => setAddForm({ ...addForm, qualifications: e.target.value })} placeholder="e.g. DHMS (Dhaka), RHMP" />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Expertise / Specialization</label>
                                    <input type="text" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.expertise} onChange={e => setAddForm({ ...addForm, expertise: e.target.value })} placeholder="e.g. Chronic Disease Specialist" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">District</label>
                                    <input type="text" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.district} onChange={e => setAddForm({ ...addForm, district: e.target.value })} placeholder="e.g. Chittagong" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Upazila / Area</label>
                                    <input type="text" className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none" value={addForm.upazila} onChange={e => setAddForm({ ...addForm, upazila: e.target.value })} placeholder="e.g. Laldighi" />
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Short Bio</label>
                                    <textarea className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none" rows={3} value={addForm.bio} onChange={e => setAddForm({ ...addForm, bio: e.target.value })} placeholder="A brief description about the doctor..." />
                                </div>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white p-6 border-t border-border-soft flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={() => setShowAddModal(false)} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-offwhite rounded-xl transition-all">
                                Cancel
                            </button>
                            <button onClick={handleCreateDoctor} disabled={isSaving} className="px-6 py-2.5 bg-primary text-white text-sm font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50">
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                                {isSaving ? 'Creating...' : 'Create Doctor'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
