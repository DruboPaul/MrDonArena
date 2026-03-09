import React, { useState, useEffect } from 'react';
import {
    Layout,
    Plus,
    Search,
    Filter,
    ArrowUpRight,
    Github,
    ExternalLink,
    Clock,
    Calendar,
    CheckCircle2,
    Trash2,
    ChevronDown,
    ChevronUp,
    MoreVertical,
    Code,
    Cpu,
    Target
} from 'lucide-react';
import { Project, ProjectCreate, ProjectService } from '../services/projectService';

const STATUS_OPTIONS = ['Not Started', 'In Progress', 'Testing', 'Completed', 'Paused'];
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];

export default function ProjectsBoard() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('');

    // Form state
    const [newProject, setNewProject] = useState<ProjectCreate>({
        title: '',
        description: '',
        tech_stack: '',
        github_link: '',
        live_link: '',
        status: 'In Progress',
        priority: 'Medium',
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const data = await ProjectService.getAll();
            setProjects(data);
        } catch (error) {
            console.error("Failed to fetch projects", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await ProjectService.create(newProject);
            setShowForm(false);
            setNewProject({
                title: '',
                description: '',
                tech_stack: '',
                github_link: '',
                live_link: '',
                status: 'In Progress',
                priority: 'Medium',
            });
            fetchProjects();
        } catch (error) {
            console.error("Failed to create project", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this project?")) return;
        try {
            await ProjectService.delete(id);
            setProjects(projects.filter(p => p.id !== id));
        } catch (error) {
            console.error("Failed to delete project", error);
        }
    };

    const handleUpdate = async (id: number, updates: Partial<ProjectCreate>) => {
        try {
            const updated = await ProjectService.update(id, updates);
            setProjects(projects.map(p => p.id === id ? updated : p));
        } catch (error) {
            console.error("Failed to update project", error);
        }
    };

    const filteredProjects = projects.filter(p =>
        p.title.toLowerCase().includes(filter.toLowerCase()) ||
        p.tech_stack?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black tracking-tight mb-1">Development Projects</h2>
                    <p className="text-sm text-muted-foreground">Manage your technical portfolio and contributions</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all w-fit"
                >
                    <Plus className="w-5 h-5" /> New Project
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search projects or tech stack..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-sm focus:ring-2 focus:ring-zinc-500 outline-none transition-all"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
                    <form onSubmit={handleCreateProject} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Project Title</label>
                                <input required className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    placeholder="e.g. AI Career Manager" value={newProject.title} onChange={e => setNewProject({ ...newProject, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Tech Stack</label>
                                <input className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    placeholder="e.g. Next.js, FastAPI, PostgreSQL" value={newProject.tech_stack} onChange={e => setNewProject({ ...newProject, tech_stack: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Description</label>
                            <textarea className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none min-h-[80px]"
                                placeholder="What is this project about?" value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">GitHub Link</label>
                                <input className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    placeholder="https://github.com/..." value={newProject.github_link} onChange={e => setNewProject({ ...newProject, github_link: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Live Demo</label>
                                <input className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    placeholder="https://..." value={newProject.live_link} onChange={e => setNewProject({ ...newProject, live_link: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Status</label>
                                <select className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    value={newProject.status} onChange={e => setNewProject({ ...newProject, status: e.target.value })}>
                                    {STATUS_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Priority</label>
                                <select className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-zinc-500 outline-none"
                                    value={newProject.priority} onChange={e => setNewProject({ ...newProject, priority: e.target.value })}>
                                    {PRIORITY_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 text-sm font-bold text-muted-foreground">Cancel</button>
                            <button type="submit" className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-2 rounded-xl font-bold text-sm">Create Project</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects.map((project) => (
                    <div key={project.id} className="group bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all flex flex-col h-full shadow-sm hover:shadow-md">
                        <div className="flex justify-between items-start mb-3">
                            <div className="bg-zinc-100 dark:bg-zinc-800 p-2.5 rounded-xl">
                                <Cpu className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleDelete(project.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-md">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2 flex-1">
                            <h3 className="font-bold text-lg leading-tight">{project.title}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">{project.description}</p>

                            <div className="flex flex-wrap gap-1.5 pt-2">
                                {project.tech_stack?.split(',').map((tech, i) => (
                                    <span key={i} className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-500">
                                        {tech.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="pt-5 mt-auto space-y-3">
                            <div className="flex items-center justify-between text-[10px] font-bold">
                                <div className="flex items-center gap-1.5">
                                    <div className={`w-2 h-2 rounded-full ${project.status === 'Completed' ? 'bg-green-500' :
                                            project.status === 'In Progress' ? 'bg-blue-500' : 'bg-zinc-400'
                                        }`} />
                                    <span className="uppercase tracking-widest text-zinc-400">{project.status}</span>
                                </div>
                                <select
                                    className="bg-transparent border-0 p-0 text-[10px] font-bold uppercase tracking-widest text-zinc-400 cursor-pointer focus:ring-0"
                                    value={project.priority}
                                    onChange={(e) => handleUpdate(project.id, { priority: e.target.value })}
                                >
                                    {PRIORITY_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                                </select>
                            </div>

                            <div className="flex items-center gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                                {project.github_link && (
                                    <a href={project.github_link} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-zinc-900 text-white text-xs font-bold hover:bg-black transition-all">
                                        <Github className="w-3.5 h-3.5" /> Code
                                    </a>
                                )}
                                {project.live_link && (
                                    <a href={project.live_link} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
                                        <ExternalLink className="w-3.5 h-3.5" /> Demo
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {projects.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-muted-foreground">
                    <Target className="w-12 h-12 mb-4 opacity-20" />
                    <p className="font-medium">No projects tracked yet. Build something amazing!</p>
                </div>
            )}
        </div>
    );
}
