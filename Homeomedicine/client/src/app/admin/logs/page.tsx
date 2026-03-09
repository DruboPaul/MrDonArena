'use client';

import { useState, useEffect } from 'react';
import {
    History,
    Search,
    Filter,
    User,
    Calendar,
    Activity,
    Terminal,
    Loader2
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export default function AdminLogs() {
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const { data } = await api.get('/admin/activity-logs');
            setLogs(data.logs);
        } catch (error) {
            toast.error('Failed to load activity logs');
        } finally {
            setIsLoading(false);
        }
    };

    const filteredLogs = logs.filter(l =>
        l.description.toLowerCase().includes(search.toLowerCase()) ||
        l.user?.name.toLowerCase().includes(search.toLowerCase()) ||
        l.action.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">Audit Trail</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">Immutable record of all system events and administrative actions</p>
                    </div>

                    <div className="relative max-w-sm w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search audit records..."
                            className="w-full pl-12 pr-4 py-3 bg-white border border-border-soft rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden min-h-[500px]">
                    {isLoading ? (
                        <div className="h-96 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-xs font-black uppercase tracking-widest text-gray-400">Loading System History...</p>
                        </div>
                    ) : filteredLogs.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-offwhite text-gray-400 text-[10px] uppercase font-black tracking-widest border-b border-border-soft">
                                    <tr>
                                        <th className="px-8 py-5">Event Detail</th>
                                        <th className="px-8 py-5">Action Type</th>
                                        <th className="px-8 py-5">By User</th>
                                        <th className="px-8 py-5">Timestamp</th>
                                        <th className="px-8 py-5">ID Ref</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-soft">
                                    {filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-offwhite/30 transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <Terminal size={16} className="text-gray-300" />
                                                    <p className="text-xs font-bold text-gray-700">{log.description}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[9px] font-black uppercase tracking-widest border border-gray-200">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 bg-offwhite rounded flex items-center justify-center text-[10px] font-bold text-gray-400">
                                                        {log.user?.name.charAt(0)}
                                                    </div>
                                                    <p className="text-xs font-bold text-text-black">{log.user?.name || 'System'}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-xs text-gray-500 font-medium">{new Date(log.createdAt).toLocaleString()}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-[10px] font-mono text-gray-400">#{log.id.slice(-8)}</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="h-96 flex flex-col items-center justify-center text-gray-300 gap-4">
                            <Activity size={48} className="opacity-10" />
                            <p className="text-sm italic">No system events recorded yet</p>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
