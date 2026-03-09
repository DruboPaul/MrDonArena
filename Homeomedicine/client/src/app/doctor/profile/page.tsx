'use client';

import { useEffect, useState } from 'react';
import { User, Shield, Briefcase, GraduationCap, MapPin, Phone, Mail, Save, Loader2 } from 'lucide-react';
import DoctorLayout from '@/components/layout/DoctorLayout';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'react-hot-toast';

export default function DoctorProfile() {
    const { user, setUser } = useAuthStore();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        expertise: '',
        qualifications: '',
        district: '',
        upazila: '',
        address: ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                expertise: user.expertise || '',
                qualifications: user.qualifications || '',
                district: user.district || '',
                upazila: user.upazila || '',
                address: user.address || ''
            });
            setIsLoading(false);
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await api.put('/auth/profile', formData);
            setUser(res.data.user);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <DoctorLayout>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-primary" size={48} />
                </div>
            </DoctorLayout>
        );
    }

    return (
        <DoctorLayout>
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter">My Professional Profile</h1>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Manage your expertise and contact details</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Info */}
                    <div className="bg-white rounded-[32px] border border-border-soft p-8 shadow-xl shadow-gray-200/50 space-y-6">
                        <div className="flex items-center gap-2 text-primary">
                            <User size={18} strokeWidth={2.5} />
                            <h2 className="text-sm font-black uppercase tracking-widest">Basic Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:ring-2 focus:ring-primary/20"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm opacity-50 cursor-not-allowed"
                                    value={formData.email}
                                    disabled
                                />
                            </div>
                        </div>
                    </div>

                    {/* Professional Details */}
                    <div className="bg-white rounded-[32px] border border-border-soft p-8 shadow-xl shadow-gray-200/50 space-y-6">
                        <div className="flex items-center gap-2 text-emerald-600">
                            <Briefcase size={18} strokeWidth={2.5} />
                            <h2 className="text-sm font-black uppercase tracking-widest">Professional Expertise</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Specialization / Expertise</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Chronic Disease Specialist, Gastric & Skin Specialist"
                                    className="w-full bg-offwhite border border-emerald-100 px-4 py-3 rounded-2xl text-sm focus:ring-2 focus:ring-emerald-200/20"
                                    value={formData.expertise}
                                    onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Qualifications</label>
                                <input
                                    type="text"
                                    placeholder="e.g. DHMS (Dhaka), RHMP"
                                    className="w-full bg-offwhite border border-emerald-100 px-4 py-3 rounded-2xl text-sm focus:ring-2 focus:ring-emerald-200/20"
                                    value={formData.qualifications}
                                    onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="bg-white rounded-[32px] border border-border-soft p-8 shadow-xl shadow-gray-200/50 space-y-6">
                        <div className="flex items-center gap-2 text-blue-600">
                            <Phone size={18} strokeWidth={2.5} />
                            <h2 className="text-sm font-black uppercase tracking-widest">Shipping & Contact</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                                <input
                                    type="tel"
                                    className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">District</label>
                                    <input
                                        type="text"
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm"
                                        value={formData.district}
                                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Upazila</label>
                                    <input
                                        type="text"
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm"
                                        value={formData.upazila}
                                        onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Address</label>
                            <textarea
                                className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm resize-none h-24"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            disabled={isSaving}
                            type="submit"
                            className="bg-primary text-white px-12 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all flex items-center gap-2"
                        >
                            {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                            Save Profile Changes
                        </button>
                    </div>
                </form>
            </div>
        </DoctorLayout>
    );
}
