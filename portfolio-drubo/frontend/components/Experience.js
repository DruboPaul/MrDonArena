// Experience section - 3D Card Carousel - EDITABLE from admin panel
import { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useSectionContent } from '../lib/useContent';

export default function Experience() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const [activeIndex, setActiveIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);
    const { data: experienceContent } = useSectionContent('experience');

    // Editable content with defaults
    const title = experienceContent.title || 'Education & Experience';
    const bgColor = experienceContent.background_color || '#071027';
    const textColor = experienceContent.text_color || '#ffffff';
    const bgImage = experienceContent.background_image || '';

    // Track window size for responsive carousel
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Default experiences (can be overridden by admin)
    const defaultExperiences = [
        {
            type: 'work',
            title: 'GIS Analyst',
            organization: 'Institute of Water Modelling, Dhaka, Bangladesh',
            period: '2023 – Present',
            description: [
                'Geospatial analysis, remote sensing, and web application development for water resources',
                'Design and implement GIS solutions for decision-making across projects',
                'Create interactive maps and dashboards using GIS tools',
                'Conduct spatial modeling and statistical analysis on geospatial data',
            ],
            icon: '💼',
            gradient: 'from-blue-600 via-blue-700 to-indigo-700',
            accentColor: '#3b82f6',
        },
        {
            type: 'education',
            title: "Master's of Science in Forestry",
            organization: 'University of Chittagong',
            period: '2021 – 2022',
            description: ['CGPA: 3.73', 'Specialized in Forest Resource Management', 'Research focus on Remote Sensing applications'],
            icon: '🎓',
            gradient: 'from-purple-600 via-indigo-600 to-blue-700',
            accentColor: '#8b5cf6',
        },
        {
            type: 'education',
            title: "Bachelor's of Science in Forestry",
            organization: 'University of Chittagong',
            period: '2018 – 2021',
            description: ['CGPA: 3.68', 'Foundation in Forestry Sciences', 'Introduction to GIS and Remote Sensing'],
            icon: '🎓',
            gradient: 'from-cyan-600 via-blue-600 to-indigo-600',
            accentColor: '#06b6d4',
        },
    ];

    // Use admin experiences if available, otherwise use defaults
    const experiences = experienceContent.jobs?.length > 0
        ? experienceContent.jobs.map(job => ({
            type: job.type || 'work',
            title: job.role || job.title,
            organization: `${job.company}${job.location ? ', ' + job.location : ''}`,
            period: job.period,
            description: Array.isArray(job.description) ? job.description : [job.description],
            icon: job.type === 'education' ? '🎓' : '💼',
            gradient: job.type === 'education' ? 'from-purple-600 via-indigo-600 to-blue-700' : 'from-blue-600 via-blue-700 to-indigo-700',
            accentColor: job.type === 'education' ? '#8b5cf6' : '#3b82f6',
        }))
        : defaultExperiences;

    const nextCard = () => {
        setActiveIndex((prev) => (prev + 1) % experiences.length);
    };

    const prevCard = () => {
        setActiveIndex((prev) => (prev - 1 + experiences.length) % experiences.length);
    };

    const getCardStyle = (index) => {
        const diff = index - activeIndex;
        const total = experiences.length;

        let normalizedDiff = diff;
        if (diff > total / 2) normalizedDiff = diff - total;
        if (diff < -total / 2) normalizedDiff = diff + total;

        const isActive = index === activeIndex;

        if (isMobile) {
            return {
                transform: isActive
                    ? 'translate(-50%, -50%) scale(1)'
                    : `translate(calc(-50% + ${normalizedDiff * 300}px), -50%) scale(0.5)`,
                opacity: isActive ? 1 : 0,
                zIndex: isActive ? 10 : 0,
                pointerEvents: isActive ? 'auto' : 'none',
            };
        }

        const rotateY = normalizedDiff * 45;
        const translateZ = isActive ? 100 : -100;
        const translateX = normalizedDiff * 280;
        const scale = isActive ? 1 : 0.75;
        const opacity = Math.abs(normalizedDiff) <= 1 ? 1 : 0.3;
        const zIndex = isActive ? 10 : 5 - Math.abs(normalizedDiff);

        return {
            transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
            opacity,
            zIndex,
        };
    };

    return (
        <section
            id="experience"
            className="pt-12 pb-32 relative"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            {/* Background glow effect */}
            <div
                className="absolute inset-0 transition-all duration-500"
                style={{
                    background: `radial-gradient(ellipse at center, ${experiences[activeIndex]?.accentColor || '#3b82f6'}15 0%, transparent 50%)`,
                }}
            />

            <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
                <div ref={ref}>
                    {/* Section Header - Centered */}
                    <div className="mb-6 md:mb-8 text-center">
                        <h2
                            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold"
                            style={{ color: textColor }}
                        >
                            {title}
                        </h2>
                    </div>

                    {/* 3D Carousel Container */}
                    <div className="relative h-[320px] sm:h-[350px] md:h-[380px] perspective-1000 md:overflow-visible overflow-hidden">
                        {/* Spotlight effect */}
                        <div
                            className="absolute left-[50%] top-[45%] md:left-[40%] md:top-[30%] -translate-x-1/2 -translate-y-1/2 w-[250px] sm:w-[300px] md:w-[400px] h-[250px] sm:h-[300px] md:h-[400px] rounded-full transition-all duration-500 blur-3xl"
                            style={{
                                background: `radial-gradient(circle, ${experiences[activeIndex]?.accentColor || '#3b82f6'}30 0%, transparent 70%)`,
                            }}
                        />

                        {/* Cards Container */}
                        <div className="absolute left-[50%] top-[45%] md:left-[40%] md:top-[30%] -translate-x-1/2 -translate-y-1/2 preserve-3d">
                            {experiences.map((exp, index) => (
                                <div
                                    key={index}
                                    className="absolute -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[300px] md:w-[350px] transition-all duration-500 ease-out cursor-pointer"
                                    style={getCardStyle(index)}
                                    onClick={() => setActiveIndex(index)}
                                >
                                    {/* Card */}
                                    <div
                                        className={`bg-gradient-to-br ${exp.gradient} p-5 sm:p-6 md:p-8 rounded-2xl shadow-2xl relative overflow-hidden border border-white/10 backdrop-blur-sm`}
                                        style={{
                                            boxShadow: index === activeIndex
                                                ? `0 25px 50px -12px ${exp.accentColor}50, 0 0 30px ${exp.accentColor}30`
                                                : '0 10px 30px rgba(0,0,0,0.3)',
                                        }}
                                    >
                                        {/* Overlay for depth */}
                                        <div className="absolute inset-0 bg-black/20" />

                                        {/* Shine effect for active card */}
                                        {index === activeIndex && (
                                            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 animate-shine" />
                                        )}

                                        {/* Content */}
                                        <div className="relative z-10">
                                            {/* Icon & Type Badge */}
                                            <div className="flex items-center justify-between mb-4 md:mb-6">
                                                <span className="text-3xl sm:text-4xl md:text-5xl">{exp.icon}</span>
                                                <span className="px-2 sm:px-3 md:px-4 py-1 sm:py-2 bg-white/20 rounded-full text-white text-xs sm:text-sm font-semibold border border-white/30 backdrop-blur-sm">
                                                    {exp.period}
                                                </span>
                                            </div>

                                            {/* Title & Organization */}
                                            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-1 md:mb-2 drop-shadow-lg">
                                                {exp.title}
                                            </h3>
                                            <p className="text-white/90 font-semibold text-sm sm:text-base md:text-lg mb-3 md:mb-4 drop-shadow-md">
                                                {exp.organization}
                                            </p>

                                            {/* Description Points */}
                                            <ul className="space-y-1 sm:space-y-2">
                                                {(exp.description || []).slice(0, 2).map((point, i) => (
                                                    <li key={i} className="text-white/85 flex items-start gap-2 text-xs sm:text-sm leading-relaxed">
                                                        <span className="text-white font-bold mt-0.5">✓</span>
                                                        <span className="line-clamp-2">{point}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Dots Indicator */}
                    <div className="flex justify-center gap-3 mt-8">
                        {experiences.map((exp, index) => (
                            <button
                                key={index}
                                onClick={() => setActiveIndex(index)}
                                className={`transition-all duration-300 rounded-full ${index === activeIndex
                                    ? 'w-10 h-3 bg-gradient-to-r from-blue-400 to-cyan-400'
                                    : 'w-3 h-3 bg-gray-600 hover:bg-gray-500'
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* CSS for 3D effects */}
            <style jsx>{`
                .perspective-1000 {
                    perspective: 1000px;
                }
                .preserve-3d {
                    transform-style: preserve-3d;
                }
                @keyframes shine {
                    0% {
                        transform: translateX(-100%) rotate(45deg);
                    }
                    100% {
                        transform: translateX(100%) rotate(45deg);
                    }
                }
                .animate-shine {
                    animation: shine 3s ease-in-out infinite;
                }
            `}</style>
        </section>
    );
}
