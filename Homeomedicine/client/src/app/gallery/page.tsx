'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Camera,
    Loader2,
    Image as ImageIcon,
    X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import PublicLayout from '@/components/layout/PublicLayout';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005/api';
const API_BASE = API_URL.replace('/api', '');

export default function GalleryPage() {
    const { t } = useTranslation();
    const [photos, setPhotos] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lightbox, setLightbox] = useState<any>(null);

    useEffect(() => {
        fetchGallery();
    }, []);

    const fetchGallery = async () => {
        try {
            const res = await fetch(`${API_URL}/doctors/gallery`);
            const data = await res.json();
            setPhotos(data);
        } catch (error) {
            console.error('Failed to fetch gallery:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicLayout>
            <div className="min-h-screen bg-gradient-to-b from-white via-green-50/30 to-white">
                {/* Hero */}
                <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-transparent">
                    <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest rounded-full mb-6">
                            <Camera size={14} />
                            {t('gallery.badge')}
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-text-black tracking-tight mb-4">
                            {t('gallery.title')} <span className="text-primary">{t('gallery.titleHighlight')}</span>
                        </h1>
                        <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
                            {t('gallery.description')}
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-7xl mx-auto px-6 pb-20 -mt-4">
                    {/* Photo Grid */}
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-sm font-black uppercase tracking-widest text-primary/60">{t('gallery.loadingGallery')}</p>
                        </div>
                    ) : photos.length > 0 ? (
                        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5">
                            {photos.map(photo => (
                                <div
                                    key={photo.id}
                                    className="break-inside-avoid group bg-white rounded-2xl border border-border-soft overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer"
                                    onClick={() => setLightbox(photo)}
                                >
                                    <div className="relative overflow-hidden">
                                        <img
                                            src={`${API_BASE}${photo.imageUrl}`}
                                            alt={photo.title}
                                            className="w-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />

                                        {/* Overlay (only if there's a description or non-default title) */}
                                        {(photo.title !== 'Gallery Photo' || photo.description) && (
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                                                {photo.title !== 'Gallery Photo' && (
                                                    <h3 className="font-bold text-white text-lg">{photo.title}</h3>
                                                )}
                                                {photo.description && (
                                                    <p className="text-white/80 text-sm mt-1 line-clamp-2">{photo.description}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Removed separate text container to make images the focus */}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-4">
                            <ImageIcon size={48} className="opacity-10" />
                            <p className="text-sm italic">{t('gallery.noPhotos')}</p>
                        </div>
                    )}
                </div>

                {/* Lightbox */}
                {lightbox && (
                    <div
                        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-6 cursor-pointer"
                        onClick={() => setLightbox(null)}
                    >
                        <button className="absolute top-6 right-6 p-2 text-white/70 hover:text-white transition-colors">
                            <X size={28} />
                        </button>

                        <div className="max-w-4xl max-h-[85vh] w-full" onClick={e => e.stopPropagation()}>
                            <img
                                src={`${API_BASE}${lightbox.imageUrl}`}
                                alt={lightbox.title}
                                className="max-w-full max-h-[75vh] mx-auto rounded-2xl object-contain shadow-2xl"
                            />
                            <div className="text-center mt-5">
                                {lightbox.title !== 'Gallery Photo' && (
                                    <h3 className="text-white font-bold text-lg">{lightbox.title}</h3>
                                )}
                                {lightbox.description && (
                                    <p className="text-white/60 text-sm mt-1 max-w-xl mx-auto">{lightbox.description}</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
