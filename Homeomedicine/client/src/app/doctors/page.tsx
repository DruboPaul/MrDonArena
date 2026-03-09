'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    GraduationCap,
    MapPin,
    Award,
    Clock,
    Loader2,
    Stethoscope,
    User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import PublicLayout from '@/components/layout/PublicLayout';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005/api';
const API_BASE = API_URL.replace('/api', '');

export default function DoctorsPage() {
    const { t } = useTranslation();
    const [doctors, setDoctors] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const res = await fetch(`${API_URL}/doctors/public`);
            const data = await res.json();
            setDoctors(data);
        } catch (error) {
            console.error('Failed to fetch doctors:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicLayout>
            <div className="min-h-screen bg-gradient-to-b from-white via-green-50/30 to-white">
                {/* Hero Section */}
                <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-transparent">
                    <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest rounded-full mb-6">
                            <Stethoscope size={14} />
                            {t('doctors.badge')}
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-text-black tracking-tight mb-4">
                            {t('doctors.title')} <span className="text-primary">{t('doctors.titleHighlight')}</span>
                        </h1>
                        <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
                            {t('doctors.description')}
                        </p>
                    </div>
                </div>

                {/* Doctor Cards */}
                <div className="max-w-7xl mx-auto px-6 pb-20 -mt-4">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-sm font-black uppercase tracking-widest text-primary/60">{t('doctors.loadingDoctors')}</p>
                        </div>
                    ) : doctors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {doctors.map(doc => (
                                <div key={doc.id} className="group bg-white rounded-3xl border border-border-soft overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
                                    {/* Photo — full display, no crop */}
                                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 h-[400px]">
                                        {doc.photoUrl ? (
                                            <img
                                                src={`${API_BASE}${doc.photoUrl}`}
                                                alt={doc.name}
                                                className="w-full h-full object-contain rounded-2xl group-hover:scale-[1.02] transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="w-28 h-28 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg mx-auto">
                                                <User size={56} className="text-primary/40" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Info Section — below image */}
                                    <div className="p-6 space-y-3">
                                        <h3 className="text-xl font-black text-text-black">{doc.name}</h3>

                                        {doc.qualifications && (
                                            <div className="flex items-start gap-2">
                                                <GraduationCap size={16} className="text-primary mt-0.5 flex-shrink-0" />
                                                <p className="text-sm font-bold text-gray-600">{doc.qualifications}</p>
                                            </div>
                                        )}

                                        {doc.experience && (
                                            <div className="flex items-center gap-2">
                                                <Clock size={15} className="text-primary flex-shrink-0" />
                                                <span className="text-sm font-bold text-gray-600">{doc.experience}+ years experience</span>
                                            </div>
                                        )}

                                        {doc.expertise && (
                                            <div className="flex items-start gap-2">
                                                <Award size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
                                                <p className="text-sm font-bold text-gray-700">{doc.expertise}</p>
                                            </div>
                                        )}

                                        {doc.bio && (
                                            <p className="text-sm text-gray-500 leading-relaxed">{doc.bio}</p>
                                        )}

                                        {(doc.district || doc.upazila) && (
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400 pt-1">
                                                <MapPin size={13} />
                                                <span>{[doc.upazila, doc.district].filter(Boolean).join(', ')}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-4">
                            <User size={48} className="opacity-10" />
                            <p className="text-sm italic">{t('doctors.noDoctors')}</p>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
