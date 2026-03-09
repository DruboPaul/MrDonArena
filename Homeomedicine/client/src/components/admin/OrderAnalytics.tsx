'use client';

import { useState, useEffect } from 'react';
import { Package, TrendingUp, ShoppingBag, Loader2, BarChart3 } from 'lucide-react';
import api from '@/lib/api';

interface ChartPoint {
    label: string;
    revenue: number;
    orders: number;
}

interface AnalyticsData {
    totalOrders: number;
    totalRevenue: number;
    avgOrderValue: number;
    completedOrders: number;
    cancelledOrders: number;
    chartData: ChartPoint[];
}

const PERIODS = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year', label: 'This Year' },
    { key: 'all', label: 'All Time' },
];

export default function OrderAnalytics() {
    const [period, setPeriod] = useState('month');
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, [period]);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            const { data: res } = await api.get('/admin/order-analytics', { params: { period } });
            setData(res);
        } catch (error) {
            console.error('Analytics fetch error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const maxRevenue = data ? Math.max(...data.chartData.map(d => d.revenue), 1) : 1;

    const formatCurrency = (val: number) => {
        if (val >= 100000) return `৳${(val / 1000).toFixed(0)}k`;
        if (val >= 1000) return `৳${(val / 1000).toFixed(1)}k`;
        return `৳${val}`;
    };

    return (
        <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                        <BarChart3 size={22} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Order Analytics</h3>
                        <p className="text-xs text-gray-400 font-medium">Revenue & order trends</p>
                    </div>
                </div>

                {/* Period Selector */}
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                    {PERIODS.map(p => (
                        <button
                            key={p.key}
                            onClick={() => setPeriod(p.key)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${period === p.key
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <div className="py-16 text-center text-gray-400">
                    <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                    <p className="text-sm font-medium">Loading analytics...</p>
                </div>
            ) : data ? (
                <>
                    {/* Stat Cards */}
                    <div className="px-6 pb-4 grid grid-cols-3 gap-4">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Package size={16} className="text-blue-500" />
                                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Orders</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">{data.totalOrders}</p>
                            <div className="flex gap-3 mt-1">
                                <span className="text-[10px] font-bold text-green-600">{data.completedOrders} delivered</span>
                                {data.cancelledOrders > 0 && (
                                    <span className="text-[10px] font-bold text-red-500">{data.cancelledOrders} cancelled</span>
                                )}
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingUp size={16} className="text-emerald-500" />
                                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Revenue</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">৳{data.totalRevenue.toLocaleString()}</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-1">Excl. cancelled</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <ShoppingBag size={16} className="text-purple-500" />
                                <span className="text-[10px] font-bold text-purple-500 uppercase tracking-wider">Avg. Value</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">৳{data.avgOrderValue.toLocaleString()}</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-1">Per order</p>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="px-6 pb-6">
                        <div className="bg-gray-50/80 rounded-xl p-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Revenue Trend</p>
                            {data.chartData.length === 0 ? (
                                <p className="text-center text-sm text-gray-400 py-8">No data for this period</p>
                            ) : (
                                <div className="flex items-end gap-[2px] h-40">
                                    {data.chartData.map((point, i) => {
                                        const barHeight = maxRevenue > 0 ? (point.revenue / maxRevenue) * 100 : 0;
                                        return (
                                            <div
                                                key={i}
                                                className="flex-1 flex flex-col items-center justify-end group relative"
                                            >
                                                {/* Tooltip */}
                                                <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                                                    <div className="bg-gray-800 text-white text-[10px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap font-bold">
                                                        <p>{point.label}</p>
                                                        <p className="text-emerald-300">৳{point.revenue.toLocaleString()}</p>
                                                        <p className="text-blue-300">{point.orders} orders</p>
                                                    </div>
                                                </div>
                                                {/* Bar */}
                                                <div
                                                    className="w-full rounded-t-sm transition-all duration-300 cursor-pointer hover:opacity-80"
                                                    style={{
                                                        height: `${Math.max(barHeight, 2)}%`,
                                                        background: point.revenue > 0
                                                            ? 'linear-gradient(to top, #6366f1, #818cf8)'
                                                            : '#e5e7eb',
                                                        minHeight: '2px'
                                                    }}
                                                />
                                                {/* Label — show every Nth to prevent overcrowding */}
                                                {(data.chartData.length <= 12 || i % Math.ceil(data.chartData.length / 12) === 0) && (
                                                    <span className="text-[8px] text-gray-400 font-bold mt-1.5 truncate max-w-full">
                                                        {point.label}
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {/* Y-axis labels */}
                            {data.chartData.length > 0 && (
                                <div className="flex justify-between mt-2 border-t border-gray-200 pt-2">
                                    <span className="text-[9px] text-gray-400 font-bold">Min: ৳0</span>
                                    <span className="text-[9px] text-gray-400 font-bold">Max: {formatCurrency(maxRevenue)}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="py-16 text-center text-gray-400 text-sm font-medium">
                    Failed to load analytics
                </div>
            )}
        </div>
    );
}
