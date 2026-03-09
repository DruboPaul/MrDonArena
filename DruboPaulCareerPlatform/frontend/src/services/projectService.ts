import api from '../lib/api';
import { Project, ProjectCreate } from '../types/project';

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
