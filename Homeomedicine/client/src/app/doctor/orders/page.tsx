'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Search,
    Filter,
    Calendar,
    ChevronRight,
    Download,
    Eye,
    Package,
    Loader2
} from 'lucide-react';
import api from '@/lib/api';
import DoctorLayout from '@/components/layout/DoctorLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function OrdersPage() {
    const { t } = useTranslation();
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await api.get('/orders/my-orders');
            setOrders(data.orders);
        } catch (error) {
            toast.error('Failed to fetch orders');
        } finally {
            setIsLoading(false);
        }
    };

    const filteredOrders = orders.filter(o =>
        o.orderNumber.toLowerCase().includes(search.toLowerCase())
    );

    const handleDownloadInvoice = async (orderId: string, orderNumber: string) => {
        try {
            const response = await api.get(`/orders/${orderId}/invoice`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Invoice-${orderNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            toast.error('Failed to download invoice');
        }
    };

    return (
        <DoctorLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-text-black">{t('nav.orders')}</h1>
                        <p className="text-sm text-gray-500">Track and manage your history of medicine orders</p>
                    </div>

                    <div className="relative max-w-xs w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by order ID..."
                            className="w-full pl-9 pr-4 py-2 bg-white border border-border-soft rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-custom border border-border-soft overflow-hidden shadow-sm shadow-black/5">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={32} />
                            <p className="text-sm font-medium">Loading orders...</p>
                        </div>
                    ) : filteredOrders.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-offwhite text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Items</th>
                                        <th className="px-6 py-4">Total Amount</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-soft">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-offwhite/50 transition-colors group">
                                            <td className="px-6 py-4 text-sm font-bold text-primary">{order.orderNumber}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <Calendar size={14} className="text-gray-400" />
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {order.orderItems?.length || 0} items
                                            </td>
                                            <td className="px-6 py-4 text-sm font-bold text-text-black">
                                                ৳{order.totalAmount}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn(
                                                    "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight",
                                                    order.status === 'Pending' ? "bg-amber-100 text-amber-600" :
                                                        order.status === 'Processing' ? "bg-blue-100 text-blue-600" :
                                                            order.status === 'Shipped' ? "bg-indigo-100 text-indigo-600" :
                                                                order.status === 'Delivered' ? "bg-green-100 text-green-600" :
                                                                    "bg-red-100 text-red-600"
                                                )}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-all"
                                                        title="View Details"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDownloadInvoice(order.id, order.orderNumber)}
                                                        className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-all"
                                                        title="Download Invoice"
                                                    >
                                                        <Download size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-4">
                            <Package size={48} className="opacity-10" />
                            <p className="text-sm italic">No orders found</p>
                            <Link href="/doctor/medicines" className="text-primary text-sm font-bold hover:underline">
                                Place your first order
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </DoctorLayout>
    );
}
