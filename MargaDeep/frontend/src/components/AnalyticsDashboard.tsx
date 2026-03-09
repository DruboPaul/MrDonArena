"use client";

import React, { useState, useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { ChartBar, PieChart as PieIcon, LineChart as LineIcon, Filter } from 'lucide-react';

interface AnalyticsDashboardProps {
    data: any[];
}

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];

export default function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
    const [xAxisField, setXAxisField] = useState('category');
    const [pieChartField, setPieChartField] = useState('status');
    const [selectedColumns, setSelectedColumns] = useState<string[]>(['title', 'category', 'status', 'deadline']);

    // Process data for Bar Chart (Volume)
    const categoryData = useMemo(() => {
        const counts: Record<string, number> = {};
        data.forEach(item => {
            const val = item[xAxisField] || 'N/A';
            counts[val] = (counts[val] || 0) + 1;
        });
        return Object.entries(counts).map(([name, count]) => ({ name, count }));
    }, [data, xAxisField]);

    // Process data for Pie Chart (Distribution)
    const pieData = useMemo(() => {
        const counts: Record<string, number> = {};
        data.forEach(item => {
            const val = item[pieChartField] || 'Unknown';
            counts[val] = (counts[val] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [data, pieChartField]);

    // Calculate Success Rate
    const successRate = useMemo(() => {
        const successful = data.filter(item =>
            ['Interview', 'Offer', 'Accepted', 'Hired'].includes(item.status)
        ).length;
        return data.length > 0 ? Math.round((successful / data.length) * 100) : 0;
    }, [data]);

    const availableFields = [
        { label: 'Category', value: 'category' },
        { label: 'Status', value: 'status' },
        { label: 'Role / Org', value: 'role' },
    ];

    const allColumns = [
        { label: 'Title', value: 'title' },
        { label: 'Category', value: 'category' },
        { label: 'Status', value: 'status' },
        { label: 'Role', value: 'role' },
        { label: 'Deadline', value: 'deadline' },
        { label: 'Notes', value: 'notes' },
    ];

    const toggleColumn = (colValue: string) => {
        if (selectedColumns.includes(colValue)) {
            setSelectedColumns(selectedColumns.filter(c => c !== colValue));
        } else {
            setSelectedColumns([...selectedColumns, colValue]);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <ChartBar className="w-5 h-5 text-blue-500" /> Advanced Analytics
                    </h2>
                    <p className="text-sm text-[var(--text-muted)]">Deep dive into your application metrics.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl text-center">
                        <span className="text-xs text-emerald-500 font-bold uppercase block">Success Rate</span>
                        <span className="text-2xl font-bold text-emerald-400">{successRate}%</span>
                    </div>
                </div>
            </div>

            {/* Main Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Dynamic Bar Chart */}
                <div className="bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <ChartBar className="w-4 h-4" /> Volume Analysis
                        </h3>
                        <div className="flex items-center gap-2 bg-[var(--background)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
                            <Filter className="w-3 h-3 text-zinc-500" />
                            <select
                                value={xAxisField}
                                onChange={(e) => setXAxisField(e.target.value)}
                                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                            >
                                {availableFields.map(f => (
                                    <option key={f.value} value={f.value} className="bg-[#18181b]">{f.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    stroke="var(--text-muted)"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="var(--text-muted)"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', fontSize: '12px' }}
                                    cursor={{ fill: 'var(--border)', opacity: 0.2 }}
                                />
                                <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Dynamic Pie Chart */}
                <div className="bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <PieIcon className="w-4 h-4" /> Distribution Analysis
                        </h3>
                        <div className="flex items-center gap-2 bg-[var(--background)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
                            <Filter className="w-3 h-3 text-zinc-500" />
                            <select
                                value={pieChartField}
                                onChange={(e) => setPieChartField(e.target.value)}
                                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                            >
                                {availableFields.map(f => (
                                    <option key={f.value} value={f.value} className="bg-[#18181b]">{f.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', fontSize: '12px' }}
                                />
                                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Custom Data Table */}
            <div className="bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                        <Filter className="w-4 h-4" /> Detailed Data View
                    </h3>

                    {/* Column Toggles */}
                    <div className="flex flex-wrap gap-2">
                        {allColumns.map(col => (
                            <button
                                key={col.value}
                                onClick={() => toggleColumn(col.value)}
                                className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all border ${selectedColumns.includes(col.value)
                                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                                        : 'bg-zinc-800/50 text-zinc-500 border-zinc-700 hover:bg-zinc-800'
                                    }`}
                            >
                                {col.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[var(--background)] text-zinc-500 uppercase text-xs font-bold tracking-wider">
                            <tr>
                                {selectedColumns.map(col => (
                                    <th key={col} className="p-4 border-b border-[var(--border)]">
                                        {allColumns.find(c => c.value === col)?.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                            {data.slice(0, 10).map((row, i) => (
                                <tr key={i} className="hover:bg-[var(--background)] transition-colors">
                                    {selectedColumns.map(col => (
                                        <td key={col} className="p-4 text-zinc-300">
                                            {col === 'status' ? (
                                                <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold ${row[col] === 'Interview' ? 'bg-blue-500/20 text-blue-400' :
                                                        row[col] === 'Applied' ? 'bg-zinc-500/20 text-zinc-400' :
                                                            'bg-emerald-500/20 text-emerald-400'
                                                    }`}>
                                                    {row[col]}
                                                </span>
                                            ) : (
                                                row[col] || '-'
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="p-4 text-center text-xs text-zinc-500 bg-[var(--background)]">
                        Showing top 10 records for preview
                    </div>
                </div>
            </div>
        </div>
    );
}
