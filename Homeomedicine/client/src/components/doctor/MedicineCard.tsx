'use client';

import { useTranslation } from 'react-i18next';
import { Plus, ShoppingCart, Info, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface PotencyPrice {
    potency: string;
    price: number;
}

interface MedicineProps {
    id: string;
    name: string;
    nameBangla?: string;
    potencyPricing: PotencyPrice[];
    isFocused?: boolean;
    onToggleFocus?: () => void;
}

export function MedicineCard({ id, name, nameBangla, potencyPricing, isFocused, onToggleFocus }: MedicineProps) {
    const { addItem, removeItem, items, pricingRanges } = useCartStore();
    const [selectedDram, setSelectedDram] = useState("1/4 Dram");

    // Helper to check if a specific potency is selected/added
    const isAdded = (potency: string) => !!items.find(item => item.medicineId === id && item.potency === potency);

    // Get display price for a potency (based on selected dram)
    const getDisplayPrice = (potency: string, defaultPrice: number) => {
        const potencyNum = parseInt(potency.replace('M/', '')) || 0;
        const range = pricingRanges.find(r => potencyNum >= r.potencyStart && potencyNum <= r.potencyEnd);

        if (!range) return defaultPrice;

        switch (selectedDram) {
            case "1/4 Dram": return range.quarterPrice;
            case "1/2 Dram": return range.halfPrice;
            case "2/3 Dram": return range.halfPrice + 5; // As per store logic approximation or need precise logic from store if available
            // actually store logic says: if (dram === "2/3 Dram") price = range.halfPrice + 5;
            case "1 Dram": return range.onePrice;
            default: return range.quarterPrice;
        }
    };

    const dramOptions = ["1/4 Dram", "1/2 Dram", "2/3 Dram", "1 Dram"];

    return (
        <div className={cn(
            "bg-white rounded-3xl border border-gray-100 p-8 shadow-xl shadow-gray-100/50 flex flex-col h-full relative overflow-hidden",
            isFocused && "ring-4 ring-primary/5"
        )}>
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 p-32 bg-primary/3 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="relative z-10 mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-4xl font-black text-gray-900 tracking-tighter mb-2">{name}</h3>
                        {nameBangla && <p className="text-xl text-primary font-bold">{nameBangla}</p>}
                    </div>
                    <div className="p-3 bg-gray-50 rounded-2xl text-gray-400">
                        <Info size={24} />
                    </div>
                </div>
            </div>

            {/* Dram Selection - Top Controls */}
            <div className="relative z-10 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 block">
                    Select Dram Size (Applied to selection)
                </label>
                <div className="flex flex-wrap gap-2">
                    {dramOptions.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => setSelectedDram(opt)}
                            className={cn(
                                "flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2",
                                selectedDram === opt
                                    ? "bg-white border-primary text-primary shadow-lg shadow-primary/10 scale-105 z-10"
                                    : "bg-transparent border-transparent text-gray-400 hover:bg-white hover:text-gray-600"
                            )}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {/* Potency Grid */}
            <div className="mt-auto relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Select Potency to Add
                    </span>
                </div>

                <div className={cn(
                    "grid gap-3 transition-all duration-300",
                    isFocused ? "grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10" : "grid-cols-4 sm:grid-cols-5"
                )}>
                    {potencyPricing
                        .filter(p => {
                            const potencyNum = parseInt(p.potency.replace('M/', '')) || 0;
                            const { pricingRanges } = useCartStore.getState();
                            return pricingRanges.some(r => potencyNum >= r.potencyStart && potencyNum <= r.potencyEnd);
                        })
                        .sort((a, b) => {
                            const numA = parseInt(a.potency.replace('M/', ''));
                            const numB = parseInt(b.potency.replace('M/', ''));
                            return numA - numB;
                        })
                        .map((p) => {
                            const added = isAdded(p.potency);
                            const displayPrice = getDisplayPrice(p.potency, p.price);

                            return (
                                <button
                                    key={p.potency}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (added) {
                                            removeItem(id, p.potency);
                                        } else {
                                            addItem({
                                                medicineId: id,
                                                name: name,
                                                nameBangla: nameBangla,
                                                potency: p.potency,
                                                quantity: 1,
                                                dram: selectedDram // Use selected dram
                                            });
                                            toast.success(`Added ${name} ${p.potency} (${selectedDram})`);
                                        }
                                    }}
                                    className={cn(
                                        "flex flex-col items-center justify-center p-3 rounded-2xl transition-all border-2 relative overflow-hidden group/btn min-h-[70px]",
                                        added
                                            ? "bg-primary border-primary text-white shadow-xl shadow-primary/30 scale-105 z-10"
                                            : "bg-gray-50 border-transparent hover:bg-white hover:border-primary/20 text-gray-900 hover:text-primary hover:shadow-lg"
                                    )}
                                >
                                    <span className={cn(
                                        "text-sm font-black uppercase tracking-tighter",
                                        added ? "text-white" : "text-gray-900 group-hover/btn:text-primary"
                                    )}>
                                        {p.potency}
                                    </span>
                                    <span className={cn(
                                        "text-[10px] font-bold mt-1",
                                        added ? "text-white/80" : "text-gray-400 group-hover/btn:text-primary/60"
                                    )}>
                                        ৳{displayPrice}
                                    </span>
                                </button>
                            );
                        })}
                </div>
            </div>
        </div>
    );
}
