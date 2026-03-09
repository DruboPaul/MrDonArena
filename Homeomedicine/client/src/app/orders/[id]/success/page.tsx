'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Home, Stethoscope, MessageCircle, Send, User, Phone, Loader2 } from 'lucide-react';
import Link from 'next/link';
import PublicLayout from '@/components/layout/PublicLayout';
import { useParams } from 'next/navigation';
import api from '@/lib/api';

export default function OrderSuccessPage() {
    const params = useParams();
    const orderId = params.id as string;
    const [order, setOrder] = useState<any>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        if (orderId) {
            api.get(`/orders/${orderId}`)
                .then(({ data }) => setOrder(data))
                .catch(() => { });
        }
    }, [orderId]);

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            const response = await api.get(`/orders/${orderId}/pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${order?.orderNumber || orderId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            // Silently fail
        } finally {
            setIsDownloading(false);
        }
    };

    const handleWhatsAppShare = () => {
        const orderNum = order?.orderNumber || orderId.slice(-12).toUpperCase();
        const msg = encodeURIComponent(
            `📦 Order Invoice — B.S. Homeopathic Centre\n` +
            `Order: ${orderNum}\n` +
            `Total: ৳${order?.totalAmount || '—'}\n` +
            `Status: Order placed successfully!\n\n` +
            `Please process my order. Thank you!`
        );
        window.open(`https://wa.me/8801883333660?text=${msg}`, '_blank');
    };

    return (
        <PublicLayout>
            <div className="min-h-[70vh] flex items-center justify-center p-6">
                <div className="max-w-xl w-full bg-white rounded-[2.5rem] border border-border-soft p-12 text-center shadow-2xl shadow-black/5 animate-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-10 ring-8 ring-green-50/50">
                        <CheckCircle2 size={56} strokeWidth={2.5} className="animate-pulse" />
                    </div>

                    <h1 className="text-4xl font-black text-text-black mb-4 tracking-tighter">Order Received!</h1>
                    <p className="text-gray-500 mb-8 font-bold max-w-sm mx-auto leading-relaxed">
                        Your order has been placed successfully. We will verify and dispatch your medicines within 24 hours.
                    </p>

                    {/* Order Details */}
                    <div className="bg-offwhite p-6 rounded-3xl border border-border-soft mb-6 space-y-3">
                        <div className="flex justify-between items-center">
                            <div className="text-left">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Order Number</p>
                                <p className="text-sm font-black text-primary font-mono mt-1">
                                    {order?.orderNumber || orderId?.toString().slice(-12).toUpperCase()}
                                </p>
                            </div>
                            {order?.totalAmount && (
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</p>
                                    <p className="text-lg font-black text-primary mt-1">৳{order.totalAmount}</p>
                                </div>
                            )}
                        </div>
                        {order && (
                            <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-200">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-white px-3 py-1 rounded-full border">
                                    <User size={12} /> {order.fullName}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-white px-3 py-1 rounded-full border">
                                    <Phone size={12} /> {order.phone}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Download & Share */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                        <button
                            onClick={handleDownloadPDF}
                            disabled={isDownloading}
                            className="flex items-center justify-center gap-2 bg-white text-gray-700 font-black py-3 rounded-xl border border-border-soft hover:bg-offwhite transition-all text-xs disabled:opacity-50"
                        >
                            {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                            Download Invoice PDF
                        </button>
                        <button
                            onClick={handleWhatsAppShare}
                            className="flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 font-black py-3 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-all text-xs"
                        >
                            <MessageCircle size={16} />
                            Share via WhatsApp
                        </button>
                    </div>

                    {/* Navigation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link
                            href="/medicines"
                            className="group flex items-center justify-center gap-2 bg-primary text-white font-black py-4 rounded-2xl hover:bg-primary-hover transition-all shadow-xl shadow-primary/20"
                        >
                            <Stethoscope size={20} />
                            Browse More
                        </Link>

                        <Link
                            href="/"
                            className="flex items-center justify-center gap-2 bg-offwhite text-gray-600 font-black py-4 rounded-2xl hover:bg-gray-100 transition-all"
                        >
                            <Home size={20} />
                            Return Home
                        </Link>
                    </div>

                    <div className="mt-10 pt-6 border-t border-border-soft space-y-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            Invoice sent to your Email & Telegram (if configured).
                        </p>
                        <p className="text-[10px] font-bold text-blue-500">
                            Login with your phone number to track your order status anytime.
                        </p>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
