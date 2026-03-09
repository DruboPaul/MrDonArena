'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import { LogIn, Phone, Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import Link from 'next/link';
import '@/i18n/config';

export default function LoginPage() {
    const { t } = useTranslation();
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);
    const user = useAuthStore((state) => state.user);

    const [isLoading, setIsLoading] = useState(false);
    const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        password: '',
    });

    useEffect(() => {
        if (user) {
            router.replace(user.role === 'ADMIN' ? '/admin' : '/doctor');
        }
    }, [user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const payload = loginMethod === 'email'
                ? { email: formData.email, password: formData.password }
                : { phone: formData.phone, password: formData.password };

            const { data } = await api.post('/auth/login', payload);

            setAuth(data.user, data.token);
            toast.success(t('common.loginSuccess') || 'Logged in successfully');

            router.push(data.user.role === 'ADMIN' ? '/admin' : '/medicines');
        } catch (error: any) {
            toast.error(error.response?.data?.error || t('common.loginError') || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-custom shadow-soft p-8 space-y-8 border border-border-soft">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-text-black">B.S. Homeopathic Center</h1>
                        <p className="text-sm text-gray-500">বি. এস. হোমিওপ্যাথিক সেন্টার</p>
                    </div>
                    <LanguageSwitcher />
                </div>

                <div className="flex bg-offwhite p-1 rounded-lg">
                    <button
                        onClick={() => setLoginMethod('email')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${loginMethod === 'email' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                            }`}
                    >
                        <Mail size={16} /> {t('common.email')}
                    </button>
                    <button
                        onClick={() => setLoginMethod('phone')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${loginMethod === 'phone' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                            }`}
                    >
                        <Phone size={16} /> {t('common.phone')}
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        {loginMethod === 'email' ? (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-black">{t('common.email')}</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-2 bg-offwhite border border-border-soft rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="example@mail.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-black">{t('common.phone')}</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="tel"
                                        required
                                        className="w-full pl-10 pr-4 py-2 bg-offwhite border border-border-soft rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="01XXXXXXXXX"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-black">{t('common.password')}</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    className="w-full pl-10 pr-10 py-2 bg-offwhite border border-border-soft rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-2 rounded-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <LogIn size={20} />
                        )}
                        {t('common.login')}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600">
                    {t('common.noAccount')}{' '}
                    <Link href="/register" className="text-primary font-bold hover:underline">
                        {t('common.signup')}
                    </Link>
                </p>

                <div className="text-center space-y-2">
                    <p className="text-xs text-gray-400">© 2024 B.S. Homeopathic Center. All rights reserved.</p>
                    <p className="text-xs text-gray-400">বি. এস. হোমিওপ্যাথিক সেন্টার</p>
                </div>
            </div>
        </div>
    );
}
