'use client';

import { useTranslation } from 'react-i18next';
import { CheckCircle2, Package, ArrowRight, Download, Home } from 'lucide-react';
import Link from 'next/link';
import DoctorLayout from '@/components/layout/DoctorLayout';
import { useParams } from 'next/navigation';

export default function OrderSuccessPage() {
    const { t } = useTranslation();
    const params = useParams();

    return (
        <DoctorLayout>
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="max-w-md w-full bg-white rounded-custom border border-border-soft p-12 text-center shadow-soft">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                        <CheckCircle2 size={48} />
                    </div>

                    <h1 className="text-3xl font-bold text-text-black mb-4">Order Successful!</h1>
                    <p className="text-gray-500 mb-8">
                        Your order has been placed successfully and is now being processed by our national distribution center.
                    </p>

                    <div className="space-y-4">
                        <Link
                            href="/doctor/orders"
                            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-md hover:bg-primary-hover transition-all"
                        >
                            <Package size={20} />
                            View My Orders
                        </Link>

                        <div className="grid grid-cols-2 gap-4">
                            <Link
                                href="/doctor"
                                className="flex items-center justify-center gap-2 bg-offwhite text-gray-600 font-bold py-3 rounded-md hover:bg-gray-100 transition-all text-sm"
                            >
                                <Home size={18} />
                                Dashboard
                            </Link>
                            <button className="flex items-center justify-center gap-2 bg-offwhite text-gray-600 font-bold py-3 rounded-md hover:bg-gray-100 transition-all text-sm">
                                <Download size={18} />
                                Invoice
                            </button>
                        </div>
                    </div>

                    <div className="mt-12 pt-8 border-t border-border-soft">
                        <p className="text-xs text-gray-400">
                            A confirmation message will be sent to your registered phone number shortly.
                        </p>
                    </div>
                </div>
            </div>
        </DoctorLayout>
    );
}
