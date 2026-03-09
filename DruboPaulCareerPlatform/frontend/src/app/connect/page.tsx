"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import {
    LayoutDashboard,
    LogOut,
    Users,
    Link,
    ChevronRight,
    Loader2,
    BookOpen,
    Scroll,
    GraduationCap,
    FlaskConical,
    Key,
    Database,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function ConnectPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false); // Initial loading false, button loading true
    const [syncKey, setSyncKey] = useState('');
    const [studentId, setStudentId] = useState('');
    const [syncResult, setSyncResult] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/login');
        }
    }, [router]);

    const handleSync = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSyncResult(null);

        try {
            const res = await api.post('batches/connect/sync', null, {
                params: {
                    key_string: syncKey,
                    student_identifier: studentId
                }
            });
            setSyncResult(res.data);
        } catch (err: any) {
            console.error("Sync failed", err);
            if (err.response?.status === 402) {
                setError("Payment Required: This batch requires a fee to sync. (Mock Payment Flow)");
            } else if (err.response?.status === 404) {
                setError("Invalid Key or Student ID not found.");
            } else {
                setError("Failed to sync. Please check your inputs.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-[var(--background)] text-[var(--foreground)]">
            {/* Sidebar */}
            <aside className="w-64 border-r border-[#27272a] flex flex-col p-4">
                <div className="flex items-center justify-center px-2 mb-8 cursor-pointer" onClick={() => router.push('/dashboard')}>
                    <div className="logo-ribbon">
                        <img src="/logo.png" alt="MargaDeep" className="h-28 w-auto" />
                    </div>
                </div>

                <nav className="flex-1 space-y-1">
                    <SidebarItem icon={LayoutDashboard} label="Overview" onClick={() => router.push('/dashboard')} />
                    {/* Main Application Links */}
                    <div className="pt-4 pb-2 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-4">Tracking</div>
                    <SidebarItem icon={BookOpen} label="Undergrad" onClick={() => router.push('/dashboard?tab=Undergrad')} />
                    <SidebarItem icon={Scroll} label="Masters" onClick={() => router.push('/dashboard?tab=Masters')} />
                    <SidebarItem icon={GraduationCap} label="PhD" onClick={() => router.push('/dashboard?tab=PhD')} />

                    {/* Batch Management Links */}
                    <div className="pt-4 pb-2 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-4">Batch Management</div>
                    <SidebarItem icon={Users} label="Batch Admin" onClick={() => router.push('/batch-admin')} />
                    <SidebarItem icon={Link} label="Connect & Sync" active={true} onClick={() => router.push('/connect')} />
                </nav>

                <div className="pt-4 border-t border-[var(--border)] space-y-1">
                    <SidebarItem icon={LogOut} label="Logout" color="text-red-400" onClick={() => { Cookies.remove('token'); router.push('/login'); }} />
                </div>

                <div className="mt-auto pt-6 border-t border-[var(--border)]">
                    <ThemeSwitcher />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                <header className="mb-10">
                    <h1 className="text-3xl font-bold mb-2">Connect & Sync</h1>
                    <p className="text-[var(--text-secondary)]">Enter a Batch Key to sync your assignment scores and class data.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Form */}
                    <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl h-fit">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
                                <Key className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Sync Data</h2>
                                <p className="text-sm text-[var(--text-secondary)]">Securely fetch your personal records.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSync} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Batch Key (from Admin)</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 font-mono tracking-wider"
                                    placeholder="e.g. BATCH-KEY-123"
                                    value={syncKey}
                                    onChange={e => setSyncKey(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Your ID or Email</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                                    placeholder="Student ID (e.g. 1803065) or Email"
                                    value={studentId}
                                    onChange={e => setStudentId(e.target.value)}
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {error}
                                    </div>
                                    {error.includes("Payment Required") && (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                setLoading(true);
                                                try {
                                                    await api.post('batches/pay', { key_string: syncKey });
                                                    alert("Payment Successful! Retrying sync...");
                                                    handleSync(new Event('submit') as any);
                                                } catch (payErr) {
                                                    console.error("Payment failed", payErr);
                                                    alert("Mock Payment Failed.");
                                                    setLoading(false);
                                                }
                                            }}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold w-fit transition-colors"
                                        >
                                            Pay Now (Mock)
                                        </button>
                                    )}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Link className="w-5 h-5" />}
                                Connect & Sync
                            </button>
                        </form>
                    </div>

                    {/* Result Display */}
                    <div className="space-y-6">
                        {syncResult ? (
                            <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl animate-fade-in">
                                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#27272a]">
                                    <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">Sync Successful!</h2>
                                        <p className="text-sm text-[var(--text-secondary)]">Connected to <span className="text-blue-400 font-semibold">{syncResult.batch_name}</span></p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {syncResult.records.length > 0 ? (
                                        syncResult.records.map((record: any, i: number) => (
                                            <div key={i} className="bg-[#09090b] border border-[#27272a] rounded-xl p-4">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-sm font-bold text-zinc-300">{record.name || record.student_id}</span>
                                                    <span className="text-xs text-[var(--text-secondary)]">{new Date(record.updated_at).toLocaleDateString()}</span>
                                                </div>
                                                {/* Render dynamic data keys */}
                                                <div className="grid grid-cols-2 gap-2 mt-3">
                                                    {Object.entries(record.data || {}).map(([key, val]: any) => (
                                                        <div key={key} className="bg-[#18181b] p-2 rounded-lg">
                                                            <span className="text-[10px] uppercase text-[var(--text-secondary)] block mb-0.5">{key}</span>
                                                            <span className="text-sm font-mono text-blue-400">{String(val)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-[var(--text-secondary)]">
                                            No data found matching your ID in this batch.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-[#18181b]/50 border border-dashed border-[#27272a] p-12 rounded-2xl flex flex-col items-center justify-center text-center h-full">
                                <div className="w-16 h-16 bg-zinc-800/50 rounded-full flex items-center justify-center mb-4">
                                    <Database className="w-8 h-8 text-zinc-600" />
                                </div>
                                <h3 className="text-lg font-bold text-zinc-300">No Data Synced Yet</h3>
                                <p className="text-[var(--text-secondary)] text-sm mt-1 max-w-xs">Enter a valid batch key and your ID to fetch your records securely.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

function SidebarItem({ icon: Icon, label, active, onClick, color }: any) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/10'
                : 'text-[var(--text-secondary)] hover:bg-[#27272a] hover:text-white'
                } ${color}`}
        >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
            {active && <ChevronRight className="w-4 h-4 ml-auto" />}
        </button>
    );
}
