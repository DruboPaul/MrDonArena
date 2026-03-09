'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Loader2,
    Mail,
    Phone,
    MapPin,
    ShoppingBag,
    Briefcase,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Trash2
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface User {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    profession: string | null;
    district: string | null;
    upazila: string | null;
    isActive: boolean;
    createdAt: string;
    _count: { orders: number };
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1 });

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const { data } = await api.get('/admin/users', {
                params: { page, limit: 20, search: search || undefined }
            });
            setUsers(data.users);
            setPagination(data.pagination);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchUsers();
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleDeleteUser = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
        try {
            await api.delete(`/admin/users/${id}`);
            toast.success('User deleted');
            fetchUsers();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to delete user');
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    return (
        <AdminLayout>
            <div className="space-y-8 max-w-6xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">Registered Users</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">
                            All users who signed up on the platform
                            <span className="ml-2 text-primary font-bold">({pagination.total} total)</span>
                        </p>
                    </div>

                    <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-border-soft shadow-sm w-full md:w-80">
                        <Search className="text-gray-400 mr-3" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, email, phone, profession..."
                            className="bg-transparent text-sm font-medium focus:outline-none w-full"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-xs font-black uppercase tracking-widest text-gray-400">Loading Users...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-3">
                            <Users size={48} strokeWidth={1} />
                            <p className="text-sm font-bold">No users found</p>
                            {search && <p className="text-xs">Try a different search term</p>}
                        </div>
                    ) : (
                        <>
                            {/* Table Header */}
                            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-offwhite/60 border-b border-border-soft text-[10px] font-black uppercase tracking-widest text-gray-400">
                                <div className="col-span-3">User</div>
                                <div className="col-span-2">Contact</div>
                                <div className="col-span-1">Profession</div>
                                <div className="col-span-2">Location</div>
                                <div className="col-span-1">Orders</div>
                                <div className="col-span-1">Status</div>
                                <div className="col-span-1">Joined</div>
                                <div className="col-span-1">Actions</div>
                            </div>

                            {/* User Rows */}
                            <div className="divide-y divide-gray-50">
                                {users.map((user) => (
                                    <div key={user.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-4 hover:bg-offwhite/30 transition-colors items-center">
                                        {/* Name */}
                                        <div className="col-span-3 flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 leading-tight">{user.name}</p>
                                                <p className="text-[10px] text-gray-400 font-mono">{user.id.slice(0, 8)}...</p>
                                            </div>
                                        </div>

                                        {/* Contact */}
                                        <div className="col-span-2 space-y-0.5">
                                            {user.email && (
                                                <p className="text-xs text-gray-600 flex items-center gap-1">
                                                    <Mail size={10} className="text-gray-400" /> {user.email}
                                                </p>
                                            )}
                                            {user.phone && (
                                                <p className="text-xs text-gray-600 flex items-center gap-1">
                                                    <Phone size={10} className="text-gray-400" /> {user.phone}
                                                </p>
                                            )}
                                            {!user.email && !user.phone && (
                                                <p className="text-[10px] text-gray-400 italic">No contact</p>
                                            )}
                                        </div>

                                        {/* Profession */}
                                        <div className="col-span-1">
                                            {user.profession ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-[11px] font-bold">
                                                    <Briefcase size={10} /> {user.profession}
                                                </span>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 italic">Not specified</span>
                                            )}
                                        </div>

                                        {/* Location */}
                                        <div className="col-span-2">
                                            {user.district || user.upazila ? (
                                                <p className="text-xs text-gray-600 flex items-center gap-1">
                                                    <MapPin size={10} className="text-gray-400" />
                                                    {[user.upazila, user.district].filter(Boolean).join(', ')}
                                                </p>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 italic">No location</span>
                                            )}
                                        </div>

                                        {/* Orders */}
                                        <div className="col-span-1">
                                            <span className={cn(
                                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold",
                                                user._count.orders > 0
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-gray-100 text-gray-400"
                                            )}>
                                                <ShoppingBag size={10} /> {user._count.orders}
                                            </span>
                                        </div>

                                        {/* Status */}
                                        <div className="col-span-1">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                                                user.isActive
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-600"
                                            )}>
                                                {user.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        {/* Joined */}
                                        <div className="col-span-1">
                                            <p className="text-[11px] text-gray-500 flex items-center gap-1">
                                                <Calendar size={10} className="text-gray-400" />
                                                {formatDate(user.createdAt)}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="col-span-1">
                                            <button
                                                onClick={() => handleDeleteUser(user.id, user.name)}
                                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                title="Delete user"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {pagination.pages > 1 && (
                                <div className="flex items-center justify-between px-6 py-4 border-t border-border-soft bg-offwhite/30">
                                    <p className="text-xs text-gray-500 font-medium">
                                        Page {page} of {pagination.pages} ({pagination.total} users)
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            disabled={page <= 1}
                                            onClick={() => setPage(p => p - 1)}
                                            className="p-2 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-30 transition-colors"
                                        >
                                            <ChevronLeft size={14} />
                                        </button>
                                        <button
                                            disabled={page >= pagination.pages}
                                            onClick={() => setPage(p => p + 1)}
                                            className="p-2 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-30 transition-colors"
                                        >
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
