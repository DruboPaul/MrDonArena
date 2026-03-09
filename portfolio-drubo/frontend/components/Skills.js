// Skills section - EDITABLE from admin panel
import { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow } from 'swiper';
import { useSectionContent } from '../lib/useContent';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

export default function Skills() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const { data: skillsContent } = useSectionContent('skills');
    const [mounted, setMounted] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [desktopSwiper, setDesktopSwiper] = useState(null);

    useEffect(() => {
        setMounted(true);
        // On mobile/tablet, we don't need to wait for Swiper
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setIsReady(true);
        }
    }, []);

    // Modules are registered via SwiperCore.use

    // Autoplay start logic is handled natively by Swiper component config

    // Editable content with defaults
    const title = skillsContent.title || 'Skills & Expertise';
    const bgColor = skillsContent.background_color || '#071027';
    const textColor = skillsContent.text_color || '#ffffff';
    const bgImage = skillsContent.background_image || '';

    // Default skill categories (can be overridden by admin)
    const defaultCategories = [
        {
            title: 'Programming & ML',
            icon: '🐍',
            skills: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'TensorFlow', 'PyTorch', 'R'],
            bgGradient: 'from-cyan-600 to-blue-700'
        },
        {
            title: 'GIS & Remote Sensing',
            icon: '🗺️',
            skills: ['ArcGIS', 'ArcGIS Pro', 'QGIS', 'Google Earth Engine', 'ArcPy', 'Spatial Analysis'],
            bgGradient: 'from-emerald-600 to-teal-700'
        },
        {
            title: 'Application Development',
            icon: '⚡',
            skills: ['FastAPI', 'Flask', 'Streamlit', 'Dash', 'Next.js', 'React'],
            bgGradient: 'from-orange-600 to-red-700'
        },
        {
            title: 'Data Management',
            icon: '💾',
            skills: ['SQL', 'PostgreSQL', 'MongoDB', 'Oracle'],
            bgGradient: 'from-indigo-700 to-blue-800'
        },
        {
            title: 'Visualization',
            icon: '📊',
            skills: ['Tableau', 'Power BI', 'Plotly', 'Matplotlib', 'D3.js'],
            bgGradient: 'from-purple-700 to-pink-700'
        },
        {
            title: 'DevOps & Cloud',
            icon: '☁️',
            skills: ['Docker', 'Git/GitHub', 'CI/CD', 'AWS', 'GCP', 'Azure ML'],
            bgGradient: 'from-rose-600 to-red-700'
        },
    ];

    // Use admin categories if available, otherwise use defaults
    const skillCategories = skillsContent.categories || defaultCategories;

    // Split into two rows for mobile marquee
    const midPoint = Math.ceil(skillCategories.length / 2);
    const row1 = skillCategories.slice(0, midPoint);
    const row2 = skillCategories.slice(midPoint);

    // Duplicate data for infinite loop
    const allSkills = Array(6).fill(skillCategories).flat();
    const row1Skills = Array(10).fill(row1).flat();
    const row2Skills = Array(10).fill(row2).flat();

    return (
        <section
            id="skills"
            className="py-20 relative overflow-hidden"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            {/* Background glow */}
            <div className="absolute inset-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div ref={ref}>
                    {/* Section Header */}
                    <div className="text-center mb-12">
                        <h2
                            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4"
                            style={{ color: textColor }}
                        >
                            {title}
                        </h2>
                    </div>

                    {/* Main Content Area */}
                    <div
                        className={`transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                    >
                        {/* Mobile Layout: Two-Row Scrolling Marquee (Visible on mobile screens) */}
                        {/* Using stable CSS Marquee to avoid Swiper module conflicts */}
                        <div
                            className={`flex lg:hidden flex-col gap-8 pb-10 overflow-hidden ${mounted ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
                        >
                            {/* Row 1: Rightward Marquee */}
                            <div className="relative group overflow-hidden">
                                <div className="flex gap-4 animate-marquee-right group-hover:pause-animation">
                                    {row1Skills.map((category, index) => (
                                        <div key={`row1-a-${index}`} className="flex-shrink-0 w-[220px]">
                                            <div className={`h-[160px] bg-gradient-to-br ${category.bgGradient || 'from-cyan-600 to-blue-700'} rounded-2xl p-4 border border-white/10 shadow-xl relative overflow-hidden flex flex-col justify-between`}>
                                                <div>
                                                    <div className="text-3xl mb-2 drop-shadow-lg">{category.icon}</div>
                                                    <h3 className="text-base font-bold text-white mb-1 line-clamp-1">{category.title}</h3>
                                                </div>
                                                <div className="flex flex-wrap gap-1 mt-auto">
                                                    {(category.skills || []).slice(0, 3).map((skill, si) => (
                                                        <span key={si} className="px-1.5 py-0.5 bg-white/10 text-white text-[9px] rounded-full border border-white/20 font-medium">{skill}</span>
                                                    ))}
                                                    {(category.skills || []).length > 3 && (
                                                        <span className="text-[9px] text-white/50 self-center">+{category.skills.length - 3}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {row1Skills.map((category, index) => (
                                        <div key={`row1-b-${index}`} className="flex-shrink-0 w-[220px]">
                                            <div className={`h-[160px] bg-gradient-to-br ${category.bgGradient || 'from-cyan-600 to-blue-700'} rounded-2xl p-4 border border-white/10 shadow-xl relative overflow-hidden flex flex-col justify-between`}>
                                                <div>
                                                    <div className="text-3xl mb-2 drop-shadow-lg">{category.icon}</div>
                                                    <h3 className="text-base font-bold text-white mb-1 line-clamp-1">{category.title}</h3>
                                                </div>
                                                <div className="flex flex-wrap gap-1 mt-auto">
                                                    {(category.skills || []).slice(0, 3).map((skill, si) => (
                                                        <span key={si} className="px-1.5 py-0.5 bg-white/10 text-white text-[9px] rounded-full border border-white/20 font-medium">{skill}</span>
                                                    ))}
                                                    {(category.skills || []).length > 3 && (
                                                        <span className="text-[9px] text-white/50 self-center">+{category.skills.length - 3}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Row 2: Leftward Marquee */}
                            <div className="relative group overflow-hidden">
                                <div className="flex gap-4 animate-marquee-left group-hover:pause-animation">
                                    {row2Skills.map((category, index) => (
                                        <div key={`row2-a-${index}`} className="flex-shrink-0 w-[220px]">
                                            <div className={`h-[160px] bg-gradient-to-br ${category.bgGradient || 'from-cyan-600 to-blue-700'} rounded-2xl p-4 border border-white/10 shadow-xl relative overflow-hidden flex flex-col justify-between`}>
                                                <div>
                                                    <div className="text-3xl mb-2 drop-shadow-lg">{category.icon}</div>
                                                    <h3 className="text-base font-bold text-white mb-1 line-clamp-1">{category.title}</h3>
                                                </div>
                                                <div className="flex flex-wrap gap-1 mt-auto">
                                                    {(category.skills || []).slice(0, 3).map((skill, si) => (
                                                        <span key={si} className="px-1.5 py-0.5 bg-white/10 text-white text-[9px] rounded-full border border-white/20 font-medium">{skill}</span>
                                                    ))}
                                                    {(category.skills || []).length > 3 && (
                                                        <span className="text-[9px] text-white/50 self-center">+{category.skills.length - 3}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {row2Skills.map((category, index) => (
                                        <div key={`row2-b-${index}`} className="flex-shrink-0 w-[220px]">
                                            <div className={`h-[160px] bg-gradient-to-br ${category.bgGradient || 'from-cyan-600 to-blue-700'} rounded-2xl p-4 border border-white/10 shadow-xl relative overflow-hidden flex flex-col justify-between`}>
                                                <div>
                                                    <div className="text-3xl mb-2 drop-shadow-lg">{category.icon}</div>
                                                    <h3 className="text-base font-bold text-white mb-1 line-clamp-1">{category.title}</h3>
                                                </div>
                                                <div className="flex flex-wrap gap-1 mt-auto">
                                                    {(category.skills || []).slice(0, 3).map((skill, si) => (
                                                        <span key={si} className="px-1.5 py-0.5 bg-white/10 text-white text-[9px] rounded-full border border-white/20 font-medium">{skill}</span>
                                                    ))}
                                                    {(category.skills || []).length > 3 && (
                                                        <span className="text-[9px] text-white/50 self-center">+{category.skills.length - 3}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Desktop Layout: 3D Chain Carousel (Visible only on large screens) */}
                        <div
                            className={`hidden lg:block h-[450px]`}
                            style={{
                                visibility: isReady ? 'visible' : 'hidden',
                                opacity: isReady ? 1 : 0,
                                transition: 'opacity 0.5s ease'
                            }}
                        >
                            {mounted && (
                                <Swiper
                                    modules={[Autoplay, EffectCoverflow]}
                                    effect="coverflow"
                                    grabCursor={true}
                                    centeredSlides={true}
                                    slidesPerView={5}
                                    spaceBetween={0}
                                    loop={true}
                                    loopedSlides={10}
                                    initialSlide={22}
                                    speed={5000}
                                    autoplay={{
                                        enabled: false,
                                        delay: 0,
                                        disableOnInteraction: false,
                                        pauseOnMouseEnter: true,
                                    }}
                                    coverflowEffect={{
                                        rotate: -5,
                                        stretch: 0,
                                        depth: 150,
                                        modifier: 1,
                                        slideShadows: false,
                                    }}
                                    className={`skills-swiper h-full ${!isReady ? 'not-ready' : ''}`}
                                    onSwiper={(swiper) => {
                                        setDesktopSwiper(swiper);
                                        swiper.slideTo(22, 0);
                                        setTimeout(() => {
                                            setIsReady(true);
                                            // Start autoplay after component is fully visible
                                            if (swiper.autoplay && swiper.autoplay.start) {
                                                swiper.autoplay.start();
                                            }
                                        }, 1500);
                                    }}
                                >
                                    {allSkills.map((category, index) => (
                                        <SwiperSlide key={`desktop-${index}`} style={{ width: '280px' }}>
                                            <div className={`h-[320px] bg-gradient-to-br ${category.bgGradient || 'from-cyan-600 to-blue-700'} rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden transform-gpu flex flex-col`}>
                                                <div className="text-6xl mb-6 drop-shadow-2xl">{category.icon}</div>
                                                <h3 className="text-2xl font-bold text-white mb-4 drop-shadow-md">{category.title}</h3>
                                                <div className="flex flex-wrap gap-2 mt-auto">
                                                    {(category.skills || []).map((skill, si) => (
                                                        <span key={si} className="px-3 py-1 bg-white/10 text-white text-xs rounded-full border border-white/20 backdrop-blur-sm">{skill}</span>
                                                    ))}
                                                </div>
                                                <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 rounded-full text-white text-xs border border-white/20 backdrop-blur-sm">
                                                    {category.skills.length} Items
                                                </div>
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Styles for Scrolling and Carousel */}
            <style jsx global>{`
                /* Desktop Carousel Styles */
                .skills-swiper {
                    padding-bottom: 50px;
                }
                .skills-swiper.not-ready .swiper-slide,
                .skills-swiper.not-ready .swiper-wrapper {
                    transition: none !important;
                }
                .skills-swiper .swiper-wrapper {
                    transition-timing-function: linear;
                }
                .skills-swiper .swiper-slide {
                    transition: all 0.3s ease;
                    opacity: 0.4;
                    transform: scale(0.8);
                }
                .skills-swiper .swiper-slide-active {
                    opacity: 1;
                    transform: scale(1);
                    z-index: 10;
                }

                /* Mobile CSS Marquee Styles */
                @keyframes marquee-right {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
                @keyframes marquee-left {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee-right {
                    animation: marquee-right 160s linear infinite;
                    width: max-content;
                    display: flex;
                }
                .animate-marquee-left {
                    animation: marquee-left 180s linear infinite;
                    width: max-content;
                    display: flex;
                }
                .group-hover\\:pause-animation:hover {
                    animation-play-state: paused !important;
                }
            `}</style>
        </section>
    );
}

