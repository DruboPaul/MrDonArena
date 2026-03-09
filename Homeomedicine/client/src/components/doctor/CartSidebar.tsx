'use client';

import { useTranslation } from 'react-i18next';
import { ShoppingBag, X, Plus, Minus, Send, Trash2, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CartSidebar({ onViewSelection }: { onViewSelection?: () => void }) {
    const { t } = useTranslation();
    const router = useRouter();
    const { items, total, removeItem, updateQuantity, updateDram, clearCart } = useCartStore();

    // The CartSidebar is now acting as the "Selection Dashboard"
    // On the medicines page, it should feel like a part of the dashboard.

    return (
        <div className="h-full flex flex-col bg-white">
            <div className="p-6 border-b border-border-soft flex items-center justify-between bg-primary text-white">
                <div className="flex items-center gap-2">
                    <LayoutDashboard size={20} />
                    <h3 className="font-black uppercase tracking-widest text-sm">Selection Dashboard</h3>
                </div>
                <div className="flex items-center gap-3">
                    {items.length > 0 && (
                        <button
                            onClick={onViewSelection}
                            className="bg-white/20 hover:bg-white/30 text-white text-[10px] font-black px-3 py-1 rounded-lg transition-all flex items-center gap-1"
                        >
                            <LayoutDashboard size={12} />
                            VIEW
                        </button>
                    )}
                    {items.length > 0 && (
                        <span className="bg-white text-primary text-[10px] font-black px-2 py-0.5 rounded-full">
                            {items.length} ITEMS
                        </span>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-4 opacity-50">
                        <ShoppingBag size={64} strokeWidth={1} />
                        <div className="text-center">
                            <p className="text-sm font-black uppercase tracking-widest">Dashboard Empty</p>
                            <p className="text-[10px] uppercase tracking-wider mt-1">Select medicines to begin</p>
                        </div>
                    </div>
                ) : (
                    items.map((item) => (
                        <div
                            key={`${item.medicineId}-${item.potency}`}
                            className="bg-offwhite rounded-2xl p-4 border border-border-soft group"
                        >
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black text-text-black truncate">{item.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                            {item.potency}
                                        </span>
                                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                                            {item.dram}
                                        </span>
                                        <span className="text-[10px] font-black text-gray-400">
                                            ৳{item.price}
                                        </span>
                                    </div>

                                    {/* Dram Selector in Sidebar */}
                                    <div className="grid grid-cols-4 gap-1 mt-3">
                                        {["1/4 Dram", "1/2 Dram", "2/3 Dram", "1 Dram"].map(d => (
                                            <button
                                                key={d}
                                                onClick={() => updateDram(item.medicineId, item.potency, d)}
                                                className={cn(
                                                    "py-1 rounded-md text-[8px] font-black uppercase tracking-tighter border transition-all",
                                                    item.dram === d
                                                        ? "bg-primary border-primary text-white"
                                                        : "bg-white border-border-soft text-gray-400 hover:border-primary/10"
                                                )}
                                            >
                                                {d.split(' ')[0]}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeItem(item.medicineId, item.potency)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                    title="Remove from selection"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="mt-4 flex items-center justify-between">
                                <div className="flex items-center gap-3 bg-white rounded-xl p-1 border border-border-soft">
                                    <button
                                        onClick={() => updateQuantity(item.medicineId, item.potency, item.quantity - 1)}
                                        className="w-7 h-7 flex items-center justify-center hover:bg-offwhite hover:text-primary rounded-lg transition-all group/btn"
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.medicineId, item.potency, item.quantity + 1)}
                                        className="w-7 h-7 flex items-center justify-center hover:bg-offwhite hover:text-primary rounded-lg transition-all group/btn"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <p className="text-xs font-black text-text-black">
                                    ৳{item.price * item.quantity}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-6 border-t border-border-soft bg-offwhite space-y-4">
                <div className="flex justify-between items-end">
                    <span className="text-xs font-black uppercase tracking-widest text-gray-400">Total Estimation</span>
                    <span className="text-2xl font-black text-primary tracking-tighter">৳{total}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={clearCart}
                        disabled={items.length === 0}
                        className="flex-1 border-2 border-border-soft text-gray-400 bg-white hover:border-red-200 hover:text-red-500 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30 disabled:scale-100 active:scale-95 flex items-center justify-center gap-2"
                    >
                        <Trash2 size={14} />
                        Clear All
                    </button>
                    <button
                        onClick={() => router.push('/checkout')}
                        disabled={items.length === 0}
                        className="flex-1 bg-primary hover:bg-primary-hover text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-30 disabled:scale-100 active:scale-95"
                    >
                        <Send size={14} />
                        Finalize
                    </button>
                </div>
            </div>
        </div>
    );
}
