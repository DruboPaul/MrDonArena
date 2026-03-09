import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    medicineId: string;
    name: string;
    nameBangla?: string;
    potency: string;
    price: number;
    quantity: number;
    dram: string; // e.g. "1/4 Dram", "1/2 Dram", etc.
}

interface PricingRange {
    id: string;
    potencyStart: number;
    potencyEnd: number;
    quarterPrice: number;
    halfPrice: number;
    onePrice: number;
}

interface CartState {
    items: CartItem[];
    pricingRanges: PricingRange[];
    fetchPricing: () => Promise<void>;
    addItem: (item: Omit<CartItem, 'price'> & { fixedPrice?: number }) => void;
    removeItem: (medicineId: string, potency: string) => void;
    updateQuantity: (medicineId: string, potency: string, quantity: number) => void;
    updateDram: (medicineId: string, potency: string, dram: string) => void;
    clearCart: () => void;
    total: number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            pricingRanges: [],
            total: 0,
            fetchPricing: async () => {
                try {
                    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005/api'}/dram-pricing`);
                    const data = await response.json();
                    set({ pricingRanges: data });
                } catch (error) {
                    console.error('Failed to fetch pricing ranges:', error);
                }
            },
            addItem: (newItemInfo) => {
                const { items, pricingRanges } = get();

                // Calculate dynamic price
                const potencyNum = parseInt(newItemInfo.potency.replace('M/', '')) || 0;
                const range = pricingRanges.find(r => potencyNum >= r.potencyStart && potencyNum <= r.potencyEnd);

                let price = 0;
                if (range) {
                    if (newItemInfo.dram === "1/4 Dram") price = range.quarterPrice;
                    else if (newItemInfo.dram === "1/2 Dram") price = range.halfPrice;
                    else if (newItemInfo.dram === "2/3 Dram") price = range.halfPrice + 5;
                    else if (newItemInfo.dram === "1 Dram") price = range.onePrice;
                    else price = range.quarterPrice;
                } else if (newItemInfo.fixedPrice) {
                    price = newItemInfo.fixedPrice;
                }

                const newItem = { ...newItemInfo, price };

                const existingItem = items.find(
                    (i) => i.medicineId === newItem.medicineId && i.potency === newItem.potency
                );

                let newItems;
                if (existingItem) {
                    newItems = items.map((i) =>
                        i.medicineId === newItem.medicineId && i.potency === newItem.potency
                            ? { ...i, quantity: i.quantity + newItem.quantity, price, dram: newItem.dram }
                            : i
                    );
                } else {
                    newItems = [...items, newItem as CartItem];
                }

                const total = newItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
                set({ items: newItems, total });
            },
            removeItem: (medicineId, potency) => {
                const { items } = get();
                const newItems = items.filter(
                    (i) => !(i.medicineId === medicineId && i.potency === potency)
                );
                const total = newItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
                set({ items: newItems, total });
            },
            updateQuantity: (medicineId, potency, quantity) => {
                const { items } = get();
                const newItems = items.map((i) =>
                    i.medicineId === medicineId && i.potency === potency
                        ? { ...i, quantity: Math.max(1, quantity) }
                        : i
                );
                const total = newItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
                set({ items: newItems, total });
            },
            updateDram: (medicineId, potency, dram) => {
                const { items, pricingRanges } = get();
                const potencyNum = parseInt(potency.replace('M/', '')) || 0;
                const range = pricingRanges.find(r => potencyNum >= r.potencyStart && potencyNum <= r.potencyEnd);

                let price = 0;
                if (range) {
                    if (dram === "1/4 Dram") price = range.quarterPrice;
                    else if (dram === "1/2 Dram") price = range.halfPrice;
                    else if (dram === "2/3 Dram") price = range.halfPrice + 5;
                    else if (dram === "1 Dram") price = range.onePrice;
                }

                const newItems = items.map((i) => {
                    if (i.medicineId === medicineId && i.potency === potency) {
                        return { ...i, dram, price: price || i.price };
                    }
                    return i;
                });

                const total = newItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
                set({ items: newItems, total });
            },
            clearCart: () => set({ items: [], total: 0 }),
        }),
        {
            name: 'cart-storage',
        }
    )
);
