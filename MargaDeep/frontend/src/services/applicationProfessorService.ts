import api from '../lib/api';

export interface ApplicationProfessor {
    id: number;
    application_id: number;
    name: string;
    email?: string;
    linkedin_url?: string;
    research_interest?: string;
    note?: string;
    sort_order: number;
    created_at: string;
}

export interface ApplicationProfessorCreate {
    name: string;
    email?: string;
    linkedin_url?: string;
    research_interest?: string;
    note?: string;
    sort_order?: number;
}

export interface ApplicationProfessorUpdate {
    name?: string;
    email?: string;
    linkedin_url?: string;
    research_interest?: string;
    note?: string;
    sort_order?: number;
}

export const ApplicationProfessorService = {
    getAll: async (applicationId: number) => {
        const response = await api.get<ApplicationProfessor[]>(`professors-led/${applicationId}/professors`);
        return response.data;
    },
    create: async (applicationId: number, data: ApplicationProfessorCreate) => {
        const response = await api.post<ApplicationProfessor>(`professors-led/${applicationId}/professors`, data);
        return response.data;
    },
    update: async (applicationId: number, professorId: number, data: Partial<ApplicationProfessorCreate>) => {
        const response = await api.patch<ApplicationProfessor>(`professors-led/${applicationId}/professors/${professorId}`, data);
        return response.data;
    },
    get: async (applicationId: number, professorId: number) => {
        const response = await api.get<ApplicationProfessor>(`professors-led/${applicationId}/professors/${professorId}`);
        return response.data;
    },
    delete: async (applicationId: number, professorId: number) => {
        const response = await api.delete(`professors-led/${applicationId}/professors/${professorId}`);
        return response.data;
    },
};
