"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import {
    ShieldCheck,
    Settings,
    Database,
    Users,
    Lock,
    Save,
    AlertCircle,
    ChevronLeft,
    Loader2,
    DollarSign,
    Zap,
    Crown,
    CheckCircle,
    XCircle,
    Trash2,
    Plus,
    Eye,
    EyeOff
} from 'lucide-react';

export default function AdminDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('users'); // users, plans, settings, coupons, tokens
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [users, setUsers] = useState<any[]>([]);
    const [plans, setPlans] = useState<any[]>([]);
    const [settings, setSettings] = useState<any>({});
    const [tokenPackages, setTokenPackages] = useState<any[]>([]);
    const [newTokenPackage, setNewTokenPackage] = useState({ name: '', token_count: 0, price_bdt: 0 });

    const [coupons, setCoupons] = useState<any[]>([]);
    const [newCoupon, setNewCoupon] = useState({ duration: 1, email: '' });

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showLogin, setShowLogin] = useState(false);

    const fetchData = async () => {
        try {
            const [usersRes, plansRes, settingsRes, packagesRes, couponsRes] = await Promise.all([
                api.get('/admin/users'),
                api.get('/admin/plans'),
                api.get('/admin/settings'),
                api.get('/admin/token-packages'),
                api.get('/coupons/')
            ]);
            setUsers(usersRes.data);
            setPlans(plansRes.data);
            setSettings(settingsRes.data);
            setTokenPackages(packagesRes.data);
            setCoupons(couponsRes.data);
            setShowLogin(false);
            setError(null);
        } catch (err: any) {
            console.error("Failed to fetch admin data", err);
            if (err.response?.status === 401 || err.response?.status === 403) {
                setShowLogin(true);
                if (err.response?.status === 403) {
                    setError("Access Denied: You must be an administrator.");
                }
            } else {
                setError("Failed to load admin data.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('username', loginEmail);
            formData.append('password', loginPassword);

            const response = await api.post('/login/access-token', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;
            // Also update Cookie for page refreshes
            const Cookies = (await import('js-cookie')).default;
            Cookies.set('token', response.data.access_token);

            // Re-fetch data
            await fetchData();
        } catch (err: any) {
            setError(err.response?.data?.detail || "Login failed. Please check your credentials.");
            setLoading(false);
        }
    };

    const handleSavePlan = async (planName: string, updatedPlan: any) => {
        setSaving(true);
        try {
            await api.put(`/admin/plans/${planName}`, updatedPlan);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);

            // Update local state
            setPlans(plans.map(p => p.name === planName ? updatedPlan : p));
        } catch (err) {
            setError("Failed to save plan changes.");
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/admin/settings', settings);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to save global settings.");
        } finally {
            setSaving(false);
        }
    };

    const handleCreateTokenPackage = async () => {
        setSaving(true);
        try {
            const res = await api.post('/admin/token-packages', newTokenPackage);
            setTokenPackages([...tokenPackages, res.data]);
            setSuccess(true);
            setNewTokenPackage({ name: '', token_count: 0, price_bdt: 0 });
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to create token package.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteTokenPackage = async (id: number) => {
        if (!confirm("Are you sure you want to delete this package?")) return;
        setSaving(true);
        try {
            await api.delete(`/admin/token-packages/${id}`);
            setTokenPackages(tokenPackages.filter(p => p.id !== id));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to delete token package.");
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateTokenPackage = async (id: number, updatedPackage: any) => {
        setSaving(true);
        try {
            await api.put(`/admin/token-packages/${id}`, updatedPackage);
            setTokenPackages(tokenPackages.map(p => p.id === id ? updatedPackage : p));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to update token package.");
        } finally {
            setSaving(false);
        }
    };
    const handleGenerateCoupon = async () => {
        setSaving(true);
        try {
            const res = await api.post('/coupons/generate', null, {
                params: {
                    duration: newCoupon.duration,
                    target_email: newCoupon.email || undefined
                }
            });
            setCoupons([res.data, ...coupons]);
            setNewCoupon({ duration: 1, email: '' });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to generate coupon.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteCoupon = async (id: number) => {
        if (!confirm("Delete this coupon?")) return;
        setSaving(true);
        try {
            await api.delete(`/coupons/${id}`);
            setCoupons(coupons.filter(c => c.id !== id));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to delete coupon.");
        } finally {
            setSaving(false);
        }
    };

    const handleUserAction = async (userId: number, action: 'reactivate' | 'deactivate') => {
        setSaving(true);
        try {
            await api.post(`/admin/users/${userId}/${action}`);
            setUsers(users.map(u => u.id === userId ? { ...u, is_active: action === 'reactivate' } : u));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError(`Failed to ${action} user.`);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (!confirm("Permanently delete this user? This action cannot be undone.")) return;
        setSaving(true);
        try {
            await api.delete(`/admin/users/${userId}`);
            setUsers(users.filter(u => u.id !== userId));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError("Failed to delete user.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-[#09090b] text-white">
            <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-zinc-500 font-medium animate-pulse">Syncing Control Room...</p>
            </div>
        </div>
    );

    if (showLogin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white p-4">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-500/20 rotate-3 group hover:rotate-0 transition-transform duration-500">
                            <Lock className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter italic">ADMIN<span className="text-blue-500">LOGIN</span></h1>
                        <p className="text-zinc-500 mt-2 font-medium uppercase tracking-widest text-xs">Secure Control Panel Entry</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-4">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-sm font-bold">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Email Address</label>
                            <input
                                type="email"
                                required
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                className="w-full bg-[#18181b] border border-[#27272a] rounded-2xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-700 font-bold"
                                placeholder="commander@margadeep.com"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Password</label>
                                <button
                                    type="button"
                                    onClick={() => router.push('/forgot-password')}
                                    className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors uppercase tracking-widest"
                                >
                                    Recovery
                                </button>
                            </div>
                            <div className="relative">
                                <input
                                    type={showLoginPassword ? "text" : "password"}
                                    required
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    className="w-full bg-[#18181b] border border-[#27272a] rounded-2xl py-4 px-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-700 font-bold"
                                    placeholder="••••••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                                >
                                    {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-white hover:text-blue-600 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-blue-500/10 uppercase tracking-tighter text-lg mt-4"
                        >
                            Authorize Entry
                        </button>
                    </form>

                    <button
                        onClick={() => router.push('/')}
                        className="w-full mt-6 text-zinc-600 hover:text-zinc-400 font-bold text-sm transition-colors"
                    >
                        Back to Public Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white p-8 pb-20">
            <div className="max-w-6xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                    <div className="flex items-center gap-5">
                        <button onClick={() => router.push('/')} className="p-3 bg-[#18181b] border border-[#27272a] rounded-2xl hover:bg-[#27272a]">
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <div>
                            <h1 className="text-4xl font-extrabold tracking-tighter flex items-center gap-3 italic">
                                <ShieldCheck className="w-10 h-10 text-blue-500" /> MARGADEEP<span className="text-blue-500"> ADMIN</span>
                            </h1>
                            <p className="text-zinc-500 font-medium ml-1">Monetization & Feature Control Center</p>
                        </div>
                    </div>
                </header>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-5 rounded-2xl mb-8 flex items-center gap-4">
                        <AlertCircle className="w-6 h-6" />
                        <p className="font-bold">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="fixed bottom-8 right-8 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 z-50">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-bold">Changes Saved Successfully!</span>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-[#18181b] text-zinc-400 hover:bg-[#27272a]'}`}
                    >
                        User Management
                    </button>
                    <button
                        onClick={() => setActiveTab('plans')}
                        className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'plans' ? 'bg-blue-600 text-white' : 'bg-[#18181b] text-zinc-400 hover:bg-[#27272a]'}`}
                    >
                        Subscription Plans
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'bg-[#18181b] text-zinc-400 hover:bg-[#27272a]'}`}
                    >
                        Global Settings
                    </button>
                    <button
                        onClick={() => setActiveTab('tokens')}
                        className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'tokens' ? 'bg-blue-600 text-white' : 'bg-[#18181b] text-zinc-400 hover:bg-[#27272a]'}`}
                    >
                        Token Economy
                    </button>
                    <button
                        onClick={() => setActiveTab('coupons')}
                        className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'coupons' ? 'bg-blue-600 text-white' : 'bg-[#18181b] text-zinc-400 hover:bg-[#27272a]'}`}
                    >
                        Coupons
                    </button>
                </div>

                {activeTab === 'users' && (
                    <div className="space-y-8">
                        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-zinc-900/50 border-b border-[#27272a]">
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">User ID</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Email</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Tier</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Status</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#27272a]">
                                        {users.map((user) => (
                                            <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-6 py-4 font-mono text-xs text-zinc-500">#{user.id}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-zinc-200">{user.email}</span>
                                                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">{user.role}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 text-[10px] font-black uppercase rounded ${user.tier === 'Elite' ? 'bg-amber-500/10 text-amber-500' : user.tier === 'Pro' ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-800 text-zinc-400'}`}>
                                                        {user.tier}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {user.is_active ? (
                                                        <span className="flex items-center gap-1.5 text-emerald-500 text-xs font-bold">
                                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1.5 text-zinc-500 text-xs font-bold">
                                                            <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full" />
                                                            Pending
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {user.is_active ? (
                                                            <button
                                                                onClick={() => handleUserAction(user.id, 'deactivate')}
                                                                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[10px] font-black uppercase rounded-lg transition-all"
                                                                disabled={user.is_admin}
                                                            >
                                                                Suspend
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleUserAction(user.id, 'reactivate')}
                                                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase rounded-lg transition-all"
                                                            >
                                                                Accept User
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDeleteUser(user.id)}
                                                            className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all"
                                                            disabled={user.is_admin}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {users.length === 0 && (
                                    <div className="p-12 text-center text-zinc-500 font-medium">No users found in the sector.</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'plans' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {plans.map((plan) => (
                            <div key={plan.name} className="bg-[#18181b] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl flex flex-col">
                                <div className={`p-6 border-b border-[#27272a] ${plan.name === 'Elite' ? 'bg-amber-500/10' : plan.name === 'Pro' ? 'bg-blue-500/10' : 'bg-zinc-500/10'}`}>
                                    <div className="flex justify-between items-center mb-2">
                                        <h2 className={`text-2xl font-black uppercase tracking-tighter ${plan.name === 'Elite' ? 'text-amber-500' : plan.name === 'Pro' ? 'text-blue-500' : 'text-zinc-400'}`}>
                                            {plan.name}
                                        </h2>
                                        {plan.name === 'Elite' ? <Crown className="text-amber-500" /> : plan.name === 'Pro' ? <Zap className="text-blue-500" /> : <Users className="text-zinc-500" />}
                                    </div>
                                </div>

                                <div className="p-6 space-y-6 flex-1">
                                    {/* Price */}
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Price (BDT)</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-3 text-zinc-500 font-bold">৳</span>
                                            <input
                                                type="number"
                                                value={plan.price_bdt}
                                                onChange={(e) => {
                                                    const newPlans = plans.map(p => p.name === plan.name ? { ...p, price_bdt: parseInt(e.target.value) } : p);
                                                    setPlans(newPlans);
                                                }}
                                                className="w-full bg-[#09090b] border border-[#27272a] rounded-xl pl-10 pr-4 py-3 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Max Applications */}
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Max Applications</label>
                                        <input
                                            type="number"
                                            value={plan.max_applications}
                                            onChange={(e) => {
                                                const newPlans = plans.map(p => p.name === plan.name ? { ...p, max_applications: parseInt(e.target.value) } : p);
                                                setPlans(newPlans);
                                            }}
                                            placeholder="-1 for Unlimited"
                                            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                        <p className="text-xs text-zinc-600 mt-2">Set to -1 for Unlimited</p>
                                    </div>

                                    {/* Features Toggles */}
                                    <div className="space-y-4 pt-4 border-t border-[#27272a]">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-zinc-300">Telegram Alerts</span>
                                            <button
                                                onClick={() => {
                                                    const newPlans = plans.map(p => p.name === plan.name ? { ...p, has_telegram_alerts: !p.has_telegram_alerts } : p);
                                                    setPlans(newPlans);
                                                }}
                                                className={`w-12 h-7 rounded-full transition-colors relative ${plan.has_telegram_alerts ? 'bg-emerald-600' : 'bg-zinc-700'}`}
                                            >
                                                <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${plan.has_telegram_alerts ? 'translate-x-5' : ''}`} />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-zinc-300">AI Insights</span>
                                            <button
                                                onClick={() => {
                                                    const newPlans = plans.map(p => p.name === plan.name ? { ...p, has_ai_insights: !p.has_ai_insights } : p);
                                                    setPlans(newPlans);
                                                }}
                                                className={`w-12 h-7 rounded-full transition-colors relative ${plan.has_ai_insights ? 'bg-blue-600' : 'bg-zinc-700'}`}
                                            >
                                                <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${plan.has_ai_insights ? 'translate-x-5' : ''}`} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 pt-0">
                                    <button
                                        onClick={() => handleSavePlan(plan.name, plan)}
                                        disabled={saving}
                                        className="w-full py-3 bg-[#27272a] hover:bg-white hover:text-black font-bold rounded-xl transition-all"
                                    >
                                        Save {plan.name} Changes
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center bg-[#18181b] p-6 rounded-3xl border border-[#27272a] mb-8">
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <Settings className="w-6 h-6 text-zinc-500" /> Global Configuration
                                </h2>
                                <p className="text-zinc-500 mt-1">Manage system-wide defaults and tier constraints.</p>
                            </div>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold flex items-center gap-2 transition-all"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Global Settings
                            </button>
                        </div>

                        <section className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl">
                            <div className="p-6 border-b border-[#27272a] flex items-center gap-3 bg-blue-500/5">
                                <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                    <Zap className="w-5 h-5 text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold">Alert Interval Constraints</h2>
                            </div>

                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Free Tier Alerts */}
                                    <div className="p-8 bg-[#09090b] rounded-3xl border border-[#27272a] relative overflow-hidden group hover:border-zinc-700 transition-all">
                                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                            <Users className="w-24 h-24" />
                                        </div>
                                        <h4 className="font-black text-xl mb-6 text-zinc-400 flex items-center gap-2">
                                            <span className="w-2 h-8 bg-zinc-600 rounded-full"></span> Free Tier Limits
                                        </h4>
                                        <div className="space-y-6 relative z-10">
                                            <div>
                                                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Max Frequency</label>
                                                <select
                                                    value={settings.free_summary_freq || 'monthly'}
                                                    onChange={(e) => setSettings({ ...settings, free_summary_freq: e.target.value })}
                                                    className="bg-[#18181b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-zinc-500 focus:outline-none text-lg appearance-none cursor-pointer hover:bg-[#202023] transition-colors"
                                                >
                                                    <option value="weekly">Weekly</option>
                                                    <option value="monthly">Monthly</option>
                                                    <option value="yearly">Yearly</option>
                                                </select>
                                                <p className="text-xs text-zinc-600 mt-2">Users cannot set intervals faster than this.</p>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Reminder Window (Days)</label>
                                                <input
                                                    type="number"
                                                    value={settings.free_reminder_window || 2}
                                                    onChange={(e) => setSettings({ ...settings, free_reminder_window: parseInt(e.target.value) || 0 })}
                                                    className="bg-[#18181b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-zinc-500 focus:outline-none text-lg"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pro Tier Alerts */}
                                    <div className="p-8 bg-[#09090b] rounded-3xl border border-[#27272a] relative overflow-hidden group hover:border-blue-500/50 transition-all shadow-lg shadow-blue-500/5">
                                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                            <Zap className="w-24 h-24 text-blue-500" />
                                        </div>
                                        <h4 className="font-black text-xl mb-6 text-blue-400 flex items-center gap-2">
                                            <span className="w-2 h-8 bg-blue-500 rounded-full"></span> Pro Tier Limits
                                        </h4>
                                        <div className="space-y-6 relative z-10">
                                            <div>
                                                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Max Frequency</label>
                                                <select
                                                    value={settings.pro_summary_freq || 'weekly'}
                                                    onChange={(e) => setSettings({ ...settings, pro_summary_freq: e.target.value })}
                                                    className="bg-[#18181b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg text-blue-400 appearance-none cursor-pointer hover:bg-[#202023] transition-colors"
                                                >
                                                    <option value="daily">Daily</option>
                                                    <option value="weekly">Weekly</option>
                                                    <option value="monthly">Monthly</option>
                                                </select>
                                                <p className="text-xs text-zinc-600 mt-2">Extended alerting privileges.</p>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Reminder Window (Days)</label>
                                                <input
                                                    type="number"
                                                    value={settings.pro_reminder_window || 7}
                                                    onChange={(e) => setSettings({ ...settings, pro_reminder_window: parseInt(e.target.value) || 0 })}
                                                    className="bg-[#18181b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg text-blue-400"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Data Sharing Settings */}
                        <section className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl">
                            <div className="p-6 border-b border-[#27272a] flex items-center gap-3 bg-emerald-500/5">
                                <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                    <Database className="w-5 h-5 text-emerald-500" />
                                </div>
                                <h2 className="text-xl font-bold">Data Sharing Economy</h2>
                            </div>
                            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Default Token Cost per Share</label>
                                    <input
                                        type="number"
                                        value={settings.default_share_token_cost || 1}
                                        onChange={(e) => setSettings({ ...settings, default_share_token_cost: parseInt(e.target.value) || 0 })}
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none text-lg text-emerald-400"
                                    />
                                    <p className="text-xs text-zinc-600 mt-2">How many tokens it costs to redeem a share key.</p>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Free Monthly Shares (Standard)</label>
                                    <input
                                        type="number"
                                        value={settings.free_monthly_shares || 2}
                                        onChange={(e) => setSettings({ ...settings, free_monthly_shares: parseInt(e.target.value) || 0 })}
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none text-lg text-emerald-400"
                                    />
                                    <p className="text-xs text-zinc-600 mt-2">Free shares allowed per month for Standard users.</p>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'tokens' && (
                    <div className="space-y-8">
                        {/* Create New Package */}
                        <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] mb-8">
                            <h2 className="text-2xl font-bold flex items-center gap-3 mb-6">
                                <Plus className="w-6 h-6 text-blue-500" /> Create Token Package
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Package Name</label>
                                    <input
                                        type="text"
                                        value={newTokenPackage.name}
                                        onChange={(e) => setNewTokenPackage({ ...newTokenPackage, name: e.target.value })}
                                        placeholder="e.g. Starter Pack"
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Token Count</label>
                                    <input
                                        type="number"
                                        value={newTokenPackage.token_count}
                                        onChange={(e) => setNewTokenPackage({ ...newTokenPackage, token_count: parseInt(e.target.value) || 0 })}
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Price (BDT)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-3 text-zinc-500 font-bold">৳</span>
                                        <input
                                            type="number"
                                            value={newTokenPackage.price_bdt}
                                            onChange={(e) => setNewTokenPackage({ ...newTokenPackage, price_bdt: parseInt(e.target.value) || 0 })}
                                            className="bg-[#09090b] border border-[#27272a] rounded-xl pl-10 pr-4 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleCreateTokenPackage}
                                disabled={saving || !newTokenPackage.name || newTokenPackage.token_count <= 0}
                                className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Create Bundle
                            </button>
                        </div>

                        {/* Existing Packages */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {tokenPackages.map((pkg) => (
                                <div key={pkg.id} className="bg-[#18181b] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl flex flex-col relative group">
                                    <button
                                        onClick={() => handleDeleteTokenPackage(pkg.id)}
                                        className="absolute top-4 right-4 p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all opacity-0 group-hover:opacity-100 z-10"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>

                                    <div className="p-6 border-b border-[#27272a] bg-zinc-500/5">
                                        <h3 className="text-xl font-black uppercase tracking-tighter text-zinc-300">{pkg.name}</h3>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        <div>
                                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Tokens</label>
                                            <input
                                                type="number"
                                                value={pkg.token_count}
                                                onChange={(e) => handleUpdateTokenPackage(pkg.id, { ...pkg, token_count: parseInt(e.target.value) })}
                                                className="w-full bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Price (BDT)</label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-3 text-zinc-500 font-bold">৳</span>
                                                <input
                                                    type="number"
                                                    value={pkg.price_bdt}
                                                    onChange={(e) => handleUpdateTokenPackage(pkg.id, { ...pkg, price_bdt: parseInt(e.target.value) })}
                                                    className="w-full bg-[#09090b] border border-[#27272a] rounded-xl pl-10 pr-4 py-3 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'coupons' && (
                    <div className="space-y-8">
                        {/* Generate Coupon */}
                        <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] mb-8">
                            <h2 className="text-2xl font-bold flex items-center gap-3 mb-6">
                                <Plus className="w-6 h-6 text-blue-500" /> Generate New Coupon
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Duration (Months)</label>
                                    <select
                                        value={newCoupon.duration}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, duration: parseInt(e.target.value) })}
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value={1}>1 Month</option>
                                        <option value={3}>3 Months</option>
                                        <option value={6}>6 Months</option>
                                        <option value={12}>12 Months</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-widest">Target Email (Optional)</label>
                                    <input
                                        type="email"
                                        value={newCoupon.email}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, email: e.target.value })}
                                        placeholder="user@example.com"
                                        className="bg-[#09090b] border border-[#27272a] rounded-xl px-5 py-3 w-full font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleGenerateCoupon}
                                disabled={saving}
                                className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all disabled:opacity-50"
                            >
                                Generate Coupon Code
                            </button>
                        </div>

                        {/* Coupon List */}
                        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-zinc-900/50 border-b border-[#27272a]">
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Code</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Duration</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Target User</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Status</th>
                                            <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#27272a]">
                                        {coupons.map((coupon) => (
                                            <tr key={coupon.id} className="hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-6 py-4 font-mono font-black text-blue-400">{coupon.code}</td>
                                                <td className="px-6 py-4 font-bold">{coupon.duration_months}m</td>
                                                <td className="px-6 py-4 text-zinc-400 text-sm">{coupon.target_user_email || 'Anyone'}</td>
                                                <td className="px-6 py-4">
                                                    {coupon.is_used ? (
                                                        <span className="px-2 py-1 bg-zinc-800 text-zinc-500 text-[10px] font-black uppercase rounded">Used</span>
                                                    ) : (
                                                        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase rounded">Active</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => handleDeleteCoupon(coupon.id)}
                                                        className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {coupons.length === 0 && (
                                    <div className="p-12 text-center text-zinc-500 font-medium">No coupons generated yet.</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
