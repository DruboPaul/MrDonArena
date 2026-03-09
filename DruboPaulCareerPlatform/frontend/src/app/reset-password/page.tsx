"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Lock, CheckCircle2, AlertCircle, Loader2, KeyRound, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import api from '@/lib/api';

function ResetForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            setError("Invalid or missing reset token.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        setError('');

        try {
            await api.post(`/reset-password/`, null, {
                params: {
                    token: token,
                    new_password: password
                }
            });
            setSuccess(true);
            setTimeout(() => router.push('/login'), 2000); // Auto redirect
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to reset password. Token may be expired.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="w-full max-w-md bg-[#18181b] border border-[#27272a] rounded-3xl p-8 text-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-bold mb-4">Password Reset!</h2>
                <p className="text-[var(--text-secondary)] mb-8">
                    Your password has been successfully updated. Redirecting to login...
                </p>
                <Link
                    href="/login"
                    className="block w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all"
                >
                    Login Now
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md">
            <div className="text-center mb-10">
                <div className="w-16 h-16 rounded-xl overflow-hidden mx-auto mb-6 logo-ribbon">
                    <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Reset Password</h1>
                <p className="text-[var(--text-secondary)]">Enter your new secure password.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Token Display (Dev Only - Optional) */}
                {!token && (
                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-start gap-3 text-orange-400 text-sm mb-4">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <p>No token found in URL. Make sure you clicked the link from the email (or console).</p>
                    </div>
                )}

                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-secondary)] ml-1">New Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-zinc-300 transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-secondary)] ml-1">Confirm Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-zinc-300 transition-colors"
                        >
                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <p>{error}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || !token}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <KeyRound className="w-5 h-5" />}
                    Set New Password
                </button>
            </form>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen bg-[#09090b] text-white flex flex-col">
            <div className="p-6">
                <Link href="/login" className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4 text-[var(--text-secondary)]" />
                    <span className="font-medium text-sm">Back to Login</span>
                </Link>
            </div>

            <div className="flex-1 flex items-center justify-center p-4">
                <Suspense fallback={<div className="text-white"><Loader2 className="animate-spin w-8 h-8" /></div>}>
                    <ResetForm />
                </Suspense>
            </div>
        </div>
    );
}
