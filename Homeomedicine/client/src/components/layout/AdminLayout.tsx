'use client';

import { ReactNode, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
    LayoutDashboard,
    Users,
    Pill,
    ShoppingBag,
    Settings,
    History,
    LogOut,
    Menu,
    Search,
    CheckCircle,
    ShieldCheck,
    CalendarCheck,
    Phone,
    Camera,
    Stethoscope
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    const { user, logout } = useAuthStore();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Safeguard against non-admin access
    if (user && user.role !== 'ADMIN') {
        router.replace('/doctor');
        return null;
    }

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
        { icon: Pill, label: 'Medicine Pricing', href: '/admin/medicines' },
        { icon: ShoppingBag, label: 'Order Processing', href: '/admin/orders' },
        { icon: CalendarCheck, label: 'Patient Appointments', href: '/admin/appointments' },
        { icon: Stethoscope, label: 'Doctor Profiles', href: '/admin/doctors' },
        { icon: Users, label: 'Registered Users', href: '/admin/users' },
        { icon: Camera, label: 'Photo Gallery', href: '/admin/gallery' },
        { icon: History, label: 'Audit Logs', href: '/admin/logs' },
        { icon: Settings, label: 'System Settings', href: '/admin/settings' },
    ];

    return (
        <div className="min-h-screen bg-offwhite flex font-sans antialiased text-gray-900">
            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 w-72 bg-white border-r border-border-soft z-50 transition-transform lg:translate-x-0 lg:static",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex flex-col h-full">
                    <div className="p-8 border-b border-border-soft bg-white/50">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <ShieldCheck size={28} strokeWidth={2.5} />
                            <h1 className="text-xl font-black uppercase tracking-tighter">Admin Central</h1>
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">B.S. Homeopathic Platform</p>
                    </div>

                    <nav className="flex-1 p-6 space-y-1.5 overflow-y-auto">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <button
                                    key={item.href}
                                    onClick={() => {
                                        router.push(item.href);
                                        setIsSidebarOpen(false);
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-4 px-4 py-3.5 text-sm font-bold rounded-lg transition-all duration-200",
                                        isActive
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "text-gray-500 hover:bg-offwhite hover:text-primary"
                                    )}
                                >
                                    <item.icon size={20} />
                                    {item.label}
                                    {isActive && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="p-6 border-t border-border-soft">
                        <button
                            onClick={() => { logout(); toast.success('Logged out'); }}
                            className="w-full flex items-center gap-4 px-4 py-3.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                            <LogOut size={20} />
                            Logout System
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Navbar */}
                <header className="h-20 bg-white border-b border-border-soft flex items-center justify-between px-8 sticky top-0 z-40">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 hover:bg-offwhite rounded-md lg:hidden"
                        >
                            <Menu size={24} />
                        </button>
                        <div>
                            <h2 className="text-lg font-black text-text-black">
                                {menuItems.find(i => i.href === pathname)?.label || 'Overview'}
                            </h2>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">System Administrator Panel</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center bg-offwhite px-4 py-2 rounded-full border border-border-soft">
                            <Search className="text-gray-400 mr-2" size={16} />
                            <input type="text" placeholder="Global search..." className="bg-transparent text-xs font-medium focus:outline-none w-48" />
                        </div>
                        <div className="h-8 w-[1px] bg-border-soft" />
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <h1 className="text-xl font-bold text-primary">B.S. Homeopathic Centre</h1>
                                <p className="text-sm font-bold text-text-black leading-none">{user?.name}</p>
                                <p className="text-[10px] text-primary font-bold uppercase mt-1">Admin</p>
                            </div>
                            <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold border-2 border-primary/20">
                                A
                            </div>
                        </div>
                    </div>
                </header>

                {/* Workspace */}
                <main className="flex-1 overflow-y-auto bg-offwhite/50 p-8">
                    <div className="max-w-[1600px] mx-auto fade-in h-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
