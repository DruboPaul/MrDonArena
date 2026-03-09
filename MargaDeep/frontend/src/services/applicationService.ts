import api from '../lib/api';
import { ApplicationProfessor } from './applicationProfessorService';

export interface Application {
    id: number;
    category: string;
    title: string;
    role?: string;
    source_link?: string;
    status: string;
    deadline?: string;
    description?: string;
    priority: string;
    application_type: string;
    supervisor_id?: number;
    country?: string;
    phd_topic?: string;
    email_deadline?: string;
    funding_info?: string;
    funding_amount?: string;
    professor_name?: string;
    application_link?: string;
    sort_order: number;
    sop_draft?: string;
    cover_letter_draft?: string;
    eoi_draft?: string;
    lor_draft?: string;
    reminder_days?: string;
    reminders_enabled?: boolean;
    professors: ApplicationProfessor[];
    created_at: string;
}

export interface ApplicationCreate {
    category: string;
    title: string;
    role?: string;
    source_link?: string;
    status?: string;
    deadline?: string;
    description?: string;
    priority?: string;
    application_type: string;
    supervisor_id?: number;
    country?: string;
    phd_topic?: string;
    email_deadline?: string;
    funding_info?: string;
    funding_amount?: string;
    professor_name?: string;
    application_link?: string;
    sop_draft?: string;
    cover_letter_draft?: string;
    lor_draft?: string;
    sort_order?: number;
    reminders_enabled?: boolean;
    reminder_days?: string;
}

export const ApplicationService = {
    getAll: async (category?: string) => {
        const url = category ? `applications/?category=${category}` : 'applications/';
        const response = await api.get<Application[]>(url);
        return response.data;
    },
    get: async (id: number) => {
        const response = await api.get<Application>(`applications/${id}`);
        return response.data;
    },
    create: async (data: ApplicationCreate) => {
        const response = await api.post<Application>('applications/', data);
        return response.data;
    },
    update: async (id: number, data: Partial<ApplicationCreate>) => {
        const response = await api.put<Application>(`applications/${id}`, data);
        return response.data;
    },
    patch: async (id: number, data: Record<string, any>) => {
        const response = await api.patch<Application>(`applications/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`applications/${id}`);
        return response.data;
    },
    reorder: async (items: { id: number; sort_order: number }[]) => {
        const response = await api.patch('applications/reorder/bulk', items);
        return response.data;
    }
};
