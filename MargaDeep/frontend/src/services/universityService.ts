import api from '../lib/api';
import { University, UniversityCreate, Professor, ProfessorCreate, Job, JobCreate, Note, NoteCreate, SearchResult } from '../types';

export const UniversityService = {
    getAll: async () => {
        const response = await api.get<University[]>('universities/');
        return response.data;
    },
    get: async (id: number) => {
        const response = await api.get<University>(`universities/${id}`);
        return response.data;
    },
    create: async (data: UniversityCreate) => {
        const response = await api.post<University>('universities/', data);
        return response.data;
    },
    update: async (id: number, data: Partial<UniversityCreate>) => {
        const response = await api.patch<University>(`universities/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete<University>(`universities/${id}`);
        return response.data;
    },
};

export const ProfessorService = {
    getAll: async (universityId?: number) => {
        const url = universityId ? `professors/?university_id=${universityId}` : 'professors/';
        const response = await api.get<Professor[]>(url);
        return response.data;
    },
    get: async (id: number) => {
        const response = await api.get<Professor>(`professors/${id}`);
        return response.data;
    },
    create: async (data: ProfessorCreate) => {
        const response = await api.post<Professor>('professors/', data);
        return response.data;
    },
    update: async (id: number, data: Partial<ProfessorCreate>) => {
        const response = await api.patch<Professor>(`professors/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete<Professor>(`professors/${id}`);
        return response.data;
    }
};
