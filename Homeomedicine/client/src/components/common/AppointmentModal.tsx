'use client';

import { useState } from 'react';
import { X, CalendarCheck, Phone, CheckCircle2, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

interface AppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
    const [formData, setFormData] = useState({
        patientName: '',
        patientPhone: '',
        patientAge: '',
        patientGender: 'Male',
        symptoms: '',
        preferredMethod: 'WhatsApp'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/appointments', formData);
            setIsSuccess(true);
            setTimeout(() => {
                setIsSuccess(false);
                onClose();
                setFormData({
                    patientName: '',
                    patientPhone: '',
                    patientAge: '',
                    patientGender: 'Male',
                    symptoms: '',
                    preferredMethod: 'WhatsApp'
                });
            }, 3000);
        } catch (error) {
            console.error('Booking error:', error);
            alert('Failed to book appointment. Please try again or call directly.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-primary/20 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden border-4 border-primary/10">
                {isSuccess ? (
                    <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 size={40} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900">Request Received!</h2>
                        <p className="text-gray-500 text-sm max-w-xs">
                            We will contact you shortly via {formData.preferredMethod === 'WhatsApp' ? 'WhatsApp' : 'Call'} for confirmation.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="p-8 border-b-2 border-gray-50 flex items-center justify-between bg-gray-50/50">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tighter flex items-center gap-2">
                                    <CalendarCheck className="text-primary" />
                                    Book Appointment
                                </h2>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Consultation Request</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Patient Name</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Full Name"
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        value={formData.patientName}
                                        onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                                    <input
                                        required
                                        type="tel"
                                        placeholder="01XXX-XXXXXX"
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        value={formData.patientPhone}
                                        onChange={(e) => setFormData({ ...formData, patientPhone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Age</label>
                                    <input
                                        type="number"
                                        placeholder="Optional"
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        value={formData.patientAge}
                                        onChange={(e) => setFormData({ ...formData, patientAge: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Gender</label>
                                    <select
                                        className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
                                        value={formData.patientGender}
                                        onChange={(e) => setFormData({ ...formData, patientGender: e.target.value })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Primary Symptoms / Description</label>
                                <textarea
                                    className="w-full bg-offwhite border border-border-soft px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none h-24"
                                    placeholder="Briefly describe the health issue..."
                                    value={formData.symptoms}
                                    onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Preferred Contact Method</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, preferredMethod: 'WhatsApp' })}
                                        className={cn(
                                            "flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all",
                                            formData.preferredMethod === 'WhatsApp'
                                                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                                : "bg-white text-gray-400 border-gray-100 hover:bg-gray-50"
                                        )}
                                    >
                                        WhatsApp
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, preferredMethod: 'Call' })}
                                        className={cn(
                                            "flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all",
                                            formData.preferredMethod === 'Call'
                                                ? "bg-blue-50 text-blue-600 border-blue-200"
                                                : "bg-white text-gray-400 border-gray-100 hover:bg-gray-50"
                                        )}
                                    >
                                        Direct Call
                                    </button>
                                </div>
                            </div>

                            <button
                                disabled={isSubmitting}
                                type="submit"
                                className="w-full bg-primary text-white py-4 rounded-[20px] text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:bg-primary-hover transition-all flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="animate-spin" />
                                ) : (
                                    <>Book My Consultation</>
                                )}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
