"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Cookies from 'js-cookie';
import { Lock, Mail, Loader2, ArrowRight, Eye, EyeOff, Target } from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const formData = new URLSearchParams();
            formData.append('username', email);
            formData.append('password', password);

            const response = await api.post('login/access-token', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            });

            Cookies.set('token', response.data.access_token, { expires: 30 });
            Cookies.set('is_admin', String(response.data.is_admin), { expires: 30 });

            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-primary)',
            padding: '2rem',
        }}>
            <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                <ThemeSwitcher />
            </div>

            <div style={{
                width: '100%',
                maxWidth: '420px',
                background: 'var(--bg-secondary)',
                borderRadius: '20px',
                border: '1px solid var(--border-primary)',
                padding: '2.5rem',
                boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: 56,
                        height: 56,
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                    }}>
                        <Target size={28} color="white" />
                    </div>
                    <h1 style={{
                        fontSize: '1.5rem',
                        fontWeight: 800,
                        marginBottom: '0.25rem',
                        color: 'var(--text-primary)',
                    }}>
                        Drubo Paul Career Platform
                    </h1>
                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                    }}>
                        Admin Login
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '10px',
                        padding: '0.75rem 1rem',
                        color: '#ef4444',
                        fontSize: '0.85rem',
                        marginBottom: '1.25rem',
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Email */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            marginBottom: '0.4rem',
                        }}>Email</label>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--bg-primary)',
                            borderRadius: '10px',
                            border: '1px solid var(--border-primary)',
                            padding: '0 0.75rem',
                            transition: 'border-color 0.2s',
                        }}>
                            <Mail size={18} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 0.5rem',
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            marginBottom: '0.4rem',
                        }}>Password</label>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--bg-primary)',
                            borderRadius: '10px',
                            border: '1px solid var(--border-primary)',
                            padding: '0 0.75rem',
                        }}>
                            <Lock size={18} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 0.5rem',
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '0.25rem',
                                    color: 'var(--text-tertiary)',
                                }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.85rem',
                            background: loading
                                ? 'var(--border-primary)'
                                : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontWeight: 700,
                            fontSize: '1rem',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s',
                        }}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                Logging in...
                            </>
                        ) : (
                            <>
                                Login
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div style={{
                    textAlign: 'center',
                    marginTop: '1.5rem',
                    fontSize: '0.8rem',
                    color: 'var(--text-tertiary)',
                }}>
                    Personal Platform — Drubo Paul
                </div>
            </div>
        </div>
    );
}
