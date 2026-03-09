'use client';

import AdminLayout from '@/components/layout/AdminLayout';
import PricingMatrix from '@/components/admin/PricingMatrix';
import MedicineManager from '@/components/admin/MedicineManager';

export default function AdminMedicines() {
    return (
        <AdminLayout>
            <div className="space-y-10">
                <div>
                    <h1 className="text-3xl font-black text-text-black tracking-tight">Medicine Management</h1>
                    <p className="text-sm font-medium text-gray-500 mt-1">Add medicines and manage pricing</p>
                </div>

                <div className="space-y-12">
                    {/* Pricing Matrix */}
                    <PricingMatrix />

                    {/* Medicine Directory */}
                    <MedicineManager />
                </div>
            </div>
        </AdminLayout>
    );
}
