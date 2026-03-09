'use client';

import { useState, useEffect, useRef } from 'react';
import {
    Camera,
    Plus,
    Trash2,
    Edit3,
    X,
    Upload,
    Loader2,
    Save,
    Eye,
    EyeOff,
    Image as ImageIcon
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5005';

export default function GalleryManagement() {
    const [photos, setPhotos] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Edit Mode State
    const [editingPhoto, setEditingPhoto] = useState<any>(null);
    const [editForm, setEditForm] = useState({ title: '', description: '' });

    // Multi-Upload State
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    const [isSaving, setIsSaving] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchGallery();
    }, []);

    const fetchGallery = async () => {
        try {
            const { data } = await api.get('/admin/gallery');
            setPhotos(data);
        } catch (error) {
            toast.error('Failed to load gallery');
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            processFiles(Array.from(e.target.files));
        }
    };

    const processFiles = (files: File[]) => {
        const validFiles = files.filter(file => file.type.startsWith('image/'));
        if (validFiles.length) {
            setSelectedFiles(prev => [...prev, ...validFiles]);

            // Generate previews
            validFiles.forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviews(prev => [...prev, reader.result as string]);
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files) {
            processFiles(Array.from(e.dataTransfer.files));
        }
    };

    const removeSelectedFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const openAddModal = () => {
        setEditingPhoto(null);
        setSelectedFiles([]);
        setPreviews([]);
        setShowModal(true);
    };

    const openEditModal = (photo: any) => {
        setEditingPhoto(photo);
        setEditForm({
            title: photo.title || '',
            description: photo.description || ''
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (editingPhoto) {
                // Update existing photo
                const formData = new FormData();
                formData.append('title', editForm.title || 'Gallery Photo');
                formData.append('description', editForm.description || '');
                // No category update needed

                await api.put(`/admin/gallery/${editingPhoto.id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Photo updated');
            } else {
                // Bulk Upload
                if (selectedFiles.length === 0) {
                    toast.error('Please select at least one image');
                    setIsSaving(false);
                    return;
                }

                // Upload each file sequentially to avoid overwhelming server or hitting limits
                let successCount = 0;

                for (const file of selectedFiles) {
                    const formData = new FormData();
                    formData.append('image', file);
                    // Default values since logic is "Just want to upload"
                    // Use filename as default title if needed, or generic
                    formData.append('title', 'Gallery Photo');
                    formData.append('category', 'General');

                    try {
                        await api.post('/admin/gallery', formData, {
                            headers: { 'Content-Type': 'multipart/form-data' }
                        });
                        successCount++;
                    } catch (err) {
                        console.error('Failed to upload', file.name, err);
                    }
                }

                if (successCount === selectedFiles.length) {
                    toast.success(`Successfully uploaded ${successCount} photos`);
                } else if (successCount > 0) {
                    toast.success(`Uploaded ${successCount} of ${selectedFiles.length} photos`);
                } else {
                    toast.error('Failed to upload photos');
                }
            }

            setShowModal(false);
            fetchGallery();
        } catch (error) {
            toast.error('Operation failed');
        } finally {
            setIsSaving(false);
        }
    };

    const toggleVisibility = async (photo: any) => {
        try {
            await api.put(`/admin/gallery/${photo.id}`, { isActive: !photo.isActive });
            toast.success(photo.isActive ? 'Photo hidden' : 'Photo visible');
            fetchGallery();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const deletePhoto = async (id: string) => {
        if (!confirm('Delete this photo permanently?')) return;
        try {
            await api.delete(`/admin/gallery/${id}`);
            toast.success('Photo deleted');
            fetchGallery();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">Photo Gallery</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">Manage public gallery photos</p>
                    </div>

                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 px-5 py-3 bg-primary text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20"
                    >
                        <Upload size={16} />
                        Upload Photos
                    </button>
                </div>

                {/* Gallery Grid */}
                {isLoading ? (
                    <div className="h-64 flex flex-col items-center justify-center text-primary gap-4 bg-white rounded-2xl border border-border-soft">
                        <Loader2 className="animate-spin" size={40} />
                        <p className="text-sm font-black uppercase tracking-widest">Loading gallery...</p>
                    </div>
                ) : photos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {photos.map(photo => (
                            <div
                                key={photo.id}
                                className={cn(
                                    "bg-white rounded-2xl border border-border-soft overflow-hidden shadow-sm group hover:shadow-md transition-all",
                                    !photo.isActive && "opacity-50"
                                )}
                            >
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={`${API_BASE}${photo.imageUrl}`}
                                        alt={photo.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                    {/* Overlay Actions */}
                                    <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => openEditModal(photo)}
                                            className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-primary hover:bg-white transition-all"
                                        >
                                            <Edit3 size={14} />
                                        </button>
                                        <button
                                            onClick={() => toggleVisibility(photo)}
                                            className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-amber-600 hover:bg-white transition-all"
                                        >
                                            {photo.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                        <button
                                            onClick={() => deletePhoto(photo.id)}
                                            className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-red-500 hover:bg-white transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <h3 className="font-bold text-text-black text-sm truncate">{photo.title}</h3>
                                    {photo.description && (
                                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{photo.description}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-4 bg-white rounded-2xl border border-border-soft">
                        <ImageIcon size={48} className="opacity-10" />
                        <p className="text-sm italic">No photos yet. Upload your first one!</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white p-6 border-b border-border-soft flex items-center justify-between rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-xl font-black text-text-black tracking-tight">
                                    {editingPhoto ? 'Edit Photo' : 'Upload Photos'}
                                </h2>
                                <p className="text-xs text-gray-400 font-bold mt-0.5">
                                    {editingPhoto ? 'Update photo details' : 'Batch upload new photos'}
                                </p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-offwhite rounded-lg transition-all">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Upload Content or Edit Form */}
                            {!editingPhoto ? (
                                <div className="space-y-6">
                                    {/* Multi-Upload Dropzone */}
                                    <div
                                        onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={handleDrop}
                                        onClick={() => fileInputRef.current?.click()}
                                        className={cn(
                                            "relative rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all",
                                            selectedFiles.length > 0 ? "h-32 border-primary/50 bg-primary/5" : "h-48 border-border-soft bg-offwhite hover:border-primary",
                                            isDragOver && "border-primary bg-primary/10"
                                        )}
                                    >
                                        <div className="text-center p-4">
                                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                                                <Upload size={20} className="text-primary" />
                                            </div>
                                            <p className="text-sm font-bold text-gray-600">Click to Select Images</p>
                                            <p className="text-xs text-gray-400 mt-1">or drag and drop multiple files here</p>
                                        </div>
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />

                                    {/* Previews Grid */}
                                    {previews.length > 0 && (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                                    Selected {previews.length} photos
                                                </label>
                                                <button
                                                    onClick={() => { setSelectedFiles([]); setPreviews([]); }}
                                                    className="text-[10px] font-bold text-red-500 hover:text-red-700"
                                                >
                                                    Clear All
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                                {previews.map((src, idx) => (
                                                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-border-soft">
                                                        <img src={src} className="w-full h-full object-cover" />
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); removeSelectedFile(idx); }}
                                                            className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                /* Edit Form */
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Title</label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none"
                                            value={editForm.title}
                                            onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Description</label>
                                        <textarea
                                            className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none"
                                            rows={3}
                                            value={editForm.description}
                                            onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="sticky bottom-0 bg-white p-6 border-t border-border-soft flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-offwhite rounded-xl transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving || (!editingPhoto && selectedFiles.length === 0)}
                                className="px-6 py-2.5 bg-primary text-white text-sm font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50 disabled:shadow-none"
                            >
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {isSaving ? 'Uploading...' : editingPhoto ? 'Update' : `Upload ${selectedFiles.length > 0 ? selectedFiles.length : ''} Photos`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
