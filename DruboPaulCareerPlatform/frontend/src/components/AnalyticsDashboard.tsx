"use client";

import React, { useState, useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { ChartBar, PieChart as PieIcon, LineChart as LineIcon, Filter, X } from 'lucide-react';

interface AnalyticsDashboardProps {
    data: any[];
}

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];

export default function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
    const [xAxisField, setXAxisField] = useState('category');
    const [pieChartField, setPieChartField] = useState('status');
    const [selectedColumns, setSelectedColumns] = useState<string[]>(['title', 'category', 'status', 'deadline']);

    // Custom Chart State
    const [customXAxis, setCustomXAxis] = useState('category');
    const [customYAxes, setCustomYAxes] = useState<string[]>(['count']);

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

    const formatKey = (key: string) => {
        return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    const availableCustomFields = useMemo(() => {
        const keys = new Set<string>(['category', 'status', 'role', 'country']);
        data.forEach(item => {
            Object.keys(item).forEach(key => {
                // Filter out non-category keys or internal IDs
                if (!['id', 'user_id', 'track_id', 'university_id', 'hr_contact_id', 'created_at', 'updated_at', 'description', 'notes', 'feedback'].includes(key)) {
                    keys.add(key);
                }
            });
        });
        return Array.from(keys).map(key => ({ label: formatKey(key), value: key }));
    }, [data]);

    const availableYFields = useMemo(() => {
        const keys = new Set<string>(['count']); // Count is always available as a default aggregator

        data.forEach(item => {
            Object.keys(item).forEach(key => {
                // Filter out non-category keys or internal IDs, allow anything else
                if (!['id', 'user_id', 'track_id', 'university_id', 'hr_contact_id', 'created_at', 'updated_at', 'description', 'notes', 'feedback', 'cv_link', 'email_draft', 'cover_letter_draft'].includes(key)) {
                    keys.add(key);
                }
            });
        });

        return Array.from(keys).map(key => {
            if (key === 'count') return { label: 'Count (Applications)', value: 'count' };
            return { label: `Value of ${formatKey(key)}`, value: key };
        });
    }, [data]);

    const toggleColumn = (colValue: string) => {
        if (selectedColumns.includes(colValue)) {
            setSelectedColumns(selectedColumns.filter(c => c !== colValue));
        } else {
            setSelectedColumns([...selectedColumns, colValue]);
        }
    };

    const toggleCustomYAxis = (yValue: string) => {
        if (customYAxes.includes(yValue)) {
            setCustomYAxes(customYAxes.filter(y => y !== yValue));
        } else {
            setCustomYAxes([...customYAxes, yValue]);
        }
    };

    // Process data for Custom Chart
    const customData = useMemo(() => {
        const groups: Record<string, any> = {};

        data.forEach(item => {
            const xValue = item[customXAxis] || 'N/A';
            if (!groups[xValue]) {
                const groupObj: any = { count: 0 };
                // Initialize all selected Y axes
                customYAxes.forEach(yKey => {
                    if (yKey !== 'count') {
                        groupObj[`${yKey}_sum`] = 0;
                        groupObj[`${yKey}_entries`] = 0;
                    }
                });
                groups[xValue] = groupObj;
            }

            groups[xValue].count += 1;

            customYAxes.forEach(yKey => {
                if (yKey !== 'count' && item[yKey] !== null && item[yKey] !== undefined) {
                    // Try to extract a clean number from the field
                    let numericVal = Number(item[yKey]);
                    if (isNaN(numericVal) && typeof item[yKey] === 'string') {
                        numericVal = Number(item[yKey].replace(/[^0-9.-]+/g, ""));
                    }

                    if (!isNaN(numericVal)) {
                        groups[xValue][`${yKey}_sum`] += numericVal;
                        groups[xValue][`${yKey}_entries`] += 1;
                    }
                }
            });
        });

        return Object.entries(groups).map(([name, stats]) => {
            const row: any = { [customXAxis]: name, count: stats.count };

            customYAxes.forEach(yKey => {
                if (yKey !== 'count') {
                    // For scores or rankings, average makes more sense. For funding, sum.
                    if (yKey.includes('score') || yKey.includes('ranking')) {
                        row[yKey] = stats[`${yKey}_entries`] > 0 ? Math.round(stats[`${yKey}_sum`] / stats[`${yKey}_entries`]) : 0;
                    } else {
                        row[yKey] = stats[`${yKey}_sum`] || 0;
                    }
                }
            });
            return row;
        });
    }, [data, customXAxis, customYAxes]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <ChartBar className="w-5 h-5 text-blue-500" /> Advanced Analytics
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)]">Deep dive into your application metrics.</p>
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
                            <Filter className="w-3 h-3 text-[var(--text-secondary)]" />
                            <select
                                value={xAxisField}
                                onChange={(e) => setXAxisField(e.target.value)}
                                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                            >
                                {availableFields.map(f => (
                                    <option key={f.value} value={f.value} className="bg-[var(--card-bg)]">{f.label}</option>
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
                                    stroke="var(--text-secondary)"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="var(--text-secondary)"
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
                            <Filter className="w-3 h-3 text-[var(--text-secondary)]" />
                            <select
                                value={pieChartField}
                                onChange={(e) => setPieChartField(e.target.value)}
                                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                            >
                                {availableFields.map(f => (
                                    <option key={f.value} value={f.value} className="bg-[var(--card-bg)]">{f.label}</option>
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

            {/* Customized Analysis Section */}
            <div className="bg-[var(--card)] p-6 rounded-2xl border border-[var(--border)]">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <LineIcon className="w-4 h-4" /> Customized Analysis
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">Select fields to compare data</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 bg-[var(--background)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
                            <span className="text-xs font-bold text-[var(--text-secondary)]">X-Axis:</span>
                            <select
                                value={customXAxis}
                                onChange={(e) => setCustomXAxis(e.target.value)}
                                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                            >
                                {availableCustomFields.map(f => (
                                    <option key={f.value} value={f.value} className="bg-[var(--card-bg)]">{f.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-2 bg-[var(--background)] px-3 py-2 rounded-lg border border-[var(--border)] max-w-md w-full">
                            <span className="text-xs font-bold text-[var(--text-secondary)]">Y-Axis (Select Multiple):</span>
                            <div className="flex flex-wrap items-center gap-2">
                                <select
                                    onChange={(e) => {
                                        if (e.target.value && !customYAxes.includes(e.target.value)) {
                                            toggleCustomYAxis(e.target.value);
                                        }
                                        e.target.value = ""; // Reset to default option
                                    }}
                                    className="bg-[var(--card)] border border-[var(--border)] text-xs font-medium rounded px-2 py-1.5 focus:outline-none cursor-pointer w-full sm:w-auto"
                                    defaultValue=""
                                >
                                    <option value="" disabled>+ Add Field</option>
                                    {availableYFields.map(f => (
                                        <option key={f.value} value={f.value} disabled={customYAxes.includes(f.value)} className="bg-[var(--card-bg)]">
                                            {f.label}
                                        </option>
                                    ))}
                                </select>

                                {customYAxes.map(y => (
                                    <span key={y} className="flex items-center gap-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-1 rounded text-[10px] font-bold">
                                        {availableYFields.find(f => f.value === y)?.label || formatKey(y)}
                                        <button onClick={() => toggleCustomYAxis(y)} className="hover:text-red-400 ml-1">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {customYAxes.length > 0 ? (
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={customData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis
                                    dataKey={customXAxis}
                                    stroke="var(--text-secondary)"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    angle={-45}
                                    textAnchor="end"
                                    height={60}
                                />
                                <YAxis
                                    yAxisId="left"
                                    stroke="var(--text-secondary)"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                {customYAxes.some(y => y.includes('amount') || y.includes('salary') || y.includes('funding')) && (
                                    <YAxis
                                        yAxisId="right"
                                        orientation="right"
                                        stroke="var(--emerald-400, #34d399)"
                                        fontSize={10}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                )}
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', fontSize: '12px' }}
                                    cursor={{ fill: 'var(--border)', opacity: 0.2 }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                                {customYAxes.map((yField, index) => {
                                    const yId = yField.includes('amount') || yField.includes('salary') || yField.includes('funding') ? 'right' : 'left';
                                    return (
                                        <Bar
                                            key={yField}
                                            yAxisId={yId}
                                            dataKey={yField}
                                            name={availableYFields.find(f => f.value === yField)?.label || formatKey(yField)}
                                            fill={COLORS[index % COLORS.length]}
                                            radius={[4, 4, 0, 0]}
                                        />
                                    );
                                })}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="h-[300px] flex items-center justify-center text-sm text-[var(--text-secondary)] border border-dashed border-[var(--border)] rounded-xl">
                        Select at least one Y-Axis field to display data.
                    </div>
                )}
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
                                    : 'bg-zinc-800/50 text-[var(--text-secondary)] border-zinc-700 hover:bg-zinc-800'
                                    }`}
                            >
                                {col.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[var(--background)] text-[var(--text-secondary)] uppercase text-xs font-bold tracking-wider">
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
                                                    row[col] === 'Applied' ? 'bg-zinc-500/20 text-[var(--text-secondary)]' :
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
                    <div className="p-4 text-center text-xs text-[var(--text-secondary)] bg-[var(--background)]">
                        Showing top 10 records for preview
                    </div>
                </div>
            </div>
        </div>
    );
}
