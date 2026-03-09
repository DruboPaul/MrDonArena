// Research Section - Interactive & Responsive
// Created on 2026-02-04
import { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useSectionContent } from '../lib/useContent';

// Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
    useEffect(() => {
        if (isOpen) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = 'unset';
        return () => (document.body.style.overflow = 'unset');
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
            <div className="bg-[#112240] border border-blue-500/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-slideUp">
                {/* Header */}
                <div className="sticky top-0 bg-[#112240]/95 backdrop-blur border-b border-white/10 p-6 flex justify-between items-center z-10">
                    <h3 className="text-xl font-bold text-white pr-8">{title}</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors absolute right-4 top-4"
                    >
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                {/* Content */}
                <div className="p-6 md:p-8">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default function Research() {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const { data: researchContent } = useSectionContent('research');
    const [activeModal, setActiveModal] = useState(null); // { type: 'methodology'|'manuscript'|'github', project: {} }

    // Editable content
    const title = researchContent?.title || 'Research & Innovations';
    const subtitle = researchContent?.subtitle || 'Pioneering solutions in geospatial science and urban analytics.';
    const bgColor = researchContent?.background_color || '#0a1628';
    const textColor = researchContent?.text_color || '#ffffff';

    // Static Data for Research Projects (Enhanced)
    const projects = [
        {
            id: 1,
            title: "SurfaceWater-SAR",
            role: "Lead Researcher",
            status: "Manuscript in Prep",
            citation: 'Paul, D. (2025). "Decadal Surface Water Dynamics in Bangladesh Using Sentinel-1 SAR: Seasonal Variability, Change Detection, and Trend Analysis (2015-2025)."',
            innovation: "Using Sentinel-1 SAR for decadal trend analysis and seasonal variability mapping of surface water dynamics.",
            tech: ["Sentinel-1 SAR", "GEE", "Trend Analysis"],
            color: "from-cyan-500 to-blue-700",
            methodology: "This study utilizes the complete Sentinel-1 SAR archive (2015-2025) to map surface water dynamics. We implemented automated thresholding and change detection algorithms to analyze seasonal variability and long-term trends across the hydrological landscape of Bangladesh.",
            githubType: "private",
            repoUrl: "#",
            manuscriptUrl: "#"
        }
    ];

    const openModal = (type, project) => {
        setActiveModal({ type, project });
    };

    const closeModal = () => {
        setActiveModal(null);
    };

    return (
        <section
            id="research"
            className="py-24 relative overflow-hidden"
            style={{ backgroundColor: bgColor }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div ref={ref} className={`transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

                    {/* Header */}
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6" style={{ color: textColor }}>
                            {title}
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
                            {subtitle}
                        </p>
                    </div>

                    {/* Centered Single Column Layout */}
                    <div className="max-w-4xl mx-auto space-y-8">
                        {projects.map((project, idx) => (
                            <div
                                key={idx}
                                className="group relative bg-[#112240] rounded-2xl p-6 sm:p-8 border border-blue-500/20 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/10"
                            >
                                {/* Decorative Gradient Blob */}
                                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${project.color} opacity-10 blur-3xl rounded-full transition-opacity group-hover:opacity-20 translate-x-10 -translate-y-10`} />

                                <div className="relative z-10">
                                    {/* Header Row */}
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                        <h3 className="text-2xl font-bold text-white tracking-tight">{project.title}</h3>
                                        <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border ${project.status.includes('Prep') ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' : 'bg-green-500/10 text-green-300 border-green-500/30'}`}>
                                            {project.status}
                                        </span>
                                    </div>

                                    {/* Citation / Subtitle */}
                                    <p className="text-gray-400 italic text-sm mb-6 border-l-2 border-slate-600 pl-4">
                                        {project.citation}
                                    </p>

                                    {/* Content Grid */}
                                    <div className="grid md:grid-cols-[2fr,1fr] gap-6 mb-8">
                                        <div>
                                            <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wide mb-2">Innovation</h4>
                                            <p className="text-gray-300 leading-relaxed">
                                                {project.innovation}
                                            </p>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wide mb-2">Core Tech</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {project.tech.map(t => (
                                                    <span key={t} className="text-xs text-gray-300 bg-[#0a1628] px-2.5 py-1 rounded border border-white/5">
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Smart Action Buttons */}
                                    <div className="flex flex-wrap gap-4 border-t border-white/5 pt-6">

                                        {/* Methodology Button - Hidden for prep phase */}
                                        {project.status !== 'Manuscript in Prep' && (
                                            <button
                                                onClick={() => openModal('methodology', project)}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 rounded-lg text-sm font-medium transition-all group/btn"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                                </svg>
                                                View Methodology
                                            </button>
                                        )}

                                        {/* Manuscript Button */}
                                        <button
                                            onClick={() => openModal('manuscript', project)}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 rounded-lg text-sm font-medium transition-all"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                            </svg>
                                            Full Manuscript
                                        </button>

                                        {/* GitHub Button */}
                                        <button
                                            onClick={() => {
                                                if (project.githubType === 'public') window.open(project.repoUrl, '_blank');
                                                else openModal('github', project);
                                            }}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-slate-700/30 hover:bg-slate-700/50 text-white rounded-lg text-sm font-medium transition-all ml-auto"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                            </svg>
                                            {project.githubType === 'public' ? 'View Code' : 'Access Code'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer Note */}
                    <div className="text-center mt-12">
                        <p className="text-slate-500 text-sm">
                            Research conducted in collaboration with university and industry partners.
                        </p>
                    </div>

                </div>
            </div>

            {/* Smart Modals */}
            <Modal
                isOpen={!!activeModal}
                onClose={closeModal}
                title={
                    activeModal?.type === 'methodology' ? 'Methodology Diagram' :
                        activeModal?.type === 'manuscript' ? 'Manuscript Status' :
                            'Project Repository'
                }
            >
                {activeModal?.type === 'methodology' && (
                    <div className="space-y-6">
                        <div className="bg-slate-900 rounded-xl border border-dashed border-slate-700 h-64 w-full flex flex-col items-center justify-center text-slate-500">
                            {/* Placeholder for real diagram image */}
                            <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p>Diagram Workflow Visualization</p>
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-white mb-2">Process Overview</h4>
                            <p className="text-gray-300 leading-relaxed">
                                {activeModal.project.methodology}
                            </p>
                        </div>
                    </div>
                )}

                {activeModal?.type === 'manuscript' && (
                    <div className="text-center py-8">
                        <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h4 className="text-xl font-bold text-white mb-2">Manuscript In Preparation</h4>
                        <p className="text-gray-400 max-w-sm mx-auto mb-2">
                            This research is currently being finalized for submission. The full text is not yet publicly available.
                        </p>
                    </div>
                )}

                {activeModal?.type === 'github' && (
                    <div className="space-y-6">
                        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <h4 className="font-bold text-blue-300 mb-1 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Private Repository
                            </h4>
                            <p className="text-sm text-blue-200/80">
                                This project contains intellectual property or proprietary algorithms that are not open-sourced.
                            </p>
                        </div>

                        <div>
                            <h4 className="text-lg font-bold text-white mb-3">Project Metadata</h4>
                            <ul className="space-y-3 text-gray-300">
                                <li className="flex gap-3">
                                    <span className="text-slate-500 min-w-[100px]">Tech Stack:</span>
                                    <span>{activeModal.project.tech.join(', ')}</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-slate-500 min-w-[100px]">Role:</span>
                                    <span>{activeModal.project.role}</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-slate-500 min-w-[100px]">Status:</span>
                                    <span>{activeModal.project.status}</span>
                                </li>
                            </ul>
                        </div>

                        <div className="pt-6 border-t border-white/10">
                            <p className="text-gray-300 mb-4 font-medium text-center">
                                Full source code is available upon request. Please provide your email.
                            </p>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    const email = e.target.email.value;
                                    const subject = encodeURIComponent(`Code Access Request: ${activeModal.project.title}`);
                                    const body = encodeURIComponent(`Hello,\n\nI am interested in reviewing the source code for ${activeModal.project.title}.\n\nPlease grant access to: ${email}\n\nThank you.`);
                                    window.open(`mailto:contact@drubo.com?subject=${subject}&body=${body}`);
                                }}
                                className="flex flex-col sm:flex-row gap-3"
                            >
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your professional email"
                                    required
                                    className="flex-1 bg-[#0a1628] border border-blue-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                                />
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-all whitespace-nowrap"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Request Access
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </Modal>
        </section>
    );
}
