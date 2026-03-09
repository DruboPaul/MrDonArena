"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Cookies from 'js-cookie';
import { Lock, Mail, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function LoginPage() {
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLogin) {
                const formData = new URLSearchParams();
                formData.append('username', email);
                formData.append('password', password);

                const response = await api.post('login/access-token', formData, {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });

                Cookies.set('token', response.data.access_token);

                if (response.data.is_admin) {
                    router.push('/thedondrubo');
                } else {
                    const redirectParams = new URLSearchParams(window.location.search);
                    const redirectUrl = redirectParams.get('redirect') || '/dashboard';
                    router.push(redirectUrl);
                }
            } else {
                await api.post(`signup?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
                setIsLogin(true);
                setError('Account created! Please log in.');
                setLoading(false);
                return;
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
        } finally {
            if (isLogin) setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
            {/* Theme toggle in corner */}
            <div className="absolute top-4 right-4">
                <ThemeSwitcher />
            </div>

            <div className="w-full max-w-lg rounded-[2.5rem] p-12" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)' }}>
                <div className="text-center mb-10">
                    <div className="flex justify-center mb-8 cursor-pointer" onClick={() => router.push('/')}>
                        <div className="logo-ribbon">
                            <img src="/logo.png" alt="MargaDeep" className="h-28 w-auto" />
                        </div>
                    </div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
                    <p className="mt-4 text-lg font-medium" style={{ color: 'var(--text-muted)' }}>
                        {isLogin ? 'Enter your credentials to access your tracker.' : 'Start your journey to organized success.'}
                    </p>
                </div>

                {error && (
                    <div className="p-3 rounded-lg text-sm mb-6 text-center" style={{ backgroundColor: 'var(--badge-critical-bg)', border: '1px solid var(--badge-critical-border)', color: 'var(--badge-critical-text)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 transition-all theme-input"
                                style={{ '--tw-ring-color': 'var(--primary)' } as any}
                                placeholder="drubo@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl py-3 pl-10 pr-12 text-sm focus:outline-none focus:ring-2 transition-all theme-input"
                                style={{ '--tw-ring-color': 'var(--primary)' } as any}
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {isLogin && (
                        <div className="flex justify-end">
                            <Link
                                href="/forgot-password"
                                className="text-sm font-medium transition-colors"
                                style={{ color: 'var(--primary)' }}
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110"
                        style={{ backgroundColor: 'var(--primary)' }}
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                {isLogin ? 'Sign In' : 'Sign Up'}
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            onClick={() => { setIsLogin(!isLogin); setError(''); }}
                            className="font-medium transition-colors"
                            style={{ color: 'var(--primary)' }}
                        >
                            {isLogin ? 'Sign Up' : 'Log In'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}
