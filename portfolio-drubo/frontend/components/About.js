// About section - Terminal/code window design - EDITABLE from admin panel
import { useInView } from 'react-intersection-observer';
import { useSectionContent } from '../lib/useContent';

export default function About() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const { data: aboutContent } = useSectionContent('about');

    // Editable content with defaults
    const title = aboutContent.title || 'About me';
    const bio = aboutContent.bio || `I am a Geospatial Data Scientist specializing in spatial analytics, remote sensing, and intelligent geospatial system development. I currently work as a GIS Analyst at the Institute of Water Modelling (IWM) in Dhaka, Bangladesh, contributing to flood monitoring, environmental assessment, and decision-support workflows.

I combine advanced geospatial analysis with application development skills to build scalable GIS platforms and data-driven spatial solutions. My expertise spans ArcGIS, satellite image processing, Python-based geoprocessing, and interactive geospatial application deployment.

I am passionate about transforming complex spatial datasets into practical, real-world solutions that support infrastructure planning, environmental sustainability, and operational decision-making.`;

    const bgColor = aboutContent.background_color || '#071027';
    const textColor = aboutContent.text_color || '#ffffff';
    const bgImage = aboutContent.background_image || '';

    // Parse bio to highlight keywords (wrapped in ** or specific terms)
    const renderBio = () => {
        const paragraphs = bio.split('\n\n');
        return paragraphs.map((para, pIdx) => {
            // Highlight specific keywords
            const highlighted = para
                .replace(/Geospatial Data Scientist/g, '<span class="text-cyan-400">Geospatial Data Scientist</span>')
                .replace(/GIS Analyst/g, '<span class="text-cyan-400">GIS Analyst</span>')
                .replace(/Institute of Water Modelling \(IWM\)/g, '<span class="text-blue-400">Institute of Water Modelling (IWM)</span>')
                .replace(/spatial analytics/g, '<span class="text-green-400">spatial analytics</span>')
                .replace(/remote sensing/g, '<span class="text-green-400">remote sensing</span>')
                .replace(/flood monitoring/g, '<span class="text-green-400">flood monitoring</span>')
                .replace(/environmental assessment/g, '<span class="text-green-400">environmental assessment</span>')
                .replace(/ArcGIS/g, '<span class="text-purple-400">ArcGIS</span>')
                .replace(/Python/g, '<span class="text-purple-400">Python</span>')
                .replace(/satellite image processing/g, '<span class="text-purple-400">satellite image processing</span>')
                .replace(/scalable GIS platforms/g, '<span class="text-cyan-400">scalable GIS platforms</span>')
                .replace(/infrastructure planning/g, '<span class="text-cyan-400">infrastructure planning</span>')
                .replace(/environmental sustainability/g, '<span class="text-cyan-400">environmental sustainability</span>');

            return (
                <p key={pIdx} dangerouslySetInnerHTML={{ __html: highlighted }} />
            );
        });
    };

    return (
        <section
            id="about"
            className="py-20"
            style={{
                backgroundColor: bgColor,
                backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div ref={ref}>
                    {/* Title */}
                    <div className="mb-8 md:mb-12 text-center">
                        <h2
                            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4"
                            style={{ color: textColor }}
                        >
                            {title}
                        </h2>
                    </div>

                    {/* Terminal Window - Full Width */}
                    <div className="bg-gradient-to-br from-[#141937]/80 to-[#1e2447]/80 rounded-xl overflow-hidden border border-cyan-500/30 shadow-2xl backdrop-blur-sm">
                        {/* Terminal Header */}
                        <div className="bg-[#0a0e27]/50 px-4 py-3 flex items-center gap-2 border-b border-cyan-500/20">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            </div>
                            <div className="flex-1 text-center text-sm text-gray-400 font-mono">
                                drubo.dev
                            </div>
                        </div>

                        {/* Terminal Content */}
                        <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm">
                            <div className="flex items-start gap-2 mb-4">
                                <span className="text-yellow-400">⚡</span>
                                <span className="text-cyan-400">whoami</span>
                            </div>
                            <div className="text-gray-300 leading-relaxed pl-4 sm:pl-6 space-y-3">
                                {renderBio()}
                            </div>
                            <div className="mt-4 flex items-center gap-2">
                                <span className="text-gray-500">$</span>
                                <span className="animate-pulse text-cyan-400">_</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
