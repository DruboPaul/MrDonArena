// Contact section - Cards Fixed Grid with 3D Hover Effects - EDITABLE from admin panel
import { useInView } from 'react-intersection-observer';
import { useState, useEffect } from 'react';
import { useSectionContent } from '../lib/useContent';
import axios from 'axios';

export default function FooterContact() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const [hoveredCard, setHoveredCard] = useState(null);
    const { data: contactContent } = useSectionContent('contact');
    const [orcid, setOrcid] = useState('');

    // Fetch ORCID from settings
    useEffect(() => {
        axios.get('/api/proxy/settings').then(res => {
            setOrcid(res.data.orcid || '');
        }).catch(() => { });
    }, []);

    // Editable content with defaults
    const title = contactContent.title || "Let's design something the world hasn't seen yet";
    const email = contactContent.email || 'pdrubo064@gmail.com';
    const phone = contactContent.phone || '+8801856365064';
    const github = contactContent.github || 'https://github.com/DruboPaul';
    const linkedin = contactContent.linkedin || 'https://linkedin.com/in/drubo-paul';
    const location = contactContent.location || 'Uttara, Dhaka, Bangladesh';
    const copyrightText = contactContent.copyright_text || `© 2026 Drubo Paul. Designed & Developed by Me.`;

    // ... (existing code)


    const bgColor = contactContent.background_color || '#071027';
    const textColor = contactContent.text_color || '#ffffff';
    const bgImage = contactContent.background_image || '';

    // Extract username from GitHub URL
    const githubUsername = github.includes('github.com/')
        ? github.split('github.com/')[1].split('/')[0]
        : 'DruboPaul';

    // Extract name from LinkedIn URL
    const linkedinName = linkedin.includes('linkedin.com/in/')
        ? linkedin.split('linkedin.com/in/')[1].split('/')[0].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        : 'Drubo Paul';

    const contactMethods = [
        {
            icon: (
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4ZM20 8L12 13L4 8V6L12 11L20 6V8Z" />
                </svg>
            ),
            label: 'Email',
            value: email,
            link: `mailto:${email}`,
            bgGradient: 'from-red-500 via-orange-500 to-yellow-500',
            emoji: '✉️',
        },
        {
            icon: (
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.374 0 0 5.373 0 12C0 17.302 3.438 21.8 8.207 23.387C8.806 23.498 9 23.126 9 22.81V20.576C5.662 21.302 4.967 19.16 4.967 19.16C4.421 17.773 3.634 17.404 3.634 17.404C2.545 16.659 3.717 16.675 3.717 16.675C4.922 16.759 5.556 17.912 5.556 17.912C6.626 19.746 8.363 19.216 9.048 18.909C9.155 18.134 9.466 17.604 9.81 17.305C7.145 17 4.343 15.971 4.343 11.374C4.343 10.063 4.812 8.993 5.579 8.153C5.455 7.85 5.044 6.629 5.696 4.977C5.696 4.977 6.704 4.655 8.997 6.207C9.954 5.941 10.98 5.808 12 5.803C13.02 5.808 14.047 5.941 15.006 6.207C17.297 4.655 18.303 4.977 18.303 4.977C18.956 6.63 18.545 7.851 18.421 8.153C19.191 8.993 19.656 10.064 19.656 11.374C19.656 15.983 16.849 16.998 14.177 17.295C14.607 17.667 15 18.397 15 19.517V22.81C15 23.129 15.192 23.504 15.801 23.386C20.566 21.797 24 17.3 24 12C24 5.373 18.627 0 12 0Z" />
                </svg>
            ),
            label: 'GitHub',
            value: githubUsername,
            link: github,
            bgGradient: 'from-gray-800 via-slate-700 to-gray-900',
            emoji: '🚀',
        },
        {
            icon: (
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452H16.893V14.883C16.893 13.555 16.866 11.846 15.041 11.846C13.188 11.846 12.905 13.291 12.905 14.785V20.452H9.351V9H12.765V10.561H12.811C13.288 9.661 14.448 8.711 16.181 8.711C19.782 8.711 20.448 11.081 20.448 14.166V20.452H20.447ZM5.337 7.433C4.193 7.433 3.274 6.507 3.274 5.368C3.274 4.23 4.194 3.305 5.337 3.305C6.477 3.305 7.401 4.23 7.401 5.368C7.401 6.507 6.476 7.433 5.337 7.433ZM7.119 20.452H3.555V9H7.119V20.452Z" />
                </svg>
            ),
            label: 'LinkedIn',
            value: linkedinName,
            link: linkedin,
            bgGradient: 'from-blue-600 via-blue-700 to-indigo-800',
            emoji: '🔗',
        },
        {
            icon: (
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.62 10.79C8.06 13.62 10.38 15.94 13.21 17.38L15.41 15.18C15.69 14.9 16.08 14.82 16.43 14.93C17.55 15.3 18.75 15.5 20 15.5C20.55 15.5 21 15.95 21 16.5V20C21 20.55 20.55 21 20 21C10.61 21 3 13.39 3 4C3 3.45 3.45 3 4 3H7.5C8.05 3 8.5 3.45 8.5 4C8.5 5.25 8.7 6.45 9.07 7.57C9.18 7.92 9.1 8.31 8.82 8.59L6.62 10.79Z" />
                </svg>
            ),
            label: 'Phone',
            value: phone,
            link: `tel:${phone}`,
            bgGradient: 'from-green-500 via-emerald-500 to-teal-600',
            emoji: '📞',
        },
    ];

    // Add ORCID card if set
    if (orcid) {
        contactMethods.push({
            icon: (
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 01-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.869 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-1.547-.953-3.722-3.916-3.722h-2.403z" />
                </svg>
            ),
            label: 'ORCID',
            value: orcid,
            link: `https://orcid.org/${orcid}`,
            bgGradient: 'from-green-500 via-lime-500 to-emerald-600',
            emoji: '🔬',
        });
    }

    return (
        <section
            id="contact"
            className="py-20 relative overflow-hidden"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            {/* Background Glow Effects */}
            <div className="absolute inset-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div ref={ref}>
                    {/* Section Header */}
                    <h2
                        className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-center mb-4 md:mb-6 transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}
                        style={{ color: textColor }}
                    >
                        {title}
                    </h2>

                    <div className={`text-center mb-12 md:mb-16 transition-all duration-1000 delay-200 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <a
                            href={`mailto:${email}`}
                            className="inline-block px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold text-base md:text-lg shadow-lg shadow-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/70 transform hover:scale-105 transition-all duration-300"
                        >
                            Get in touch
                        </a>
                    </div>

                    {/* Fixed 4-Column Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 perspective-1000">
                        {contactMethods.map((method, index) => (
                            <a
                                key={method.label}
                                href={method.link}
                                target={method.link.startsWith('http') ? '_blank' : undefined}
                                rel={method.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                                className={`group block transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}
                                style={{ transitionDelay: `${index * 100 + 400}ms` }}
                                onMouseEnter={() => setHoveredCard(index)}
                                onMouseLeave={() => setHoveredCard(null)}
                            >
                                <div
                                    className={`relative h-[220px] md:h-[260px] bg-gradient-to-br ${method.bgGradient} rounded-2xl md:rounded-3xl p-5 md:p-6 border border-white/20 shadow-xl overflow-hidden transition-all duration-500`}
                                    style={{
                                        transformStyle: 'preserve-3d',
                                        transform: hoveredCard === index
                                            ? 'perspective(1000px) rotateY(-8deg) rotateX(8deg) translateZ(30px) scale(1.08)'
                                            : 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)',
                                        boxShadow: hoveredCard === index
                                            ? '0 30px 60px rgba(0,0,0,0.5), 0 0 40px rgba(6, 182, 212, 0.4)'
                                            : '0 10px 30px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    {/* Shine Effect on Hover */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                                    </div>

                                    {/* Pulsing Border Glow */}
                                    <div className="absolute inset-0 rounded-2xl md:rounded-3xl border-2 border-white/0 group-hover:border-white/40 group-hover:animate-pulse transition-all duration-300"></div>

                                    {/* Floating Particles */}
                                    <div className="absolute top-4 left-4 w-2 h-2 bg-white/40 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-particle-1"></div>
                                    <div className="absolute top-8 right-8 w-1.5 h-1.5 bg-white/50 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-particle-2"></div>
                                    <div className="absolute bottom-12 left-8 w-1 h-1 bg-white/60 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-particle-3"></div>

                                    {/* Decorative Elements */}
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>
                                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-black/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>

                                    {/* Emoji Badge - Bouncing on Hover */}
                                    <div className="absolute top-3 right-3 text-2xl md:text-3xl opacity-40 group-hover:opacity-100 group-hover:scale-150 group-hover:animate-bounce transition-all duration-500">
                                        {method.emoji}
                                    </div>

                                    {/* Icon - Wiggle on Hover */}
                                    <div className="inline-flex p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/20 backdrop-blur-sm text-white mb-4 md:mb-5 shadow-lg group-hover:scale-110 group-hover:bg-white/30 group-hover:animate-wiggle transition-all duration-500">
                                        {method.icon}
                                    </div>

                                    {/* Label - Slide Effect */}
                                    <h3 className="text-xl md:text-2xl font-bold text-white mb-2 drop-shadow-lg group-hover:translate-x-2 transition-transform duration-300">
                                        {method.label}
                                    </h3>

                                    {/* Value */}
                                    <p className="text-white/70 text-xs md:text-sm break-words font-medium group-hover:text-white transition-colors duration-300">
                                        {method.value}
                                    </p>

                                    {/* Hover Arrow with Bounce */}
                                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                                        <svg className="w-6 h-6 text-white group-hover:animate-bounce-right" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </div>

                                    {/* Ripple Effect Container */}
                                    <div className="absolute inset-0 rounded-2xl md:rounded-3xl overflow-hidden pointer-events-none">
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100">
                                            <div className="absolute top-1/2 left-1/2 w-0 h-0 bg-white/10 rounded-full group-hover:w-[200%] group-hover:h-[200%] -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out"></div>
                                        </div>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* Location */}
                    <div className={`mt-12 md:mt-16 text-center transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`} style={{ transitionDelay: '900ms' }}>
                        <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-full border border-cyan-500/30 hover:border-cyan-500/60 hover:scale-105 transition-all duration-300">
                            <svg className="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <span className="font-semibold text-base md:text-lg text-gray-300">{location}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Wave Pattern at Bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-48 md:h-64 overflow-hidden">
                <svg viewBox="0 0 1200 200" className="w-full h-full" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{ stopColor: '#06b6d4', stopOpacity: 0.3 }} />
                            <stop offset="50%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.4 }} />
                            <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 0.3 }} />
                        </linearGradient>
                    </defs>
                    <path d="M0,100 Q300,50 600,100 T1200,100 L1200,200 L0,200 Z" fill="url(#waveGradient)" opacity="0.3" />
                    <path d="M0,120 Q300,70 600,120 T1200,120 L1200,200 L0,200 Z" fill="url(#waveGradient)" opacity="0.2" />
                    <path d="M0,140 Q300,90 600,140 T1200,140 L1200,200 L0,200 Z" fill="url(#waveGradient)" opacity="0.1" />
                </svg>
            </div>

            {/* Footer */}
            <div className="mt-24 md:mt-32 pt-8 border-t border-cyan-500/20 text-center text-gray-400 relative z-10">
                <p className="text-base md:text-lg">© 2026 Drubo Paul. Designed & Developed by Me.</p>
            </div>

            {/* CSS */}
            <style jsx>{`
                .perspective-1000 {
                    perspective: 1000px;
                }
                
                @keyframes wiggle {
                    0%, 100% { transform: rotate(0deg) scale(1.1); }
                    25% { transform: rotate(-5deg) scale(1.1); }
                    75% { transform: rotate(5deg) scale(1.1); }
                }
                
                @keyframes bounce-right {
                    0%, 100% { transform: translateX(0); }
                    50% { transform: translateX(5px); }
                }
                
                @keyframes float-particle-1 {
                    0%, 100% { transform: translate(0, 0); opacity: 0.4; }
                    50% { transform: translate(10px, -20px); opacity: 1; }
                }
                
                @keyframes float-particle-2 {
                    0%, 100% { transform: translate(0, 0); opacity: 0.5; }
                    50% { transform: translate(-15px, -15px); opacity: 1; }
                }
                
                @keyframes float-particle-3 {
                    0%, 100% { transform: translate(0, 0); opacity: 0.6; }
                    50% { transform: translate(8px, -25px); opacity: 1; }
                }
                
                :global(.group:hover .group-hover\\:animate-wiggle) {
                    animation: wiggle 0.5s ease-in-out;
                }
                
                :global(.group:hover .group-hover\\:animate-bounce-right) {
                    animation: bounce-right 0.6s ease-in-out infinite;
                }
                
                :global(.group:hover .group-hover\\:animate-float-particle-1) {
                    animation: float-particle-1 1.5s ease-in-out infinite;
                }
                
                :global(.group:hover .group-hover\\:animate-float-particle-2) {
                    animation: float-particle-2 1.8s ease-in-out infinite;
                }
                
                :global(.group:hover .group-hover\\:animate-float-particle-3) {
                    animation: float-particle-3 2s ease-in-out infinite;
                }
            `}</style>
        </section>
    );
}
