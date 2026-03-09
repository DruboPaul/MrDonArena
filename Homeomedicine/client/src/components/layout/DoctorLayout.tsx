'use client';

import { ReactNode, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
    LayoutDashboard,
    Pill,
    ShoppingCart,
    History,
    User,
    LogOut,
    Menu,
    X,
    Bell,
    ChevronDown
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

interface SidebarItemProps {
    icon: any;
    label: string;
    href: string;
    active: boolean;
    onClick: () => void;
}

const SidebarItem = ({ icon: Icon, label, href, active, onClick }: SidebarItemProps) => (
    <button
        onClick={onClick}
        className={cn(
            "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-all",
            active
                ? "bg-primary text-white shadow-md"
                : "text-gray-600 hover:bg-white hover:text-primary hover:shadow-sm"
        )}
    >
        <Icon size={20} />
        {label}
    </button>
);

export default function DoctorLayout({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    const { user, logout } = useAuthStore();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const menuItems = [
        { icon: LayoutDashboard, label: t('nav.dashboard'), href: '/doctor' },
        { icon: Pill, label: t('nav.medicines'), href: '/medicines' },
        { icon: History, label: t('nav.orders'), href: '/doctor/orders' },
        { icon: User, label: 'Professional Profile', href: '/doctor/profile' },
    ];

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
    };

    return (
        <div className="min-h-screen bg-offwhite flex">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 w-64 bg-white border-r border-border-soft z-50 transition-transform lg:translate-x-0 lg:static lg:h-screen",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex flex-col h-full">
                    <div className="p-6 border-b border-border-soft">
                        <Link href="/" className="group">
                            <h1 className="text-2xl font-black text-primary uppercase tracking-tight group-hover:text-primary-hover transition-colors">B.S. Homeopathic Centre</h1>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mt-1">বি. এস. হোমিওপ্যাথিক সেন্টার</p>
                        </Link>
                    </div>

                    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                        {menuItems.map((item) => (
                            <SidebarItem
                                key={item.href}
                                icon={item.icon}
                                label={item.label}
                                href={item.href}
                                active={pathname === item.href}
                                onClick={() => {
                                    router.push(item.href);
                                    setIsSidebarOpen(false);
                                }}
                            />
                        ))}
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
                {/* Top Navbar */}
                <header className="h-16 bg-white border-b border-border-soft flex items-center justify-between px-4 lg:px-8 static z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 hover:bg-offwhite rounded-md lg:hidden"
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-lg font-bold text-text-black hidden sm:block">
                            {menuItems.find(i => i.href === pathname)?.label || 'Dashboard'}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4 lg:gap-6">
                        <LanguageSwitcher />
                        <div className="h-8 w-[1px] bg-border-soft" />

                        <button className="relative p-2 hover:bg-offwhite rounded-full transition-colors">
                            <Bell size={20} className="text-gray-600" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                        </button>

                        <div className="h-8 w-[1px] bg-border-soft" />

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 hover:bg-offwhite p-1 pr-3 rounded-full transition-colors"
                            >
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                    {user?.name?.charAt(0) || <User size={16} />}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-sm font-black text-gray-900 leading-none">{user?.name}</p>
                                    <p className="text-[10px] text-gray-500 font-bold mt-0.5">Doctor</p>
                                </div>
                                <ChevronDown size={14} className="text-gray-400 transition-colors" />
                            </button>

                            {isProfileOpen && (
                                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-border-soft py-2 animate-in fade-in slide-in-from-top-2 z-50">
                                    <div className="px-4 py-3 border-b border-border-soft mb-1">
                                        <p className="text-sm font-black text-gray-900 truncate">{user?.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{user?.phone}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            router.push('/doctor');
                                            setIsProfileOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-offwhite flex items-center gap-3 transition-colors"
                                    >
                                        <LayoutDashboard size={16} className="text-gray-400" />
                                        {t('nav.dashboard')}
                                    </button>
                                    <button
                                        onClick={() => {
                                            router.push('/doctor/profile');
                                            setIsProfileOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-offwhite flex items-center gap-3 transition-colors"
                                    >
                                        <User size={16} className="text-gray-400" />
                                        Professional Profile
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                                    >
                                        <LogOut size={16} />
                                        {t('common.logout')}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto fade-in">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
