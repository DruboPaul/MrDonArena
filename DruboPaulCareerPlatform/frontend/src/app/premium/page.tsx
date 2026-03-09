"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import {
    Check,
    ChevronLeft,
    Zap,
    Crown,
    Star,
    ShieldCheck,
    LayoutDashboard,
    ArrowRight,
    Sparkles,
    Loader2,
    Copy,
    CheckCircle2,
    QrCode
} from 'lucide-react';

export default function PremiumPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [adminSettings, setAdminSettings] = useState<any>(null);

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [redeeming, setRedeeming] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('admin/settings');
                setAdminSettings(res.data);
            } catch (err) {
                console.error("Failed to load pricing", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleRedeem = async (e: React.FormEvent) => {
        e.preventDefault();
        setRedeeming(true);
        setError('');
        setSuccessMessage('');
        try {
            const res = await api.post('/coupons/redeem', { code: couponCode });
            setSuccessMessage(res.data.detail);
            setCouponCode('');
            // Optional: refresh user data or redirect
            setTimeout(() => {
                router.push('/dashboard');
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Redemption failed. Check your code.");
        } finally {
            setRedeeming(false);
        }
    };

    const copyPaymentInfo = (text: string) => {
        navigator.clipboard.writeText(text);
        alert("Number copied to clipboard!");
    };

    const PricingCard = ({ title, price, subtitle, features, icon: Icon, color, popular, btnColor, btnText, tier, onSelect }: any) => (
        <div className={`relative flex flex-col p-8 bg-[#18181b] rounded-[2.5rem] border-2 transition-all duration-500 hover:scale-[1.02] ${popular ? 'border-blue-500 shadow-2xl shadow-blue-500/10' : 'border-[#27272a] hover:border-zinc-700'
            }`}>
            {popular && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-xl">
                    <Sparkles className="w-3 h-3" /> Most Recommended
                </div>
            )}

            <div className="mb-8">
                <div className={`w-14 h-14 rounded-2xl ${color} bg-opacity-10 flex items-center justify-center mb-6`}>
                    <Icon className={`w-8 h-8 ${color}`} />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2 uppercase">{title}</h3>
                <p className="text-[var(--text-secondary)] text-sm font-medium leading-relaxed">{subtitle}</p>
            </div>

            <div className="mb-8 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter">{price === '50' ? 'BDT 50' : price === '0.00' ? '$0' : price}</span>
                {price === '50' && <span className="text-zinc-600 line-through font-bold text-xl">200</span>}
                <span className="text-[var(--text-secondary)] font-bold uppercase text-xs tracking-widest">{price === '0.00' ? '/ Month' : '/ Launch Offer'}</span>
            </div>

            <div className="flex-1 space-y-4 mb-10">
                {features.map((feat: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 group">
                        <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center`}>
                            <Check className="w-3 h-3 text-emerald-500" />
                        </div>
                        <span className="text-sm text-[var(--text-secondary)] group-hover:text-zinc-200 transition-colors font-medium">{feat}</span>
                    </div>
                ))}
            </div>

            <button
                disabled={tier === 'free'}
                onClick={() => tier === 'pro' && popular && onSelect()}
                className={`w-full py-5 rounded-[1.5rem] font-black uppercase tracking-[0.15em] text-sm transition-all flex items-center justify-center gap-3 shadow-xl ${btnColor} ${tier !== 'free' ? 'hover:scale-105 active:scale-95' : 'opacity-50 cursor-not-allowed'}`}>
                {btnText} <ArrowRight className="w-4 h-4" />
            </button>
        </div>
    );

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#09090b]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
                    <p className="text-[var(--text-secondary)] font-bold uppercase tracking-widest text-xs">Preparing Premium Hangar...</p>
                </div>
            </div>
        );
    }

    const freeLimits = adminSettings ? { fields: adminSettings.free_max_fields, tracks: adminSettings.free_max_tracks } : { fields: 5, tracks: 3 };
    const proLimits = adminSettings ? { fields: adminSettings.pro_max_fields, tracks: adminSettings.pro_max_tracks, price: adminSettings.pro_price } : { fields: 20, tracks: 10, price: 9.99 };
    const eliteLimits = adminSettings ? { fields: adminSettings.elite_max_fields, tracks: adminSettings.elite_max_tracks, price: adminSettings.elite_price } : { fields: 100, tracks: 50, price: 29.99 };

    return (
        <div className="min-h-screen bg-[#09090b] text-white overflow-hidden relative selection:bg-blue-500/30">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-blue-600/10 to-transparent pointer-events-none" />
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
                <nav className="flex items-center gap-10 mb-20 animate-in fade-in slide-in-from-top-4 duration-700">
                    <button
                        onClick={() => router.push('/')}
                        className="p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white/10 transition-all hover:scale-105"
                    >
                        <ChevronLeft className="w-12 h-12 text-[var(--text-secondary)]" />
                    </button>
                    <div className="flex items-center cursor-pointer" onClick={() => router.push('/dashboard')}>
                        <div className="logo-ribbon">
                            <img src="/logo.png" alt="MargaDeep" className="h-28 w-auto" />
                        </div>
                    </div>
                </nav>

                <header className="text-center mb-24 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600/10 rounded-full border border-blue-500/30 text-blue-400 text-xs font-black uppercase tracking-widest mb-8">
                        <Star className="w-3 h-3 fill-current" /> Elevate Your Career Search
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9] italic">
                        CHOOSE YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-400">PILOT TIER</span>
                    </h1>
                    <p className="text-xl text-[var(--text-secondary)] font-medium leading-relaxed">
                        Unlock advanced tracking, automated email notifications (Coming Soon), and batch sync tools. Exclusive launch offer for Bangladeshi students.
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 animate-in fade-in zoom-in-95 duration-1000">
                    <PricingCard
                        title="Free Basic"
                        price="0.00"
                        subtitle="Perfect for organized individuals starting their career navigation journey."
                        features={[
                            `Max ${freeLimits.fields} Custom Fields`,
                            `Max ${freeLimits.tracks} Career Tracks`,
                            'Basic Job Statistics',
                            'Telegram Bot Link',
                            'Standard Dashboard Access'
                        ]}
                        icon={ShieldCheck}
                        color="text-[var(--text-secondary)]"
                        btnColor="bg-zinc-800 text-white hover:bg-zinc-700"
                        btnText="Current Plan"
                        tier="free"
                    />

                    <PricingCard
                        title="Professional"
                        price="50"
                        subtitle="The ultimate toolkit for serious job seekers and researchers."
                        popular={true}
                        features={[
                            `Up to ${proLimits.fields} Custom Fields`,
                            `Up to ${proLimits.tracks} Career Tracks`,
                            'Advanced Analytics Dashboard',
                            'Custom Color Themes',
                            'Unlimited PDF Reports',
                            'Priority Email Support'
                        ]}
                        icon={Zap}
                        color="text-blue-500"
                        btnColor="bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20"
                        btnText="Get Pro Offer"
                        tier="pro"
                        onSelect={() => setShowPaymentModal(true)}
                    />

                    <PricingCard
                        title="Elite Captain"
                        price="Coming Soon"
                        subtitle="For power users managing global opportunities across multiple sectors."
                        features={[
                            `Up to ${eliteLimits.fields} Custom Fields`,
                            `Up to ${eliteLimits.tracks} Career Tracks`,
                            'All Professional Features',
                            'SSO & Google Integration',
                            'Personalized AI Insights',
                            'Dedicated Export Tools',
                            'Exclusive Dark Mode UI'
                        ]}
                        icon={Crown}
                        color="text-amber-500"
                        btnColor="bg-zinc-800 text-[var(--text-secondary)] cursor-not-allowed"
                        btnText="Locked"
                        tier="elite"
                    />
                </div>

                <section className="bg-[#18181b] p-12 rounded-[3.5rem] border border-[#27272a] text-center relative overflow-hidden mb-20">
                    <div className="absolute top-[-50%] left-[-10%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[80px]" />
                    <h2 className="text-3xl font-black tracking-tight mb-4 uppercase">Trusted by Ph.D. Scholars & Professionals</h2>
                    <p className="text-[var(--text-secondary)] font-medium max-w-2xl mx-auto mb-12">
                        "MargaDeep turned my chaotic PhD application process into a structured victory. The multi-professor tracking is a game-changer!"
                    </p>
                    <div className="flex justify-center items-center gap-8 opacity-40 grayscale">
                        <div className="font-black text-xl italic tracking-tighter">UNIVERSITY OF OXFORD</div>
                        <div className="font-black text-xl italic tracking-tighter">MIT</div>
                        <div className="font-black text-xl italic tracking-tighter">STANFORD</div>
                        <div className="font-black text-xl italic tracking-tighter">GOOGLE</div>
                    </div>
                </section>

                {/* Payment & Coupon Modal */}
                {showPaymentModal && (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[100] p-6">
                        <div className="bg-[#18181b] border-2 border-blue-500/30 rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-2">
                                {/* Left: bKash Info */}
                                <div className="p-10 bg-gradient-to-br from-blue-600/10 to-transparent border-r border-white/5">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 bg-[#e2136e] rounded-xl flex items-center justify-center shadow-lg shadow-[#e2136e]/20">
                                            <span className="text-white font-black italic tracking-tighter">bkash</span>
                                        </div>
                                        <h3 className="text-xl font-black uppercase tracking-tight">Manual Payment</h3>
                                    </div>
                                    <p className="text-[var(--text-secondary)] text-sm mb-8 leading-relaxed">
                                        Send <span className="text-white font-bold">50 BDT</span> to the number below (Personal). Mention your <span className="text-white font-bold">Email</span> in reference.
                                    </p>

                                    <div className="bg-[#09090b] p-4 rounded-2xl border border-white/5 mb-8 flex items-center justify-between group">
                                        <div>
                                            <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-widest mb-1">bKash Number</p>
                                            <p className="text-lg font-mono font-black text-blue-400">01799732159</p>
                                        </div>
                                        <button
                                            onClick={() => copyPaymentInfo('01799732159')}
                                            className="p-3 hover:bg-white/5 rounded-xl transition-colors text-[var(--text-secondary)] hover:text-white"
                                        >
                                            <Copy className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="space-y-3 text-xs text-[var(--text-secondary)] font-medium">
                                        <div className="flex gap-2">
                                            <div className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">1</div>
                                            <span>Pay 50 BDT via bKash Personal</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">2</div>
                                            <span>Send Screenshot or Transaction ID to Admin</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">3</div>
                                            <span>Admin will issue your unique Coupon Code</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Coupon Input */}
                                <div className="p-10 flex flex-col justify-center">
                                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">Redeem Coupon</h3>
                                    <p className="text-[var(--text-secondary)] text-sm mb-8">Enter your issued code to activate Pro tier instantly.</p>

                                    <form onSubmit={handleRedeem} className="space-y-4">
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="MD-XXXX-XXXX"
                                                className="w-full bg-[#09090b] border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all uppercase placeholder:text-zinc-800"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={redeeming}
                                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 transition-all hover:scale-[1.02]"
                                        >
                                            {redeeming ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Activate Pro <Zap className="w-4 h-4" /></>}
                                        </button>
                                    </form>

                                    {error && (
                                        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                            <div className="w-2 h-2 rounded-full bg-red-500" />
                                            <p className="text-red-400 text-xs font-bold">{error}</p>
                                        </div>
                                    )}

                                    {successMessage && (
                                        <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            <p className="text-emerald-400 text-xs font-bold">{successMessage}</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setShowPaymentModal(false)}
                                        className="mt-8 text-zinc-600 hover:text-[var(--text-secondary)] text-xs font-black uppercase tracking-[0.2em] transition-colors"
                                    >
                                        Close Portal
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <footer className="text-center text-zinc-700 pb-12">
                    <p className="text-xs font-black uppercase tracking-[0.2em] mb-4">MargaDeep Operational Headquarters</p>
                    <div className="flex justify-center gap-6 text-sm font-bold underline decoration-zinc-800 underline-offset-4">
                        <a href="#" className="hover:text-zinc-300">Privacy Policy</a>
                        <a href="#" className="hover:text-zinc-300">Terms of Service</a>
                        <a href="#" className="hover:text-zinc-300">Contact Control</a>
                    </div>
                </footer>
            </div>
        </div>
    );
}
