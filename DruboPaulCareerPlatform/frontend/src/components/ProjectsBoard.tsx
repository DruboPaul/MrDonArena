'use client';

import React, { useEffect, useState } from 'react';
import { Project } from '@/types/project';
import { ProjectService } from '@/services/projectService';
import { Plus, Folder, Github, ExternalLink, Trash, Edit2, Code2, Link as LinkIcon, Calendar } from 'lucide-react';

const STATUS_OPTIONS = ['Planning', 'In Progress', 'Completed'];

function ProjectCard({ project, onDelete, onUpdate }: { project: Project, onDelete: (id: number) => void, onUpdate: (p: Project) => void }) {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(project.title);
    const [description, setDescription] = useState(project.description || '');
    const [techStack, setTechStack] = useState(project.tech_stack || '');
    const [githubUrl, setGithubUrl] = useState(project.github_url || '');
    const [liveUrl, setLiveUrl] = useState(project.live_url || '');
    const [documentUrl, setDocumentUrl] = useState(project.document_url || '');
    const [status, setStatus] = useState(project.status);

    // New Advanced Fields State
    const [startDate, setStartDate] = useState(project.start_date || '');
    const [endDate, setEndDate] = useState(project.end_date || '');
    const [researchPaperTitle, setResearchPaperTitle] = useState(project.research_paper_title || '');
    const [objectives, setObjectives] = useState(project.objectives || '');
    const [methodology, setMethodology] = useState(project.methodology || '');
    const [testOutcomes, setTestOutcomes] = useState(project.test_outcomes || '');
    const [results, setResults] = useState(project.results || '');
    const [deploymentUrl, setDeploymentUrl] = useState(project.deployment_url || '');
    const [publicationLink, setPublicationLink] = useState(project.publication_link || '');
    const [teamMembers, setTeamMembers] = useState(project.team_members || '');
    const [notes, setNotes] = useState(project.notes || '');

    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'research' | 'results' | 'notes'>('overview');

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updated = await ProjectService.update(project.id, {
                title, description, tech_stack: techStack, github_url: githubUrl, live_url: liveUrl, document_url: documentUrl, status,
                start_date: startDate, end_date: endDate, research_paper_title: researchPaperTitle, objectives, methodology, test_outcomes: testOutcomes,
                results, deployment_url: deploymentUrl, publication_link: publicationLink, team_members: teamMembers, notes
            });
            onUpdate(updated);
            setIsEditing(false);
        } catch (e) { console.error(e); }
        setIsSaving(false);
    };

    const handleStatusChange = async (newStatus: string) => {
        setStatus(newStatus);
        try {
            const updated = await ProjectService.update(project.id, { status: newStatus });
            onUpdate(updated);
        } catch (e) {
            console.error(e);
            setStatus(project.status);
        }
    };

    return (
        <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm hover:border-blue-500/30 transition-all flex flex-col h-full group">
            {/* Header Content */}
            <div className="p-5 flex-1 flex flex-col relative">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
                        <Folder className="w-6 h-6" />
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setIsEditing(!isEditing)} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-lg transition-all">
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDelete(project.id)} className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                            <Trash className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {isEditing ? (
                    <div className="flex-1 flex flex-col">
                        {/* Tabs Header */}
                        <div className="flex gap-1 border-b border-[var(--border-color)] mb-4 pb-2 overflow-x-auto hide-scrollbar">
                            {(['overview', 'research', 'results', 'notes'] as const).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setActiveTab(t)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all capitalize whitespace-nowrap
                                        ${activeTab === t ? 'bg-blue-500/10 text-blue-500' : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="flex-1 overflow-y-auto pr-2 space-y-3 pb-4 max-h-[400px]">
                            {activeTab === 'overview' && (
                                <div className="space-y-3">
                                    <input value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] font-bold" placeholder="Project Title *" />
                                    <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[80px] resize-none" placeholder="Short Summary / Abstract..." />
                                    <input value={techStack} onChange={e => setTechStack(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="Tech Stack (e.g. React, Python, Tensor)" />
                                    <input value={teamMembers} onChange={e => setTeamMembers(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="Team Members (Comma separated)" />
                                    <div className="flex gap-2">
                                        <input value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="Start Date" className="flex-1 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" />
                                        <input value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="End Date" className="flex-1 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" />
                                    </div>
                                    <input value={githubUrl} onChange={e => setGithubUrl(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="GitHub Repository URL" />
                                </div>
                            )}

                            {activeTab === 'research' && (
                                <div className="space-y-3">
                                    <input value={researchPaperTitle} onChange={e => setResearchPaperTitle(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] font-bold" placeholder="Research Paper Title (If applicable)" />
                                    <input value={publicationLink} onChange={e => setPublicationLink(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="Publication DOIs / URL" />
                                    <textarea value={objectives} onChange={e => setObjectives(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[100px] resize-none" placeholder="Research Objectives & Goals..." />
                                    <textarea value={methodology} onChange={e => setMethodology(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[100px] resize-none" placeholder="Methodology / Architecture / Approach..." />
                                </div>
                            )}

                            {activeTab === 'results' && (
                                <div className="space-y-3">
                                    <textarea value={testOutcomes} onChange={e => setTestOutcomes(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[100px] resize-none font-mono text-xs" placeholder="Test 1: Accuracy 95%\nTest 2: Validation 89%\n..." />
                                    <textarea value={results} onChange={e => setResults(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[100px] resize-none" placeholder="Final Results & Conclusion..." />
                                    <input value={liveUrl} onChange={e => setLiveUrl(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="Live Demo URL" />
                                    <input value={deploymentUrl} onChange={e => setDeploymentUrl(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="Deployment Info / URL" />
                                    <input value={documentUrl} onChange={e => setDocumentUrl(e.target.value)} className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]" placeholder="External Document URL" />
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="space-y-3 h-full">
                                    <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full h-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] min-h-[250px] resize-none" placeholder="General scratchpad, ideas, bugs, or upcoming features..." />
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-[var(--border-color)]">
                            <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Cancel</button>
                            <button onClick={handleSave} disabled={isSaving} className="px-5 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] rounded-lg font-bold transition-colors shadow-lg">{isSaving ? 'Saving' : 'Save all tabs'}</button>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col">
                        <div className="flex gap-2 mb-2 items-center flex-wrap">
                            <h3 className="text-xl font-bold text-[var(--text-primary)] line-clamp-2">{project.title}</h3>
                            {project.research_paper_title && <span className="bg-indigo-500/10 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full border border-indigo-500/20 font-bold uppercase tracking-wider shrink-0">Research Paper</span>}
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-3 leading-relaxed flex-1">
                            {project.description || <span className="italic opacity-50">No description provided. Click edit to add details.</span>}
                        </p>

                        {(project.team_members || project.start_date || project.end_date) && (
                            <div className="text-xs text-[var(--text-secondary)] mt-2 mb-4 space-y-1 bg-[var(--bg-tertiary)] p-3 rounded-lg border border-[var(--border-color)]/50">
                                {project.team_members && <div className="flex gap-2"><strong className="w-16">Team:</strong> <span className="truncate">{project.team_members}</span></div>}
                                {(project.start_date || project.end_date) && <div className="flex gap-2"><strong className="w-16">Timeline:</strong> <span>{project.start_date || '?'} - {project.end_date || 'Present'}</span></div>}
                            </div>
                        )}

                        {project.tech_stack && (
                            <div className="mt-auto mb-4">
                                <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 mb-2"><Code2 className="w-3 h-3" /> Tech Stack</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {project.tech_stack.split(',').map(tech => tech.trim()).filter(Boolean).map((tech, i) => (
                                        <span key={i} className="px-2 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-[10px] rounded border border-[var(--border-color)] font-mono">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2 mt-auto pt-2">
                            {project.github_url && (
                                <a href={project.github_url} target="_blank" className="p-1.5 bg-[var(--bg-tertiary)] hover:bg-zinc-700 text-[var(--text-secondary)] rounded-lg transition-colors border border-[var(--border-color)]" title="GitHub Repository">
                                    <Github className="w-4 h-4" />
                                </a>
                            )}
                            {project.live_url && (
                                <a href={project.live_url} target="_blank" className="p-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors border border-blue-500/20" title="Live Demo">
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            )}
                            {project.document_url && (
                                <a href={project.document_url} target="_blank" className="p-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-colors border border-purple-500/20" title="Project Document / Report">
                                    <LinkIcon className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[var(--border-color)] bg-[var(--card-bg)] flex justify-between items-center">
                <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(project.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                </div>

                <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className={`text-xs font-bold bg-transparent border-none appearance-none cursor-pointer outline-none text-right focus:ring-0
                        ${status === 'Planning' ? 'text-[var(--text-secondary)]' :
                            status === 'In Progress' ? 'text-blue-400' :
                                status === 'Completed' ? 'text-emerald-400' : 'text-[var(--text-secondary)]'}`}
                >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s} className="bg-[var(--card-bg)] text-[var(--text-primary)]">{s}</option>)}
                </select>
            </div>
        </div>
    );
}

export function ProjectsBoard() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // New Form General
    const [title, setTitle] = useState('');
    const [techStack, setTechStack] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [liveUrl, setLiveUrl] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [documentUrl, setDocumentUrl] = useState('');
    const [description, setDescription] = useState('');

    // New Form Advanced Research
    const [researchPaperTitle, setResearchPaperTitle] = useState('');
    const [objectives, setObjectives] = useState('');
    const [methodology, setMethodology] = useState('');
    const [testOutcomes, setTestOutcomes] = useState('');
    const [results, setResults] = useState('');
    const [deploymentUrl, setDeploymentUrl] = useState('');
    const [publicationLink, setPublicationLink] = useState('');
    const [teamMembers, setTeamMembers] = useState('');

    const [formTab, setFormTab] = useState<'general' | 'research'>('general');

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const data = await ProjectService.getAll();
                setProjects(data);
            } catch (error) {
                console.error('Failed to fetch projects', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const created = await ProjectService.create({
                title,
                description,
                tech_stack: techStack,
                start_date: startDate,
                end_date: endDate,
                live_url: liveUrl,
                github_url: githubUrl,
                document_url: documentUrl,
                research_paper_title: researchPaperTitle,
                objectives,
                methodology,
                test_outcomes: testOutcomes,
                results,
                deployment_url: deploymentUrl,
                publication_link: publicationLink,
                team_members: teamMembers,
                status: 'Planning'
            });
            setProjects([created, ...projects]);
            setShowForm(false);

            // Reset state
            setTitle(''); setTechStack(''); setStartDate(''); setEndDate('');
            setLiveUrl(''); setGithubUrl(''); setDocumentUrl(''); setDescription('');
            setResearchPaperTitle(''); setObjectives(''); setMethodology(''); setTestOutcomes('');
            setResults(''); setDeploymentUrl(''); setPublicationLink(''); setTeamMembers('');
            setFormTab('general');
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this project?')) {
            await ProjectService.delete(id);
            setProjects(projects.filter(p => p.id !== id));
        }
    };

    const handleUpdate = (updated: Project) => {
        setProjects(projects.map(p => p.id === updated.id ? updated : p));
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-[var(--card-bg)] text-[var(--text-primary)]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="bg-[var(--card-bg)] text-[var(--text-primary)] rounded-[2rem] p-6 lg:p-10 border border-[var(--border-color)] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="flex justify-between items-end mb-10 pb-6 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight mb-2 flex items-center gap-3">
                            <Folder className="w-8 h-8 text-blue-500" /> My Projects
                        </h1>
                        <p className="text-[var(--text-secondary)] max-w-xl">
                            Showcase your technical projects, research, and open-source contributions. Start building your digital portfolio.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        {showForm ? 'Cancel' : 'New Project'}
                    </button>
                </div>

                {/* Create Form */}
                {showForm && (
                    <div className="bg-[var(--bg-secondary)] border border-blue-500/30 p-6 rounded-2xl shadow-xl mb-8 animate-in fade-in">
                        <div className="flex items-center gap-3 mb-4 border-b border-[var(--border-color)] pb-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 shrink-0">
                                <Folder className="w-5 h-5" />
                            </div>
                            <h2 className="text-xl font-bold text-[var(--text-primary)]">New Project</h2>
                        </div>

                        <div className="flex gap-2 mb-6 border-b border-[var(--border-color)] pb-2">
                            <button onClick={() => setFormTab('general')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${formTab === 'general' ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]'}`}>
                                1. General Info
                            </button>
                            <button onClick={() => setFormTab('research')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 ${formTab === 'research' ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]'}`}>
                                2. Research & Academic Data
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="flex flex-col gap-4">
                            {formTab === 'general' ? (
                                <div className="flex flex-wrap gap-4 items-end animate-in fade-in">
                                    <div className="flex-1 min-w-[300px] space-y-2">
                                        <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Project Title *</label>
                                        <input required autoFocus placeholder="e.g. DroughtLens API" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={title} onChange={e => setTitle(e.target.value)} />
                                    </div>
                                    <div className="flex-1 min-w-[200px] space-y-2">
                                        <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Tech Stack</label>
                                        <input placeholder="e.g. Python, React, PyTorch" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={techStack} onChange={e => setTechStack(e.target.value)} />
                                    </div>

                                    <div className="w-full flex gap-4 flex-wrap">
                                        <div className="flex-1 min-w-[150px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Start Date</label>
                                            <input placeholder="MM/YYYY" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={startDate} onChange={e => setStartDate(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[150px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">End Date</label>
                                            <input placeholder="MM/YYYY or Present" className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={endDate} onChange={e => setEndDate(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[200px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Team Members</label>
                                            <input placeholder="Comma separated names..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={teamMembers} onChange={e => setTeamMembers(e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="w-full flex gap-4 flex-wrap">
                                        <div className="flex-1 min-w-[200px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">GitHub / Code URL</label>
                                            <input placeholder="https://github.com/..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={githubUrl} onChange={e => setGithubUrl(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[200px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Live Demo / Deployment</label>
                                            <input placeholder="https://..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={liveUrl} onChange={e => setLiveUrl(e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="w-full space-y-2">
                                        <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Abstract / Summary</label>
                                        <textarea placeholder="A quick overview of this project..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                                            value={description} onChange={e => setDescription(e.target.value)} />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4 animate-in fade-in">
                                    <div className="w-full flex gap-4 flex-wrap">
                                        <div className="flex-1 min-w-[250px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Research Paper Title</label>
                                            <input placeholder="Title..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={researchPaperTitle} onChange={e => setResearchPaperTitle(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[200px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Publication DOI / Link</label>
                                            <input placeholder="https://doi.org/..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={publicationLink} onChange={e => setPublicationLink(e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="w-full flex gap-4 flex-wrap">
                                        <div className="flex-1 min-w-[250px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Research Objectives</label>
                                            <textarea placeholder="Outline goals..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                                                value={objectives} onChange={e => setObjectives(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[250px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Methodology / Protocol</label>
                                            <textarea placeholder="Describe how you built or tested it..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                                                value={methodology} onChange={e => setMethodology(e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="w-full flex gap-4 flex-wrap">
                                        <div className="flex-1 min-w-[250px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Test Outcomes (Test 1, Test 2...)</label>
                                            <textarea placeholder="Test 1: Accuracy 95%\nTest 2: Validation 80%..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] font-mono text-xs whitespace-pre-wrap"
                                                value={testOutcomes} onChange={e => setTestOutcomes(e.target.value)} />
                                        </div>
                                        <div className="flex-1 min-w-[250px] space-y-2">
                                            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Final Results & Conclusion</label>
                                            <textarea placeholder="Summarize findings..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                                                value={results} onChange={e => setResults(e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-[200px] space-y-2">
                                        <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest px-1">Secondary Document URL</label>
                                        <input placeholder="https://..." className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={documentUrl} onChange={e => setDocumentUrl(e.target.value)} />
                                    </div>
                                </div>
                            )}

                            <div className="w-full flex justify-end mt-4 pt-4 border-t border-[var(--border-color)]">
                                {formTab === 'general' ? (
                                    <button type="button" onClick={() => setFormTab('research')} className="bg-[var(--bg-tertiary)] hover:bg-[var(--hover-bg)] text-[var(--text-primary)] border border-[var(--border-color)] px-6 py-3 rounded-xl font-bold h-[46px] transition-all cursor-pointer">
                                        Next Menu: Academic Data →
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => setFormTab('general')} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-3 rounded-xl font-bold transition-all cursor-pointer">
                                            ← Back
                                        </button>
                                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-[var(--text-primary)] px-8 py-3 rounded-xl font-bold h-[46px] transition-all">
                                            Create Portfolio Project
                                        </button>
                                    </div>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                {/* Grid Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {projects.map(project => (
                        <ProjectCard key={project.id} project={project} onDelete={handleDelete} onUpdate={handleUpdate} />
                    ))}
                </div>

                {/* Empty State */}
                {projects.length === 0 && !loading && !showForm && (
                    <div className="flex flex-col items-center justify-center py-32 border border-dashed border-[var(--border-color)] rounded-3xl text-[var(--text-secondary)] bg-[var(--bg-secondary)]/30">
                        <Code2 className="w-16 h-16 mb-6 opacity-20" />
                        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No projects yet</h3>
                        <p className="max-w-sm text-center">Your portfolio is empty. Add a new project to start tracking your development history.</p>
                        <button onClick={() => setShowForm(true)} className="mt-6 text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1">
                            <Plus className="w-4 h-4" /> Add your first project
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

