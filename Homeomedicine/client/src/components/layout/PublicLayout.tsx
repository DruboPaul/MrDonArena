'use client';

import { ReactNode, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
    ShoppingBag,
    Menu,
    X,
    LogIn,
    ShieldCheck,
    Stethoscope,
    CalendarCheck,
    MessageCircle,
    Facebook,
    Phone,
    Mail,
    ArrowLeft,
    MapPin,
    Clock,
    User
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import AppointmentModal from '@/components/common/AppointmentModal';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const { user } = useAuthStore();
    const { items } = useCartStore();
    const router = useRouter();
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);

    // Listen for appointment modal open event from doctors page
    useEffect(() => {
        const handler = () => setIsAppointmentModalOpen(true);
        window.addEventListener('openAppointmentModal', handler);
        return () => window.removeEventListener('openAppointmentModal', handler);
    }, []);

    const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

    const isActive = (path: string) => pathname === path;
    const isHomePage = pathname === '/' || pathname === '/medicines';

    return (
        <div className="min-h-screen bg-offwhite font-sans antialiased text-gray-900">
            {/* Top Navbar - Fixed */}
            <nav className="h-20 bg-white border-b border-border-soft fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12">
                <Link href="/" className="flex items-center gap-2 text-primary group">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                        <Stethoscope size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight leading-none">{t('nav.centreName')}</h1>
                        <p className="text-[10px] text-gray-400 font-bold tracking-wide mt-0.5">{t('footer.tagline')}</p>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden lg:flex items-center gap-8">
                    <button
                        onClick={() => setIsAppointmentModalOpen(true)}
                        className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-100 transition-all border border-emerald-100"
                    >
                        <CalendarCheck size={16} />
                        {t('nav.bookAppointment')}
                    </button>
                    <Link
                        href="/medicines"
                        className={cn(
                            "text-sm font-bold transition-all px-3 py-1.5 rounded-lg border-b-2",
                            isActive('/medicines')
                                ? "text-primary font-black border-primary"
                                : "text-gray-600 hover:text-primary border-transparent"
                        )}
                    >
                        {t('nav.medicines')}
                    </Link>
                    <Link
                        href="/doctors"
                        className={cn(
                            "text-sm font-bold transition-all px-3 py-1.5 rounded-lg border-b-2",
                            isActive('/doctors')
                                ? "text-primary font-black border-primary"
                                : "text-gray-600 hover:text-primary border-transparent"
                        )}
                    >
                        {t('nav.ourDoctors')}
                    </Link>
                    <Link
                        href="/gallery"
                        className={cn(
                            "text-sm font-bold transition-all px-3 py-1.5 rounded-lg border-b-2",
                            isActive('/gallery')
                                ? "text-primary font-black border-primary"
                                : "text-gray-600 hover:text-primary border-transparent"
                        )}
                    >
                        {t('nav.gallery')}
                    </Link>
                    <div className="h-6 w-[1px] bg-border-soft" />
                    <LanguageSwitcher />

                    <Link href="/checkout" className="relative p-2 text-gray-500 hover:text-primary transition-all">
                        <ShoppingBag size={24} />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {user ? (
                        <Link href={user.role === 'ADMIN' ? '/admin/dashboard' : '/profile'} className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                {user.name?.charAt(0) || <User size={16} />}
                            </div>
                            <span className="text-xs font-black hidden xl:inline-block">
                                {user.name?.split(' ')[0]}
                            </span>
                        </Link>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link href="/login" className="text-xs font-bold text-gray-600 hover:text-primary transition-colors">
                                {t('common.login')}
                            </Link>
                            <Link href="/register" className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20">
                                {t('common.signup')}
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="lg:hidden p-2 text-gray-500"
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </nav>

            {/* Spacer for fixed nav */}
            <div className="h-20" />

            {/* Back Button (shown on non-home pages) */}
            {!isHomePage && (
                <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-500 hover:text-primary text-sm font-bold transition-all hover:gap-3 group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                        {t('nav.goBack')}
                    </button>
                </div>
            )}

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 top-20 bg-white z-40 lg:hidden p-8 space-y-8 animate-in slide-in-from-top duration-300">
                    <div className="space-y-4">
                        <Link
                            href="/medicines"
                            className={cn(
                                "block text-2xl font-black",
                                isActive('/medicines') ? "text-primary" : "text-text-black"
                            )}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {t('nav.medicines')}
                        </Link>
                        <Link
                            href="/checkout"
                            className={cn(
                                "block text-2xl font-black",
                                isActive('/checkout') ? "text-primary" : "text-text-black"
                            )}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {t('nav.myCart')} ({cartCount})
                        </Link>
                        <Link
                            href="/doctors"
                            className={cn(
                                "block text-2xl font-black",
                                isActive('/doctors') ? "text-primary" : "text-text-black"
                            )}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {t('nav.ourDoctors')}
                        </Link>
                        <Link
                            href="/gallery"
                            className={cn(
                                "block text-2xl font-black",
                                isActive('/gallery') ? "text-primary" : "text-text-black"
                            )}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {t('nav.gallery')}
                        </Link>

                        {user ? (
                            <Link
                                href={user.role === 'ADMIN' ? '/admin/dashboard' : '/profile'}
                                className="block text-2xl font-black text-primary"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                My Profile
                            </Link>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <Link
                                    href="/login"
                                    className="text-center py-3 rounded-xl border border-gray-200 font-bold text-gray-900"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {t('common.login')}
                                </Link>
                                <Link
                                    href="/register"
                                    className="text-center py-3 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {t('common.signup')}
                                </Link>
                            </div>
                        )}
                    </div>
                    <div className="pt-8 border-t border-border-soft space-y-4">
                        <LanguageSwitcher />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="max-w-[1440px] mx-auto min-h-[calc(100vh-80px)]">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-border-soft py-12 px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="space-y-4">
                        <h3 className="text-xl font-black uppercase text-primary">{t('nav.centreName')}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed italic">
                            {t('footer.tagline')}
                        </p>
                        <div className="flex items-start gap-2 text-sm text-gray-500">
                            <MapPin size={16} className="text-primary mt-0.5 flex-shrink-0" />
                            <span>{t('footer.address')}</span>
                        </div>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">{t('footer.quickLinks')}</h4>
                        <ul className="space-y-2 text-sm font-bold text-gray-600">
                            <li><Link href="/medicines" className="hover:text-primary">{t('footer.medicineCatalog')}</Link></li>
                            <li><Link href="/doctors" className="hover:text-primary">{t('footer.ourDoctors')}</Link></li>
                            <li><Link href="/gallery" className="hover:text-primary">{t('footer.photoGallery')}</Link></li>
                            <li><Link href="/checkout" className="hover:text-primary">{t('footer.checkoutPortal')}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">{t('footer.support')}</h4>
                        <div className="space-y-3">
                            <div className="space-y-2">
                                <a
                                    href="https://wa.me/8801883333660"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm font-black text-gray-900 hover:text-emerald-600 transition-colors"
                                >
                                    <MessageCircle size={16} className="text-emerald-500" />
                                    01883 333 660
                                </a>
                                <a
                                    href="https://wa.me/8801781707977"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm font-black text-gray-900 hover:text-emerald-600 transition-colors"
                                >
                                    <MessageCircle size={16} className="text-emerald-500" />
                                    01781 707 977
                                </a>
                                <p className="flex items-center gap-2 text-sm font-bold text-gray-600">
                                    <Phone size={16} className="text-blue-500" />
                                    01715 241 660
                                </p>
                                <a
                                    href="mailto:dr.s.c.paul1962@gmail.com"
                                    className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-primary transition-colors"
                                >
                                    <Mail size={16} className="text-red-400" />
                                    dr.s.c.paul1962@gmail.com
                                </a>
                            </div>
                            <div className="space-y-1">
                                <p className="flex items-center gap-2 text-xs text-gray-500 font-bold">
                                    <Clock size={13} className="text-primary" />
                                    {t('footer.visitingHours')}
                                </p>
                                <p className="text-xs text-red-400 font-bold ml-5">{t('footer.closed')}</p>
                            </div>
                            <p className="text-xs text-gray-400 italic">{t('footer.femaleDoctor')}</p>
                            <button
                                onClick={() => setIsAppointmentModalOpen(true)}
                                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-hover transition-all shadow-lg shadow-primary/20"
                            >
                                <CalendarCheck size={16} />
                                {t('nav.bookAppointment')}
                            </button>
                            <div className="flex items-center gap-3 mt-4">
                                <a
                                    href="https://wa.me/8801883333660"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all border border-emerald-100"
                                >
                                    <MessageCircle size={14} />
                                    {t('footer.whatsapp')}
                                </a>
                                <a
                                    href="https://m.me/bshomeopathiccentre"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100"
                                >
                                    <Facebook size={14} />
                                    {t('footer.messenger')}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>

            <AppointmentModal
                isOpen={isAppointmentModalOpen}
                onClose={() => setIsAppointmentModalOpen(false)}
            />
        </div>
    );
}
