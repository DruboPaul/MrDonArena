// Hero section - With photo and CV download - EDITABLE from admin panel
import { useState, useEffect } from 'react';
import { useSectionContent } from '../lib/useContent';
import TransparentImage from './TransparentImage';

export default function Hero() {
    const { data: heroContent } = useSectionContent('hero');
    const { data: contactContent } = useSectionContent('contact');

    const { data: aboutContent } = useSectionContent('about');

    const [displayText, setDisplayText] = useState('');
    const [cvLink, setCvLink] = useState('/cv/Drubo_Paul_Geospatial_Data_Scientist.pdf');
    const [profilePhoto, setProfilePhoto] = useState('/profile-new.png');
    const [photoPos, setPhotoPos] = useState({ x: 0, y: 0, scale: 1.1 });
    const [photoBgColor, setPhotoBgColor] = useState('#0a1628');

    // Editable content with defaults
    const title = heroContent.title || "Hi, I'm Drubo Paul";
    const subtitle = heroContent.subtitle || 'Geospatial Data Scientist';
    const description = heroContent.description || 'Building Intelligent Spatial Systems & Scalable GIS Applications';
    const button1Text = 'View CV';
    const button2Text = heroContent.button2_text || 'View My Work';
    const bgColor = heroContent.background_color || '#071027';
    const textColor = heroContent.text_color || '#ffffff';
    const bgImage = heroContent.background_image || '';

    // CV Link from Hero Content (Highest Priority)
    const directCvLink = heroContent.cv_link;

    // Profile Photo from About Content
    const aboutProfilePhoto = aboutContent?.profile_image;

    // Helper: Convert Drive links AND Ensure Proxy for images if needed
    const processDriveLink = (link, isImage = false) => {
        if (!link) return link;

        let processed = link;

        // 1. Convert Drive View links to direct access
        if (processed.includes('drive.google.com')) {
            // Handle /file/d/ID/... format
            const fileIdMatch = processed.match(/\/d\/([a-zA-Z0-9_-]+)/);
            if (fileIdMatch) {
                // If it's an image, we need the direct link for the proxy
                // If it's a CV (isImage=false), we want the viewer link
                if (isImage) {
                    processed = `https://drive.google.com/uc?export=view&id=${fileIdMatch[1]}`;
                } else {
                    return `https://drive.google.com/file/d/${fileIdMatch[1]}/view`;
                }
            }
            // Handle ?id=ID format
            else if (processed.includes('?id=')) {
                const idMatch = processed.match(/\?id=([a-zA-Z0-9_-]+)/);
                if (idMatch) {
                    if (isImage) {
                        processed = `https://drive.google.com/uc?export=view&id=${idMatch[1]}`;
                    } else {
                        return `https://drive.google.com/file/d/${idMatch[1]}/view`;
                    }
                }
            }
        }

        // 2. Wrap in Proxy to support Canvas manipulation (Only for images)
        if (isImage && processed.startsWith('http') && !processed.includes('/api/proxy')) {
            return `/api/proxy/uploads/proxy-image?url=${encodeURIComponent(processed)}`;
        }

        return processed;
    };

    // Social links from contact content
    const githubUrl = contactContent.github || 'https://github.com/DruboPaul';
    const linkedinUrl = contactContent.linkedin || 'https://linkedin.com/in/drubo-paul';
    const email = contactContent.email || 'pdrubo064@gmail.com';

    // Fetch settings and active CV
    useEffect(() => {
        const syncCv = async () => {
            try {
                // Add cache buster to ensure we get the latest settings
                const res = await fetch(`/api/proxy/settings?cb=${Date.now()}`);
                const data = await res.json();

                // Priority: hero.cv_link (admin hero editor) > cv_link (CV manager) > content hook
                const resolvedCvLink = (data.hero && data.hero.cv_link) || data.cv_link || directCvLink;
                if (resolvedCvLink) {
                    setCvLink(processDriveLink(resolvedCvLink));
                }

                // Profile photo fallback
                if (data.profile_photo) {
                    setProfilePhoto(processDriveLink(data.profile_photo, true));
                }
                if (data.photo_x !== undefined) {
                    setPhotoPos({
                        x: data.photo_x,
                        y: data.photo_y,
                        scale: data.photo_scale
                    });
                }
                if (data.photo_bg_color) {
                    setPhotoBgColor(data.photo_bg_color);
                }
            } catch (err) {
                console.warn('Failed to fetch settings, falling back to content hooks');
                if (directCvLink) setCvLink(processDriveLink(directCvLink));
            }
        };

        syncCv();

        if (aboutProfilePhoto) {
            setProfilePhoto(processDriveLink(aboutProfilePhoto, true));
        }

    }, [directCvLink, aboutProfilePhoto]);

    // Typewriter effect for subtitle
    useEffect(() => {
        let timeout;
        const typeSpeed = 80;
        const pauseTime = 3000;

        if (displayText.length < subtitle.length) {
            timeout = setTimeout(() => {
                setDisplayText(subtitle.slice(0, displayText.length + 1));
            }, typeSpeed);
        } else {
            timeout = setTimeout(() => {
                setDisplayText('');
            }, pauseTime);
        }

        return () => clearTimeout(timeout);
    }, [displayText, subtitle]);

    const scrollToContact = () => {
        document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
    };

    const scrollToProjects = () => {
        document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' });
    };

    // Parse title for styling (split "Hi, I'm" and name)
    const titleParts = title.split(/(\{.*?\})/);
    const renderTitle = () => {
        if (title.includes('{') && title.includes('}')) {
            return title.split(/(\{[^}]+\})/).map((part, i) => {
                if (part.startsWith('{') && part.endsWith('}')) {
                    return <span key={i} className="text-[#0f8de9]">{part.slice(1, -1)}</span>;
                }
                return <span key={i} style={{ color: textColor }}>{part}</span>;
            });
        }
        return <span style={{ color: textColor }}>{title}</span>;
    };

    return (
        <section
            id="home"
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            {/* Decorative background elements */}
            <div className="absolute inset-0 overflow-hidden opacity-20">
                <div className="absolute top-20 right-20 w-96 h-96 bg-cyan-700 rounded-full filter blur-3xl"></div>
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    {/* Left: Text Content */}
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 md:mb-6">
                            {renderTitle()}
                        </h1>

                        <div className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold mb-6 md:mb-8 text-gray-300 min-h-[2.5rem] md:min-h-[2rem] overflow-hidden">
                            <span className="break-words">{displayText}</span>
                            <span className="ml-1 text-[#0e7490] animate-pulse">|</span>
                        </div>

                        <p className="text-base md:text-lg mb-8 md:mb-10 max-w-xl leading-relaxed text-gray-400 mx-auto md:mx-0">
                            {description}
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-6 md:mb-8 justify-center md:justify-start">
                            <a
                                href={cvLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-6 md:px-8 py-3 md:py-4 bg-[#0e7490] text-white rounded-lg font-semibold text-base md:text-lg shadow-lg shadow-cyan-700/50 hover:shadow-xl hover:shadow-cyan-700/70 transform hover:scale-105 transition-all duration-300 text-center"
                            >
                                {button1Text}
                            </a>
                            <button
                                onClick={scrollToProjects}
                                className="px-6 md:px-8 py-3 md:py-4 border-2 border-[#0e7490] text-[#0e7490] rounded-lg font-semibold text-base md:text-lg hover:bg-cyan-700/10 transform hover:scale-105 transition-all duration-300"
                            >
                                {button2Text}
                            </button>
                        </div>

                        {/* Social Links */}
                        <div className="flex gap-6 justify-center md:justify-start">
                            <a
                                href={githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-[#0e7490] transition-colors duration-300"
                            >
                                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                </svg>
                            </a>
                            <a
                                href={linkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-[#0e7490] transition-colors duration-300"
                            >
                                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                                </svg>
                            </a>
                            <a
                                href={`mailto:${email}`}
                                className="text-gray-400 hover:text-[#0e7490] transition-colors duration-300"
                            >
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Right: Photo with artistic Frame */}
                    <div className="relative flex justify-center items-center order-first md:order-last">
                        <div className="relative group">
                            {/* Decorative Outer Ring */}
                            <div className="absolute -inset-4 bg-gradient-to-tr from-[#0e7490] to-cyan-400 rounded-full opacity-20 group-hover:opacity-30 blur-2xl transition-opacity"></div>

                            {/* The Frame */}
                            <div
                                className="relative w-[280px] h-[280px] sm:w-[350px] sm:h-[350px] md:w-[450px] md:h-[450px] lg:w-[500px] lg:h-[500px] rounded-full border-[8px] border-[#0e7490]/20 p-2 overflow-hidden shadow-[0_0_50px_rgba(14,116,144,0.3)] animate-float"
                                style={{ backgroundColor: photoBgColor }}
                            >
                                <div className="w-full h-full rounded-full overflow-hidden relative flex items-center justify-center p-4">
                                    {profilePhoto && !profilePhoto.includes('placeholder') && !profilePhoto.includes('silhouette') ? (
                                        <TransparentImage
                                            src={profilePhoto}
                                            alt="Drubo Paul"
                                            className="w-full h-full object-cover"
                                            style={{
                                                transform: `scale(${photoPos.scale}) translate(${photoPos.x}px, ${photoPos.y}px)`,
                                                transformOrigin: 'center'
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-cyan-900/10 text-cyan-500/30">
                                            <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>

                                {/* Inner Glossy Overlay */}
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/10 to-transparent pointer-events-none"></div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Floating animation style */}
                <style jsx>{`
                        @keyframes float {
                            0%, 100% {
                                transform: translateX(0px) rotate(0deg);
                            }
                            25% {
                                transform: translateX(8px) rotate(1deg);
                            }
                            75% {
                                transform: translateX(-8px) rotate(-1deg);
                            }
                        }
                        .animate-float {
                            animation: float 5s ease-in-out infinite;
                        }
                    `}</style>
            </div>
        </section>
    );
}
