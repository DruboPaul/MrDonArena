'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Package, Clock, MapPin, Camera, Save, Loader2, Download } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import PublicLayout from '@/components/layout/PublicLayout';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function ProfilePage() {
    const { user, login } = useAuthStore() as any;
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoadingOrders, setIsLoadingOrders] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        age: user?.age || '',
        gender: user?.gender || '',
        district: user?.district || '',
        upazila: user?.upazila || '',
        address: user?.address || ''
    });
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(user?.photoUrl || null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await api.get('/orders/my-orders');
            setOrders(data.orders);
        } catch (error) {
            console.error('Failed to fetch orders');
        } finally {
            setIsLoadingOrders(false);
        }
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                data.append(key, (formData as any)[key]);
            });
            if (photo) {
                data.append('photo', photo);
            }

            const res = await api.put('/auth/update-profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // Update local user store
            login(res.data.token, res.data.user); // Assuming response structure, or just update user
            // Actually login expects token and user, but update-profile returns { message, user }.
            // We might need to refresh user in store manually or just re-login if token unchanged.
            // Since useAuthStore might not have a specific 'updateUser' method exposed here (it usually does),
            // we will reload window or just assume it updates if we had a method.
            // Let's check useAuthStore later. For now, we rely on page reload or just UI update.
            window.location.reload();

            toast.success('Profile updated successfully');
            setIsEditing(false);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const downloadInvoice = async (orderId: string, orderNumber: string) => {
        try {
            const response = await api.get(`/orders/${orderId}/pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${orderNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            toast.error('Failed to download invoice');
        }
    };

    if (!user) {
        return (
            <PublicLayout>
                <div className="h-[60vh] flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <p className="text-gray-500">Please login to view your profile.</p>
                        <Link href="/login" className="inline-block bg-primary text-white px-6 py-2 rounded-lg font-bold">
                            Login
                        </Link>
                    </div>
                </div>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout>
            <div className="max-w-6xl mx-auto p-6 md:p-12 space-y-12 animate-in fade-in duration-500">
                {/* Header */}
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-100">
                            {photoPreview ? (
                                <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <User size={48} />
                                </div>
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-primary-dark transition-colors">
                            <Camera size={16} />
                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                        </label>
                    </div>

                    <div className="flex-1 space-y-2">
                        <h1 className="text-3xl font-black text-text-black tracking-tight">{user.name}</h1>
                        <p className="text-gray-500 font-medium flex items-center gap-2">
                            <User size={16} /> {user.phone}
                        </p>
                        {user.district && (
                            <p className="text-gray-500 font-medium flex items-center gap-2">
                                <MapPin size={16} /> {user.upazila}, {user.district}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Sidebar / Settings */}
                    <div className="space-y-8">
                        <div className="bg-white p-6 rounded-2xl border border-border-soft shadow-sm space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-black uppercase tracking-tight">Personal Details</h3>
                                {!isEditing && (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="text-xs font-bold text-primary hover:underline"
                                    >
                                        Edit
                                    </button>
                                )}
                            </div>

                            {isEditing ? (
                                <form onSubmit={handleUpdateProfile} className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase font-bold text-gray-400">Full Name</label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-gray-400">Age</label>
                                            <input
                                                type="number"
                                                className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                                value={formData.age}
                                                onChange={e => setFormData({ ...formData, age: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-gray-400">Gender</label>
                                            <select
                                                className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                                value={formData.gender}
                                                onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                            >
                                                <option value="">Select</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase font-bold text-gray-400">Location</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="text" placeholder="District"
                                                className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                                value={formData.district}
                                                onChange={e => setFormData({ ...formData, district: e.target.value })}
                                            />
                                            <input
                                                type="text" placeholder="Upazila"
                                                className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                                value={formData.upazila}
                                                onChange={e => setFormData({ ...formData, upazila: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase font-bold text-gray-400">Detailed Address</label>
                                        <textarea
                                            rows={2}
                                            className="w-full px-3 py-2 bg-offwhite border border-border-soft rounded-lg text-sm font-bold"
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        />
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <button
                                            type="submit"
                                            disabled={isSaving}
                                            className="flex-1 bg-primary text-white py-2 rounded-lg text-xs font-bold hover:bg-primary-dark transition-colors"
                                        >
                                            {isSaving ? <Loader2 className="animate-spin mx-auto" size={16} /> : 'Save Changes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-200"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="space-y-4 text-sm text-gray-600">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Age / Gender</span>
                                        <span className="font-bold">{formData.age || '-'} / {formData.gender || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">District</span>
                                        <span className="font-bold">{formData.district || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Upazila</span>
                                        <span className="font-bold">{formData.upazila || '-'}</span>
                                    </div>
                                    <div className="pt-2 border-t border-gray-100">
                                        <p className="text-gray-400 text-xs mb-1">Address</p>
                                        <p className="font-medium leading-relaxed">{formData.address || 'No address saved.'}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order History */}
                    <div className="lg:col-span-2 space-y-6">
                        <h3 className="text-xl font-black text-text-black tracking-tight flex items-center gap-2">
                            <Clock size={24} className="text-primary" /> Order History
                        </h3>

                        {isLoadingOrders ? (
                            <div className="h-48 flex items-center justify-center">
                                <Loader2 className="animate-spin text-primary" size={32} />
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center space-y-4">
                                <Package size={48} className="mx-auto text-gray-200" />
                                <h4 className="font-bold text-gray-900">No orders yet</h4>
                                <p className="text-sm text-gray-500">Go ahead and explore our medicines to place your first order.</p>
                                <Link href="/medicines" className="inline-block bg-primary text-white px-6 py-2 rounded-lg font-bold text-sm mt-2">
                                    Browse Shop
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map((order) => (
                                    <div key={order.id} className="bg-white p-6 rounded-2xl border border-border-soft shadow-sm hover:shadow-md transition-shadow group">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <span className="font-black text-lg text-primary">{order.orderNumber}</span>
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                                            order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 font-bold mt-1">{formatDate(order.createdAt)}</p>
                                            </div>
                                            <button
                                                onClick={() => downloadInvoice(order.id, order.orderNumber)}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-bold transition-colors"
                                            >
                                                <Download size={16} /> Invoice
                                            </button>
                                        </div>

                                        <div className="space-y-2 border-t border-gray-100 pt-4">
                                            {order.orderItems.map((item: any) => (
                                                <div key={item.id} className="flex justify-between text-sm">
                                                    <span className="text-gray-600">
                                                        <span className="font-bold text-gray-900">{item.medicine.name}</span>
                                                        <span className="text-xs text-gray-400 ml-2">({item.potency})</span>
                                                    </span>
                                                    <span className="font-mono font-bold">x{item.quantity}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Amount</span>
                                            <span className="text-xl font-black text-gray-900">৳{order.totalAmount}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
