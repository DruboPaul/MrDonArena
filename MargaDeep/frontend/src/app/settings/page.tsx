"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, Shield, AlertTriangle, Trash2, Monitor, Bell, Mail, Phone, Calendar, CheckSquare, X, Send, Clock, FileText, RefreshCw, Eye, Save, Plus, PlusCircle } from 'lucide-react';
import api from '@/lib/api';
import Cookies from 'js-cookie';

interface MessageTemplate {
    id: number;
    category: string;
    subject: string;
    body: string;
    is_default: boolean;
}

export default function SettingsPanel() {
    const router = useRouter();
    const [theme, setTheme] = useState('dark');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);

    // Alert Settings States
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [whatsappEnabled, setWhatsappEnabled] = useState(false);
    const [telegramEnabled, setTelegramEnabled] = useState(false);

    const [whatsappPhone, setWhatsappPhone] = useState('');
    const [botToken, setBotToken] = useState('');
    const [chatId, setChatId] = useState('');

    // Reminder Schedule
    const [remindersEnabled, setRemindersEnabled] = useState(true);
    const [reminderDays, setReminderDays] = useState<number[]>([7, 3, 1, 0]);

    // Special Reminders
    const [specialReminders, setSpecialReminders] = useState<any[]>([]);
    const [newSpecialDate, setNewSpecialDate] = useState('');
    const [newSpecialTitle, setNewSpecialTitle] = useState('');
    const [newSpecialTime, setNewSpecialTime] = useState('');
    const [newSpecialMessage, setNewSpecialMessage] = useState('');

    // Alert Categories
    const [alertCategories, setAlertCategories] = useState<Record<string, boolean>>({
        phd: true, job: true, project: true
    });

    // Message Templates
    const [templates, setTemplates] = useState<MessageTemplate[]>([]);
    const [activeTemplateTab, setActiveTemplateTab] = useState('phd');
    const [templateLoading, setTemplateLoading] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const [alertSuccess, setAlertSuccess] = useState('');
    const [testLoading, setTestLoading] = useState('');

    // Deletion/Deactivation States
    const [confirmInput, setConfirmInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeSection, setActiveSection] = useState('appearance');

    const sections = [
        { id: 'appearance', label: 'Appearance', icon: Monitor, color: 'text-blue-500' },
        { id: 'notifications', label: 'Notification Channels', icon: Bell, color: 'text-blue-400' },
        { id: 'templates', label: 'Message Templates', icon: FileText, color: 'text-purple-400' },
        { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, color: 'text-red-500' },
    ];

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/users/me');
                const data = res.data;

                setEmailEnabled(data.email_notifications ?? true);
                setWhatsappEnabled(data.whatsapp_notifications ?? false);
                setTelegramEnabled(data.telegram_notifications ?? false);

                setWhatsappPhone(data.whatsapp_phone || '');
                setBotToken(data.telegram_bot_token || '');
                setChatId(data.telegram_chat_id || '');

                setRemindersEnabled(data.reminders_enabled ?? true);
                if (data.reminder_days) {
                    setReminderDays(data.reminder_days.split(',').map((d: string) => parseInt(d)).filter((n: number) => !isNaN(n)));
                }

                if (data.alert_categories) {
                    setAlertCategories(data.alert_categories);
                }

                fetchSpecialReminders();
                fetchTemplates();
            } catch (err) {
                console.error("Failed to fetch user settings");
            }
        };
        fetchSettings();
    }, []);

    const fetchSpecialReminders = async () => {
        try {
            const res = await api.get('/notifications/special-reminders');
            setSpecialReminders(res.data);
        } catch (err) {
            console.error("Failed to fetch special reminders");
        }
    };

    const fetchTemplates = async () => {
        try {
            const res = await api.get('/message-templates');
            setTemplates(res.data);
        } catch (err) {
            console.error("Failed to fetch templates");
        }
    };

    const handleSaveAlerts = async () => {
        setLoading(true);
        setAlertSuccess('');
        try {
            await api.put('/update-alerts', null, {
                params: {
                    email_notifications: emailEnabled,
                    whatsapp_notifications: whatsappEnabled,
                    telegram_notifications: telegramEnabled,
                    whatsapp_phone: whatsappPhone,
                    telegram_bot_token: botToken,
                    telegram_chat_id: chatId,
                    reminders_enabled: remindersEnabled,
                    reminder_days: reminderDays.join(',')
                }
            });
            setAlertSuccess('Alert settings saved successfully!');
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to save alert settings.");
        } finally {
            setLoading(false);
        }
    };

    const handleTestNotification = async (channel: string) => {
        setTestLoading(channel);
        try {
            await api.post('/notifications/test-notification', null, { params: { channel } });
            setAlertSuccess(`Test sent to ${channel}!`);
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to send test.");
        } finally {
            setTestLoading('');
        }
    };

    const handleAddSpecialReminder = async () => {
        if (!newSpecialDate || !newSpecialTitle) return;
        try {
            const params: any = { title: newSpecialTitle, remind_date: newSpecialDate };
            if (newSpecialTime) params.remind_time = newSpecialTime;
            if (newSpecialMessage) params.custom_message = newSpecialMessage;

            await api.post('/notifications/special-reminders', null, { params });
            setNewSpecialDate('');
            setNewSpecialTitle('');
            setNewSpecialTime('');
            setNewSpecialMessage('');
            fetchSpecialReminders();
        } catch (err) {
            setError("Failed to add reminder");
        }
    };

    const handleDeleteSpecialReminder = async (id: number) => {
        try {
            await api.delete(`/notifications/special-reminders/${id}`);
            fetchSpecialReminders();
        } catch (err) {
            console.error("Failed to delete reminder");
        }
    };

    const handleSaveTemplate = async (template: MessageTemplate) => {
        setTemplateLoading(true);
        try {
            await api.put(`/message-templates/${template.id}`, {
                subject: template.subject,
                body: template.body,
            });
            setAlertSuccess('Template saved!');
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err) {
            setError("Failed to save template");
        } finally {
            setTemplateLoading(false);
        }
    };

    const handleResetTemplates = async () => {
        setTemplateLoading(true);
        try {
            const res = await api.post('/message-templates/reset-defaults');
            setTemplates(res.data);
            setAlertSuccess('Templates reset to defaults!');
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err) {
            setError("Failed to reset templates");
        } finally {
            setTemplateLoading(false);
        }
    };

    const toggleDay = (day: number) => {
        if (reminderDays.includes(day)) {
            setReminderDays(reminderDays.filter(d => d !== day));
        } else {
            setReminderDays([...reminderDays, day].sort((a, b) => b - a));
        }
    };

    const handleDeactivate = async () => {
        setLoading(true);
        try {
            await api.post('/deactivate');
            Cookies.remove('token');
            router.push('/login');
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to deactivate account.");
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (confirmInput !== 'DELETE') {
            setError("Please type DELETE to confirm.");
            return;
        }
        setLoading(true);
        try {
            await api.delete('/delete');
            Cookies.remove('token');
            router.push('/login');
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to delete account.");
            setLoading(false);
        }
    };

    const renderPreview = (template: MessageTemplate) => {
        const vars: Record<string, string> = {
            '{{title}}': 'University of Melbourne — PhD CS',
            '{{deadline}}': '2026-03-15',
            '{{days_left}}': '3',
            '{{organization}}': 'Google',
        };
        let preview = template.body;
        for (const [key, val] of Object.entries(vars)) {
            preview = preview.replaceAll(key, val);
        }
        return preview;
    };

    const activeTemplate = templates.find(t => t.category === activeTemplateTab);

    const TEMPLATE_TABS = [
        { key: 'phd', label: '🎓 PhD', color: 'text-blue-400' },
        { key: 'job', label: '💼 Job', color: 'text-emerald-400' },
        { key: 'project', label: '🔬 Project', color: 'text-purple-400' },
        { key: 'custom', label: '🔔 Custom', color: 'text-amber-400' },
    ];

    return (
        <div className="flex flex-col lg:flex-row gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Sidebar Navigation */}
            <aside className="lg:w-64 w-full flex-shrink-0 lg:sticky lg:top-8">
                <nav className="space-y-1">
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeSection === section.id
                                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                        >
                            <section.icon className={`w-4 h-4 ${activeSection === section.id ? section.color : 'text-zinc-500'}`} />
                            {section.label}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Content Area */}
            <div className="flex-1 w-full max-w-5xl space-y-8">
                {/* Appearance Section */}
                {activeSection === 'appearance' && (
                    <section className="bg-[#18181b] border border-[#27272a] rounded-2xl p-8 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <Monitor className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Appearance</h2>
                                <p className="text-sm text-zinc-500">Customize the look and feel of your experience.</p>
                            </div>
                        </div>
                        <div className="p-6 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 text-sm text-zinc-400 leading-relaxed">
                            Theme settings (Dark/Light mode) are currently managed via the sidebar toggle for consistent site-wide access.
                        </div>
                    </section>
                )}

                {/* Notification Channels */}
                {activeSection === 'notifications' && (
                    <section className="bg-[#18181b] border border-[#27272a] rounded-2xl p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-400/10 flex items-center justify-center">
                                    <Bell className="w-5 h-5 text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Notification Channels</h2>
                                    <p className="text-sm text-zinc-500">How you'll receive deadline alerts and reminders.</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={remindersEnabled}
                                    onChange={(e) => setRemindersEnabled(e.target.checked)}
                                />
                                <div className="w-12 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-sm"></div>
                                <span className="ml-3 text-xs font-bold uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200 transition-colors">Master Switch</span>
                            </label>
                        </div>

                        <div className="space-y-8">
                            {/* 1. Channels Grid */}
                            <div className="grid md:grid-cols-3 gap-6">
                                {/* Email Card */}
                                <div className={`p-6 rounded-2xl border transition-all ${emailEnabled ? 'border-blue-500/30 bg-blue-500/5' : 'border-zinc-800 bg-zinc-900/20'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-2 rounded-lg ${emailEnabled ? 'bg-blue-400/20' : 'bg-zinc-800'}`}>
                                            <Mail className={`w-5 h-5 ${emailEnabled ? 'text-blue-400' : 'text-zinc-500'}`} />
                                        </div>
                                        <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} className="accent-blue-500 w-4 h-4 cursor-pointer" />
                                    </div>
                                    <h3 className="font-bold text-sm">Email Alerts</h3>
                                    <p className="text-[11px] text-zinc-500 mt-2 leading-tight">Automated deadline notifications sent to your registered address.</p>
                                    <button
                                        onClick={() => handleTestNotification('email')}
                                        disabled={!emailEnabled || testLoading === 'email'}
                                        className="mt-4 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg border border-zinc-700 w-full flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50"
                                    >
                                        {testLoading === 'email' ? 'Sending...' : <><Send className="w-3.5 h-3.5" /> Test Email</>}
                                    </button>
                                </div>

                                {/* WhatsApp Card */}
                                <div className={`p-6 rounded-2xl border transition-all ${whatsappEnabled ? 'border-green-500/30 bg-green-500/5' : 'border-zinc-800 bg-zinc-900/20'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-2 rounded-lg ${whatsappEnabled ? 'bg-green-400/20' : 'bg-zinc-800'}`}>
                                            <Phone className={`w-5 h-5 ${whatsappEnabled ? 'text-green-400' : 'text-zinc-500'}`} />
                                        </div>
                                        <input type="checkbox" checked={whatsappEnabled} onChange={(e) => setWhatsappEnabled(e.target.checked)} className="accent-green-500 w-4 h-4 cursor-pointer" />
                                    </div>
                                    <h3 className="font-bold text-sm">WhatsApp</h3>
                                    <input
                                        type="text"
                                        placeholder="+88017..."
                                        value={whatsappPhone}
                                        onChange={(e) => setWhatsappPhone(e.target.value)}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs mt-3 font-mono focus:border-green-500/50 outline-none transition-colors"
                                    />
                                    <button
                                        onClick={() => handleTestNotification('whatsapp')}
                                        disabled={!whatsappEnabled || !whatsappPhone || testLoading === 'whatsapp'}
                                        className="mt-4 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg border border-zinc-700 w-full flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50"
                                    >
                                        {testLoading === 'whatsapp' ? 'Sending...' : <><Send className="w-3.5 h-3.5" /> Test WhatsApp</>}
                                    </button>
                                </div>

                                {/* Telegram Card */}
                                <div className={`p-6 rounded-2xl border transition-all ${telegramEnabled ? 'border-sky-500/30 bg-sky-500/5' : 'border-zinc-800 bg-zinc-900/20'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-2 rounded-lg ${telegramEnabled ? 'bg-sky-400/20' : 'bg-zinc-800'}`}>
                                            <Send className={`w-5 h-5 ${telegramEnabled ? 'text-sky-400' : 'text-zinc-500'}`} />
                                        </div>
                                        <input type="checkbox" checked={telegramEnabled} onChange={(e) => setTelegramEnabled(e.target.checked)} className="accent-sky-500 w-4 h-4 cursor-pointer" />
                                    </div>
                                    <h3 className="font-bold text-sm">Telegram Bot</h3>
                                    <div className="space-y-2 mt-3">
                                        <input
                                            type="text"
                                            placeholder="Bot Token"
                                            value={botToken}
                                            onChange={(e) => setBotToken(e.target.value)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono focus:border-sky-500/50 outline-none transition-colors"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Chat ID"
                                            value={chatId}
                                            onChange={(e) => setChatId(e.target.value)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono focus:border-sky-500/50 outline-none transition-colors"
                                        />
                                    </div>
                                    <button
                                        onClick={() => handleTestNotification('telegram')}
                                        disabled={!telegramEnabled || !botToken || !chatId || testLoading === 'telegram'}
                                        className="mt-4 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg border border-zinc-700 w-full flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50"
                                    >
                                        {testLoading === 'telegram' ? 'Sending...' : <><Send className="w-3.5 h-3.5" /> Test Bot</>}
                                    </button>
                                </div>
                            </div>

                            {/* Alert Categories */}
                            <div className="pt-8 border-t border-zinc-800/50">
                                <h3 className="font-bold text-sm mb-4 text-zinc-300 flex items-center gap-2">
                                    <CheckSquare className="w-4 h-4 text-blue-400" /> Deadline Alert Categories
                                </h3>
                                <p className="text-xs text-zinc-500 mb-5">Enable alerts for specific application tracks:</p>
                                <div className="flex flex-wrap gap-4">
                                    {[
                                        { key: 'phd', label: '🎓 PhD Applications', color: 'blue' },
                                        { key: 'job', label: '💼 Job Applications', color: 'emerald' },
                                        { key: 'project', label: '🔬 Projects', color: 'purple' },
                                    ].map(cat => (
                                        <button
                                            key={cat.key}
                                            onClick={() => setAlertCategories(prev => ({ ...prev, [cat.key]: !prev[cat.key] }))}
                                            className={`px-5 py-2.5 rounded-2xl text-sm font-bold border transition-all flex items-center gap-3
                                                ${alertCategories[cat.key]
                                                    ? `bg-${cat.color}-600/10 border-${cat.color}-500/30 text-${cat.color}-400 shadow-sm shadow-${cat.color}-500/5`
                                                    : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                                                }`}
                                        >
                                            <input type="checkbox" checked={alertCategories[cat.key] || false} readOnly className={`accent-${cat.color}-500 w-4 h-4 pointer-events-none`} />
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 3. Reminder Schedule */}
                            <div className="pt-8 border-t border-zinc-800/50">
                                <h3 className="font-bold text-sm mb-4 text-zinc-300 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-blue-400" /> Reminder Schedule (Days Before Deadline)
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {[30, 14, 7, 3, 2, 1, 0].map((day) => (
                                        <button
                                            key={day}
                                            onClick={() => [3, 2, 1, 0].includes(day) ? null : toggleDay(day)}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all flex items-center gap-3
                                                ${reminderDays.includes(day)
                                                    ? 'bg-blue-600/10 border-blue-500/30 text-blue-400'
                                                    : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                                                }
                                                ${[3, 2, 1, 0].includes(day) ? 'cursor-default opacity-80' : 'cursor-pointer'}
                                            `}
                                        >
                                            {day === 0 ? "On Deadline" : `${day} Days`}
                                            {[3, 2, 1, 0].includes(day) && <Shield className="w-3.5 h-3.5 text-blue-500/50" />}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-[11px] text-zinc-500 mt-4 flex items-start gap-2 bg-blue-500/5 p-3 rounded-xl border border-blue-500/10">
                                    <Shield className="w-3.5 h-3.5 text-blue-400 mt-0.5" />
                                    <span>3, 2, 1, and 0 days are mandatory to ensure you never miss critical deadlines. These cannot be disabled.</span>
                                </p>
                            </div>

                            {/* 4. Special Reminders (Enhanced) */}
                            <div className="pt-8 border-t border-zinc-800/50">
                                <h3 className="font-bold text-sm mb-4 text-zinc-300 flex items-center gap-2">
                                    <PlusCircle className="w-4 h-4 text-blue-400" /> Custom Reminders
                                </h3>
                                <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 space-y-4">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider ml-1">Reminder Title</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Submit LOR Request"
                                                value={newSpecialTitle}
                                                onChange={(e) => setNewSpecialTitle(e.target.value)}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:border-blue-500/50 outline-none transition-colors"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider ml-1">Date</label>
                                                <input
                                                    type="date"
                                                    value={newSpecialDate}
                                                    onChange={(e) => setNewSpecialDate(e.target.value)}
                                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:border-blue-500/50 outline-none transition-colors"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider ml-1">Time</label>
                                                <div className="relative">
                                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                                                    <input
                                                        type="time"
                                                        value={newSpecialTime}
                                                        onChange={(e) => setNewSpecialTime(e.target.value)}
                                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:border-blue-500/50 outline-none transition-colors"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider ml-1">Custom Message</label>
                                        <textarea
                                            placeholder="This message will be included in your notification..."
                                            value={newSpecialMessage}
                                            onChange={(e) => setNewSpecialMessage(e.target.value)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 outline-none transition-colors min-h-[80px] resize-none"
                                        />
                                    </div>
                                    <button
                                        onClick={handleAddSpecialReminder}
                                        disabled={!newSpecialTitle || !newSpecialDate}
                                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
                                    >
                                        <Plus className="w-4 h-4" /> Add Custom Reminder
                                    </button>
                                </div>

                                <div className="mt-6 space-y-3">
                                    {specialReminders.map((reminder) => (
                                        <div key={reminder.id} className="flex items-center justify-between p-4 bg-zinc-900/20 border border-zinc-800/50 rounded-2xl group hover:border-zinc-700/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${reminder.is_sent ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                                    <Bell className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-zinc-200">{reminder.title}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                                                            <Calendar className="w-3 h-3" /> {reminder.remind_date}
                                                        </span>
                                                        {reminder.remind_time && (
                                                            <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                                                                <Clock className="w-3 h-3" /> {reminder.remind_time}
                                                            </span>
                                                        )}
                                                        {reminder.is_sent && <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold">SENT</span>}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteSpecialReminder(reminder.id)}
                                                className="text-zinc-600 hover:text-red-400 p-2 hover:bg-red-500/5 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {specialReminders.length === 0 && (
                                        <div className="text-center py-8 border-2 border-dashed border-zinc-800/50 rounded-2xl">
                                            <p className="text-xs text-zinc-500 font-medium italic">No custom reminders scheduled</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Save Button Container */}
                            <div className="flex items-center justify-between pt-8 border-t border-zinc-800/50 mt-8">
                                <div className="h-6">
                                    {alertSuccess && (
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold animate-in fade-in slide-in-from-left-2 transition-all">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                            {alertSuccess}
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={handleSaveAlerts}
                                    disabled={loading}
                                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-xl shadow-blue-900/30 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                                >
                                    {loading ? 'Saving Changes...' : <><Save className="w-4 h-4" /> Save Preferences</>}
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* Message Templates Section */}
                {activeSection === 'templates' && (
                    <section className="bg-[#18181b] border border-[#27272a] rounded-2xl p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                    <FileText className="w-5 h-5 text-purple-500" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Message Templates</h2>
                                    <p className="text-sm text-zinc-500">Customize the alerts sent via your notification channels.</p>
                                </div>
                            </div>
                            <button
                                onClick={handleResetTemplates}
                                disabled={templateLoading}
                                className="text-xs text-zinc-400 hover:text-white flex items-center gap-2 px-4 py-2 border border-zinc-700 rounded-xl hover:border-zinc-500 transition-all font-bold"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${templateLoading ? 'animate-spin' : ''}`} />
                                Reset Defaults
                            </button>
                        </div>

                        {/* Template Tabs */}
                        <div className="flex gap-2 mb-8 p-1 bg-zinc-900/50 rounded-2xl w-fit">
                            {TEMPLATE_TABS.map(tab => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTemplateTab(tab.key)}
                                    className={`px-5 py-2 rounded-xl text-sm font-bold transition-all
                                        ${activeTemplateTab === tab.key
                                            ? 'bg-zinc-800 text-purple-400 shadow-sm'
                                            : 'text-zinc-500 hover:text-zinc-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Template Editor */}
                        {activeTemplate && (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Email Subject Label</label>
                                    <input
                                        type="text"
                                        value={activeTemplate.subject}
                                        onChange={(e) => {
                                            setTemplates(prev => prev.map(t =>
                                                t.id === activeTemplate.id ? { ...t, subject: e.target.value } : t
                                            ));
                                        }}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-purple-500/50 outline-none transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Message Content</label>
                                    <textarea
                                        value={activeTemplate.body}
                                        onChange={(e) => {
                                            setTemplates(prev => prev.map(t =>
                                                t.id === activeTemplate.id ? { ...t, body: e.target.value } : t
                                            ));
                                        }}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-purple-500/50 outline-none transition-colors min-h-[160px] font-mono leading-relaxed"
                                    />
                                </div>

                                {/* Variable Chips */}
                                <div className="flex flex-wrap gap-2 items-center">
                                    <span className="text-[10px] text-zinc-600 uppercase font-black mr-2">Quick Inject:</span>
                                    {['{{title}}', '{{deadline}}', '{{days_left}}', '{{organization}}'].map(v => (
                                        <button
                                            key={v}
                                            onClick={() => {
                                                setTemplates(prev => prev.map(t =>
                                                    t.id === activeTemplate.id ? { ...t, body: t.body + ' ' + v } : t
                                                ));
                                            }}
                                            className="px-3 py-1.5 bg-purple-500/5 text-purple-400 text-xs rounded-lg border border-purple-500/10 hover:bg-purple-500/10 transition-colors font-mono"
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>

                                {/* Preview Section */}
                                <div className="pt-6 border-t border-zinc-800/50">
                                    <button
                                        onClick={() => setShowPreview(!showPreview)}
                                        className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-2 mb-4 font-bold transition-colors"
                                    >
                                        <Eye className="w-4 h-4" />
                                        {showPreview ? 'Hide Live Preview' : 'Show Live Preview'}
                                    </button>

                                    {showPreview && (
                                        <div className="p-6 bg-zinc-950/50 border border-zinc-800 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                                            <p className="text-[10px] text-zinc-600 uppercase font-black mb-4 tracking-tighter">Rendered Output</p>
                                            <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                                                {renderPreview(activeTemplate)}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-end pt-4">
                                    <button
                                        onClick={() => handleSaveTemplate(activeTemplate)}
                                        disabled={templateLoading}
                                        className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-purple-900/20 active:scale-95 disabled:opacity-50"
                                    >
                                        {templateLoading ? 'Updating...' : 'Save Template'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* Danger Zone Section */}
                {activeSection === 'danger' && (
                    <section className="bg-[#18181b] border border-red-900/20 rounded-2xl p-8 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600/20"></div>
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Danger Zone</h2>
                                <p className="text-sm text-zinc-500">Security and account deletion options.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Deactivate Option */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800">
                                <div>
                                    <h3 className="font-bold text-zinc-200">Deactivate Account</h3>
                                    <p className="text-sm text-zinc-500 mt-1 max-w-md">
                                        Temporarily disable your account. Your data remains safe and you can reactivate anytime by logging back in.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowDeactivateModal(true)}
                                    className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-all border border-zinc-700 active:scale-95"
                                >
                                    Deactivate
                                </button>
                            </div>

                            {/* Delete Option */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 rounded-2xl bg-red-500/5 border border-red-500/10">
                                <div>
                                    <h3 className="font-bold text-red-400">Permanently Delete</h3>
                                    <p className="text-sm text-zinc-500 mt-1 max-w-md">
                                        Erase everything from our servers. All PhD/Job applications, custom reminders, and notes will be lost forever.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowDeleteModal(true)}
                                    className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-900/20 active:scale-95"
                                >
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </section>
                )}
            </div>

            {/* Modals outside the flow but inside the main return */}
            {showDeactivateModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
                    <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-8 max-w-md w-full shadow-2xl scale-in-center">
                        <h3 className="text-2xl font-bold mb-3">Deactivate Account?</h3>
                        <p className="text-zinc-400 mb-8 leading-relaxed">
                            You will be logged out immediately. Your public profile will be hidden. You can restore your account by simply logging in again.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowDeactivateModal(false)}
                                className="flex-1 px-4 py-3 text-zinc-400 hover:text-white font-bold transition-colors"
                            >
                                Nevermind
                            </button>
                            <button
                                onClick={handleDeactivate}
                                disabled={loading}
                                className="flex-1 px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-yellow-900/20"
                            >
                                {loading ? 'Processing...' : 'Yes, Deactivate'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
                    <div className="bg-[#18181b] border border-red-500/20 rounded-3xl p-8 max-w-md w-full shadow-2xl scale-in-center">
                        <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6 text-red-500">
                            <Trash2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3 text-white">Irreversible Action</h3>
                        <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
                            This will permanently purge your account data. You cannot recover your applications or notes after this point.
                        </p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-3 ml-1 tracking-widest">
                                    Type <span className="text-white select-all">DELETE</span> to confirm
                                </label>
                                <input
                                    type="text"
                                    value={confirmInput}
                                    onChange={(e) => setConfirmInput(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-4 focus:border-red-500/50 outline-none transition-colors font-bold text-sm"
                                    placeholder="DELETE"
                                />
                            </div>

                            {error && <p className="text-red-400 text-sm font-bold animate-pulse text-center">{error}</p>}

                            <div className="flex gap-4">
                                <button
                                    onClick={() => { setShowDeleteModal(false); setConfirmInput(''); setError(''); }}
                                    className="flex-1 px-4 py-3 text-zinc-400 hover:text-white font-bold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={loading || confirmInput !== 'DELETE'}
                                    className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-900/40"
                                >
                                    {loading ? 'Deleting...' : 'Delete Forever'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
