"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import Image from 'next/image';
import {
    ArrowRight,
    Github,
    Linkedin,
    Mail,
    Sparkles,
} from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';

const ROLES = [
    "Geospatial Analyst",
    "Career Strategist",
    "GIS Developer",
    "Research Aspirant",
];

export default function LandingPage() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [roleIndex, setRoleIndex] = useState(0);
    const [displayText, setDisplayText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const token = Cookies.get('token');
        if (token) {
            setIsLoggedIn(true);
        }
    }, []);

    // Typing animation
    useEffect(() => {
        const currentRole = ROLES[roleIndex];
        let timeout: NodeJS.Timeout;

        if (!isDeleting) {
            if (displayText.length < currentRole.length) {
                timeout = setTimeout(() => {
                    setDisplayText(currentRole.slice(0, displayText.length + 1));
                }, 80);
            } else {
                timeout = setTimeout(() => setIsDeleting(true), 2000);
            }
        } else {
            if (displayText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayText(currentRole.slice(0, displayText.length - 1));
                }, 40);
            } else {
                setIsDeleting(false);
                setRoleIndex((prev) => (prev + 1) % ROLES.length);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayText, isDeleting, roleIndex]);

    const handleGetStarted = () => {
        if (isLoggedIn) {
            router.push('/dashboard');
        } else {
            router.push('/login');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0a0f1a 0%, #0d1526 40%, #0a1628 70%, #081020 100%)',
            color: '#fafafa',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: "'Inter', sans-serif",
        }}>
            {/* Ambient glow effects */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                overflow: 'hidden',
                zIndex: 0,
            }}>
                <div style={{
                    position: 'absolute',
                    top: '-20%',
                    right: '-10%',
                    width: '600px',
                    height: '600px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0, 180, 220, 0.08) 0%, transparent 70%)',
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-30%',
                    left: '-15%',
                    width: '800px',
                    height: '800px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, transparent 70%)',
                }} />
            </div>

            {/* Header */}
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 2rem',
                background: 'rgba(10, 15, 26, 0.8)',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                position: 'relative',
                zIndex: 10,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <Sparkles size={20} color="white" />
                    </div>
                    <span style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
                        Drubo Paul Career Platform
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <ThemeSwitcher />
                    <button
                        onClick={handleGetStarted}
                        style={{
                            padding: '0.5rem 1.5rem',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            transition: 'all 0.2s',
                        }}
                    >
                        {isLoggedIn ? 'Dashboard' : 'Login'}
                        <ArrowRight size={16} style={{ marginLeft: '0.5rem', verticalAlign: 'middle' }} />
                    </button>
                </div>
            </header>

            {/* Hero Section */}
            <section style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 2rem 2rem',
                position: 'relative',
                zIndex: 1,
            }}>
                <div style={{
                    maxWidth: '1100px',
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '3rem',
                    alignItems: 'center',
                }}>
                    {/* Left — Text Content */}
                    <div>
                        <h1 className="landing-fade-in" style={{
                            fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
                            fontWeight: 800,
                            lineHeight: 1.1,
                            marginBottom: '1rem',
                            letterSpacing: '-0.02em',
                        }}>
                            Hi, I&apos;m{' '}
                            <span style={{
                                background: 'linear-gradient(135deg, #00c8dc, #00a8e8)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                Drubo
                            </span>
                            <br />
                            <span style={{
                                background: 'linear-gradient(135deg, #00c8dc, #6366f1)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                Paul
                            </span>
                        </h1>


                    </div>

                    {/* Right — Profile Photo */}
                    {/* Production Sync Tag: v1.0.1 */}
                    <span style={{ display: 'none' }}>v1.0.1</span>
                    <div className="landing-fade-in-delay-2" style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <div className="landing-float" style={{
                            position: 'relative',
                            width: '320px',
                            height: '320px',
                        }}>
                            {/* Glow ring */}
                            <div className="landing-glow-ring" style={{
                                position: 'absolute',
                                inset: '-8px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, rgba(0, 200, 220, 0.25), rgba(99, 102, 241, 0.15))',
                                zIndex: 0,
                            }} />
                            {/* Dark circle background */}
                            <div style={{
                                position: 'absolute',
                                inset: '0',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #0d2137, #0a1628)',
                                border: '2px solid rgba(0, 200, 220, 0.2)',
                                zIndex: 1,
                                overflow: 'hidden',
                            }}>
                                <Image
                                    src="/DruboPaul.png"
                                    alt="Drubo Paul"
                                    fill
                                    style={{
                                        objectFit: 'cover',
                                        objectPosition: '68% 25%',
                                    }}
                                    priority
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>




        </div>
    );
}

function SocialIcon({ href, icon: Icon }: { href: string; icon: React.ElementType }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                transition: 'all 0.2s',
                cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0, 200, 220, 0.1)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0, 200, 220, 0.3)';
                (e.currentTarget as HTMLElement).style.color = '#00c8dc';
            }}
            onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255, 255, 255, 0.08)';
                (e.currentTarget as HTMLElement).style.color = '#94a3b8';
            }}
        >
            <Icon size={20} />
        </a>
    );
}

