"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Settings, Shield, AlertTriangle, Trash2, Monitor,
    Bell, Mail, Phone, Calendar, CheckSquare, X,
    Send, Lock, Eye, EyeOff, CheckCircle2, User,
    Save, Plus, Loader2, ArrowLeft, Info, RefreshCw, Check,
    ChevronLeft, ChevronRight, Calendar as CalendarIcon
} from 'lucide-react';
import api from '@/lib/api';
import Cookies from 'js-cookie';

const CalendarPicker = ({ value, onChange, onClose }: { value: string, onChange: (date: string) => void, onClose: () => void }) => {
    const [viewDate, setViewDate] = useState(value ? new Date(value) : new Date());
    const [isYearPicking, setIsYearPicking] = useState(false);
    const [isMonthPicking, setIsMonthPicking] = useState(false);

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-2xl w-72 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => setViewDate(new Date(year, month - 1))}
                    className="p-1.5 hover:bg-[var(--bg-tertiary)] rounded-lg text-[var(--text-secondary)]"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1 font-bold text-sm">
                    <button onClick={() => { setIsMonthPicking(!isMonthPicking); setIsYearPicking(false); }} className={`hover:text-[var(--primary)] transition-colors ${isMonthPicking ? 'text-[var(--primary)]' : ''}`}>{monthNames[month]}</button>
                    <button onClick={() => { setIsYearPicking(!isYearPicking); setIsMonthPicking(false); }} className={`hover:text-[var(--primary)] transition-colors ${isYearPicking ? 'text-[var(--primary)]' : ''}`}>{year}</button>
                </div>
                <button
                    onClick={() => setViewDate(new Date(year, month + 1))}
                    className="p-1.5 hover:bg-[var(--bg-tertiary)] rounded-lg text-[var(--text-secondary)]"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>

            {isMonthPicking ? (
                <div className="grid grid-cols-3 gap-2 py-2">
                    {monthNames.map((m, i) => (
                        <button
                            key={m}
                            onClick={() => { setViewDate(new Date(year, i)); setIsMonthPicking(false); }}
                            className={`p-2 rounded-xl text-[10px] uppercase font-bold transition-all ${month === i ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'}`}
                        >
                            {m.slice(0, 3)}
                        </button>
                    ))}
                </div>
            ) : isYearPicking ? (
                <div className="grid grid-cols-3 gap-2 h-40 overflow-y-auto custom-scrollbar py-2">
                    {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - 5 + i).map((y) => (
                        <button
                            key={y}
                            onClick={() => { setViewDate(new Date(y, month)); setIsYearPicking(false); }}
                            className={`p-2 rounded-xl text-[10px] font-bold transition-all ${year === y ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'}`}
                        >
                            {y}
                        </button>
                    ))}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-7 mb-2">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                            <div key={d} className="text-center text-[9px] font-bold text-[var(--text-secondary)] opacity-50 uppercase">{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {emptyDays.map(i => <div key={`e-${i}`} />)}
                        {days.map(d => {
                            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                            const isSelected = value === dateStr;
                            const isToday = new Date().toISOString().split('T')[0] === dateStr;
                            return (
                                <button
                                    key={d}
                                    onClick={() => { onChange(dateStr); onClose(); }}
                                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all 
                                        ${isSelected
                                            ? 'bg-[var(--primary)] text-white shadow-lg scale-110 z-10'
                                            : isToday
                                                ? 'border border-[var(--primary)] text-[var(--primary)]'
                                                : 'hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'}`}
                                >
                                    {d}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

            <button
                onClick={onClose}
                className="w-full mt-4 py-2 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-[10px] font-bold uppercase rounded-xl hover:text-[var(--text-primary)] transition-colors"
            >
                Cancel
            </button>
        </div>
    );
};

export default function SettingsPage() {
    const router = useRouter();
    const [theme, setTheme] = useState('dark');

    // Alert Settings States
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [telegramEnabled, setTelegramEnabled] = useState(false);

    const [botToken, setBotToken] = useState('');
    const [chatId, setChatId] = useState('');
    const [alertEmail, setAlertEmail] = useState('');
    const [resendApiKey, setResendApiKey] = useState('');
    const [emailConfigs, setEmailConfigs] = useState<{ email: string; api_key: string }[]>([]);

    // Reminder Schedule
    const [remindersEnabled, setRemindersEnabled] = useState(true);
    const [reminderDays, setReminderDays] = useState<(number | string)[]>([7, 3, 1, 0]);
    const [newReminderDay, setNewReminderDay] = useState('');
    const [reminderTab, setReminderTab] = useState<'days' | 'months' | 'years'>('days');

    // Alert Customization
    const [maxDailyAlerts, setMaxDailyAlerts] = useState(5);
    const [emailTemplate, setEmailTemplate] = useState('');
    const [telegramTemplate, setTelegramTemplate] = useState('');

    // Special Reminders
    const [specialReminders, setSpecialReminders] = useState<any[]>([]);
    const [newSpecialDate, setNewSpecialDate] = useState('');
    const [newSpecialTitle, setNewSpecialTitle] = useState('');

    const [alertSuccess, setAlertSuccess] = useState('');
    const [testLoading, setTestLoading] = useState('');
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    // Password Change States
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    const [loading, setLoading] = useState(false);
    const [localLoading, setLocalLoading] = useState<string | null>(null);
    const [savedState, setSavedState] = useState({
        email_notifications: true,
        telegram_notifications: false,
        telegram_bot_token: '',
        telegram_chat_id: '',
        alert_email: '',
        resend_api_key: '',
        email_configs: [] as { email: string; api_key: string }[],
        max_daily_alerts: 5,
        email_alert_template: '',
        telegram_alert_template: '',
    });
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('users/me');
                const data = res.data;

                setEmailEnabled(data.email_notifications ?? true);
                setTelegramEnabled(data.telegram_notifications ?? false);

                setBotToken(data.telegram_bot_token || '');
                setChatId(data.telegram_chat_id || '');
                setAlertEmail(data.alert_email || '');
                setResendApiKey(data.resend_api_key || '');
                setEmailConfigs(data.email_configs || []);

                setSavedState({
                    email_notifications: data.email_notifications ?? true,
                    telegram_notifications: data.telegram_notifications ?? false,
                    telegram_bot_token: data.telegram_bot_token || '',
                    telegram_chat_id: data.telegram_chat_id || '',
                    alert_email: data.alert_email || '',
                    resend_api_key: data.resend_api_key || '',
                    email_configs: data.email_configs || [],
                    max_daily_alerts: data.max_daily_alerts ?? 5,
                    email_alert_template: data.email_alert_template || '',
                    telegram_alert_template: data.telegram_alert_template || '',
                });

                setRemindersEnabled(data.reminders_enabled ?? true);
                if (data.reminder_days) {
                    setReminderDays(data.reminder_days.split(',').map((d: string) => parseInt(d)).filter((n: number) => !isNaN(n)));
                }

                setMaxDailyAlerts(data.max_daily_alerts ?? 5);
                setEmailTemplate(data.email_alert_template || '');
                setTelegramTemplate(data.telegram_alert_template || '');

                setSavedState(prev => ({
                    ...prev,
                    max_daily_alerts: data.max_daily_alerts ?? 5,
                    email_alert_template: data.email_alert_template || '',
                    telegram_alert_template: data.telegram_alert_template || '',
                }));

                fetchSpecialReminders();
            } catch (err) {
                console.error("Failed to fetch user settings");
            }
        };
        fetchSettings();
    }, []);

    const fetchSpecialReminders = async () => {
        try {
            const res = await api.get('notifications/special-reminders');
            setSpecialReminders(res.data);
        } catch (err) {
            console.error("Failed to fetch special reminders");
        }
    };

    const handleSaveAlerts = async () => {
        setLoading(true);
        setAlertSuccess('');
        try {
            await api.put('/update-alerts', null, {
                params: {
                    email_notifications: emailEnabled,
                    telegram_notifications: telegramEnabled,
                    telegram_bot_token: botToken,
                    telegram_chat_id: chatId,
                    reminders_enabled: remindersEnabled,
                    reminder_days: reminderDays.join(','),
                    alert_email: alertEmail,
                    resend_api_key: resendApiKey,
                    email_configs: emailConfigs,
                    max_daily_alerts: maxDailyAlerts,
                    email_alert_template: emailTemplate,
                    telegram_alert_template: telegramTemplate
                }
            });

            setSavedState({
                email_notifications: emailEnabled,
                telegram_notifications: telegramEnabled,
                telegram_bot_token: botToken,
                telegram_chat_id: chatId,
                alert_email: alertEmail,
                resend_api_key: resendApiKey,
                email_configs: [...emailConfigs],
                max_daily_alerts: maxDailyAlerts,
                email_alert_template: emailTemplate,
                telegram_alert_template: telegramTemplate
            });

            setAlertSuccess('Preferences updated successfully');
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to save alert settings.");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSection = async (section: string) => {
        setLocalLoading(section);
        setAlertSuccess('');
        try {
            await api.put('/update-alerts', null, {
                params: {
                    email_notifications: emailEnabled,
                    telegram_notifications: telegramEnabled,
                    telegram_bot_token: botToken,
                    telegram_chat_id: chatId,
                    reminders_enabled: remindersEnabled,
                    reminder_days: reminderDays.join(','),
                    alert_email: alertEmail,
                    resend_api_key: resendApiKey,
                    email_configs: emailConfigs,
                    max_daily_alerts: maxDailyAlerts,
                    email_alert_template: emailTemplate,
                    telegram_alert_template: telegramTemplate
                }
            });

            setSavedState({
                email_notifications: emailEnabled,
                telegram_notifications: telegramEnabled,
                telegram_bot_token: botToken,
                telegram_chat_id: chatId,
                alert_email: alertEmail,
                resend_api_key: resendApiKey,
                email_configs: [...emailConfigs],
                max_daily_alerts: maxDailyAlerts,
                email_alert_template: emailTemplate,
                telegram_alert_template: telegramTemplate
            });

            setAlertSuccess(`${section.charAt(0).toUpperCase() + section.slice(1)} settings saved`);
            setTimeout(() => setAlertSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || `Failed to save ${section} settings.`);
        } finally {
            setLocalLoading(null);
        }
    };


    const handleAddEmailConfig = () => {
        setEmailConfigs([...emailConfigs, { email: '', api_key: '' }]);
    };

    const handleRemoveEmailConfig = (index: number) => {
        setEmailConfigs(emailConfigs.filter((_, i) => i !== index));
    };

    const handleUpdateEmailConfig = (index: number, field: 'email' | 'api_key', value: string) => {
        const newConfigs = [...emailConfigs];
        newConfigs[index] = { ...newConfigs[index], [field]: value };
        setEmailConfigs(newConfigs);
    };

    const handleResetTelegram = () => {
        setBotToken('');
        setChatId('');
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
            await api.post('/notifications/special-reminders', null, {
                params: { title: newSpecialTitle, remind_date: newSpecialDate }
            });
            setNewSpecialDate('');
            setNewSpecialTitle('');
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

    const toggleDay = (day: number | string) => {
        if (reminderDays.includes(day)) {
            setReminderDays(reminderDays.filter(d => d !== day));
        } else {
            setReminderDays([...reminderDays, day]);
        }
    };

    const handleChangePassword = async () => {
        setPasswordError('');
        setPasswordSuccess('');

        if (newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }

        setPasswordLoading(true);
        try {
            await api.put('/change-password', null, {
                params: {
                    current_password: currentPassword,
                    new_password: newPassword,
                }
            });
            setPasswordSuccess('Password updated successfully');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => setPasswordSuccess(''), 4000);
        } catch (err: any) {
            setPasswordError(err.response?.data?.detail || 'Failed to change password.');
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="min-h-screen theme-bg text-[var(--text-primary)] p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-tertiary)] hover:bg-[var(--bg-secondary)] transition-all group shadow-sm active:scale-95"
                        title="Go Back"
                    >
                        <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
                    </button>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)] shadow-sm">
                            <Settings className="w-7 h-7 text-[var(--primary)]" />
                        </div>
                        <div>
                            Settings
                            <p className="text-sm font-normal text-[var(--text-secondary)] mt-0.5">Manage your account preferences and notifications</p>
                        </div>
                    </h1>
                </header>

                {error && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="p-2 rounded-xl bg-red-500/10">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-sm font-bold text-red-500">Configuration Error</h3>
                            <p className="text-xs text-red-400/80 mt-1 leading-relaxed">{error}</p>
                        </div>
                        <button onClick={() => setError('')} className="p-1 hover:bg-red-500/10 rounded-lg transition-colors text-red-500/50 hover:text-red-500">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <div className="space-y-8">

                    {/* 2. Notification Channels */}
                    <section className="rounded-2xl theme-card-container overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
                        <div className="px-6 py-4 flex items-center justify-between" style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                            <div className="flex items-center gap-3">
                                <Bell className="w-5 h-5 text-[var(--text-secondary)]" />
                                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">Notification Channels</h2>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer group scale-90">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={remindersEnabled}
                                    onChange={(e) => setRemindersEnabled(e.target.checked)}
                                />
                                <div className="w-11 h-6 bg-[var(--bg-tertiary)] border border-[var(--border-color)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[var(--text-secondary)] after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--primary)] peer-checked:after:bg-white peer-checked:border-[var(--primary)]"></div>
                                <span className="ml-3 text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Master Switch</span>
                            </label>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Channels Grid */}
                            <div className="grid md:grid-cols-2 gap-4">
                                {/* Email */}
                                <div className="p-4 rounded-xl relative transition-all" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <Mail className={`w-5 h-5 ${emailEnabled ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]'}`} />
                                            {emailEnabled === savedState.email_notifications && (
                                                <span className="flex items-center gap-1 text-[9px] font-bold text-green-500 uppercase tracking-tighter">
                                                    <Check className="w-2.5 h-2.5" /> Saved
                                                </span>
                                            )}
                                        </div>
                                        <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} className="accent-[var(--primary)] w-4 h-4 cursor-pointer" />
                                    </div>
                                    <h3 className="font-bold text-sm mb-1">Email Alerts</h3>
                                    <p className="text-[11px] text-[var(--text-secondary)] leading-tight mb-3">Add as many recipients and API keys as you need.</p>

                                    {/* Primary Config */}
                                    <div className="space-y-3 mb-4">
                                        <div className="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-[9px] font-bold uppercase text-[var(--text-secondary)]">Primary Channel</span>
                                            </div>
                                            <div className="space-y-2">
                                                <input
                                                    type="email"
                                                    placeholder="Recipient Email"
                                                    value={alertEmail}
                                                    onChange={(e) => setAlertEmail(e.target.value)}
                                                    className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px]"
                                                />
                                                <input
                                                    type="password"
                                                    placeholder="Resend API Key (re_...)"
                                                    value={resendApiKey}
                                                    onChange={(e) => setResendApiKey(e.target.value)}
                                                    className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px] font-mono"
                                                />
                                            </div>
                                        </div>

                                        {/* Additional Configs */}
                                        {emailConfigs.map((config, index) => (
                                            <div key={index} className="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] relative group">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-[9px] font-bold uppercase text-[var(--text-secondary)]">Secondary Channel #{index + 1}</span>
                                                    <button
                                                        onClick={() => handleRemoveEmailConfig(index)}
                                                        className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <div className="space-y-2">
                                                    <input
                                                        type="email"
                                                        placeholder="Recipient Email"
                                                        value={config.email}
                                                        onChange={(e) => handleUpdateEmailConfig(index, 'email', e.target.value)}
                                                        className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px]"
                                                    />
                                                    <input
                                                        type="password"
                                                        placeholder="Resend API Key (re_...)"
                                                        value={config.api_key}
                                                        onChange={(e) => handleUpdateEmailConfig(index, 'api_key', e.target.value)}
                                                        className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px] font-mono"
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <button
                                            onClick={handleAddEmailConfig}
                                            className="w-full py-2 border-2 border-dashed border-[var(--border-color)] rounded-lg text-[10px] font-bold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus className="w-3 h-3" /> Add Another Email
                                        </button>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleSaveSection('email')}
                                            disabled={localLoading === 'email' || (
                                                emailEnabled === savedState.email_notifications &&
                                                alertEmail === savedState.alert_email &&
                                                resendApiKey === savedState.resend_api_key &&
                                                JSON.stringify(emailConfigs) === JSON.stringify(savedState.email_configs)
                                            )}
                                            className="flex-1 py-1.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all text-white disabled:opacity-30"
                                            style={{ backgroundColor: 'var(--primary)' }}
                                        >
                                            {localLoading === 'email' ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Save className="w-3 h-3" /> Save Changes</>}
                                        </button>
                                        <button
                                            onClick={() => handleTestNotification('email')}
                                            disabled={!emailEnabled || testLoading === 'email'}
                                            className="p-1.5 rounded-lg transition-all"
                                            style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                                            title="Test All Registered Emails"
                                        >
                                            {testLoading === 'email' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                                        </button>
                                    </div>
                                </div>
                                {/* Telegram */}
                                <div className="p-4 rounded-xl relative transition-all" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <Send className={`w-5 h-5 ${telegramEnabled ? 'text-sky-500' : 'text-[var(--text-secondary)]'}`} />
                                            {telegramEnabled === savedState.telegram_notifications &&
                                                botToken === savedState.telegram_bot_token &&
                                                chatId === savedState.telegram_chat_id && botToken && (
                                                    <span className="flex items-center gap-1 text-[9px] font-bold text-green-500 uppercase tracking-tighter">
                                                        <Check className="w-2.5 h-2.5" /> Saved
                                                    </span>
                                                )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={handleResetTelegram}
                                                className="p-1 hover:bg-red-500/10 rounded text-red-500/50 hover:text-red-500 transition-all"
                                                title="Reset Credentials"
                                            >
                                                <RefreshCw className="w-3 h-3" />
                                            </button>
                                            <input type="checkbox" checked={telegramEnabled} onChange={(e) => setTelegramEnabled(e.target.checked)} className="accent-sky-600 w-4 h-4 cursor-pointer" />
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-sm mb-1">Telegram</h3>
                                    <div className="space-y-1.5 mb-2">
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="Bot Token"
                                                value={botToken}
                                                onChange={(e) => setBotToken(e.target.value)}
                                                className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px] font-mono"
                                            />
                                            {botToken === savedState.telegram_bot_token && botToken && (
                                                <Check className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-green-500" />
                                            )}
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="Chat ID"
                                                value={chatId}
                                                onChange={(e) => setChatId(e.target.value)}
                                                className="theme-input w-full px-2 py-1.5 rounded-lg text-[10px] font-mono"
                                            />
                                            {chatId === savedState.telegram_chat_id && chatId && (
                                                <Check className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-green-500" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleSaveSection('telegram')}
                                            disabled={localLoading === 'telegram' ||
                                                (telegramEnabled === savedState.telegram_notifications &&
                                                    botToken === savedState.telegram_bot_token &&
                                                    chatId === savedState.telegram_chat_id)}
                                            className="flex-1 py-1.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all text-white disabled:opacity-30"
                                            style={{ backgroundColor: 'var(--primary)' }}
                                        >
                                            {localLoading === 'telegram' ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Save className="w-3 h-3" /> Save Changes</>}
                                        </button>
                                        <button
                                            onClick={() => handleTestNotification('telegram')}
                                            disabled={!telegramEnabled || !botToken || !chatId || testLoading === 'telegram'}
                                            className="p-1.5 rounded-lg transition-all"
                                            style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                                            title="Test Telegram"
                                        >
                                            {testLoading === 'telegram' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Reminder Schedule */}
                            <div className="pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                                            <Calendar className="w-4 h-4 text-[var(--primary)]" /> Reminder Schedule
                                        </h3>
                                        <p className="text-[10px] text-[var(--text-secondary)] mt-1">Select when you want to receive global deadline alerts.</p>
                                    </div>
                                    <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border-color)]">
                                        {['days', 'months', 'years'].map((tab) => (
                                            <button
                                                key={tab}
                                                onClick={() => setReminderTab(tab as any)}
                                                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${reminderTab === tab
                                                    ? 'bg-[var(--primary)] text-white shadow-sm'
                                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                                    }`}
                                            >
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {reminderTab === 'days' && (
                                        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
                                            {Array.from({ length: 31 }, (_, i) => i).reverse().map((day) => (
                                                <button
                                                    key={day}
                                                    onClick={() => [3, 2, 1, 0].includes(day) ? null : toggleDay(day)}
                                                    className={`aspect-square rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-0.5
                                                        ${reminderDays.includes(day)
                                                            ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-md'
                                                            : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--primary)]'}
                                                        ${[3, 2, 1, 0].includes(day) ? 'cursor-default ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-[var(--card-bg)]' : 'cursor-pointer'}
                                                    `}
                                                >
                                                    <span className="text-xs">{day === 0 ? "🔔" : day}</span>
                                                    <span>{day === 0 ? "Now" : "Day"}</span>
                                                    {[3, 2, 1, 0].includes(day) && <Shield className="w-2 h-2 absolute top-1 right-1 opacity-50" />}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {reminderTab === 'months' && (
                                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m_name, i) => {
                                                const token = `m${i + 1}`;
                                                const isSelected = reminderDays.includes(token);
                                                return (
                                                    <button
                                                        key={token}
                                                        onClick={() => toggleDay(token)}
                                                        className={`p-4 rounded-2xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-1
                                                            ${isSelected
                                                                ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-lg scale-105'
                                                                : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--primary)]'}
                                                            cursor-pointer
                                                        `}
                                                    >
                                                        <span className="text-lg">{m_name}</span>
                                                        <span className="text-[8px] opacity-60">Global Alert</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {reminderTab === 'years' && (
                                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                                            {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() + i).map((y) => {
                                                const token = `y${y}`;
                                                const isSelected = reminderDays.includes(token);
                                                return (
                                                    <button
                                                        key={y}
                                                        onClick={() => toggleDay(token)}
                                                        className={`p-5 rounded-2xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-1
                                                            ${isSelected
                                                                ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-xl scale-105'
                                                                : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--primary)]'}
                                                            cursor-pointer
                                                        `}
                                                    >
                                                        <span className="text-xl">{y}</span>
                                                        <span className="text-[8px] opacity-60">Yearly</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 p-4 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)] flex items-start gap-3">
                                    <Shield className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <p className="text-[11px] font-bold text-[var(--primary)] uppercase tracking-tight">Mandatory Protection Active</p>
                                        <p className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
                                            Alerts for 3, 2, 1, and 0 days (Deadline) are always enabled to ensure you never miss a final submission.
                                            Selected custom alerts: <span className="font-mono text-[var(--text-primary)]">
                                                {reminderDays.filter(d => typeof d !== 'number' || ![0, 1, 2, 3].includes(d)).map(d => {
                                                    if (typeof d === 'string') {
                                                        if (d.startsWith('m')) return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][parseInt(d.slice(1)) - 1];
                                                        if (d.startsWith('y')) return d.slice(1);
                                                    }
                                                    return `${d}d`;
                                                }).join(', ') || 'None'}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Alert Customization (Templates & Limits) */}
                            <div className="pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Daily Limit */}
                                    <div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 text-[var(--text-primary)]">
                                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Daily Alert Limit
                                        </h3>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                min="0"
                                                max="50"
                                                value={maxDailyAlerts}
                                                onChange={(e) => setMaxDailyAlerts(parseInt(e.target.value) || 0)}
                                                className="theme-input px-3 py-2 rounded-xl text-xs w-24"
                                            />
                                            <span className="text-[11px] text-[var(--text-secondary)]">Max notifications per day (0 = unlimited)</span>
                                        </div>
                                    </div>

                                    {/* Template Info */}
                                    <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Info className="w-3.5 h-3.5 text-blue-500" />
                                            <span className="text-[10px] font-bold uppercase text-blue-500">Template Placeholders</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                            <code className="text-[9px] text-[var(--text-secondary)]">{"{alerts}"}</code>
                                            <span className="text-[9px] text-[var(--text-secondary)]">List of deadlines</span>
                                            <code className="text-[9px] text-[var(--text-secondary)]">{"{platform_link}"}</code>
                                            <span className="text-[9px] text-[var(--text-secondary)]">Dashboard URL</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-4">
                                    {/* Email Template */}
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase mb-2 ml-1 text-[var(--text-secondary)]">Email Alert Template</label>
                                        <textarea
                                            value={emailTemplate}
                                            onChange={(e) => setEmailTemplate(e.target.value)}
                                            placeholder="🚨 CareerTracker Alert\n\n{alerts}\n\nView more: {platform_link}"
                                            className="theme-input w-full px-3 py-2 rounded-xl text-xs font-mono h-24 resize-none"
                                        />
                                    </div>

                                    {/* Telegram Template */}
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase mb-2 ml-1 text-[var(--text-secondary)]">Telegram Alert Template</label>
                                        <textarea
                                            value={telegramTemplate}
                                            onChange={(e) => setTelegramTemplate(e.target.value)}
                                            placeholder="🚨 *Alert*\n\n{alerts}\n\n🔗 {platform_link}"
                                            className="theme-input w-full px-3 py-2 rounded-xl text-xs font-mono h-24 resize-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Special Reminders */}
                            <div className="pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                <h3 className="text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 text-[var(--text-primary)]">
                                    <CheckSquare className="w-3.5 h-3.5" /> Special Reminders
                                </h3>
                                <div className="flex gap-2 max-w-2xl mb-4">
                                    <input
                                        type="text"
                                        placeholder="Title (e.g. Visa App)"
                                        value={newSpecialTitle}
                                        onChange={(e) => setNewSpecialTitle(e.target.value)}
                                        className="theme-input flex-1 px-3 py-2 rounded-xl text-xs"
                                    />
                                    <div className="relative">
                                        <button
                                            onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                                            className="theme-input px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-3 min-w-[140px] text-left"
                                        >
                                            <span className={newSpecialDate ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] opacity-50'}>
                                                {newSpecialDate ? new Date(newSpecialDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Select Date'}
                                            </span>
                                            <CalendarIcon className="w-3.5 h-3.5 text-[var(--primary)]" />
                                        </button>

                                        {isCalendarOpen && (
                                            <div className="absolute bottom-full left-0 mb-2 z-50">
                                                <CalendarPicker
                                                    value={newSpecialDate}
                                                    onChange={setNewSpecialDate}
                                                    onClose={() => setIsCalendarOpen(false)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={handleAddSpecialReminder}
                                        disabled={!newSpecialTitle || !newSpecialDate}
                                        className="px-4 py-2 rounded-xl font-bold text-xs text-white transition-all disabled:opacity-40"
                                        style={{ backgroundColor: 'var(--primary)' }}
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {specialReminders.map((reminder) => (
                                        <div key={reminder.id} className="flex items-center justify-between p-3 rounded-xl transition-all" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${reminder.is_sent ? 'bg-green-500' : 'bg-[var(--primary)]'}`}></div>
                                                <div>
                                                    <p className="font-bold text-xs">{reminder.title}</p>
                                                    <p className="text-[10px] text-[var(--text-secondary)]">{reminder.remind_date} {reminder.is_sent && '(Sent)'}</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteSpecialReminder(reminder.id)}
                                                className="p-1.5 rounded-lg opacity-40 hover:opacity-100 hover:bg-red-500/10 text-red-500 transition-all"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                    {specialReminders.length === 0 && (
                                        <div className="text-center py-6 rounded-xl border border-dashed text-[11px] italic" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                                            No special reminders created.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Save Notifications */}
                            <div className="pt-6 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
                                {alertSuccess ? (
                                    <div className="flex items-center gap-2 text-green-500 text-xs font-bold animate-in fade-in slide-in-from-left-2 transition-all">
                                        <CheckCircle2 className="w-4 h-4" />
                                        {alertSuccess}
                                    </div>
                                ) : <div></div>}
                                <button
                                    onClick={handleSaveAlerts}
                                    disabled={loading}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm text-white flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    Save Preferences
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* 3. Security Section */}
                    <section className="rounded-2xl theme-card-container overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
                        <div className="px-6 py-4 flex items-center gap-3" style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                            <Lock className="w-5 h-5 text-[var(--text-secondary)]" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">Security & Password</h2>
                        </div>

                        <div className="p-6">
                            <div className="max-w-xl space-y-4">
                                {/* Inputs */}
                                <div className="grid gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase mb-1.5 ml-1 text-[var(--text-primary)]">Current Password</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] transition-colors group-focus-within:text-[var(--primary)]" />
                                            <input
                                                type={showCurrentPass ? 'text' : 'password'}
                                                value={currentPassword}
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                                className="theme-input w-full pl-10 pr-10 py-2.5 rounded-xl text-sm"
                                                placeholder="••••••••"
                                            />
                                            <button onClick={() => setShowCurrentPass(!showCurrentPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-secondary)]">
                                                {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase mb-1.5 ml-1 text-[var(--text-primary)]">New Password</label>
                                            <div className="relative group">
                                                <input
                                                    type={showNewPass ? 'text' : 'password'}
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    className="theme-input w-full px-4 py-2.5 rounded-xl text-sm"
                                                    placeholder="8+ characters"
                                                />
                                                <button onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-secondary)]">
                                                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase mb-1.5 ml-1 text-[var(--text-primary)]">Confirm New</label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="theme-input w-full px-4 py-2.5 rounded-xl text-sm"
                                                placeholder="Re-enter"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Error/Success Feedbacks */}
                                {passwordError && (
                                    <div className="p-3 rounded-xl text-xs font-bold flex items-center gap-2 bg-red-500/10 text-red-500 border border-red-500/20">
                                        <AlertTriangle className="w-4 h-4" /> {passwordError}
                                    </div>
                                )}
                                {passwordSuccess && (
                                    <div className="p-3 rounded-xl text-xs font-bold flex items-center gap-2 bg-green-500/10 text-green-500 border border-green-500/20">
                                        <CheckCircle2 className="w-4 h-4" /> {passwordSuccess}
                                    </div>
                                )}

                                {/* Submit */}
                                <button
                                    onClick={handleChangePassword}
                                    disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                                    className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all active:scale-[0.99] disabled:opacity-40 shadow-sm"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    {passwordLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Update Password'}
                                </button>

                                <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
                                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                    <p className="text-[10px] leading-relaxed text-[var(--text-secondary)]">
                                        Forgot your password? You can update the <code className="bg-white/5 px-1 rounded">ADMIN_PASSWORD</code> in your Railway Environment Variables to regain access.
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10 flex items-start gap-3">
                                    <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                                    <p className="text-[10px] leading-relaxed text-[var(--text-secondary)]">
                                        <strong>Help Tip:</strong> For automated reminders to work, ensure your <strong>Railway Environment Variables</strong> (RESEND_API_KEY, TELEGRAM_BOT_TOKEN, etc.) are up to date.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
