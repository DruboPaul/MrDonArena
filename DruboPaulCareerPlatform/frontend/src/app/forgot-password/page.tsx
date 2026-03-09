"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post(`/password-recovery/${email}`);
            setSuccess(true);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to send recovery email. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#18181b] border border-[#27272a] rounded-3xl p-8 text-center animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Check your email</h2>
                    <p className="text-[var(--text-secondary)] mb-8">
                        We have sent a password recovery link to <span className="text-white font-medium">{email}</span>.
                    </p>
                    <div className="p-4 bg-zinc-900/50 rounded-xl text-xs text-[var(--text-secondary)] mb-8 text-left border border-zinc-800">
                        <p className="font-mono">Development Mode Hint: Check the backend console/terminal for the reset token link.</p>
                    </div>
                    <div className="space-y-4">
                        <Link
                            href="/reset-password?token=PLACEHOLDER_TOKEN"
                            className="block w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold transition-all text-sm mb-4"
                        >
                            (Dev Only) Go to Reset Page
                        </Link>
                        <Link
                            href="/login"
                            className="block text-[var(--text-secondary)] hover:text-white transition-colors text-sm font-medium"
                        >
                            Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white flex flex-col">
            <div className="p-6">
                <Link href="/login" className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="font-medium text-sm">Back to Login</span>
                </Link>
            </div>

            <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <div className="w-16 h-16 rounded-xl overflow-hidden mx-auto mb-6 logo-ribbon">
                            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                        </div>
                        <h1 className="text-3xl font-bold mb-2">Forgot Password?</h1>
                        <p className="text-[var(--text-secondary)]">Enter your email to receive a recovery link.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-secondary)] ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="you@example.com"
                                />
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
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                            Send Recovery Link
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
