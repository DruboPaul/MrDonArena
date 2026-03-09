'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Package,
    Clock,
    CheckCircle2,
    Truck,
    ArrowRight,
    TrendingUp,
    AlertCircle,
    CalendarCheck
} from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import DoctorLayout from '@/components/layout/DoctorLayout';
import AppointmentModal from '@/components/common/AppointmentModal';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function DoctorDashboard() {
    const { t } = useTranslation();
    const { user } = useAuthStore();
    const [stats, setStats] = useState<any>(null);
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [ordersRes] = await Promise.all([
                api.get('/orders/my-orders', { params: { limit: 5 } })
            ]);
            setRecentOrders(ordersRes.data.orders);

            // Mock stats for now as we don't have a specific endpoint for doctor stats yet
            setStats({
                totalOrders: ordersRes.data.pagination.total || 0,
                pendingOrders: ordersRes.data.orders.filter((o: any) => o.status === 'Pending').length,
                deliveredOrders: ordersRes.data.orders.filter((o: any) => o.status === 'Delivered').length,
            });
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const statCards = [
        { label: 'Total Orders', value: stats?.totalOrders || 0, icon: Package, color: 'bg-blue-500' },
        { label: 'Pending', value: stats?.pendingOrders || 0, icon: Clock, color: 'bg-amber-500' },
        { label: 'Delivered', value: stats?.deliveredOrders || 0, icon: CheckCircle2, color: 'bg-green-600' },
    ];

    return (
        <DoctorLayout>
            <div className="space-y-8">
                {/* Welcome Panel */}
                <div className="bg-primary rounded-custom p-8 text-white relative overflow-hidden">
                    <div className="relative z-10 max-w-2xl">
                        <h1 className="text-3xl font-black mb-2 tracking-tighter">
                            {t('doctor.welcome')}, {user?.name}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            {user?.expertise && (
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/10">
                                    {user.expertise}
                                </span>
                            )}
                            {user?.qualifications && (
                                <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-white/80 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-white/5">
                                    {user.qualifications}
                                </span>
                            )}
                        </div>
                        <p className="text-primary-foreground/80 mb-6 text-sm font-medium">
                            Manage your medicine orders and track deliveries from one centralized national distribution platform.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link
                                href="/doctor/medicines"
                                className="bg-white text-primary px-6 py-2.5 rounded-md font-bold text-sm hover:bg-offwhite transition-all shadow-sm"
                            >
                                New Order
                            </Link>
                            <Link
                                href="/doctor/orders"
                                className="bg-primary-hover border border-white/20 text-white px-6 py-2.5 rounded-md font-bold text-sm hover:bg-white/10 transition-all"
                            >
                                Order History
                            </Link>
                        </div>
                    </div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 right-12 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {statCards.map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-custom border border-border-soft flex items-center justify-between shadow-sm">
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                                <p className="text-2xl font-bold text-text-black">{stat.value}</p>
                            </div>
                            <div className={cn("p-3 rounded-lg text-white", stat.color)}>
                                <stat.icon size={24} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Recent Activity Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Orders Table */}
                    <div className="bg-white rounded-custom border border-border-soft overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-border-soft flex items-center justify-between">
                            <h3 className="font-bold text-text-black">Recent Orders</h3>
                            <Link href="/doctor/orders" className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                                View All <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            {recentOrders.length > 0 ? (
                                <table className="w-full text-left">
                                    <thead className="bg-offwhite text-gray-600 text-[10px] uppercase font-bold tracking-wider">
                                        <tr>
                                            <th className="px-6 py-3">Order ID</th>
                                            <th className="px-6 py-3">Date</th>
                                            <th className="px-6 py-3">Amount</th>
                                            <th className="px-6 py-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-soft">
                                        {recentOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-offwhite/50 transition-colors">
                                                <td className="px-6 py-4 text-xs font-bold text-primary">{order.orderNumber.split('-')[1]}</td>
                                                <td className="px-6 py-4 text-xs text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 text-xs font-bold">৳{order.totalAmount}</td>
                                                <td className="px-6 py-4">
                                                    <span className={cn(
                                                        "px-2 py-1 rounded-full text-[10px] font-bold",
                                                        order.status === 'Pending' ? "bg-amber-100 text-amber-600" :
                                                            order.status === 'Delivered' ? "bg-green-100 text-green-600" :
                                                                "bg-blue-100 text-blue-600"
                                                    )}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="p-12 text-center text-gray-400">
                                    <Package size={48} className="mx-auto mb-2 opacity-10" />
                                    <p className="text-sm italic">No recent orders found</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact & Support Panel */}
                    <div className="bg-white rounded-custom border border-border-soft p-6 shadow-sm flex flex-col">
                        <h3 className="font-bold text-text-black mb-6">Support & Information</h3>
                        <div className="space-y-6 flex-1">
                            <div className="flex gap-4">
                                <div className="p-3 bg-green-50 text-green-600 rounded-lg h-fit">
                                    <TrendingUp size={24} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-text-black">Quality Assurance</h4>
                                    <p className="text-xs text-gray-500 mt-1">
                                        We ensure only 50 millicimal (৫০ সহস্রতমিক) medicines are distributed.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg h-fit">
                                    <AlertCircle size={24} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-text-black">Urgent Contact</h4>
                                    <p className="text-xs text-gray-500 mt-1">
                                        For any queries or urgent contact, reach us at:
                                    </p>
                                    <div className="mt-2 space-y-2">
                                        <a
                                            href="https://wa.me/8801883333660"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-black text-primary hover:text-emerald-600 transition-colors flex items-center gap-2"
                                        >
                                            01883 333 660 <span className="text-emerald-500 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Whatsapp</span>
                                        </a>
                                        <a
                                            href="https://wa.me/8801781707977"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-black text-primary hover:text-emerald-600 transition-colors flex items-center gap-2"
                                        >
                                            01781 707 977 <span className="text-emerald-500 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Whatsapp</span>
                                        </a>
                                        <p className="text-[10px] font-bold text-gray-600">Mobile: 01715241660</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-6">
                            <button className="bg-offwhite border border-border-soft hover:bg-white hover:shadow-md py-2.5 rounded-md text-xs font-bold text-gray-600 transition-all flex items-center justify-center gap-2">
                                Live Messaging
                            </button>
                            <button
                                onClick={() => setIsAppointmentModalOpen(true)}
                                className="bg-primary text-white py-2.5 rounded-md text-xs font-black uppercase tracking-widest hover:bg-primary-hover transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
                            >
                                <CalendarCheck size={14} />
                                Book
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <AppointmentModal
                isOpen={isAppointmentModalOpen}
                onClose={() => setIsAppointmentModalOpen(false)}
            />
        </DoctorLayout>
    );
}
