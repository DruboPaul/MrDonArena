// Projects - Full-width auto-scrolling gallery with L-shaped connector to preview
import { useState, useRef, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import Link from 'next/link';
import useSWR from 'swr';
import { useSectionContent } from '../lib/useContent';
import { getFeaturedProjects, gradients } from '../lib/projectsData';

export default function Projects() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const [activeProject, setActiveProject] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [linePosition, setLinePosition] = useState({ startX: 0, startY: 0, endX: 0, endY: 0 });
    const [lineReady, setLineReady] = useState(false);
    const thumbnailRefs = useRef([]);
    const containerRef = useRef(null);
    const previewRef = useRef(null);
    const thumbnailContainerRef = useRef(null);

    // Get editable content
    const { data: projectsContent } = useSectionContent('projects');
    const title = projectsContent.title || 'Projects';
    const bgColor = projectsContent.background_color || '#071027';
    const textColor = projectsContent.text_color || '#ffffff';
    const bgImage = projectsContent.background_image || '';

    // Fetch featured projects from database
    const fetcher = (url) => fetch(url).then(r => r.json());
    const { data, error } = useSWR('/api/proxy/projects?featured=true', fetcher);

    // Process projects from API or use local data
    const apiProjects = (data?.items || [])
        .filter(p => p.featured && p.published)
        .map((p, index) => ({
            id: p._id || index,
            title: p.title,
            description: p.description,
            technologies: p.tags || p.technologies || [],
            gradient: gradients[index % gradients.length],
            thumbnail: p.thumbnail || '🚀',
            projectUrl: p.project_url || p.projectUrl || '#',
            githubUrl: p.github_url || p.githubUrl || '#',
            coverImage: p.cover_image_url,
        }));

    // Use local featured projects as the default (always show real projects)
    const localFeatured = getFeaturedProjects();
    const displayProjects = apiProjects.length >= 6 ? apiProjects : localFeatured;

    // Update line position when active project changes
    useEffect(() => {
        setLineReady(false);

        const updateLinePosition = () => {
            if (thumbnailRefs.current[activeProject] && containerRef.current && previewRef.current && thumbnailContainerRef.current) {
                const thumbElement = thumbnailRefs.current[activeProject];
                const containerElement = containerRef.current;
                const previewElement = previewRef.current;
                const thumbnailContainer = thumbnailContainerRef.current;

                const thumbRect = thumbElement.getBoundingClientRect();
                const containerRect = containerElement.getBoundingClientRect();
                const previewRect = previewElement.getBoundingClientRect();
                const thumbContainerRect = thumbnailContainer.getBoundingClientRect();

                let startX = thumbRect.left - containerRect.left + (thumbRect.width / 2);
                const startY = thumbRect.bottom - containerRect.top;

                const minX = thumbContainerRect.left - containerRect.left + 20;
                const maxX = thumbContainerRect.right - containerRect.left - 20;
                startX = Math.max(minX, Math.min(maxX, startX));

                const endX = previewRect.left - containerRect.left;
                const endY = previewRect.top - containerRect.top;

                setLinePosition({ startX, startY, endX, endY });
                setLineReady(true);
            }
        };

        const timer = setTimeout(updateLinePosition, 150);
        window.addEventListener('resize', updateLinePosition);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updateLinePosition);
        };
    }, [activeProject]);

    // Auto-scroll through projects
    useEffect(() => {
        if (!isPaused) {
            const interval = setInterval(() => {
                setActiveProject((prev) => (prev + 1) % displayProjects.length);
            }, 4000);
            return () => clearInterval(interval);
        }
    }, [isPaused, displayProjects.length]);

    return (
        <section
            id="projects"
            className="py-20 overflow-hidden"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div ref={ref}>
                    {/* Section Header */}
                    <div className="text-center mb-8 md:mb-12">
                        <h2
                            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2"
                            style={{ color: textColor }}
                        >
                            {title}
                        </h2>
                    </div>

                    {/* Full-Width Scrolling Thumbnails */}
                    <div className="relative mb-10 md:mb-20 overflow-hidden" ref={thumbnailContainerRef}>
                        <div className="absolute left-0 top-0 bottom-0 w-4 md:w-6 bg-gradient-to-r from-[#071027] to-transparent z-10 pointer-events-none"></div>
                        <div className="absolute right-0 top-0 bottom-0 w-4 md:w-6 bg-gradient-to-l from-[#071027] to-transparent z-10 pointer-events-none"></div>

                        <div
                            className={`flex gap-3 sm:gap-4 md:gap-6 ${isPaused ? '' : 'animate-scroll'}`}
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            {/* Render projects twice for seamless infinite scroll */}
                            {[...displayProjects, ...displayProjects].map((project, index) => (
                                <div
                                    key={`${project.id}-${index}`}
                                    ref={(el) => {
                                        if (index < displayProjects.length) {
                                            thumbnailRefs.current[index] = el;
                                        }
                                    }}
                                    onClick={() => setActiveProject(index % displayProjects.length)}
                                    onMouseEnter={() => setActiveProject(index % displayProjects.length)}
                                    className={`flex-shrink-0 cursor-pointer transition-all duration-300 pb-2 sm:pb-4 ${(activeProject === index % displayProjects.length) ? 'scale-105 sm:scale-110' : 'scale-100 opacity-70 hover:opacity-100'
                                        }`}
                                >
                                    <div
                                        className={`w-24 h-20 sm:w-32 sm:h-28 md:w-40 md:h-36 rounded-lg sm:rounded-xl overflow-hidden transition-all duration-300 shadow-lg border-2 ${(activeProject === index % displayProjects.length) ? 'border-blue-400' : 'border-transparent'
                                            }`}
                                    >
                                        {/* Show screenshot if available, otherwise gradient+emoji */}
                                        {project.coverImage ? (
                                            <img
                                                src={project.coverImage}
                                                alt={project.title}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    // Fallback to gradient if image fails to load
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className={`w-full h-full bg-gradient-to-br ${project.gradient} items-center justify-center text-3xl sm:text-4xl md:text-5xl`}
                                            style={{ display: project.coverImage ? 'none' : 'flex' }}
                                        >
                                            {project.thumbnail}
                                        </div>
                                    </div>
                                    <div className="text-xs sm:text-sm md:text-base text-gray-200 mt-2 sm:mt-3 text-center font-semibold">
                                        {project.title}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Container for Line and Content */}
                    <div className="relative" ref={containerRef}>
                        {/* L-Shaped Connector Line */}
                        {lineReady && (
                            <svg
                                className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 overflow-visible hidden md:block"
                                style={{ minHeight: '600px' }}
                            >
                                <path
                                    d={`M ${linePosition.startX},${linePosition.startY} 
                                    L ${linePosition.startX},${linePosition.startY + 60}
                                    L ${linePosition.endX},${linePosition.startY + 60}
                                    L ${linePosition.endX},${linePosition.endY}`}
                                    stroke="rgb(96 165 250 / 0.8)"
                                    strokeWidth="2.5"
                                    fill="none"
                                    strokeLinecap="round"
                                    className="transition-all duration-700 ease-in-out"
                                />
                                <path
                                    d={`M ${linePosition.startX},${linePosition.startY} 
                                    L ${linePosition.startX},${linePosition.startY + 60}
                                    L ${linePosition.endX},${linePosition.startY + 60}
                                    L ${linePosition.endX},${linePosition.endY}`}
                                    stroke="rgb(96 165 250 / 0.3)"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeLinecap="round"
                                    className="blur-sm transition-all duration-700 ease-in-out"
                                />
                                <circle
                                    cx={linePosition.startX}
                                    cy={linePosition.startY}
                                    r="5"
                                    fill="rgb(96 165 250)"
                                    className="animate-pulse transition-all duration-700"
                                />
                                <circle
                                    cx={linePosition.endX}
                                    cy={linePosition.endY}
                                    r="5"
                                    fill="rgb(96 165 250)"
                                    className="animate-pulse transition-all duration-700"
                                />
                            </svg>
                        )}

                        {/* Details and Preview Grid */}
                        <div className="grid md:grid-cols-2 gap-4 md:gap-8 items-start">
                            {/* Left: Project Details */}
                            <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 p-5 sm:p-6 md:p-8 rounded-xl md:rounded-2xl border border-blue-400/20 backdrop-blur-sm transition-all duration-500">
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-3 md:mb-4">
                                    {displayProjects[activeProject]?.title}
                                </h3>
                                <p className="text-gray-400 mb-4 md:mb-6 leading-relaxed text-sm md:text-base">
                                    {displayProjects[activeProject]?.description}
                                </p>

                                {/* Technologies */}
                                <div className="flex flex-wrap gap-2 md:gap-3">
                                    {displayProjects[activeProject]?.technologies?.map((tech) => (
                                        <span
                                            key={tech}
                                            className="px-3 py-1.5 md:px-4 md:py-2 bg-blue-500/10 text-blue-300 rounded-lg text-xs md:text-sm font-medium border border-blue-500/30"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Right: Preview Panel — Screenshot or Gradient */}
                            <div
                                ref={previewRef}
                                className="relative h-[250px] sm:h-[300px] md:h-[400px] rounded-xl md:rounded-2xl overflow-hidden border-2 border-blue-400/30 shadow-2xl shadow-blue-500/10 transition-all duration-500"
                            >
                                {/* Screenshot preview */}
                                {displayProjects[activeProject]?.coverImage ? (
                                    <img
                                        src={displayProjects[activeProject].coverImage}
                                        alt={displayProjects[activeProject].title}
                                        className="w-full h-full object-cover object-top transition-all duration-700"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'block';
                                        }}
                                    />
                                ) : null}

                                {/* Gradient fallback (shown if no image or image fails) */}
                                <div
                                    className={`w-full h-full bg-gradient-to-br ${displayProjects[activeProject]?.gradient || 'from-gray-800 to-gray-900'} relative transition-all duration-700`}
                                    style={{ display: displayProjects[activeProject]?.coverImage ? 'none' : 'block' }}
                                >
                                    <div className="absolute inset-0">
                                        <svg viewBox="0 0 400 500" className="w-full h-full opacity-40">
                                            <defs>
                                                <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" style={{ stopColor: '#000', stopOpacity: 0.3 }} />
                                                    <stop offset="100%" style={{ stopColor: '#fff', stopOpacity: 0.1 }} />
                                                </linearGradient>
                                            </defs>
                                            <path
                                                d="M0,250 Q100,150 200,250 T400,250 L400,500 L0,500 Z"
                                                fill="url(#waveGrad)"
                                            />
                                        </svg>
                                    </div>
                                    <div
                                        className="absolute inset-0 opacity-10"
                                        style={{
                                            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                                            backgroundSize: '50px 50px',
                                        }}
                                    ></div>
                                    <div className="absolute inset-0">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
                                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl"></div>
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center text-8xl opacity-60">
                                        {displayProjects[activeProject]?.thumbnail}
                                    </div>
                                </div>

                                {/* Action Buttons (overlaid on both image and gradient) */}
                                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-4 z-20">
                                    {displayProjects[activeProject]?.projectUrl !== '#' && (
                                        <a
                                            href={displayProjects[activeProject]?.projectUrl || '#'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-lg font-semibold text-sm backdrop-blur-md border border-white/30 hover:border-white/50 transition-all duration-300 flex items-center gap-2 shadow-lg"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                            View Live
                                        </a>
                                    )}
                                    {displayProjects[activeProject]?.githubUrl !== '#' && (
                                        <a
                                            href={displayProjects[activeProject]?.githubUrl || '#'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-lg font-semibold text-sm backdrop-blur-md border border-white/30 hover:border-white/50 transition-all duration-300 flex items-center gap-2 shadow-lg"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                            </svg>
                                            View Code
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* View All Projects Button */}
                    <div className="text-center mt-12">
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/50 transform hover:scale-105 transition-all duration-300"
                        >
                            View All Projects
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes scroll {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }

                .animate-scroll {
                    animation: scroll 30s linear infinite;
                }

                .animate-scroll:hover {
                    animation-play-state: paused;
                }
            `}
            </style>
        </section >
    );
}
