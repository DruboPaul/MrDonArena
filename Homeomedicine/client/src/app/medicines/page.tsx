'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Search,
    Filter,
    LayoutGrid,
    List,
    Loader2,
    Stethoscope,
    Download,
    Trash2,
    ArrowLeft,
    ChevronLeft,
    X,
    FileText
} from 'lucide-react';
import api from '@/lib/api';
import PublicLayout from '@/components/layout/PublicLayout';
import { MedicineCard } from '@/components/doctor/MedicineCard';
import { CartSidebar } from '@/components/doctor/CartSidebar';
import { useCartStore } from '@/store/useCartStore';

const DRAM_OPTIONS = ["1/4 Dram", "1/2 Dram", "2/3 Dram", "1 Dram"];

export default function MedicinesPage() {
    const { t } = useTranslation();
    const [medicines, setMedicines] = useState<any[]>([]);
    const [potencyPricing, setPotencyPricing] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
    const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(null); // Changed from focusedMedicineId
    const { items, total, clearCart, fetchPricing, pricingRanges } = useCartStore();

    const filterOptions = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

    useEffect(() => {
        fetchMedicines();
        fetchPricing();
    }, []);

    const fetchMedicines = async () => {
        try {
            const [medRes, priceRes] = await Promise.all([
                api.get('/medicines', { params: { limit: 1000 } }),
                api.get('/medicines/potency-pricing')
            ]);
            setMedicines(medRes.data.medicines);
            setPotencyPricing(priceRes.data);
            if (medRes.data.medicines.length > 0) {
                setSelectedMedicineId(medRes.data.medicines[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch medicines:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        try {
            const response = await api.post('/medicines/export/selection-pdf', { items }, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'BS_Medicine_Selection.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Download failed:', error);
        }
    };

    const filteredMedicines = medicines.filter(med => {
        const matchesSearch = med.name.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = activeFilter === 'All' || med.name.startsWith(activeFilter);
        return matchesSearch && matchesFilter;
    });

    // Auto-select first medicine when filter changes
    useEffect(() => {
        if (filteredMedicines.length > 0 && !selectedMedicineId) {
            setSelectedMedicineId(filteredMedicines[0].id);
        } else if (filteredMedicines.length > 0 && !filteredMedicines.find(m => m.id === selectedMedicineId)) {
            setSelectedMedicineId(filteredMedicines[0].id);
        } else if (filteredMedicines.length === 0) {
            setSelectedMedicineId(null);
        }
    }, [activeFilter, filteredMedicines, selectedMedicineId]);

    const selectedMedicine = medicines.find(m => m.id === selectedMedicineId);

    return (
        <PublicLayout>
            <div className="flex h-[calc(100vh-80px)] overflow-hidden">
                {/* 1. Left Panel - Medicine List (Master) */}
                <div className="w-80 border-r border-border-soft flex flex-col bg-white z-10">
                    {/* Search & Filter Header (Compact) */}
                    <div className="p-4 border-b border-gray-100 flex-shrink-0 space-y-3">
                        <h2 className="text-lg font-black tracking-tight text-gray-900">Medicines</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        {/* A-Z Filter (Compact) */}
                        <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
                            {filterOptions.map((char) => (
                                <button
                                    key={char}
                                    onClick={() => setActiveFilter(char)}
                                    className={cn(
                                        "w-6 h-6 flex items-center justify-center rounded-lg text-[10px] font-black transition-all",
                                        activeFilter === char
                                            ? "bg-primary text-white shadow-md"
                                            : "bg-gray-50 text-gray-400 hover:text-primary hover:bg-primary/5"
                                    )}
                                >
                                    {char}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Scrollable List */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-10 space-y-2 opacity-50">
                                <Loader2 className="animate-spin" size={20} />
                                <span className="text-xs font-bold uppercase tracking-widest">Loading...</span>
                            </div>
                        ) : filteredMedicines.length > 0 ? (
                            filteredMedicines.map((med) => (
                                <button
                                    key={med.id}
                                    onClick={() => setSelectedMedicineId(med.id)}
                                    className={cn(
                                        "w-full text-left px-4 py-3 rounded-xl transition-all group relative",
                                        selectedMedicineId === med.id
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "hover:bg-gray-50 text-gray-600"
                                    )}
                                >
                                    <h3 className={cn(
                                        "font-bold text-sm truncate",
                                        selectedMedicineId === med.id ? "text-white" : "text-gray-900"
                                    )}>
                                        {med.name}
                                    </h3>

                                    {/* Selection Indicator on Right */}
                                    {selectedMedicineId === med.id && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <ChevronLeft className="rotate-180" size={16} />
                                        </div>
                                    )}
                                </button>
                            ))
                        ) : (
                            <div className="p-8 text-center">
                                <p className="text-xs font-bold text-gray-400">No medicines found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Center Panel - Detail View */}
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#f8f7f4] relative">
                    {/* Header for Detail View */}
                    <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                                <Stethoscope size={24} />
                            </div>
                            <div>
                                <h1 className="text-xl font-black text-gray-900 tracking-tight">Medicine Details</h1>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Potency to Add</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsViewModalOpen(true)}
                                disabled={items.length === 0}
                                className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white bg-primary border border-primary px-4 py-3 rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <LayoutGrid size={16} />
                                VIEW SELECTION
                            </button>
                            <button
                                onClick={() => setIsRatesModalOpen(true)}
                                className="text-xs font-black uppercase tracking-widest text-gray-500 border border-gray-200 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all hover:text-primary hover:border-primary/20"
                            >
                                View Rates
                            </button>
                        </div>
                    </div>

                    <div className="p-8 max-w-4xl mx-auto min-h-full flex flex-col">
                        {isLoading ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                                <Loader2 size={48} className="animate-spin mb-4" />
                                <p className="text-lg font-bold uppercase tracking-widest">Loading...</p>
                            </div>
                        ) : selectedMedicine ? (
                            <div className="flex-1">
                                <MedicineCard
                                    key={selectedMedicine.id}
                                    {...selectedMedicine}
                                    potencyPricing={potencyPricing}
                                    isFocused={true} // Always focused/expanded in detail view
                                />
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                                <LayoutGrid size={64} strokeWidth={1} className="mb-4" />
                                <p className="text-lg font-bold">Select a medicine from the list</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Right Panel - Fixed Sidebar */}
                <div className="hidden lg:block w-[400px] border-l border-border-soft bg-white h-full flex flex-col shadow-2xl z-20">
                    <div className="h-full overflow-hidden">
                        <CartSidebar onViewSelection={() => setIsViewModalOpen(true)} />
                    </div>
                </div>
            </div>

            {/* Selection Preview Modal - A4 Compact Manifest */}
            {isViewModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-5xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tighter">Selection Preview</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">A4 Manifest View</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        clearCart();
                                        setIsViewModalOpen(false);
                                    }}
                                    disabled={items.length === 0}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition-all disabled:opacity-50"
                                >
                                    <Trash2 size={14} />
                                    Clear All
                                </button>
                                <button
                                    onClick={handleDownloadPDF}
                                    disabled={items.length === 0}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Download size={14} />
                                    Download PDF
                                </button>
                                <button
                                    onClick={() => setIsViewModalOpen(false)}
                                    className="p-2.5 text-gray-400 hover:bg-gray-100 rounded-2xl transition-all"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Content - A4 Compact 4-Column Manifest */}
                        <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
                            {items.length > 0 ? (
                                <div
                                    className="mx-auto bg-white"
                                    style={{
                                        width: '210mm',
                                        minHeight: '297mm',
                                        padding: '15mm 15mm 10mm 15mm',
                                    }}
                                >
                                    {/* A4 Page Header */}
                                    <div className="text-center mb-6">
                                        <h1 className="text-lg font-black text-black tracking-tight">B.S. Homeopathic Centre</h1>
                                        <p className="text-[9px] text-gray-500">Selection Manifest</p>
                                    </div>

                                    {/* Dram Sections */}
                                    {DRAM_OPTIONS.map(dramOption => {
                                        const medicinesInDram = items
                                            .filter(item => item.dram === dramOption)
                                            .sort((a, b) => {
                                                const nameComp = a.name.localeCompare(b.name);
                                                if (nameComp !== 0) return nameComp;
                                                return parseInt(a.potency.replace('M/', '')) - parseInt(b.potency.replace('M/', ''));
                                            });

                                        if (medicinesInDram.length === 0) return null;

                                        return (
                                            <div key={dramOption} className="mb-5">
                                                {/* Dram Heading */}
                                                <div className="flex items-center gap-2.5 mb-2">
                                                    <div className="flex-1 h-px bg-gray-300" />
                                                    <h3 className="text-[9px] font-black text-black uppercase tracking-[2px] whitespace-nowrap bg-gray-100 px-3.5 py-1 rounded-full border border-gray-300">
                                                        {dramOption} Selections
                                                    </h3>
                                                    <div className="flex-1 h-px bg-gray-300" />
                                                </div>

                                                {/* 4-Column Grid - Compact A4 Rows */}
                                                <div
                                                    className="grid grid-cols-4"
                                                    style={{ gridAutoRows: '6.4mm' }}
                                                >
                                                    {medicinesInDram.map((item: any, idx: number) => (
                                                        <div
                                                            key={`${item.id}-${item.potency}-${idx}`}
                                                            className="flex items-center overflow-hidden border-b border-gray-50 px-0.5"
                                                            style={{ fontSize: '8.5pt', lineHeight: '6.4mm' }}
                                                        >
                                                            <span className="text-gray-900 truncate">{item.name}</span>
                                                            &nbsp;
                                                            <span className="font-extrabold text-black whitespace-nowrap">{item.potency}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-300">
                                    <List size={48} className="mb-4 opacity-20" />
                                    <p className="font-bold">No medicines selected</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-5 bg-gray-50 border-t border-gray-100 flex items-center justify-center">
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="px-10 py-3 bg-gray-900 text-white rounded-[20px] text-xs font-black uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl shadow-gray-200"
                            >
                                Back to Catalog
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rates Modal */}
            {isRatesModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-primary/10 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden border-4 border-emerald-100">
                        <div className="p-8 border-b-4 border-emerald-50 flex items-center justify-between bg-emerald-50/30">
                            <div>
                                <h2 className="text-2xl font-black text-emerald-900 tracking-tighter">Medicine Pricing Matrix</h2>
                                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">Global Rate Chart</p>
                            </div>
                            <button
                                onClick={() => setIsRatesModalOpen(false)}
                                className="p-3 bg-white text-emerald-600 rounded-2xl hover:bg-emerald-50 transition-all border border-emerald-100"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[70vh] no-scrollbar">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-emerald-50 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
                                        <th className="py-4 text-left">পোটেন্সি সীমা (Range)</th>
                                        <th className="py-4 text-center">১/৪ ড্রাম</th>
                                        <th className="py-4 text-center">১/২ ড্রাম</th>
                                        <th className="py-4 text-center">১ ড্রাম</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-50">
                                    {pricingRanges.sort((a, b) => a.potencyStart - b.potencyStart).map((range) => (
                                        <tr key={range.id} className="hover:bg-emerald-50/20 transition-colors">
                                            <td className="py-4 font-black text-red-600">M/{range.potencyStart} — M/{range.potencyEnd}</td>
                                            <td className="py-4 text-center font-bold text-emerald-700">৳{range.quarterPrice}</td>
                                            <td className="py-4 text-center font-bold text-emerald-700">৳{range.halfPrice}</td>
                                            <td className="py-4 text-center font-bold text-emerald-700">৳{range.onePrice}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-6 bg-emerald-50/30 border-t-2 border-emerald-50 flex justify-center">
                            <button
                                onClick={() => setIsRatesModalOpen(false)}
                                className="px-12 py-4 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-200 hover:scale-105 transition-all"
                            >
                                Close Rates
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}

// Utility to merge classes (needed since this moved out of doctor dir)
function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
