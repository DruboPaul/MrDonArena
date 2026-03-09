'use client';

import { useState, useEffect } from 'react';
import {
    Settings,
    MapPin,
    Phone,
    Mail,
    ShieldCheck,
    Image as ImageIcon,
    MessageSquare,
    Globe,
    Save,
    Loader2,
    Activity,
    Lock,
    Edit3,
    X,
    Send,
    Hash
} from 'lucide-react';
import api from '@/lib/api';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface Admin {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    adminEmail: string | null;
    messenger: string | null;
    whatsapp: string | null;
    telegramBotId: string | null;
    telegramChatId: string | null;
    createdAt: string;
    isActive: boolean;
}

export default function AdminSettings() {
    const [activeTab, setActiveTab] = useState('general');
    const [admins, setAdmins] = useState<Admin[]>([]);
    const [showAddAdmin, setShowAddAdmin] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState<string | null>(null);
    const [newAdmin, setNewAdmin] = useState({
        name: '', email: '', phone: '',
        adminEmail: '', messenger: '', whatsapp: '', telegramBotId: ''
    });
    const [editData, setEditData] = useState<any>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<any>({});

    // Shared admin password
    const [adminPassword, setAdminPassword] = useState('');
    const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
    const [isSettingPassword, setIsSettingPassword] = useState(false);

    useEffect(() => {
        fetchSettings();
        fetchAdmins();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await api.get('/admin/settings');
            setFormData(data);
        } catch (error) {
            toast.error('Failed to load settings');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAdmins = async () => {
        try {
            const { data } = await api.get('/admin/admins');
            setAdmins(data);
        } catch (error) {
            console.error('Failed to load admins');
        }
    };

    const handleSave = async (key: string, val?: any) => {
        setIsSaving(true);
        try {
            const value = val !== undefined ? val : formData[key];
            await api.put('/admin/settings', { [key]: value });
            toast.success('Setting updated');
        } catch (error) {
            console.error(error);
            toast.error('Failed to save setting');
        } finally {
            setIsSaving(false);
        }
    };

    const [telegramIds, setTelegramIds] = useState<string[]>([]);
    const [newTelegramId, setNewTelegramId] = useState('');

    useEffect(() => {
        if (formData['adminTelegramIds']) {
            setTelegramIds(formData['adminTelegramIds'].split(',').filter(Boolean));
        }
    }, [formData]);

    const addTelegramId = () => {
        if (!newTelegramId.trim()) return;
        if (telegramIds.includes(newTelegramId.trim())) {
            toast.error('ID already exists');
            return;
        }
        const newIds = [...telegramIds, newTelegramId.trim()];
        setTelegramIds(newIds);
        setNewTelegramId('');
        handleSave('adminTelegramIds', newIds.join(','));
    };

    const removeTelegramId = (id: string) => {
        const newIds = telegramIds.filter(i => i !== id);
        setTelegramIds(newIds);
        handleSave('adminTelegramIds', newIds.join(','));
    };

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/admin/admins', {
                name: newAdmin.name,
                email: newAdmin.email,
                phone: newAdmin.phone || undefined,
                adminEmail: newAdmin.adminEmail || undefined,
                messenger: newAdmin.messenger || undefined,
                whatsapp: newAdmin.whatsapp || undefined,
                telegramBotId: newAdmin.telegramBotId || undefined
            });
            toast.success('Admin created successfully');
            setShowAddAdmin(false);
            setNewAdmin({ name: '', email: '', phone: '', adminEmail: '', messenger: '', whatsapp: '', telegramBotId: '' });
            fetchAdmins();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to create admin');
        }
    };

    const handleUpdateAdmin = async (id: string) => {
        try {
            await api.put(`/admin/admins/${id}`, editData);
            toast.success('Admin updated');
            setEditingAdmin(null);
            setEditData({});
            fetchAdmins();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to update admin');
        }
    };

    const handleDeleteAdmin = async (id: string) => {
        if (!confirm('Are you sure you want to delete this admin?')) return;
        try {
            await api.delete(`/admin/admins/${id}`);
            toast.success('Admin deleted');
            fetchAdmins();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to delete admin');
        }
    };

    const handleSetAdminPassword = async () => {
        if (adminPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (adminPassword !== confirmAdminPassword) {
            toast.error('Passwords do not match');
            return;
        }
        setIsSettingPassword(true);
        try {
            await api.post('/admin/admins/set-password', { password: adminPassword });
            toast.success('Admin password updated for all admin accounts');
            setAdminPassword('');
            setConfirmAdminPassword('');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to set password');
        } finally {
            setIsSettingPassword(false);
        }
    };

    const startEdit = (admin: Admin) => {
        setEditingAdmin(admin.id);
        setEditData({
            name: admin.name,
            email: admin.email,
            phone: admin.phone || '',
            adminEmail: admin.adminEmail || '',
            messenger: admin.messenger || '',
            whatsapp: admin.whatsapp || '',
            telegramBotId: admin.telegramBotId || ''
        });
    };

    return (
        <AdminLayout>
            <div className="space-y-10 max-w-5xl">
                <div>
                    <h1 className="text-3xl font-black text-text-black tracking-tight">System Configuration</h1>
                    <p className="text-sm font-medium text-gray-500 mt-1">Global parameters & Access Control</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={cn(
                            "pb-4 px-2 text-sm font-bold transition-all",
                            activeTab === 'general'
                                ? "text-primary border-b-2 border-primary"
                                : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        General Settings
                    </button>
                    <button
                        onClick={() => setActiveTab('admins')}
                        className={cn(
                            "pb-4 px-2 text-sm font-bold transition-all",
                            activeTab === 'admins'
                                ? "text-primary border-b-2 border-primary"
                                : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Admin Management
                    </button>
                </div>

                {isLoading ? (
                    <div className="h-64 flex flex-col items-center justify-center text-primary gap-4">
                        <Loader2 className="animate-spin" size={40} />
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400">Loading Configuration...</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {activeTab === 'general' ? (
                            <>
                                {/* General Branding */}
                                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-border-soft bg-offwhite/30 flex items-center gap-2">
                                        <Globe size={18} className="text-primary" />
                                        <h3 className="text-xs font-black uppercase tracking-widest">General Branding</h3>
                                    </div>
                                    <div className="p-8 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Platform Name</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                                    value={formData['platform_name'] || ''}
                                                    onChange={(e) => setFormData({ ...formData, platform_name: e.target.value })}
                                                    onBlur={() => handleSave('platform_name')}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Support Email</label>
                                                <input
                                                    type="email"
                                                    className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                                    value={formData['support_email'] || ''}
                                                    onChange={(e) => setFormData({ ...formData, support_email: e.target.value })}
                                                    onBlur={() => handleSave('support_email')}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Notification & Security */}
                                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-border-soft bg-offwhite/30 flex items-center gap-2">
                                        <ShieldCheck size={18} className="text-primary" />
                                        <h3 className="text-xs font-black uppercase tracking-widest">Notifications & Security</h3>
                                    </div>
                                    <div className="p-8 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Telegram Bot Token</label>
                                                <input
                                                    type="password"
                                                    className="w-full px-4 py-2.5 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                                    placeholder="••••••••••••••••"
                                                    value={formData['telegram_token'] || ''}
                                                    onChange={(e) => setFormData({ ...formData, telegram_token: e.target.value })}
                                                    onBlur={() => handleSave('telegram_token')}
                                                />
                                            </div>

                                            {/* Telegram Admin IDs */}
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Admin Telegram IDs (For Notifications)</label>
                                                <div className="p-4 bg-offwhite border border-border-soft rounded-xl space-y-4">
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Enter Chat ID (e.g., 123456789)"
                                                            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold"
                                                            value={newTelegramId}
                                                            onChange={(e) => setNewTelegramId(e.target.value)}
                                                            onKeyDown={(e) => e.key === 'Enter' && addTelegramId()}
                                                        />
                                                        <button
                                                            onClick={addTelegramId}
                                                            className="bg-primary text-white px-4 rounded-lg hover:bg-primary-dark transition-colors font-bold text-sm"
                                                        >
                                                            Add
                                                        </button>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {telegramIds.map((id) => (
                                                            <div key={id} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                                                <span className="font-mono text-xs font-bold text-gray-600">{id}</span>
                                                                <button
                                                                    onClick={() => removeTelegramId(id)}
                                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {telegramIds.length === 0 && (
                                                            <p className="text-xs text-gray-400 italic">No IDs configured. Add IDs to receive order alerts.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Admin Email Recipients for Notifications */}
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Admin Email Recipients (For Order Invoice Copies)</label>
                                                <div className="p-4 bg-offwhite border border-border-soft rounded-xl space-y-4">
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="email"
                                                            placeholder="Enter admin email address"
                                                            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold"
                                                            value={formData['_newAdminEmail'] || ''}
                                                            onChange={(e) => setFormData({ ...formData, _newAdminEmail: e.target.value })}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    const email = (formData['_newAdminEmail'] || '').trim();
                                                                    if (!email) return;
                                                                    const existing = (formData['adminNotificationEmails'] || '').split(',').filter(Boolean);
                                                                    if (existing.includes(email)) { toast.error('Email already exists'); return; }
                                                                    const newVal = [...existing, email].join(',');
                                                                    setFormData({ ...formData, adminNotificationEmails: newVal, _newAdminEmail: '' });
                                                                    handleSave('adminNotificationEmails', newVal);
                                                                }
                                                            }}
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const email = (formData['_newAdminEmail'] || '').trim();
                                                                if (!email) return;
                                                                const existing = (formData['adminNotificationEmails'] || '').split(',').filter(Boolean);
                                                                if (existing.includes(email)) { toast.error('Email already exists'); return; }
                                                                const newVal = [...existing, email].join(',');
                                                                setFormData({ ...formData, adminNotificationEmails: newVal, _newAdminEmail: '' });
                                                                handleSave('adminNotificationEmails', newVal);
                                                            }}
                                                            className="bg-primary text-white px-4 rounded-lg hover:bg-primary-dark transition-colors font-bold text-sm"
                                                        >
                                                            Add
                                                        </button>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {(formData['adminNotificationEmails'] || '').split(',').filter(Boolean).map((email: string) => (
                                                            <div key={email} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                                                <Mail size={12} className="text-gray-400" />
                                                                <span className="text-xs font-bold text-gray-600">{email}</span>
                                                                <button
                                                                    onClick={() => {
                                                                        const newVal = (formData['adminNotificationEmails'] || '').split(',').filter((e: string) => e !== email).join(',');
                                                                        setFormData({ ...formData, adminNotificationEmails: newVal });
                                                                        handleSave('adminNotificationEmails', newVal);
                                                                    }}
                                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {!(formData['adminNotificationEmails'] || '').split(',').filter(Boolean).length && (
                                                            <p className="text-xs text-gray-400 italic">No emails configured. Add emails to receive order invoice copies.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase">Admin WhatsApp Numbers (Reference Only)</label>
                                                <div className="p-4 bg-offwhite border border-border-soft rounded-xl space-y-4">
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Enter WhatsApp Number (e.g., +88017...)"
                                                            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold"
                                                            value={formData['_newAdminWhatsapp'] || ''}
                                                            onChange={(e) => setFormData({ ...formData, _newAdminWhatsapp: e.target.value })}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    const num = (formData['_newAdminWhatsapp'] || '').trim();
                                                                    if (!num) return;
                                                                    const existing = (formData['adminWhatsAppNumbers'] || '').split(',').filter(Boolean);
                                                                    if (existing.includes(num)) { toast.error('Number already exists'); return; }
                                                                    const newVal = [...existing, num].join(',');
                                                                    setFormData({ ...formData, adminWhatsAppNumbers: newVal, _newAdminWhatsapp: '' });
                                                                    handleSave('adminWhatsAppNumbers', newVal);
                                                                }
                                                            }}
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const num = (formData['_newAdminWhatsapp'] || '').trim();
                                                                if (!num) return;
                                                                const existing = (formData['adminWhatsAppNumbers'] || '').split(',').filter(Boolean);
                                                                if (existing.includes(num)) { toast.error('Number already exists'); return; }
                                                                const newVal = [...existing, num].join(',');
                                                                setFormData({ ...formData, adminWhatsAppNumbers: newVal, _newAdminWhatsapp: '' });
                                                                handleSave('adminWhatsAppNumbers', newVal);
                                                            }}
                                                            className="bg-primary text-white px-4 rounded-lg hover:bg-primary-dark transition-colors font-bold text-sm"
                                                        >
                                                            Add
                                                        </button>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {(formData['adminWhatsAppNumbers'] || '').split(',').filter(Boolean).map((num: string) => (
                                                            <div key={num} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                                                <Phone size={12} className="text-green-500" />
                                                                <span className="font-mono text-xs font-bold text-gray-600">{num}</span>
                                                                <button
                                                                    onClick={() => {
                                                                        const newVal = (formData['adminWhatsAppNumbers'] || '').split(',').filter((n: string) => n !== num).join(',');
                                                                        setFormData({ ...formData, adminWhatsAppNumbers: newVal });
                                                                        handleSave('adminWhatsAppNumbers', newVal);
                                                                    }}
                                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {!(formData['adminWhatsAppNumbers'] || '').split(',').filter(Boolean).length && (
                                                            <p className="text-xs text-gray-400 italic">No WhatsApp numbers configured.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2 flex items-center justify-between pt-6">
                                                <div>
                                                    <h4 className="text-sm font-bold text-text-black">Maintenance Mode</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Disable platform access for upgrades</p>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only peer"
                                                        checked={formData['maintenance_mode'] === 'true'}
                                                        onChange={(e) => {
                                                            const val = e.target.checked.toString();
                                                            setFormData({ ...formData, maintenance_mode: val });
                                                            handleSave('maintenance_mode');
                                                        }}
                                                    />
                                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            /* Admin Management Tab */
                            <div className="space-y-6">
                                {/* Shared Admin Password */}
                                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-border-soft bg-offwhite/30 flex items-center gap-2">
                                        <Lock size={18} className="text-primary" />
                                        <h3 className="text-xs font-black uppercase tracking-widest">Shared Admin Password</h3>
                                    </div>
                                    <div className="p-6">
                                        <p className="text-xs text-gray-500 mb-4">
                                            Set a shared password for all admin accounts. This password will be used by every admin to login.
                                            Only the super admin can change this.
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input
                                                type="password"
                                                placeholder="New Admin Password"
                                                className="px-4 py-2.5 rounded-xl border border-border-soft bg-offwhite text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                                value={adminPassword}
                                                onChange={(e) => setAdminPassword(e.target.value)}
                                            />
                                            <input
                                                type="password"
                                                placeholder="Confirm Password"
                                                className="px-4 py-2.5 rounded-xl border border-border-soft bg-offwhite text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                                value={confirmAdminPassword}
                                                onChange={(e) => setConfirmAdminPassword(e.target.value)}
                                            />
                                        </div>
                                        <button
                                            onClick={handleSetAdminPassword}
                                            disabled={isSettingPassword || !adminPassword}
                                            className="mt-4 bg-primary text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {isSettingPassword ? <Loader2 className="animate-spin" size={14} /> : <Lock size={14} />}
                                            Update Admin Password
                                        </button>
                                    </div>
                                </div>

                                {/* Admin Accounts */}
                                <div className="bg-white rounded-2xl border border-border-soft shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-border-soft bg-offwhite/30 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck size={18} className="text-primary" />
                                            <h3 className="text-xs font-black uppercase tracking-widest">Admin Accounts</h3>
                                        </div>
                                        <button
                                            onClick={() => setShowAddAdmin(true)}
                                            className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary-dark transition-colors"
                                        >
                                            + Add Admin
                                        </button>
                                    </div>

                                    {/* Add Admin Form */}
                                    {showAddAdmin && (
                                        <div className="p-6 bg-blue-50/50 border-b border-blue-100">
                                            <h4 className="text-xs font-black uppercase tracking-wider text-blue-700 mb-4">New Admin Account</h4>
                                            <form onSubmit={handleCreateAdmin} className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <input
                                                        type="text" placeholder="Full Name *" required
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.name} onChange={e => setNewAdmin({ ...newAdmin, name: e.target.value })}
                                                    />
                                                    <input
                                                        type="email" placeholder="Login Email *" required
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.email} onChange={e => setNewAdmin({ ...newAdmin, email: e.target.value })}
                                                    />
                                                    <input
                                                        type="text" placeholder="Phone Number"
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.phone} onChange={e => setNewAdmin({ ...newAdmin, phone: e.target.value })}
                                                    />
                                                    <input
                                                        type="email" placeholder="Notification Email"
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.adminEmail} onChange={e => setNewAdmin({ ...newAdmin, adminEmail: e.target.value })}
                                                    />
                                                    <input
                                                        type="text" placeholder="Messenger ID"
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.messenger} onChange={e => setNewAdmin({ ...newAdmin, messenger: e.target.value })}
                                                    />
                                                    <input
                                                        type="text" placeholder="WhatsApp Number"
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.whatsapp} onChange={e => setNewAdmin({ ...newAdmin, whatsapp: e.target.value })}
                                                    />
                                                    <input
                                                        type="text" placeholder="Telegram Bot ID"
                                                        className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary/20"
                                                        value={newAdmin.telegramBotId} onChange={e => setNewAdmin({ ...newAdmin, telegramBotId: e.target.value })}
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-400 italic">
                                                    Password is set via the shared admin password above. All admins use the same password.
                                                </p>
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowAddAdmin(false)}
                                                        className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700"
                                                    >
                                                        Create Account
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    )}

                                    <div className="divide-y divide-gray-100">
                                        {admins.map((admin) => (
                                            <div key={admin.id} className="p-6">
                                                {editingAdmin === admin.id ? (
                                                    /* Editing Mode */
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className="text-xs font-black uppercase tracking-wider text-primary">Editing: {admin.name}</h4>
                                                            <button onClick={() => setEditingAdmin(null)} className="text-gray-400 hover:text-gray-600">
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Name</label>
                                                                <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.name} onChange={e => setEditData({ ...editData, name: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Login Email</label>
                                                                <input type="email" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Phone</label>
                                                                <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.phone} onChange={e => setEditData({ ...editData, phone: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Notification Email</label>
                                                                <input type="email" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.adminEmail} onChange={e => setEditData({ ...editData, adminEmail: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Messenger</label>
                                                                <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.messenger} onChange={e => setEditData({ ...editData, messenger: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">WhatsApp</label>
                                                                <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.whatsapp} onChange={e => setEditData({ ...editData, whatsapp: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-[10px] font-bold text-gray-400 uppercase">Telegram Bot ID</label>
                                                                <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                                                    value={editData.telegramBotId} onChange={e => setEditData({ ...editData, telegramBotId: e.target.value })} />
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-end gap-2 pt-2">
                                                            <button onClick={() => setEditingAdmin(null)} className="px-4 py-1.5 text-xs font-bold text-gray-500">Cancel</button>
                                                            <button onClick={() => handleUpdateAdmin(admin.id)} className="px-4 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary-dark">
                                                                Save Changes
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    /* View Mode */
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-start gap-4">
                                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold flex-shrink-0">
                                                                {admin.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <h4 className="text-sm font-bold text-gray-900">{admin.name}</h4>
                                                                <p className="text-xs text-gray-500">{admin.email} {admin.phone ? `• ${admin.phone}` : ''}</p>

                                                                {/* Notification Channels */}
                                                                <div className="mt-2 flex flex-wrap gap-2">
                                                                    {admin.adminEmail && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold">
                                                                            <Mail size={10} /> {admin.adminEmail}
                                                                        </span>
                                                                    )}
                                                                    {admin.messenger && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-600 rounded-md text-[10px] font-bold">
                                                                            <MessageSquare size={10} /> {admin.messenger}
                                                                        </span>
                                                                    )}
                                                                    {admin.whatsapp && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-600 rounded-md text-[10px] font-bold">
                                                                            <Phone size={10} /> {admin.whatsapp}
                                                                        </span>
                                                                    )}
                                                                    {admin.telegramBotId && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-sky-50 text-sky-600 rounded-md text-[10px] font-bold">
                                                                            <Send size={10} /> {admin.telegramBotId}
                                                                        </span>
                                                                    )}
                                                                    {!admin.adminEmail && !admin.messenger && !admin.whatsapp && !admin.telegramBotId && (
                                                                        <span className="text-[10px] text-gray-400 italic">No notification channels configured</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 flex-shrink-0">
                                                            {admin.email === 'drubo.paul.research@gmail.com' ? (
                                                                <>
                                                                    <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                                                                        Super Admin
                                                                    </span>
                                                                    <button
                                                                        onClick={() => startEdit(admin)}
                                                                        className="text-gray-400 hover:text-primary text-xs font-bold"
                                                                    >
                                                                        <Edit3 size={14} />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        onClick={() => startEdit(admin)}
                                                                        className="text-gray-400 hover:text-primary text-xs font-bold"
                                                                    >
                                                                        <Edit3 size={14} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeleteAdmin(admin.id)}
                                                                        className="text-red-400 hover:text-red-600 text-xs font-bold hover:underline"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 flex items-center gap-3 text-primary">
                            <Activity size={20} />
                            <p className="text-xs font-bold">All modifications are logged in the system audit trail automatically.</p>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
