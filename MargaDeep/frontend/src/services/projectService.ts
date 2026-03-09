import api from '../lib/api';

export interface Project {
    id: number;
    title: string;
    description?: string;
    tech_stack?: string;
    github_link?: string;
    live_link?: string;
    status: string;
    priority: string;
    start_date?: string;
    end_date?: string;
    created_at: string;
}

export interface ProjectCreate {
    title: string;
    description?: string;
    tech_stack?: string;
    github_link?: string;
    live_link?: string;
    status?: string;
    priority?: string;
    start_date?: string;
    end_date?: string;
}

export const ProjectService = {
    getAll: async () => {
        const response = await api.get<Project[]>('projects/');
        return response.data;
    },
    create: async (data: ProjectCreate) => {
        const response = await api.post<Project>('projects/', data);
        return response.data;
    },
    update: async (id: number, data: Partial<ProjectCreate>) => {
        const response = await api.patch<Project>(`projects/${id}`, data);
        return response.data;
    },
    get: async (id: number) => {
        const response = await api.get<Project>(`projects/${id}`);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete<Project>(`projects/${id}`);
        return response.data;
    }
};
