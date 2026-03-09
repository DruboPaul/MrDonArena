"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import Link from 'next/link';
import {
    ArrowRight,
    CheckCircle2,
    GraduationCap,
    ShieldCheck,
    Zap,
    LayoutDashboard,
    Menu,
    X,
    FileText,
    Users,
    Bell,
    Brain,
    Calendar,
    Target,
    Clock,
    Sparkles,
    Star,
} from 'lucide-react';

export default function LandingPage() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

    useEffect(() => {
        const token = Cookies.get('token');
        if (token) {
            setIsLoggedIn(true);
        }
    }, []);

    return (
        <div className="min-h-screen bg-[#09090b] text-white selection:bg-blue-500/30">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center cursor-pointer" onClick={() => router.push('/')}>
                        <div className="logo-ribbon">
                            <img src="/logo.png" alt="PhD Application OS" className="h-[100px] w-auto" />
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-10">
                        <a href="#features" className="text-[15px] font-medium text-zinc-400 hover:text-white transition-colors">Features</a>
                        <a href="#pricing" className="text-[15px] font-medium text-zinc-400 hover:text-white transition-colors">Pricing</a>
                        <a href="/discover" className="text-[15px] font-medium text-zinc-400 hover:text-white transition-colors">Discover</a>
                        <a href="#about" className="text-[15px] font-medium text-zinc-400 hover:text-white transition-colors">About</a>
                    </div>

                    <div className="hidden md:flex items-center gap-6">
                        {isLoggedIn ? (
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-full text-sm font-bold transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2"
                            >
                                Go to Dashboard <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="text-[15px] font-bold text-white hover:text-blue-400 transition-colors uppercase tracking-wider whitespace-nowrap"
                                >
                                    Log In
                                </Link>
                                <button
                                    onClick={() => router.push('/login?view=signup')}
                                    className="bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 shadow-xl"
                                >
                                    Start Free
                                </button>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="md:hidden p-2 text-zinc-400 hover:text-white"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden absolute top-20 left-0 w-full bg-[#09090b] border-b border-white/10 p-6 space-y-4 shadow-2xl">
                        <a href="#features" className="block text-lg font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>Features</a>
                        <a href="#pricing" className="block text-lg font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
                        <a href="/discover" className="block text-lg font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>Discover</a>
                        <div className="pt-4 border-t border-white/10 space-y-3">
                            {isLoggedIn ? (
                                <button
                                    onClick={() => router.push('/dashboard')}
                                    className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl font-bold"
                                >
                                    Go to Dashboard
                                </button>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="block w-full text-center py-3 font-bold text-zinc-300 border border-zinc-800 rounded-xl"
                                    >
                                        Log In
                                    </Link>
                                    <button
                                        onClick={() => router.push('/login?view=signup')}
                                        className="w-full bg-white text-black px-6 py-3 rounded-xl font-bold"
                                    >
                                        Start Free
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="pt-40 pb-20 px-6 relative overflow-hidden">
                {/* Background Gradients */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute top-40 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-400 text-sm font-bold mb-8 border border-blue-500/20">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        🎓 PhD Application Operating System
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500 leading-tight">
                        Your PhD Application <br />
                        <span className="text-white">Command Center</span>
                    </h1>

                    <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Never miss deadlines. Track document readiness. Manage supervisor connections.
                        Get strategic weekly summaries. Built for serious PhD applicants.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => router.push(isLoggedIn ? '/dashboard' : '/login?view=signup')}
                            className="w-full sm:w-auto px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-xl shadow-white/5"
                        >
                            Start for Free <ArrowRight className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => {
                                const element = document.getElementById('features');
                                element?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="w-full sm:w-auto px-8 py-4 bg-zinc-900 text-white border border-zinc-800 rounded-full font-bold text-lg hover:bg-zinc-800 transition-all"
                        >
                            See How It Works
                        </button>
                    </div>
                </div>
            </section>

            {/* Stats / Social Proof */}
            <section className="py-10 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    <div>
                        <h3 className="text-3xl font-bold text-white mb-1">10k+</h3>
                        <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">Applications Tracked</p>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-white mb-1">500+</h3>
                        <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">Universities</p>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-white mb-1">98%</h3>
                        <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">Deadline Hit Rate</p>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-white mb-1">24/7</h3>
                        <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">Uptime</p>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Everything You Need to Get Accepted</h2>
                        <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
                            A complete operating system designed for the most important applications of your academic career.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={LayoutDashboard}
                            color="text-blue-400"
                            bgColor="bg-blue-500/10"
                            title="Smart Dashboard"
                            description="See deadlines, incomplete apps, supervisor responses, and completion stats all in one command center."
                        />
                        <FeatureCard
                            icon={FileText}
                            color="text-emerald-400"
                            bgColor="bg-emerald-500/10"
                            title="Document Readiness"
                            description="Auto-generated checklists with CV, SOP, Research Proposal tracking. Know exactly what's missing."
                        />
                        <FeatureCard
                            icon={Users}
                            color="text-purple-400"
                            bgColor="bg-purple-500/10"
                            title="Supervisor CRM"
                            description="Track emails, response sentiment, follow-up dates. Never let a connection go cold."
                        />
                        <FeatureCard
                            icon={Bell}
                            color="text-red-400"
                            bgColor="bg-red-500/10"
                            title="Deadline Engine"
                            description="Multi-interval reminders at 14, 7, 3, and 1 day. Weekly summary emails every Sunday."
                        />
                        <FeatureCard
                            icon={Brain}
                            color="text-amber-400"
                            bgColor="bg-amber-500/10"
                            title="AI Fit Scoring"
                            description="Premium AI analysis matches your profile to programs. Know your chances before you apply."
                        />
                        <FeatureCard
                            icon={Target}
                            color="text-cyan-400"
                            bgColor="bg-cyan-500/10"
                            title="Weekly Strategy"
                            description="Automated weekly priorities: missing docs, overdue follow-ups, and upcoming deadlines."
                        />
                    </div>
                </div>
            </section>

            {/* Feature Highlight */}
            <section className="py-20 px-6 bg-gradient-to-b from-[#09090b] to-[#111115]">
                <div className="max-w-7xl mx-auto bg-[#18181b] border border-[#27272a] rounded-3xl p-10 md:p-20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold mb-6 uppercase tracking-wider">
                                <Zap className="w-4 h-4" /> Command Center
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                                Never Miss a <span className="text-blue-500">Deadline</span>
                            </h2>
                            <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
                                Your PhD application dashboard shows everything at a glance — upcoming deadlines, document readiness, supervisor response status, and weekly action priorities.
                            </p>

                            <ul className="space-y-4 mb-10">
                                <li className="flex items-center gap-3 text-zinc-300">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                                    <span>Real-time deadline countdown</span>
                                </li>
                                <li className="flex items-center gap-3 text-zinc-300">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                                    <span>Document completion tracking</span>
                                </li>
                                <li className="flex items-center gap-3 text-zinc-300">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                                    <span>Supervisor CRM with sentiment analysis</span>
                                </li>
                                <li className="flex items-center gap-3 text-zinc-300">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                                    <span>Weekly strategic action priorities</span>
                                </li>
                            </ul>

                            <button
                                onClick={() => router.push(isLoggedIn ? '/dashboard' : '/login?view=signup')}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20"
                            >
                                Launch Your Command Center
                            </button>
                        </div>

                        <div className="relative">
                            {/* Dashboard Mockup */}
                            <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-6 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                                <div className="flex items-center gap-4 mb-6 border-b border-[#27272a] pb-4">
                                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center">
                                        <LayoutDashboard className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">PhD Command Center</h4>
                                        <p className="text-xs text-zinc-500">3 deadlines this week</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center p-3 bg-red-500/5 border border-red-500/20 rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-8 bg-red-500 rounded-full" />
                                            <div>
                                                <p className="text-xs font-bold">MIT Application</p>
                                                <p className="text-[10px] text-zinc-500">PhD • CS</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded-full">2d left</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-[#18181b] border border-[#27272a] rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-8 bg-amber-500 rounded-full" />
                                            <div>
                                                <p className="text-xs font-bold">Stanford SOP</p>
                                                <p className="text-[10px] text-zinc-500">Document • Pending</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">5d left</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-[#18181b] border border-[#27272a] rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-8 bg-purple-500 rounded-full" />
                                            <div>
                                                <p className="text-xs font-bold">Prof. Smith Follow-up</p>
                                                <p className="text-[10px] text-zinc-500">Supervisor • Overdue</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full">Action</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, Honest Pricing</h2>
                        <p className="text-zinc-400 max-w-xl mx-auto text-lg mb-8">
                            Start free. Upgrade when you need more power.
                        </p>

                        {/* Billing Toggle */}
                        <div className="inline-flex items-center gap-3 bg-[#18181b] border border-[#27272a] rounded-full p-1">
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${billingCycle === 'monthly' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
                                    }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setBillingCycle('annual')}
                                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${billingCycle === 'annual' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
                                    }`}
                            >
                                Annual
                                <span className="ml-2 text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full">Save 2mo</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Free */}
                        <PricingCard
                            name="Free"
                            price="০"
                            currency="BDT"
                            period={billingCycle === 'monthly' ? '/month' : '/year'}
                            description="Get started with basics"
                            features={[
                                '3 applications max',
                                'Basic deadline tracking',
                                'Default document checklist',
                                'Single reminder',
                            ]}
                            limitations={[
                                'No weekly summary',
                                'No supervisor CRM',
                                'No analytics',
                            ]}
                            cta="Start Free"
                            onCta={() => router.push(isLoggedIn ? '/dashboard' : '/login?view=signup')}
                        />

                        {/* Pro — Most Popular */}
                        <PricingCard
                            name="Pro"
                            price={billingCycle === 'monthly' ? '৬৯৯' : '৫,৯৯৯'}
                            currency="BDT"
                            period={billingCycle === 'monthly' ? '/month' : '/year'}
                            description="For serious applicants"
                            popular
                            features={[
                                'Unlimited applications',
                                'Multi-interval reminders',
                                'Weekly strategy summary',
                                'Document readiness score',
                                'Supervisor CRM',
                                'Advanced analytics',
                            ]}
                            cta="Get Pro"
                            onCta={() => router.push(isLoggedIn ? '/premium' : '/login?view=signup')}
                        />

                        {/* Premium */}
                        <PricingCard
                            name="Premium"
                            price={billingCycle === 'monthly' ? '১,৪৯৯' : '১১,৯৯৯'}
                            currency="BDT"
                            period={billingCycle === 'monthly' ? '/month' : '/year'}
                            description="AI-powered advantage"
                            features={[
                                'Everything in Pro',
                                'AI fit scoring',
                                'AI document feedback',
                                'Priority support',
                                '2FA security',
                                'Data export & backup',
                            ]}
                            cta="Go Premium"
                            onCta={() => router.push(isLoggedIn ? '/premium' : '/login?view=signup')}
                        />
                    </div>

                    <p className="text-center text-zinc-600 text-sm mt-10">
                        Regional pricing: 🇧🇩 699 BDT • 🇮🇳 599 INR • 🇺🇸 $12/mo
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer id="about" className="py-12 px-6 border-t border-white/5 bg-[#050507]">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="logo-ribbon">
                            <img src="/logo.png" alt="PhD Application OS" className="h-10 w-auto" />
                        </div>
                    </div>

                    <div className="text-zinc-600 text-sm">
                        &copy; 2026 PhD Application OS by MargaDeep. All rights reserved.
                    </div>

                    <div className="flex gap-6">
                        <a href="#" className="text-zinc-500 hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="text-zinc-500 hover:text-white transition-colors">Terms</a>
                        <a href="#" className="text-zinc-500 hover:text-white transition-colors">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, description, color, bgColor }: any) {
    return (
        <div className="bg-[#18181b] border border-[#27272a] p-8 rounded-3xl hover:border-zinc-600 transition-all group cursor-default">
            <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className={`w-7 h-7 ${color}`} />
            </div>
            <h3 className="text-xl font-bold mb-3 group-hover:text-white transition-colors">{title}</h3>
            <p className="text-zinc-400 leading-relaxed">
                {description}
            </p>
        </div>
    );
}

function PricingCard({ name, price, currency, period, description, features, limitations, popular, cta, onCta }: any) {
    return (
        <div className={`bg-[#18181b] border rounded-3xl p-8 relative transition-all hover:border-zinc-600 ${popular ? 'border-blue-500/50 shadow-xl shadow-blue-500/10 scale-105' : 'border-[#27272a]'
            }`}>
            {popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3 fill-white" /> Most Popular
                </div>
            )}

            <h3 className="text-xl font-bold mb-1">{name}</h3>
            <p className="text-zinc-500 text-sm mb-6">{description}</p>

            <div className="mb-6">
                <span className="text-4xl font-black">{price}</span>
                <span className="text-zinc-400 text-sm ml-1">{currency}{period}</span>
            </div>

            <button
                onClick={onCta}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all mb-8 ${popular
                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                    }`}
            >
                {cta}
            </button>

            <div className="space-y-3">
                {features?.map((f: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-zinc-300">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <span>{f}</span>
                    </div>
                ))}
                {limitations?.map((l: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-zinc-500">
                        <X className="w-4 h-4 text-zinc-600 flex-shrink-0" />
                        <span>{l}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
