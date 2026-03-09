"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import {
    ShieldCheck,
    Shield,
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
    EyeOff,
    UserCog,
    Ban,
    RotateCcw,
    KeyRound,
    ChevronDown,
    TrendingUp,
    BarChart3,
    CreditCard,
    Download,
    PieChart,
    Database as VaultIcon,
    Terminal,
    Fingerprint,
    Mail,
    LayoutDashboard,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import ModerationPanel from '@/components/ModerationPanel';

export default function AdminDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('analytics');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [analytics, setAnalytics] = useState<any>(null);
    const [financials, setFinancials] = useState<any>(null);

    const [plans, setPlans] = useState<any[]>([]);
    const [settings, setSettings] = useState<any>({});
    const [tokenPackages, setTokenPackages] = useState<any[]>([]);
    const [newTokenPackage, setNewTokenPackage] = useState({ name: '', token_count: 0, price_bdt: 0 });

    const [coupons, setCoupons] = useState<any[]>([]);
    const [newCoupon, setNewCoupon] = useState({ duration: 1, email: '' });

    // User Management State
    const [allUsers, setAllUsers] = useState<any[]>([]);
    const [expandedUser, setExpandedUser] = useState<number | null>(null);
    const [pwInput, setPwInput] = useState<{ [key: number]: string }>({});
    const [userFilter, setUserFilter] = useState('all');
    const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; email: string } | null>(null);

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const fetchData = async () => {
        try {
            const [plansRes, settingsRes, packagesRes, couponsRes, usersRes, analyticsRes, financialsRes] = await Promise.all([
                api.get('/admin/plans'),
                api.get('/admin/settings'),
                api.get('/admin/token-packages'),
                api.get('/coupons/'),
                api.get('/admin/users'),
                api.get('/admin/analytics/summary'),
                api.get('/admin/analytics/financials')
            ]);
            setPlans(plansRes.data);
            setSettings(settingsRes.data);
            setTokenPackages(packagesRes.data);
            setCoupons(couponsRes.data);
            setAllUsers(usersRes.data);
            setAnalytics(analyticsRes.data);
            setFinancials(financialsRes.data);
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
            const formData = new URLSearchParams();
            formData.append('username', loginEmail);
            formData.append('password', loginPassword);

            const response = await api.post('/login/access-token', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;
            // Also update Cookie for page refreshes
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

    // --- User Management Handlers ---
    const handleChangeTier = async (userId: number, newTier: string) => {
        setSaving(true);
        try {
            await api.put(`/admin/users/${userId}/tier`, { tier: newTier });
            setAllUsers(allUsers.map(u => u.id === userId ? { ...u, tier: newTier } : u));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to change tier.");
        } finally { setSaving(false); }
    };

    const handleSubscription = async (userId: number, action: string, days?: number) => {
        setSaving(true);
        try {
            const res = await api.put(`/admin/users/${userId}/subscription`, { action, duration_days: days || 30 });
            // Refresh user list
            const usersRes = await api.get('/admin/users');
            setAllUsers(usersRes.data);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to update subscription.");
        } finally { setSaving(false); }
    };

    const handleChangePassword = async (userId: number) => {
        const newPw = pwInput[userId];
        if (!newPw || newPw.length < 8) { setError("Password must be at least 8 characters."); return; }
        setSaving(true);
        try {
            await api.put(`/admin/users/${userId}/password`, { new_password: newPw });
            setPwInput({ ...pwInput, [userId]: '' });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to change password.");
        } finally { setSaving(false); }
    };

    const handleToggleActive = async (userId: number, currentlyActive: boolean) => {
        setSaving(true);
        try {
            if (currentlyActive) {
                await api.post(`/admin/users/${userId}/deactivate`);
            } else {
                await api.post(`/admin/users/${userId}/reactivate`);
            }
            setAllUsers(allUsers.map(u => u.id === userId ? { ...u, is_active: !currentlyActive } : u));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to toggle user status.");
        } finally { setSaving(false); }
    };

    const handleDeleteUser = async (userId: number) => {
        setSaving(true);
        try {
            await api.delete(`/admin/users/${userId}`);
            setAllUsers(allUsers.filter(u => u.id !== userId));
            setExpandedUser(null);
            setDeleteConfirm(null);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to delete user.");
        } finally { setSaving(false); }
    };

    const handleExportUsers = async () => {
        try {
            const response = await api.get('/admin/users/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `margadeep_users_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            setError("Failed to export user data.");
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
                        onClick={() => router.push('/dashboard')}
                        className="w-full mt-6 text-zinc-600 hover:text-zinc-400 font-bold text-sm transition-colors"
                    >
                        Back to Public Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const sidebarItems = [
        { key: 'analytics', label: 'Business Intelligence', icon: BarChart3 },
        { key: 'financials', label: 'Financial Statements', icon: CreditCard },
        { key: 'users', label: 'User Management', icon: Users },
        { key: 'vault', label: 'Developer Vault', icon: VaultIcon },
        { key: 'plans', label: 'Subscription Plans', icon: Crown },
        { key: 'settings', label: 'Global Settings', icon: Settings },
        { key: 'tokens', label: 'Token Economy', icon: Zap },
        { key: 'coupons', label: 'Coupons', icon: DollarSign },
        { key: 'moderation', label: 'Moderation', icon: Shield },
    ];

    const handleSwitchToUserView = () => {
        router.push('/dashboard');
    };

    const handleLogout = async () => {
        const Cookies = (await import('js-cookie')).default;
        Cookies.remove('token');
        delete api.defaults.headers.common['Authorization'];
        router.push('/');
    };

    return (
        <div className="flex h-screen bg-[#09090b] text-white overflow-hidden relative">
            {/* ===== MOBILE HEADER ===== */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 bg-[#0c0c0f] border-b border-[#1a1a1f] flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black italic tracking-tighter uppercase text-lg">MargaDeep Admin</span>
                </div>
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-2 hover:bg-zinc-800 rounded-xl transition-colors"
                >
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* ===== MOBILE MENU OVERLAY ===== */}
            {mobileMenuOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* ===== LEFT SIDEBAR (Desktop & Mobile) ===== */}
            <aside className={`
                fixed lg:static inset-y-0 left-0 z-50 
                w-[280px] bg-[#0c0c0f] border-r border-[#1a1a1f] 
                flex flex-col transform transition-transform duration-300 ease-in-out
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-6 pb-4">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <ShieldCheck className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tight">MARGA<span className="text-blue-500">DEEP</span></h1>
                            <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Admin Panel</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 px-3 space-y-1">
                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest px-3 mb-3">System</p>
                    {sidebarItems.map((item) => (
                        <button
                            key={item.key}
                            onClick={() => {
                                setActiveTab(item.key);
                                setMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${activeTab === item.key
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                : 'text-zinc-500 hover:text-white hover:bg-[#1a1a1f]'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 ${activeTab === item.key ? 'text-white' : 'text-zinc-500 group-hover:text-blue-500'} transition-colors`} />
                            <span className="font-bold text-sm tracking-tight">{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="p-4 border-t border-[#1a1a1f]">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5 text-red-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-zinc-300 truncate tracking-tight">Super Admin</p>
                            <p className="text-[10px] text-zinc-600 truncate font-medium">pdrubo064@gmail.com</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <button
                            onClick={handleSwitchToUserView}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group hover:bg-emerald-500/10 text-emerald-500"
                        >
                            <LayoutDashboard className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-sm tracking-tight text-left">User View</span>
                        </button>

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group hover:bg-red-500/10 text-zinc-500 hover:text-red-500"
                        >
                            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-sm tracking-tight text-left">Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* ===== MAIN CONTENT ===== */}
            <main className="flex-1 overflow-y-auto bg-[#09090b] p-6 lg:p-12 pt-24 lg:pt-12">
                <div className="p-8 pb-20 max-w-6xl">
                    <div className="mb-8">
                        <h2 className="text-2xl font-black tracking-tight">{sidebarItems.find(s => s.key === activeTab)?.label}</h2>
                        <p className="text-sm text-zinc-500 mt-1">
                            {activeTab === 'analytics' && 'Growth metrics, MRR, and platform health analytics.'}
                            {activeTab === 'financials' && 'Detailed revenue tracking and financial performance.'}
                            {activeTab === 'users' && 'View, manage, and control all user accounts.'}
                            {activeTab === 'vault' && 'Secure, hardcoded API and Payment Gateway credentials.'}
                            {activeTab === 'plans' && 'Configure subscription plans and pricing.'}
                            {activeTab === 'settings' && 'System-wide defaults and tier constraints.'}
                            {activeTab === 'tokens' && 'Manage token packages and pricing.'}
                            {activeTab === 'coupons' && 'Generate and manage promotional coupons.'}
                            {activeTab === 'moderation' && 'Review and moderate user-submitted opportunities.'}
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-4 rounded-2xl mb-6 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5" />
                            <p className="font-bold text-sm">{error}</p>
                            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-white"><XCircle className="w-4 h-4" /></button>
                        </div>
                    )}

                    {success && (
                        <div className="fixed bottom-8 right-8 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50">
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-bold">Changes Saved Successfully!</span>
                        </div>
                    )}

                    {/* ===== ANALYTICS TAB ===== */}
                    {activeTab === 'analytics' && analytics && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Users className="w-16 h-16 text-blue-500" />
                                    </div>
                                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Total Users</p>
                                    <h3 className="text-3xl font-black text-white">{analytics.total_users}</h3>
                                    <p className="text-xs text-emerald-400 font-bold mt-2 flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3" /> +{analytics.growth_rate}% this month
                                    </p>
                                </div>

                                <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Zap className="w-16 h-16 text-amber-500" />
                                    </div>
                                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Active Users</p>
                                    <h3 className="text-3xl font-black text-white">{analytics.active_users}</h3>
                                    <p className="text-xs text-zinc-500 font-bold mt-2">
                                        {Math.round((analytics.active_users / analytics.total_users) * 100 || 0)}% engagement rate
                                    </p>
                                </div>

                                <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <DollarSign className="w-16 h-16 text-emerald-500" />
                                    </div>
                                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Monthly Recurring Revenue</p>
                                    <h3 className="text-3xl font-black text-white">৳{analytics.mrr.toLocaleString()}</h3>
                                    <p className="text-xs text-blue-400 font-bold mt-2 tracking-tight">
                                        Estimated from active Pro/Elite tiers
                                    </p>
                                </div>

                                <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <XCircle className="w-16 h-16 text-red-500" />
                                    </div>
                                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Churn Rate</p>
                                    <h3 className="text-3xl font-black text-white">{analytics.churn_rate}%</h3>
                                    <p className="text-xs text-zinc-500 font-bold mt-2">
                                        Users lost in last 30 days
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="bg-[#18181b] p-8 rounded-3xl border border-[#27272a] shadow-xl">
                                    <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                                        <BarChart3 className="w-6 h-6 text-blue-500" /> User Growth Velocity
                                    </h3>
                                    <div className="h-64 flex items-end gap-2 px-4">
                                        {/* Simple Simulated Chart */}
                                        {[40, 55, 45, 70, 85, 95, 100].map((h, i) => (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                                <div
                                                    className="w-full bg-blue-600/20 group-hover:bg-blue-600/40 rounded-t-lg transition-all duration-500"
                                                    style={{ height: `${h}%` }}
                                                >
                                                    <div className="w-full h-1 bg-blue-500 rounded-full" />
                                                </div>
                                                <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-tighter">Day {i * 4 + 1}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[#18181b] p-8 rounded-3xl border border-[#27272a] shadow-xl">
                                    <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                                        <PieChart className="w-6 h-6 text-amber-500" /> Tier Distribution
                                    </h3>
                                    <div className="space-y-6">
                                        {[
                                            { label: 'Elite', count: allUsers.filter(u => u.tier === 'Elite').length, color: 'bg-amber-500', icon: Crown },
                                            { label: 'Pro', count: allUsers.filter(u => u.tier === 'Pro').length, color: 'bg-blue-500', icon: Zap },
                                            { label: 'Standard', count: allUsers.filter(u => u.tier === 'Standard' || !u.tier).length, color: 'bg-zinc-600', icon: Users },
                                        ].map((tier, i) => (
                                            <div key={i} className="space-y-2">
                                                <div className="flex justify-between items-center text-sm font-bold">
                                                    <span className="flex items-center gap-2"><tier.icon className="w-4 h-4 text-zinc-500" /> {tier.label}</span>
                                                    <span className="text-zinc-500">{Math.round((tier.count / allUsers.length) * 100 || 0)}%</span>
                                                </div>
                                                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                                    <div className={`h-full ${tier.color} transition-all duration-1000 delay-300`} style={{ width: `${(tier.count / allUsers.length) * 100 || 0}%` }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== FINANCIALS TAB ===== */}
                    {activeTab === 'financials' && financials && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-[#18181b] p-8 rounded-3xl border border-[#27272a] shadow-xl flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Current Month Revenue</p>
                                    <h2 className="text-5xl font-black text-white italic">৳{financials.current_month_revenue.toLocaleString()}</h2>
                                    <div className="mt-3 flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${financials.revenue_growth >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                            {financials.revenue_growth >= 0 ? '+' : ''}{financials.revenue_growth}% vs last month
                                        </span>
                                        <span className="text-xs text-zinc-500 font-medium">Monthly Statement Summary</span>
                                    </div>
                                </div>
                                <div className="hidden md:flex gap-4">
                                    <div className="text-right border-r border-[#27272a] pr-6">
                                        <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Total Transactions</p>
                                        <p className="text-xl font-black">{financials.total_transactions}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Global Earnings</p>
                                        <p className="text-xl font-black text-blue-500">৳{analytics?.total_revenue.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl">
                                <div className="p-6 border-b border-[#27272a] flex items-center justify-between">
                                    <h3 className="text-lg font-bold flex items-center gap-3">
                                        <CreditCard className="w-5 h-5 text-emerald-500" /> Recent Transactions
                                    </h3>
                                    <button className="text-xs font-bold text-blue-500 hover:text-white transition-colors uppercase tracking-widest">View All Statements</button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#141418] text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-[#27272a]">
                                                <th className="px-6 py-4">Transaction ID</th>
                                                <th className="px-6 py-4">User ID</th>
                                                <th className="px-6 py-4">Amount</th>
                                                <th className="px-6 py-4">Date</th>
                                                <th className="px-6 py-4">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#27272a]">
                                            {financials.recent_purchases.map((p: any) => (
                                                <tr key={p.id} className="hover:bg-[#1a1a1e] transition-colors group">
                                                    <td className="px-6 py-4 font-mono text-xs text-zinc-400 group-hover:text-white">{p.transaction_id}</td>
                                                    <td className="px-6 py-4 text-sm font-bold">User #{p.user_id}</td>
                                                    <td className="px-6 py-4 text-sm font-black text-emerald-400">৳{p.amount.toLocaleString()}</td>
                                                    <td className="px-6 py-4 text-xs text-zinc-500">{new Date(p.date).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500 uppercase">
                                                            {p.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            {financials.recent_purchases.length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-12 text-center text-zinc-600 font-bold uppercase tracking-widest">
                                                        No transactions found this cycle
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== DEVELOPER VAULT TAB ===== */}
                    {activeTab === 'vault' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3">
                                <Fingerprint className="w-5 h-5 text-red-500" />
                                <p className="text-xs font-bold text-red-400 uppercase tracking-widest">
                                    Security Protocol: All credentials in this vault are hardcoded in the system core and cannot be edited via the UI.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Stripe Section */}
                                <div className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl">
                                    <div className="p-6 border-b border-[#27272a] bg-blue-500/5 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-500/10 rounded-lg">
                                                <CreditCard className="w-5 h-5 text-blue-500" />
                                            </div>
                                            <h3 className="text-lg font-bold">Stripe Gateway (USD)</h3>
                                        </div>
                                        <span className="px-2 py-1 rounded bg-zinc-800 text-[10px] font-black uppercase text-zinc-500">Read Only</span>
                                    </div>
                                    <div className="p-6 space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Public Key</label>
                                            <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-blue-400 truncate">
                                                pk_test_****************************
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Secret Key</label>
                                            <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-500 select-none">
                                                sk_test_••••••••••••••••••••••••••••
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Webhook Secret</label>
                                            <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-500 select-none">
                                                whsec_••••••••••••••••••••••••••••
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* bKash Section */}
                                <div className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl">
                                    <div className="p-6 border-b border-[#27272a] bg-pink-500/5 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-pink-500/10 rounded-lg">
                                                <Zap className="w-5 h-5 text-pink-500" />
                                            </div>
                                            <h3 className="text-lg font-bold">bKash Merchant (BDT)</h3>
                                        </div>
                                        <span className="px-2 py-1 rounded bg-zinc-800 text-[10px] font-black uppercase text-zinc-500">Read Only</span>
                                    </div>
                                    <div className="p-6 space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">App Key</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-pink-400 truncate">
                                                    BK_APP_KEY_HARDCODED
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">App Secret</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-500 select-none">
                                                    ••••••••••••••••
                                                </div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Username</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-300">
                                                    MARGADEEP_MERCHANT
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Password</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-500 select-none">
                                                    ••••••••
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Email SMTP Section */}
                                <div className="bg-[#18181b] rounded-3xl border border-[#27272a] overflow-hidden shadow-xl lg:col-span-2">
                                    <div className="p-6 border-b border-[#27272a] bg-emerald-500/5 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-emerald-500/10 rounded-lg">
                                                <Mail className="w-5 h-5 text-emerald-500" />
                                            </div>
                                            <h3 className="text-lg font-bold">Email Communication (SMTP)</h3>
                                        </div>
                                        <span className="px-2 py-1 rounded bg-zinc-800 text-[10px] font-black uppercase text-zinc-500">Read Only</span>
                                    </div>
                                    <div className="p-6">
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Host</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-xs text-zinc-300 font-bold">
                                                    smtp.gmail.com
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Port</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-xs text-zinc-300 font-bold">
                                                    587 (TLS)
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">System Email</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-xs text-emerald-400 font-bold">
                                                    system@margadeep.com
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">App Password</label>
                                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 font-mono text-xs text-zinc-500 select-none">
                                                    •••• •••• •••• ••••
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-600/10 border border-blue-600/20 p-6 rounded-3xl flex items-start gap-4">
                                <Terminal className="w-6 h-6 text-blue-500 shrink-0 mt-1" />
                                <div>
                                    <h4 className="font-bold text-blue-400 mb-1">Developer Note</h4>
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        To activate live payments, go to <code className="text-zinc-200">backend/app/core/config.py</code> and update the production environment variables. The UI will automatically reflect the masked values once connected to the live API.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== USERS TAB ===== */}
                    {activeTab === 'users' && (
                        <div className="space-y-4">
                            <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a] mb-4">
                                <h2 className="text-2xl font-bold flex items-center gap-3 mb-5">
                                    <Users className="w-6 h-6 text-blue-500" /> User Management
                                    <span className="ml-auto text-sm text-zinc-500 font-medium">{allUsers.length} total</span>
                                    <button
                                        onClick={handleExportUsers}
                                        className="ml-4 flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-white hover:text-black rounded-xl text-xs font-bold transition-all"
                                    >
                                        <Download className="w-3.5 h-3.5" /> Export CSV
                                    </button>
                                </h2>
                                {/* Category Filter Pills */}
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { key: 'all', label: 'All', count: allUsers.length, color: 'blue' },
                                        { key: 'admin', label: 'Admins', count: allUsers.filter(u => u.is_admin).length, color: 'red' },
                                        { key: 'elite', label: 'Elite', count: allUsers.filter(u => u.tier === 'Elite' && !u.is_admin).length, color: 'amber' },
                                        { key: 'pro', label: 'Pro', count: allUsers.filter(u => u.tier === 'Pro').length, color: 'blue' },
                                        { key: 'standard', label: 'Standard', count: allUsers.filter(u => u.tier === 'Standard' || u.tier === 'Free' || !u.tier).length, color: 'zinc' },
                                        { key: 'inactive', label: 'Inactive', count: allUsers.filter(u => !u.is_active).length, color: 'red' },
                                    ].map(f => (
                                        <button
                                            key={f.key}
                                            onClick={() => setUserFilter(f.key)}
                                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${userFilter === f.key
                                                ? f.color === 'red' ? 'bg-red-500 text-white'
                                                    : f.color === 'amber' ? 'bg-amber-500 text-black'
                                                        : f.color === 'zinc' ? 'bg-zinc-500 text-white'
                                                            : 'bg-blue-600 text-white'
                                                : 'bg-[#27272a] text-zinc-400 hover:bg-[#333] hover:text-zinc-200'
                                                }`}
                                        >
                                            {f.label}
                                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${userFilter === f.key ? 'bg-white/20' : 'bg-[#18181b]'
                                                }`}>{f.count}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {allUsers
                                .filter(user => {
                                    if (userFilter === 'all') return true;
                                    if (userFilter === 'admin') return user.is_admin;
                                    if (userFilter === 'elite') return user.tier === 'Elite' && !user.is_admin;
                                    if (userFilter === 'pro') return user.tier === 'Pro';
                                    if (userFilter === 'standard') return user.tier === 'Standard' || user.tier === 'Free' || !user.tier;
                                    if (userFilter === 'inactive') return !user.is_active;
                                    return true;
                                })
                                .map((user) => (
                                    <div key={user.id} className="bg-[#18181b] border border-[#27272a] rounded-2xl overflow-hidden shadow-lg">
                                        {/* User Row */}
                                        <button
                                            onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                                            className="w-full flex items-center gap-4 p-5 hover:bg-[#1f1f23] transition-colors text-left"
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${user.is_admin ? 'bg-red-500/20 text-red-400' :
                                                user.tier === 'Elite' ? 'bg-amber-500/20 text-amber-400' :
                                                    user.tier === 'Pro' ? 'bg-blue-500/20 text-blue-400' :
                                                        'bg-zinc-700/50 text-zinc-400'
                                                }`}>
                                                {user.is_admin ? <ShieldCheck className="w-5 h-5" /> : user.email[0].toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate">{user.email}</p>
                                                <p className="text-xs text-zinc-500">{user.role}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${user.tier === 'Elite' ? 'bg-amber-500/10 text-amber-500' :
                                                user.tier === 'Pro' ? 'bg-blue-500/10 text-blue-400' :
                                                    'bg-zinc-800 text-zinc-500'
                                                }`}>{user.tier}</span>
                                            {user.is_admin && <span className="px-3 py-1 rounded-lg text-[10px] font-black uppercase bg-red-500/10 text-red-400">Admin</span>}
                                            <span className={`w-2.5 h-2.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-red-500'}`} title={user.is_active ? 'Active' : 'Inactive'} />
                                            <ChevronDown className={`w-5 h-5 text-zinc-600 transition-transform ${expandedUser === user.id ? 'rotate-180' : ''}`} />
                                        </button>

                                        {/* Expanded Actions */}
                                        {expandedUser === user.id && (
                                            <div className="border-t border-[#27272a] bg-[#111114] p-6 space-y-5">
                                                {/* Info Row */}
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                    <div><span className="text-zinc-500 text-xs block mb-1">ID</span><span className="font-bold">{user.id}</span></div>
                                                    <div><span className="text-zinc-500 text-xs block mb-1">Tokens</span><span className="font-bold text-emerald-400">{user.token_balance}</span></div>
                                                    <div><span className="text-zinc-500 text-xs block mb-1">Status</span><span className={`font-bold ${user.is_active ? 'text-emerald-400' : 'text-red-400'}`}>{user.is_active ? 'Active' : 'Inactive'}</span></div>
                                                    <div><span className="text-zinc-500 text-xs block mb-1">Sub Expires</span><span className="font-bold text-zinc-300">{user.subscription_end ? new Date(user.subscription_end).toLocaleDateString() : '—'}</span></div>
                                                </div>

                                                {/* Tier Change */}
                                                <div className="flex items-center gap-3">
                                                    <UserCog className="w-4 h-4 text-zinc-500" />
                                                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Tier:</span>
                                                    {['Standard', 'Pro', 'Elite'].map(t => (
                                                        <button
                                                            key={t}
                                                            onClick={() => handleChangeTier(user.id, t)}
                                                            disabled={saving || user.tier === t}
                                                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${user.tier === t ? 'bg-blue-600 text-white' : 'bg-[#1a1a1e] text-zinc-400 hover:bg-[#27272a] border border-[#27272a]'
                                                                }`}
                                                        >{t}</button>
                                                    ))}
                                                </div>

                                                {/* Subscription */}
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <Crown className="w-4 h-4 text-zinc-500" />
                                                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Sub:</span>
                                                    <button onClick={() => handleSubscription(user.id, 'renew', 30)} disabled={saving} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all">+30 Days</button>
                                                    <button onClick={() => handleSubscription(user.id, 'renew', 90)} disabled={saving} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all">+90 Days</button>
                                                    <button onClick={() => handleSubscription(user.id, 'renew', 365)} disabled={saving} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all">+1 Year</button>
                                                    <button onClick={() => handleSubscription(user.id, 'cancel')} disabled={saving} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">Cancel Sub</button>
                                                </div>

                                                {/* Password */}
                                                <div className="flex items-center gap-3">
                                                    <KeyRound className="w-4 h-4 text-zinc-500" />
                                                    <input
                                                        type="text"
                                                        placeholder="New password (min 8 chars)"
                                                        value={pwInput[user.id] || ''}
                                                        onChange={(e) => setPwInput({ ...pwInput, [user.id]: e.target.value })}
                                                        className="flex-1 bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    />
                                                    <button
                                                        onClick={() => handleChangePassword(user.id)}
                                                        disabled={saving || !pwInput[user.id] || (pwInput[user.id]?.length || 0) < 8}
                                                        className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 transition-all disabled:opacity-40"
                                                    >Change Password</button>
                                                </div>

                                                {/* Deactivate/Reactivate + Remove */}
                                                <div className="flex items-center gap-3 pt-2 border-t border-[#27272a]">
                                                    {!user.is_admin && (
                                                        <button
                                                            onClick={() => handleToggleActive(user.id, user.is_active)}
                                                            disabled={saving}
                                                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${user.is_active
                                                                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                                                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                                                }`}
                                                        >
                                                            {user.is_active ? <><Ban className="w-4 h-4" /> Deactivate</> : <><RotateCcw className="w-4 h-4" /> Reactivate</>}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => setDeleteConfirm({ id: user.id, email: user.email })}
                                                        disabled={saving}
                                                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white transition-all ml-auto"
                                                    >
                                                        <Trash2 className="w-4 h-4" /> Remove Account
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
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

                {/* Delete Confirmation Modal */}
                {deleteConfirm && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                        <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                                    <Trash2 className="w-5 h-5 text-red-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black">Delete Account</h3>
                                    <p className="text-xs text-zinc-500">This action cannot be undone</p>
                                </div>
                            </div>
                            <p className="text-sm text-zinc-400">Are you sure you want to permanently delete <span className="font-bold text-white">{deleteConfirm.email}</span>? All data will be lost.</p>
                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#27272a] hover:bg-[#333] transition-all">Cancel</button>
                                <button onClick={() => handleDeleteUser(deleteConfirm.id)} disabled={saving} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold bg-red-600 hover:bg-red-700 text-white transition-all flex items-center justify-center gap-2">
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'moderation' && <ModerationPanel />}
            </main>
        </div>
    );
}
