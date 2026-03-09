"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    Key
} from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function BatchAdminPage() {
    const router = useRouter();
    const [batches, setBatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newBatch, setNewBatch] = useState({ name: '', description: '', institution: '', department: '' });

    // Key Management State
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [batchKeys, setBatchKeys] = useState<any[]>([]);
    const [newKey, setNewKey] = useState({ name: 'Standard Key', price_bdt: 0 });

    // Email & Broadcast State
    const [selectedBatch, setSelectedBatch] = useState<any>(null);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [emailListText, setEmailListText] = useState('');
    const [broadcastSubject, setBroadcastSubject] = useState('');
    const [broadcastBody, setBroadcastBody] = useState('');

    useEffect(() => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/login');
            return;
        }

        fetchBatches();
    }, [router]);

    const fetchBatches = async () => {
        try {
            const res = await api.get('/batches');
            setBatches(res.data);
        } catch (err) {
            console.error("Failed to fetch batches", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchKeys = async (batchId: number) => {
        try {
            const res = await api.get(`/batches/${batchId}/keys`);
            setBatchKeys(res.data);
        } catch (err) {
            console.error("Failed to fetch keys", err);
        }
    };

    const handleCreateBatch = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/batches', newBatch);
            setShowCreateModal(false);
            setNewBatch({ name: '', description: '', institution: '', department: '' });
            fetchBatches();
        } catch (err) {
            console.error("Failed to create batch", err);
            alert("Failed to create batch");
        }
    };

    const handleCreateKey = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post(`/batches/${selectedBatch.id}/keys`, {
                name: newKey.name,
                price_bdt: newKey.price_bdt,
                is_active: true
            });
            setBatchKeys([...batchKeys, res.data]);
            setNewKey({ name: 'Standard Key', price_bdt: 0 });
            alert("Key generated! Share the Key String with students.");
        } catch (err) {
            console.error("Failed to create key", err);
            alert("Failed to create key");
        }
    };

    const handleAddEmails = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const emails = emailListText.split(/[\n,]+/).map(e => e.trim()).filter(e => e);
            await api.post(`/batches/${selectedBatch.id}/emails`, { emails });
            setShowEmailModal(false);
            setEmailListText('');
            alert("Emails added successfully!");
        } catch (err) {
            console.error("Failed to add emails", err);
            alert("Failed to add emails");
        }
    };

    const handleBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/batches/${selectedBatch.id}/broadcast`, {
                subject: broadcastSubject,
                body: broadcastBody
            });
            setShowBroadcastModal(false);
            setBroadcastSubject('');
            setBroadcastBody('');
            alert("Broadcast queued successfully!");
        } catch (err) {
            console.error("Failed to broadcast", err);
            alert("Failed to send broadcast");
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#09090b] text-white">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[var(--background)] text-[var(--foreground)]">
            {/* Sidebar - Re-using logic for consistency */}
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

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Batch Administration</h1>
                        <p className="text-[var(--text-secondary)]">Manage your classes, student data, and sync keys.</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Create New Batch
                    </button>
                </header>

                {/* Batches Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {batches.length > 0 ? batches.map((batch) => (
                        <div key={batch.id} className="bg-[#18181b] border border-[#27272a] p-6 rounded-2xl hover:border-blue-500/50 transition-all group relative">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                                    <Users className="w-6 h-6" />
                                </div>
                                {batch.is_active && (
                                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400">
                                        Active
                                    </span>
                                )}
                            </div>
                            <h4 className="text-lg font-bold mb-1 truncate">{batch.name}</h4>
                            <p className="text-[var(--text-secondary)] text-sm mb-4 line-clamp-2">{batch.description || 'No description provided.'}</p>

                            <div className="flex gap-2 mt-4">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedBatch(batch);
                                        fetchKeys(batch.id);
                                        setShowKeyModal(true);
                                    }}
                                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-xs py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                                >
                                    <Key className="w-3 h-3" />
                                    Manage Keys
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setSelectedBatch(batch); setShowEmailModal(true); }}
                                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-xs py-2 rounded-lg font-medium transition-colors"
                                >
                                    Add Emails
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setSelectedBatch(batch); setShowBroadcastModal(true); }}
                                    className="flex-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs py-2 rounded-lg font-medium transition-colors"
                                >
                                    Broadcast
                                </button>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-4 pt-4 border-t border-[#27272a]">
                                <Building2 className="w-3 h-3" />
                                <span>{batch.institution || 'Unknown Inst.'}</span>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-12 text-center bg-[#18181b] border border-dashed border-[#27272a] rounded-3xl">
                            <div className="w-16 h-16 bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Users className="w-8 h-8 text-zinc-600" />
                            </div>
                            <h3 className="text-lg font-bold text-zinc-300">No Batches Found</h3>
                            <p className="text-[var(--text-secondary)] text-sm mt-1">Create your first batch to start managing student data.</p>
                        </div>
                    )}
                </div>

                {/* Create Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl w-full max-w-md">
                            <h2 className="text-xl font-bold mb-6">Create New Batch</h2>
                            <form onSubmit={handleCreateBatch} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Batch Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                                        placeholder="e.g. CSE-2026 Fall"
                                        value={newBatch.name}
                                        onChange={e => setNewBatch({ ...newBatch, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Institution</label>
                                    <input
                                        type="text"
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                                        placeholder="e.g. University of Chittagong"
                                        value={newBatch.institution}
                                        onChange={e => setNewBatch({ ...newBatch, institution: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Department</label>
                                    <input
                                        type="text"
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                                        placeholder="e.g. Forestry"
                                        value={newBatch.department}
                                        onChange={e => setNewBatch({ ...newBatch, department: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Description</label>
                                    <textarea
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-24 resize-none"
                                        placeholder="Brief description of this batch..."
                                        value={newBatch.description}
                                        onChange={e => setNewBatch({ ...newBatch, description: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Create Batch
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Email Management Modal */}
                {showEmailModal && selectedBatch && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl w-full max-w-md">
                            <h2 className="text-xl font-bold mb-4">Add Emails to {selectedBatch.name}</h2>
                            <p className="text-[var(--text-secondary)] text-sm mb-6">Paste a list of emails (comma or newline separated) to add them to this batch.</p>
                            <form onSubmit={handleAddEmails} className="space-y-4">
                                <textarea
                                    required
                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-40 resize-none font-mono text-sm"
                                    placeholder="student1@example.com&#10;student2@example.com"
                                    value={emailListText}
                                    onChange={e => setEmailListText(e.target.value)}
                                />
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowEmailModal(false)}
                                        className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Add Emails
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Broadcast Modal */}
                {showBroadcastModal && selectedBatch && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl w-full max-w-lg">
                            <h2 className="text-xl font-bold mb-2">Broadcast Message</h2>
                            <p className="text-[var(--text-secondary)] text-sm mb-6">Send an email to all members of {selectedBatch.name}.</p>
                            <form onSubmit={handleBroadcast} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                                        value={broadcastSubject}
                                        onChange={e => setBroadcastSubject(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Message Body</label>
                                    <div className="text-xs text-[var(--text-secondary)] mb-2">Use {'{name}'} to insert student name automatically.</div>
                                    <textarea
                                        required
                                        className="w-full bg-[#09090b] border border-[#27272a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-40 resize-none"
                                        value={broadcastBody}
                                        onChange={e => setBroadcastBody(e.target.value)}
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowBroadcastModal(false)}
                                        className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
                                    >
                                        Send Broadcast
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Key Management Modal */}
                {showKeyModal && selectedBatch && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <h2 className="text-xl font-bold mb-2">Sync Keys for {selectedBatch.name}</h2>
                            <p className="text-[var(--text-secondary)] text-sm mb-6">Distribute these keys to students so they can sync their data.</p>

                            <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 mb-6">
                                <h3 className="font-bold text-sm text-zinc-300 mb-4">Generate New Key</h3>
                                <form onSubmit={handleCreateKey} className="flex gap-4 items-end">
                                    <div className="flex-1">
                                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Key Name</label>
                                        <input
                                            type="text"
                                            value={newKey.name}
                                            onChange={e => setNewKey({ ...newKey, name: e.target.value })}
                                            className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <div className="w-32">
                                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Price (BDT)</label>
                                        <input
                                            type="number"
                                            value={newKey.price_bdt}
                                            onChange={e => setNewKey({ ...newKey, price_bdt: parseInt(e.target.value) || 0 })}
                                            className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                                    >
                                        Generate
                                    </button>
                                </form>
                            </div>

                            <div className="space-y-3">
                                <h3 className="font-bold text-sm text-zinc-300">Active Keys</h3>
                                {batchKeys.length > 0 ? batchKeys.map((key) => (
                                    <div key={key.id} className="bg-[#18181b] border border-[#27272a] p-4 rounded-xl flex justify-between items-center group hover:border-zinc-600 transition-colors">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-white">{key.name}</span>
                                                {key.price_bdt > 0 && (
                                                    <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] rounded font-bold">
                                                        ৳{key.price_bdt}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 font-mono text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded select-all cursor-pointer" onClick={() => navigator.clipboard.writeText(key.key_string)}>
                                                <Key className="w-3 h-3" />
                                                {key.key_string}
                                            </div>
                                        </div>
                                        <div className="text-right text-xs text-[var(--text-secondary)]">
                                            <div>Created: {new Date(key.created_at).toLocaleDateString()}</div>
                                            <div>Uses: {key.usage_count || 0}</div>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-[var(--text-secondary)] text-sm italic">No keys generated yet.</p>
                                )}
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button
                                    onClick={() => setShowKeyModal(false)}
                                    className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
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
