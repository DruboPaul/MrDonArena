import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const Navbar = dynamic(() => import('../../components/Navigation'), { ssr: false });
import { allProjects, categories, gradients } from '../../lib/projectsData';

export default function AllProjects() {
    const [activeCategory, setActiveCategory] = useState('all');

    const filteredProjects = activeCategory === 'all'
        ? allProjects
        : allProjects.filter(p => p.category === activeCategory);

    return (
        <div className="min-h-screen bg-[#071027] text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                        All Projects
                    </h1>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        A complete archive of my engineering, research, and software development work.
                    </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap justify-center gap-3 mb-12">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${activeCategory === cat.id
                                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20'
                                }`}
                        >
                            <span className="mr-1.5">{cat.icon}</span>
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Project count */}
                <p className="text-center text-gray-500 text-sm mb-8">
                    Showing {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
                </p>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredProjects.map((project) => (
                        <div key={project.id} className="bg-[#0a1628] rounded-2xl border border-white/5 overflow-hidden hover:border-blue-500/30 transition-all duration-300 group hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1">
                            {/* Card Header — Screenshot or Gradient */}
                            <div className="h-48 relative overflow-hidden">
                                {project.coverImage ? (
                                    <>
                                        <img
                                            src={project.coverImage}
                                            alt={project.title}
                                            className="w-full h-full object-cover object-top transform group-hover:scale-105 transition-transform duration-500"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />
                                        {/* Gradient fallback */}
                                        <div
                                            className={`w-full h-full bg-gradient-to-br ${project.gradient} items-center justify-center text-6xl`}
                                            style={{ display: 'none' }}
                                        >
                                            {project.thumbnail}
                                        </div>
                                    </>
                                ) : (
                                    <div className={`w-full h-full bg-gradient-to-br ${project.gradient} flex items-center justify-center`}>
                                        <div className="text-6xl transform group-hover:scale-110 transition-transform duration-500">
                                            {project.thumbnail}
                                        </div>
                                    </div>
                                )}
                                {/* Subtle overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628]/60 via-transparent to-transparent"></div>

                                {/* Category badge */}
                                <div className="absolute top-3 left-3">
                                    <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-xs text-white/80 border border-white/10">
                                        {categories.find(c => c.id === project.category)?.icon} {categories.find(c => c.id === project.category)?.label}
                                    </span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2 text-white group-hover:text-blue-400 transition-colors">
                                    {project.title}
                                </h3>
                                <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                                    {project.description}
                                </p>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {project.technologies.map(tech => (
                                        <span key={tech} className="px-2 py-1 bg-white/5 rounded text-xs text-blue-300 border border-white/5">
                                            {tech}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex gap-4">
                                    {project.projectUrl !== '#' && (
                                        <a
                                            href={project.projectUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 py-2.5 text-center bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                            View Live
                                        </a>
                                    )}
                                    {project.githubUrl !== '#' && (
                                        <a
                                            href={project.githubUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 py-2.5 text-center bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                            </svg>
                                            GitHub
                                        </a>
                                    )}
                                    {project.projectUrl === '#' && project.githubUrl === '#' && (
                                        <span className="flex-1 py-2.5 text-center bg-white/5 text-gray-500 rounded-lg text-sm font-semibold italic">
                                            🔬 Manuscript in Preparation
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Back to Home */}
                <div className="text-center mt-16">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
            </main>
        </div>
    );
}

export async function getServerSideProps() {
    return { props: {} }
}
