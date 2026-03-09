'use client';

import { useState, useEffect } from 'react';
import {
    ShoppingBag,
    Download,
    ChevronDown,
    CheckCircle2,
    Loader2,
    Package,
    X,
    Eye,
    User,
    Phone,
    MapPin,
    Truck,
    Mail,
    FileText,
    RefreshCw
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export default function AdminOrders() {
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [previewOrderId, setPreviewOrderId] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
        fetchOrders();
    }, [statusFilter]);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const { data } = await api.get('/admin/orders', { params: { status: statusFilter !== 'All' ? statusFilter : undefined } });
            setOrders(data.orders);
        } catch (error) {
            toast.error('Failed to load orders');
        } finally {
            setIsLoading(false);
        }
    };

    const updateOrderStatus = async (orderId: string, status: string) => {
        try {
            await api.patch(`/admin/orders/${orderId}/status`, { status });
            toast.success(`Order status → ${status}`);
            fetchOrders();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleDownloadPDF = async (orderId: string, orderNumber: string) => {
        setDownloadingId(orderId);
        try {
            const response = await api.get(`/orders/${orderId}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${orderNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Invoice downloaded');
        } catch {
            toast.error('Failed to download PDF');
        } finally {
            setDownloadingId(null);
        }
    };

    const handlePreviewPDF = async (orderId: string) => {
        setPreviewOrderId(orderId);
        try {
            const response = await api.get(`/orders/${orderId}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            setPreviewUrl(url);
        } catch {
            toast.error('Failed to preview PDF');
            setPreviewOrderId(null);
        }
    };

    const closePreview = () => {
        setPreviewOrderId(null);
        if (previewUrl) {
            window.URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
    };

    const statusColors: any = {
        'Pending': 'bg-amber-100 text-amber-600 border-amber-200',
        'Processing': 'bg-blue-100 text-blue-600 border-blue-200',
        'Shipped': 'bg-indigo-100 text-indigo-600 border-indigo-200',
        'Delivered': 'bg-green-100 text-green-600 border-green-200',
        'Cancelled': 'bg-red-100 text-red-600 border-red-200',
    };

    const statusIcons: any = {
        'Pending': '⏳',
        'Processing': '⚙️',
        'Shipped': '🚚',
        'Delivered': '✅',
        'Cancelled': '❌',
    };

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-text-black tracking-tight">Order Processing</h1>
                        <p className="text-sm font-medium text-gray-500 mt-1">
                            {orders.length} order{orders.length !== 1 ? 's' : ''} • Manage distribution fulfillment
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchOrders}
                            className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all border border-border-soft"
                        >
                            <RefreshCw size={18} />
                        </button>
                        <div className="flex bg-white p-1 rounded-xl border border-border-soft shadow-sm">
                            {['All', 'Pending', 'Processing', 'Shipped', 'Delivered'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={cn(
                                        "px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
                                        statusFilter === status ? "bg-primary text-white shadow-md shadow-primary/20" : "text-gray-400 hover:text-primary"
                                    )}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden min-h-[500px]">
                    {isLoading ? (
                        <div className="h-96 flex flex-col items-center justify-center text-primary gap-4">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-xs font-black uppercase tracking-widest text-gray-400">Fetching Orders...</p>
                        </div>
                    ) : orders.length > 0 ? (
                        <div className="divide-y divide-border-soft">
                            {orders.map((order) => (
                                <div key={order.id} className="hover:bg-offwhite/30 transition-colors">
                                    {/* Main Row */}
                                    <div className="px-8 py-5 flex items-center gap-6 cursor-pointer" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                                        <Package className="text-gray-300 flex-shrink-0" size={18} />

                                        {/* Order # and Date */}
                                        <div className="min-w-[160px]">
                                            <p className="font-bold text-text-black">{order.orderNumber}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">
                                                {new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>

                                        {/* Customer */}
                                        <div className="flex-1 min-w-[120px]">
                                            <p className="font-bold text-text-black leading-none">{order.fullName}</p>
                                            <p className="text-[10px] text-gray-400 font-bold mt-1">{order.phone}</p>
                                        </div>

                                        {/* Location */}
                                        <div className="hidden lg:block min-w-[120px]">
                                            <p className="text-xs font-bold text-primary">{order.district}</p>
                                            <p className="text-[10px] text-gray-400 font-bold">{order.upazila}</p>
                                        </div>

                                        {/* Value */}
                                        <div className="text-right min-w-[80px]">
                                            <p className="font-black text-text-black">৳{order.totalAmount}</p>
                                            <p className="text-[10px] text-gray-400 font-bold">{order.orderItems?.length || 0} items</p>
                                        </div>

                                        {/* Status Dropdown */}
                                        <div className="relative inline-block group/status" onClick={(e) => e.stopPropagation()}>
                                            <span className={cn(
                                                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 cursor-pointer",
                                                statusColors[order.status]
                                            )}>
                                                {statusIcons[order.status]} {order.status}
                                                <ChevronDown size={12} />
                                            </span>

                                            <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-border-soft rounded-xl shadow-2xl opacity-0 invisible group-hover/status:opacity-100 group-hover/status:visible transition-all z-20 p-2">
                                                {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                                                    <button
                                                        key={s}
                                                        onClick={() => updateOrderStatus(order.id, s)}
                                                        className="w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest hover:bg-offwhite rounded-lg transition-colors flex items-center justify-between"
                                                    >
                                                        <span>{statusIcons[s]} {s}</span>
                                                        {order.status === s && <CheckCircle2 size={12} className="text-primary" />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={() => handlePreviewPDF(order.id)}
                                                className="p-2 text-gray-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                                                title="Preview Invoice"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDownloadPDF(order.id, order.orderNumber)}
                                                disabled={downloadingId === order.id}
                                                className="p-2 text-gray-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all disabled:opacity-50"
                                                title="Download Invoice"
                                            >
                                                {downloadingId === order.id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                                            </button>
                                        </div>

                                        <ChevronDown size={16} className={cn(
                                            "text-gray-300 transition-transform",
                                            expandedOrder === order.id && "rotate-180"
                                        )} />
                                    </div>

                                    {/* Expanded Detail */}
                                    {expandedOrder === order.id && (
                                        <div className="px-8 pb-6 animate-in slide-in-from-top-2 duration-200">
                                            <div className="bg-offwhite rounded-2xl p-6 border border-border-soft">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    {/* Customer Info */}
                                                    <div className="space-y-3">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer Details</p>
                                                        <div className="space-y-2">
                                                            <p className="flex items-center gap-2 text-sm font-bold text-text-black">
                                                                <User size={14} className="text-gray-400" /> {order.fullName}
                                                            </p>
                                                            <p className="flex items-center gap-2 text-sm font-bold text-text-black">
                                                                <Phone size={14} className="text-gray-400" /> {order.phone}
                                                            </p>
                                                            {order.user?.email && (
                                                                <p className="flex items-center gap-2 text-sm font-bold text-text-black">
                                                                    <Mail size={14} className="text-gray-400" /> {order.user.email}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Shipping */}
                                                    <div className="space-y-3">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Shipping</p>
                                                        <div className="space-y-2">
                                                            <p className="flex items-center gap-2 text-sm font-bold text-text-black">
                                                                <MapPin size={14} className="text-gray-400" /> {order.fullAddress}
                                                            </p>
                                                            <p className="text-xs font-bold text-gray-500 ml-5">
                                                                {order.district}, {order.upazila} {order.postalCode ? `- ${order.postalCode}` : ''}
                                                            </p>
                                                            <p className="flex items-center gap-2 text-sm font-bold text-primary">
                                                                <Truck size={14} className="text-primary" /> {order.deliveryMethod || 'Not specified'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Items */}
                                                    <div className="space-y-3">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                            Items ({order.orderItems?.length || 0})
                                                        </p>
                                                        <div className="space-y-1 max-h-[200px] overflow-y-auto custom-scrollbar">
                                                            {order.orderItems?.map((item: any, idx: number) => (
                                                                <div key={idx} className="flex justify-between text-xs font-bold text-text-black py-1 border-b border-gray-100 last:border-0">
                                                                    <span>{item.medicine?.name || 'Unknown'} <span className="text-primary">{item.potency}</span></span>
                                                                    <span className="text-gray-500">x{item.quantity}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Quick Actions */}
                                                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border-soft">
                                                    <button
                                                        onClick={() => handlePreviewPDF(order.id)}
                                                        className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-black hover:bg-blue-100 transition-all border border-blue-100"
                                                    >
                                                        <Eye size={14} /> Preview Invoice
                                                    </button>
                                                    <button
                                                        onClick={() => handleDownloadPDF(order.id, order.orderNumber)}
                                                        disabled={downloadingId === order.id}
                                                        className="flex items-center gap-2 bg-primary/5 text-primary px-4 py-2 rounded-xl text-xs font-black hover:bg-primary/10 transition-all border border-primary/10 disabled:opacity-50"
                                                    >
                                                        {downloadingId === order.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                                        Download PDF
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-96 flex flex-col items-center justify-center text-gray-300 gap-4">
                            <ShoppingBag size={48} className="opacity-10" />
                            <p className="text-sm italic">No orders found for this filter</p>
                        </div>
                    )}
                </div>
            </div>

            {/* PDF Preview Modal */}
            {previewOrderId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={closePreview}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-8 py-4 border-b border-border-soft bg-offwhite">
                            <div className="flex items-center gap-3">
                                <FileText size={20} className="text-primary" />
                                <h3 className="font-black text-text-black">Invoice Preview</h3>
                            </div>
                            <button onClick={closePreview} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 p-2">
                            {previewUrl ? (
                                <iframe src={previewUrl} className="w-full h-full rounded-xl border-0" />
                            ) : (
                                <div className="h-full flex items-center justify-center">
                                    <Loader2 className="animate-spin text-primary" size={32} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
