'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    ShoppingBag,
    FileText,
    ArrowUpRight,
    ArrowDownRight,
    Pill,
    TrendingUp,
    Package,
    Activity,
    Plus
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import OrderAnalytics from '@/components/admin/OrderAnalytics';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function AdminDashboard() {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const { data } = await api.get('/admin/dashboard');
            setDashboardData(data);
        } catch (error) {
            console.error('Admin dashboard error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const stats = [
        { label: 'Total Orders', value: dashboardData?.stats.totalOrders || 0, icon: Package, trend: '+12%', color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Total Revenue', value: `৳${dashboardData?.stats.totalRevenue || 0}`, icon: TrendingUp, trend: '+8.4%', color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Registered Doctors', value: dashboardData?.stats.totalDoctors || 0, icon: Users, trend: '+24', color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Pending Orders', value: dashboardData?.stats.pendingOrders || 0, icon: Activity, trend: 'Alert', color: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    return (
        <AdminLayout>
            <div className="space-y-10">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">System Insights</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">Performance and activity overview across Bangladesh</p>
                    </div>
                    <div className="flex gap-3">
                        <Link href="/admin/pricing" className="bg-white border border-border-soft px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-offwhite transition-all flex items-center gap-2">
                            <Activity size={18} className="text-primary" /> Manage Dram Pricing
                        </Link>
                        <Link href="/admin/medicines" className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2">
                            <Plus size={18} /> Add New Medicine
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl border border-border-soft shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn("p-3 rounded-xl", stat.bg, stat.color)}>
                                    <stat.icon size={22} />
                                </div>
                                <span className={cn(
                                    "text-[10px] font-black px-2 py-1 rounded-md",
                                    stat.trend.startsWith('+') ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"
                                )}>
                                    {stat.trend}
                                </span>
                            </div>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                            <h3 className="text-2xl font-black text-text-black mt-1">{stat.value}</h3>
                        </div>
                    ))}
                </div>

                {/* Order Analytics Section */}
                <OrderAnalytics />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Top Products Table */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-border-soft shadow-sm p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-text-black">Top Selling Medicines</h3>
                            <button className="text-sm font-bold text-primary hover:underline">Full Analytics</button>
                        </div>
                        <div className="space-y-6">
                            {dashboardData?.topMedicines.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-offwhite rounded-xl flex items-center justify-center font-bold text-gray-400 text-lg">
                                        {idx + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-text-black">{item.name || 'Unknown Medicine'}</p>
                                        <p className="text-xs text-gray-500 font-medium">Distribution Volume: {item.quantity} units</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-text-black">৳{item.quantity * 50}</p>
                                        <div className="w-24 h-1.5 bg-offwhite rounded-full mt-2 overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${(item.quantity / 500) * 100}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Activity Timeline */}
                    <div className="bg-white rounded-2xl border border-border-soft shadow-sm p-8">
                        <h3 className="text-xl font-bold text-text-black mb-8">System Activity</h3>
                        <div className="space-y-8">
                            {dashboardData?.recentLogs.map((log: any, idx: number) => (
                                <div key={idx} className="flex gap-4 relative">
                                    {idx !== dashboardData.recentLogs.length - 1 && (
                                        <div className="absolute left-[11px] top-6 w-[2px] h-full bg-border-soft" />
                                    )}
                                    <div className="w-6 h-6 rounded-full bg-offwhite border-4 border-white shadow-sm flex-shrink-0 z-10" />
                                    <div>
                                        <p className="text-xs font-bold text-text-black">{log.description}</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">
                                            {new Date(log.createdAt).toLocaleTimeString()} • {log.user?.name || 'System'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
