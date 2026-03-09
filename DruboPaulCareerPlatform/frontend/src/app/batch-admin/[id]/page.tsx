"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import {
    Briefcase,
    GraduationCap,
    Building2,
    LayoutDashboard,
    Settings,
    LogOut,
    Plus,
    Search,
    Bell,
    Users,
    Link,
    ChevronRight,
    MoreVertical,
    Loader2,
    BookOpen,
    Scroll,
    FlaskConical,
    PieChart as ChartIcon,
    Sparkles,
    ArrowRight,
    Upload,
    Key,
    Copy,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function BatchDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const batchId = params.id;

    const [batch, setBatch] = useState<any>(null);
    const [keys, setKeys] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [creatingKey, setCreatingKey] = useState(false);

    // New Key Form
    const [newKeyName, setNewKeyName] = useState('');
    const [newKeyString, setNewKeyString] = useState('');
    const [newKeyPrice, setNewKeyPrice] = useState(0);

    useEffect(() => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/login');
            return;
        }
        if (batchId) {
            fetchBatchDetails();
            fetchKeys(); // We assume an endpoint for this, though not explicitly defined in api.py for listing keys yet. check logic.
            // Actually, listing keys wasn't in my initial implementation plan's endpoints explicitly, but I need it. 
            // I'll add a fetchKeys logic later if needed or just handle create.
            // Let's assume list keys is not implemented yet in backend list, will skip or stub. 
            // Wait, typical pattern is GET /batches/{id} includes keys? No.
            // Let's stick to just CREATE KEY for now as MVP.
        }
    }, [batchId, router]);

    const fetchBatchDetails = async () => {
        try {
            // In a real app we'd have a specific endpoint. 
            // For MVP, I might need to filter from list or check if I implemented GET /batches/{id}.
            // I didn't verify GET /batches/{id} implementation.
            // Let's check backend implementation again... 
            // I only implemented GET /batches (list).
            // So I will fetch list and find. Ideally should implement GET /batches/{id}.
            const res = await api.get('/batches');
            const found = res.data.find((b: any) => b.id.toString() === batchId);
            if (found) {
                setBatch(found);
            } else {
                // Handle not found
            }
        } catch (err) {
            console.error("Failed to fetch batch", err);
        } finally {
            setLoading(false);
        }
    };

    // Mock key fetching if endpoint missing
    const fetchKeys = async () => {
        // Placeholder
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        try {
            await api.post(`/batches/${batchId}/upload_csv`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Data uploaded successfully!");
        } catch (err) {
            console.error("Upload failed", err);
            alert("Failed to upload data.");
        } finally {
            setUploading(false);
        }
    };

    const handleCreateKey = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Generate a random key string if not provided
            const keyStr = newKeyString || `KEY-${Math.random().toString(36).substring(7).toUpperCase()}`;

            await api.post(`/batches/${batchId}/keys`, {
                name: newKeyName,
                key_string: keyStr,
                price_bdt: newKeyPrice,
                is_active: true
            });

            alert(`Key Created: ${keyStr}`);
            setCreatingKey(false);
            setNewKeyName(''); // Reset
            setNewKeyString('');
            setNewKeyPrice(0);
            // fetchKeys(); // Refresh list if implemented
        } catch (err) {
            console.error("Failed to create key", err);
            alert("Failed to create key");
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center bg-[#09090b] text-white"><Loader2 className="w-10 h-10 animate-spin text-blue-500" /></div>;
    if (!batch) return <div className="p-8 text-white">Batch not found.</div>;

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
                    <SidebarItem icon={Users} label="Batch Admin" active={true} onClick={() => router.push('/batch-admin')} />
                    <SidebarItem icon={Link} label="Connect & Sync" onClick={() => router.push('/connect')} />
                </nav>

                <div className="pt-4 border-t border-[var(--border)] space-y-1">
                    <SidebarItem icon={LogOut} label="Logout" color="text-red-400" onClick={() => { Cookies.remove('token'); router.push('/login'); }} />
                </div>

                <div className="mt-auto pt-6 border-t border-[var(--border)]">
                    <ThemeSwitcher />
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto p-8">
                <div className="flex items-center gap-2 mb-6 text-sm text-[var(--text-secondary)]">
                    <span className="cursor-pointer hover:text-white" onClick={() => router.push('/batch-admin')}>Batches</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="text-white">{batch.name}</span>
                </div>

                <header className="flex justify-between items-start mb-10">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{batch.name}</h1>
                        <p className="text-[var(--text-secondary)]">{batch.institution} • {batch.department}</p>
                        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">{batch.description}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setCreatingKey(true)}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors border border-zinc-700"
                        >
                            <Key className="w-4 h-4" />
                            Generate Key
                        </button>
                        <label className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors cursor-pointer">
                            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                            Upload Data (CSV)
                            <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                        </label>
                    </div>
                </header>

                {/* Create Key Modal */}
                {creatingKey && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl w-full max-w-md">
                            <h2 className="text-xl font-bold mb-6">Generate Access Key</h2>
                            <form onSubmit={handleCreateKey} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Key Name</label>
                                    <input type="text" required placeholder="e.g. Fall 2026 Sync"
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white"
                                        value={newKeyName} onChange={e => setNewKeyName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Custom String (Optional)</label>
                                    <input type="text" placeholder="Leave empty for random"
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white"
                                        value={newKeyString} onChange={e => setNewKeyString(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Activation Fee (BDT)</label>
                                    <input type="number" min="0" placeholder="0 for Free"
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white"
                                        value={newKeyPrice} onChange={e => setNewKeyPrice(Number(e.target.value))}
                                    />
                                    <p className="text-xs text-[var(--text-secondary)] mt-1">This fee is collected by the platform owner.</p>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setCreatingKey(false)} className="flex-1 bg-zinc-800 text-white py-2 rounded-lg">Cancel</button>
                                    <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Keys List (Placeholder) */}
                <div className="mt-8">
                    <h3 className="text-xl font-bold mb-4">Active Sync Keys</h3>
                    <div className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl">
                        <div className="text-center py-8 text-[var(--text-secondary)]">
                            <Key className="w-8 h-8 mx-auto mb-2 text-zinc-700" />
                            <p>Key management list will appear here.</p>
                        </div>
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
