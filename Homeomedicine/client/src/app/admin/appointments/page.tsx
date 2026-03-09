'use client';

import { useEffect, useState } from 'react';
import {
    CalendarCheck,
    Search,
    Filter,
    Phone,
    MessageSquare,
    Clock,
    CheckCircle2,
    XCircle,
    Trash2,
    StickyNote,
    User,
    ChevronLeft,
    ChevronRight,
    Loader2
} from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export default function AppointmentManagement() {
    const [appointments, setAppointments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        fetchAppointments();
    }, [pagination.page, statusFilter]);

    const fetchAppointments = async () => {
        setIsLoading(true);
        try {
            const params = {
                page: pagination.page,
                status: statusFilter === 'All' ? undefined : statusFilter,
                limit: 10
            };
            const res = await api.get('/appointments', { params });
            setAppointments(res.data.appointments);
            setPagination(prev => ({
                ...prev,
                total: res.data.pagination.total,
                pages: res.data.pagination.pages
            }));
        } catch (error) {
            toast.error('Failed to load appointments');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateStatus = async (id: string, newStatus: string, adminNotes?: string) => {
        setIsUpdating(true);
        try {
            await api.put(`/appointments/${id}`, { status: newStatus, adminNotes });
            toast.success(`Appointment ${newStatus}`);
            fetchAppointments();
            if (selectedAppointment?.id === id) {
                setSelectedAppointment(null);
            }
        } catch (error) {
            toast.error('Update failed');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this appointment?')) return;
        try {
            await api.delete(`/appointments/${id}`);
            toast.success('Deleted');
            fetchAppointments();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    const statusColors: any = {
        Pending: 'bg-amber-100 text-amber-600 border-amber-200',
        Confirmed: 'bg-blue-100 text-blue-600 border-blue-200',
        Completed: 'bg-green-100 text-green-600 border-green-200',
        Cancelled: 'bg-red-100 text-red-600 border-red-200'
    };

    const filteredAppointments = appointments.filter(a =>
        a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.patientPhone.includes(searchTerm)
    );

    return (
        <AdminLayout>
            <div className="space-y-8 h-full flex flex-col">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Patient Appointments</h1>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Manage consultation requests</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search patient or phone..."
                                className="bg-white border border-border-soft pl-10 pr-4 py-2.5 rounded-xl text-xs focus:ring-2 focus:ring-primary/10 w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="bg-white border border-border-soft px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="animate-spin text-primary" size={48} />
                    </div>
                ) : (
                    <div className="bg-white rounded-[32px] border border-border-soft shadow-xl shadow-gray-200/50 overflow-hidden flex flex-col flex-1">
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                                    <tr>
                                        <th className="px-8 py-5">Patient Details</th>
                                        <th className="px-8 py-5">Symptoms</th>
                                        <th className="px-8 py-5">Method</th>
                                        <th className="px-8 py-5">Status</th>
                                        <th className="px-8 py-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredAppointments.length > 0 ? filteredAppointments.map((app) => (
                                        <tr key={app.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-offwhite rounded-full flex items-center justify-center text-primary font-black border border-border-soft">
                                                        {app.patientName[0]}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-gray-900">{app.patientName}</p>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{app.patientGender}</span>
                                                            <span className="w-1 h-1 bg-gray-200 rounded-full" />
                                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{app.patientAge} Years</span>
                                                        </div>
                                                        <p className="text-[10px] font-bold text-primary mt-1">{app.patientPhone}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 max-w-xs">
                                                <p className="text-xs text-gray-600 line-clamp-2 italic leading-relaxed">
                                                    "{app.symptoms || 'No description provided'}"
                                                </p>
                                                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                                                    <Clock size={10} />
                                                    {new Date(app.createdAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className={cn(
                                                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm",
                                                    app.preferredMethod === 'WhatsApp' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-blue-50 text-blue-600 border-blue-100"
                                                )}>
                                                    {app.preferredMethod === 'WhatsApp' ? <MessageSquare size={12} /> : <Phone size={12} />}
                                                    {app.preferredMethod}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={cn(
                                                    "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                                    statusColors[app.status]
                                                )}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setSelectedAppointment(app)}
                                                        className="p-2 text-gray-400 hover:text-primary transition-colors"
                                                        title="Manage"
                                                    >
                                                        <StickyNote size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(app.id)}
                                                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={5} className="py-20 text-center">
                                                <CalendarCheck size={48} className="mx-auto mb-4 opacity-5 text-gray-600" />
                                                <p className="text-sm font-bold text-gray-400">No appointments found</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                                Total: {pagination.total} Requests
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    disabled={pagination.page === 1}
                                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                    className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="text-xs font-black text-gray-600 px-4">Page {pagination.page} of {pagination.pages}</span>
                                <button
                                    disabled={pagination.page === pagination.pages}
                                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                    className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Appointment Detail Modal */}
            {selectedAppointment && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-primary/10 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden border-4 border-primary/5">
                        <div className="p-8 border-b-2 border-gray-50 flex items-center justify-between bg-gray-50/50">
                            <div>
                                <h3 className="text-xl font-black text-gray-900 tracking-tighter">Manage Appointment</h3>
                                <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1">Patient: {selectedAppointment.patientName}</p>
                            </div>
                            <button onClick={() => setSelectedAppointment(null)} className="p-2 text-gray-400 hover:text-gray-900">
                                <XCircle size={24} />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Update Status</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {['Confirmed', 'Completed', 'Cancelled', 'Pending'].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => handleUpdateStatus(selectedAppointment.id, s)}
                                            className={cn(
                                                "py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all",
                                                selectedAppointment.status === s
                                                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                                    : "bg-white text-gray-400 border-gray-100 hover:bg-gray-50"
                                            )}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-offwhite rounded-2xl space-y-2">
                                    <div className="flex items-center gap-2 text-primary">
                                        <MessageSquare size={14} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Consult via WhatsApp</span>
                                    </div>
                                    <a
                                        href={`https://wa.me/${selectedAppointment.patientPhone.replace(/[^0-9]/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block text-xs font-bold text-emerald-600 underline"
                                    >
                                        Click to Chat: {selectedAppointment.patientPhone}
                                    </a>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedAppointment(null)}
                                className="w-full bg-gray-900 text-white py-4 rounded-[20px] text-xs font-black uppercase tracking-[0.2em] hover:bg-black transition-all"
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
