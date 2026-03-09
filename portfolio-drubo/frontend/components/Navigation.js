// Navigation component with smooth scroll - EDITABLE from admin panel
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ContactModal from './ContactModal';
import { useSectionContent } from '../lib/useContent';

export default function Navigation() {
    const router = useRouter();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    const { data: navigationContent } = useSectionContent('navigation');
    const { data: heroContent } = useSectionContent('hero');

    useEffect(() => {
        setMounted(true);
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Editable content - get name from hero title or navigation settings
    const logoText = navigationContent?.logo_text ||
        (heroContent?.title?.match(/\{([^}]+)\}/)?.[1]) || // Extract name from {Name} format
        (heroContent?.title?.split("I'm ")[1]?.split(' ')[0]) || // Extract from "I'm Name"
        'Drubo Paul';

    if (!mounted) {
        return (
            <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent h-16">
                <div className="max-w-7xl mx-auto px-4 flex items-center h-full">
                    <span className="text-2xl font-bold text-gray-400">Loading...</span>
                </div>
            </nav>
        );
    }

    const navLinks = [
        { name: 'Home', href: '#home' },
        { name: 'About', href: '#about' },
        { name: 'Skills', href: '#skills' },
        { name: 'Projects', href: '#projects' },
        { name: 'Education & Experience', href: '#experience' },
        { name: 'Research', href: '#research' },
        { name: 'Contact', href: '#contact' },
    ];

    const scrollToSection = (e, href) => {
        e.preventDefault();
        setMobileMenuOpen(false);

        // If we're on the homepage, scroll directly
        if (router.pathname === '/') {
            const element = document.querySelector(href);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            // Navigate to homepage with the section hash
            router.push('/' + href);
        }
    };

    const openContactModal = () => {
        setIsContactModalOpen(true);
        setMobileMenuOpen(false);
    };

    return (
        <>
            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-slate-900/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
                    }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex-shrink-0">
                            <a
                                href="#home"
                                onClick={(e) => scrollToSection(e, '#home')}
                                className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent hover:scale-105 transition-transform"
                            >
                                {logoText}
                            </a>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-center space-x-8">
                                {navLinks.map((link) => (
                                    <a
                                        key={link.name}
                                        href={link.href}
                                        onClick={(e) => scrollToSection(e, link.href)}
                                        className="text-gray-300 hover:text-cyan-400 transition-colors duration-200 text-sm font-medium"
                                    >
                                        {link.name}
                                    </a>
                                ))}
                                <button
                                    onClick={openContactModal}
                                    className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 transition-all duration-300"
                                >
                                    Let's Talk
                                </button>
                            </div>
                        </div>

                        {/* Mobile menu button */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="text-gray-300 hover:text-cyan-400 focus:outline-none"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    {mobileMenuOpen ? (
                                        <path d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-slate-900/98 backdrop-blur-md">
                        <div className="px-2 pt-2 pb-3 space-y-1">
                            {navLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    onClick={(e) => scrollToSection(e, link.href)}
                                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
                                >
                                    {link.name}
                                </a>
                            ))}
                            <button
                                onClick={openContactModal}
                                className="block w-full text-left px-3 py-2 rounded-md text-base font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                            >
                                Let's Talk
                            </button>
                        </div>
                    </div>
                )}
            </nav>

            {/* Contact Modal */}
            <ContactModal
                isOpen={isContactModalOpen}
                onClose={() => setIsContactModalOpen(false)}
            />
        </>
    );
}
