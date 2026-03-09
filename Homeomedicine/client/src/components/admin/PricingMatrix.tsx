'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Tags, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PricingRange {
    id?: string;
    potencyStart: number;
    potencyEnd: number;
    quarterPrice: number;
    halfPrice: number;
    onePrice: number;
}

export default function PricingMatrix() {
    const [ranges, setRanges] = useState<PricingRange[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005/api';

    useEffect(() => {
        fetchPricing();
    }, []);

    const fetchPricing = async () => {
        try {
            const response = await fetch(`${API_URL}/dram-pricing`);
            const data = await response.json();
            setRanges(data);
        } catch (error) {
            toast.error('Failed to load pricing');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (range: PricingRange) => {
        try {
            const response = await fetch(`${API_URL}/dram-pricing`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(range)
            });
            if (response.ok) {
                toast.success('Pricing saved');
                fetchPricing();
            }
        } catch (error) {
            toast.error('Failed to save pricing');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            const response = await fetch(`${API_URL}/dram-pricing/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                toast.success('Range deleted');
                fetchPricing();
            }
        } catch (error) {
            toast.error('Failed to delete range');
        }
    };

    const addRange = () => {
        const lastRange = ranges[ranges.length - 1];
        let newStart = 1;
        let newEnd = 5;

        if (lastRange) {
            newStart = lastRange.potencyEnd + 1;
            newEnd = newStart + 4;
        }

        setRanges([...ranges, {
            potencyStart: newStart,
            potencyEnd: newEnd,
            quarterPrice: 0,
            halfPrice: 0,
            onePrice: 0
        }]);

        // Scroll to bottom
        setTimeout(() => {
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }, 100);
    };

    return (
        <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border-4 border-emerald-100">
            {/* Header Section */}
            <div className="p-8 border-b-4 border-emerald-50 bg-emerald-50/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl font-black text-emerald-900 tracking-tight flex items-center gap-3">
                        <Tags className="text-emerald-500" size={24} />
                        Medicine Pricing Matrix
                    </h2>
                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mt-1 ml-9">Global Rate Chart Management</p>
                </div>
                <button
                    onClick={addRange}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                >
                    <Plus size={20} />
                    Add Range
                </button>
            </div>

            {/* Table Section */}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b-2 border-emerald-50 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-50/30">
                            <th className="py-6 px-8 text-left">পোটেন্সি সীমা (Range)</th>
                            <th className="py-6 px-4 text-center">১/৪ ড্রাম</th>
                            <th className="py-6 px-4 text-center">১/২ ড্রাম</th>
                            <th className="py-6 px-4 text-center">১ ড্রাম</th>
                            <th className="py-6 px-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-50">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="py-12 text-center text-emerald-400 font-bold uppercase tracking-widest">
                                    <div className="flex flex-col items-center gap-2">
                                        <Loader2 className="animate-spin" size={24} />
                                        <span>Loading Rates...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            <>
                                {ranges.map((range, idx) => (
                                    <tr key={range.id || idx} className="hover:bg-emerald-50/20 transition-colors group">
                                        <td className="py-4 px-8">
                                            <div className="flex items-center gap-2 font-black text-red-600">
                                                <span>M/</span>
                                                <input
                                                    type="number"
                                                    value={range.potencyStart}
                                                    onChange={(e) => {
                                                        const newRanges = [...ranges];
                                                        newRanges[idx].potencyStart = parseInt(e.target.value);
                                                        setRanges(newRanges);
                                                    }}
                                                    className="w-12 bg-transparent text-center border-b border-transparent focus:border-red-300 focus:outline-none hover:border-red-100 transition-all"
                                                />
                                                <span>—</span>
                                                <span>M/</span>
                                                <input
                                                    type="number"
                                                    value={range.potencyEnd}
                                                    onChange={(e) => {
                                                        const newRanges = [...ranges];
                                                        newRanges[idx].potencyEnd = parseInt(e.target.value);
                                                        setRanges(newRanges);
                                                    }}
                                                    className="w-12 bg-transparent text-center border-b border-transparent focus:border-red-300 focus:outline-none hover:border-red-100 transition-all"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <div className="flex items-center justify-center gap-1 font-bold text-emerald-700">
                                                <span>৳</span>
                                                <input
                                                    type="number"
                                                    value={range.quarterPrice}
                                                    onChange={(e) => {
                                                        const newRanges = [...ranges];
                                                        newRanges[idx].quarterPrice = parseFloat(e.target.value);
                                                        setRanges(newRanges);
                                                    }}
                                                    className="w-16 bg-transparent text-center border-b border-transparent focus:border-emerald-300 focus:outline-none hover:border-emerald-100 transition-all"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <div className="flex items-center justify-center gap-1 font-bold text-emerald-700">
                                                <span>৳</span>
                                                <input
                                                    type="number"
                                                    value={range.halfPrice}
                                                    onChange={(e) => {
                                                        const newRanges = [...ranges];
                                                        newRanges[idx].halfPrice = parseFloat(e.target.value);
                                                        setRanges(newRanges);
                                                    }}
                                                    className="w-16 bg-transparent text-center border-b border-transparent focus:border-emerald-300 focus:outline-none hover:border-emerald-100 transition-all"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <div className="flex items-center justify-center gap-1 font-bold text-emerald-700">
                                                <span>৳</span>
                                                <input
                                                    type="number"
                                                    value={range.onePrice}
                                                    onChange={(e) => {
                                                        const newRanges = [...ranges];
                                                        newRanges[idx].onePrice = parseFloat(e.target.value);
                                                        setRanges(newRanges);
                                                    }}
                                                    className="w-16 bg-transparent text-center border-b border-transparent focus:border-emerald-300 focus:outline-none hover:border-emerald-100 transition-all"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleSave(range)}
                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                    title="Save Row"
                                                >
                                                    <Save size={18} />
                                                </button>
                                                {range.id && (
                                                    <button
                                                        onClick={() => handleDelete(range.id!)}
                                                        className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete Row"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {/* Add Row Button at Bottom */}
                                <tr>
                                    <td colSpan={5} className="p-4 bg-emerald-50/50">
                                        <button
                                            onClick={addRange}
                                            className="w-full py-4 border-2 border-dashed border-emerald-200 rounded-2xl text-emerald-600 font-bold flex items-center justify-center gap-2 hover:bg-emerald-100/50 hover:border-emerald-300 transition-all group"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                                                <Plus size={16} />
                                            </div>
                                            Add Next Cost Range
                                        </button>
                                    </td>
                                </tr>
                            </>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
