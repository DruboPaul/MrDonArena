'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
    ShieldCheck,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import api from '@/lib/api';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: '',
    });

    useEffect(() => {
        if (!token) {
            toast.error('Invalid reset link');
            router.push('/admin/login');
        }
    }, [token, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.newPassword !== formData.confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setIsLoading(true);

        try {
            await api.post('/auth/reset-password', {
                token,
                newPassword: formData.newPassword,
            });

            setIsSuccess(true);
            toast.success('Password updated successfully');
            setTimeout(() => router.push('/admin/login'), 3000);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Reset failed');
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
                        <Lock size={32} strokeWidth={2.5} />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black text-text-black tracking-tighter uppercase">Reset Password</h1>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">B.S. Homeopathic Centre Secure Access</p>
                    </div>
                </div>

                {/* Card */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-border-soft shadow-2xl shadow-black/5">
                    {!isSuccess ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">New Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="w-full pl-12 pr-12 py-4 bg-offwhite border border-border-soft rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all focus:bg-white"
                                        placeholder="••••••••"
                                        value={formData.newPassword}
                                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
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

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="w-full pl-12 pr-12 py-4 bg-offwhite border border-border-soft rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all focus:bg-white"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-primary hover:bg-primary-hover text-white font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/30 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {isLoading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        UPDATE PASSWORD
                                        <ArrowRight size={20} />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center space-y-6 py-4">
                            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-text-black tracking-tight">Success!</h2>
                            <p className="text-sm text-gray-500 font-bold leading-relaxed">
                                Your password has been reset successfully. Redirecting you to login...
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function AdminResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-offwhite">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        }>
            <ResetPasswordForm />
        </Suspense>
    );
}
