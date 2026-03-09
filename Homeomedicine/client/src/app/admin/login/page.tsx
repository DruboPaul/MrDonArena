'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import {
    ShieldCheck,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Loader2,
    Stethoscope
} from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import Link from 'next/link';

export default function AdminLoginPage() {
    const { t } = useTranslation();
    const router = useRouter();
    const { setAuth } = useAuthStore();

    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        login: '', // email or phone
        password: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const { data } = await api.post('/auth/login', {
                email: formData.login.includes('@') ? formData.login : undefined,
                phone: !formData.login.includes('@') ? formData.login : undefined,
                password: formData.password,
            });

            if (data.user.role !== 'ADMIN') {
                toast.error('Admin privileges required');
                setIsLoading(false);
                return;
            }

            setAuth(data.user, data.token);
            toast.success('Admin Session Started');
            router.push('/admin');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Authentication Failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-offwhite flex flex-col justify-center items-center p-6 bg-[radial-gradient(#2E7D32_0.5px,transparent_0.5px)] [background-size:24px_24px] [background-position:center]">
            <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom duration-500">

                {/* Branding */}
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-primary text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-primary/40">
                        <ShieldCheck size={32} strokeWidth={2.5} />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black text-text-black tracking-tighter uppercase">Admin Console</h1>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">B.S. Homeopathic Centre Bangladesh</p>
                    </div>
                </div>

                {/* Login Card */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-border-soft shadow-2xl shadow-black/5 animate-in zoom-in duration-500 delay-200">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Identity</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type="text"
                                    required
                                    placeholder="Email or Phone Number"
                                    className="w-full pl-12 pr-4 py-4 bg-offwhite border border-border-soft rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all focus:bg-white"
                                    value={formData.login}
                                    onChange={(e) => setFormData({ ...formData, login: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Secret Key</label>
                                <Link href="/admin/forgot-password" className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">
                                    Forgot Password?
                                </Link>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="Enter administrator password"
                                    className="w-full pl-12 pr-12 py-4 bg-offwhite border border-border-soft rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all focus:bg-white"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-all p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary hover:bg-primary-hover text-white font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/30 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] mt-4"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    AUTHORIZE ACCESS
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-border-soft flex items-center justify-between">
                        <LanguageSwitcher />
                        <Link href="/" className="text-[10px] font-black text-gray-400 hover:text-primary uppercase tracking-widest transition-all">
                            Return to Website
                        </Link>
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest opacity-50">
                        Secure Terminal • Encrypted Session
                    </p>
                </div>
            </div>
        </div>
    );
}
