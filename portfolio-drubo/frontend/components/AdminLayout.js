// Admin Layout Component
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getAccessToken, logout } from '../lib/auth';

export default function AdminLayout({ children, title }) {
    const router = useRouter();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const token = getAccessToken();
        if (!token) {
            router.push('/thedondrubo');
        } else {
            setUser({ email: 'Admin' }); // In a real app, decode JWT for email
        }
    }, [router]);

    const handleLogout = () => {
        logout();
        router.push('/thedondrubo');
    };

    if (!user) return null; // Or a loading spinner

    return (
        <div className="min-h-screen bg-[#071027] text-white flex">
            {/* Sidebar */}
            <aside className="w-64 bg-[#0a1628] border-r border-white/5 flex flex-col fixed h-full z-10 md:relative hidden md:flex">
                <div className="p-6 border-b border-white/5">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                        Portfolio Admin
                    </h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/" target="_blank" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        View Live Site
                    </Link>

                    <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Content Sections
                    </div>

                    <Link href="/thedondrubo/dashboard?tab=overview" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'overview' || (!router.query.tab && router.pathname === '/thedondrubo/dashboard') ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">📊</span>
                        Overview
                    </Link>

                    <Link href="/thedondrubo/dashboard?tab=hero" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'hero' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">🏠</span>
                        Home / Hero
                    </Link>

                    <Link href="/thedondrubo/dashboard?tab=about" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'about' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">👤</span>
                        About Me
                    </Link>

                    <Link href="/thedondrubo/dashboard?tab=projects" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'projects' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">📦</span>
                        Projects
                    </Link>

                    <Link href="/thedondrubo/dashboard?tab=contact" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'contact' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">📧</span>
                        Contact Info
                    </Link>

                    <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        System & Files
                    </div>

                    <Link href="/thedondrubo/dashboard?tab=drive" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'drive' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">📁</span>
                        Drive Folders
                    </Link>

                    <Link href="/thedondrubo/dashboard?tab=database" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.query.tab === 'database' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">🗄️</span>
                        Database
                    </Link>

                    <Link href="/thedondrubo/settings" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${router.pathname === '/thedondrubo/settings' ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}>
                        <span className="text-lg">⚙️</span>
                        Settings
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                    </button>
                    <p className="px-4 mt-2 text-xs text-center text-gray-600">v1.0.0</p>
                </div>
            </aside>

            {/* Mobile Header (visible only on small screens) */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#0a1628] border-b border-white/5 z-20 flex items-center justify-between px-4">
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                    Admin
                </h1>
                <div className="flex gap-4">
                    <Link href="/thedondrubo/dashboard" className="text-gray-400">List</Link>
                    <Link href="/thedondrubo/projects/new" className="text-blue-400">New</Link>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto">
                <header className="mb-8 flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-white">{title}</h2>
                        <p className="text-gray-400 mt-1">Manage your portfolio content</p>
                    </div>
                </header>
                {children}
            </main>
        </div>
    );
}
