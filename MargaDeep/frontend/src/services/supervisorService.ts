import api from '../lib/api';

export interface Supervisor {
    id: number;
    name: string;
    university?: string;
    email?: string;
    email_sent_date?: string;
    response_sentiment: string;
    follow_up_due_date?: string;
    notes?: string;
    research_interests?: string;
    lab_website?: string;
    research_area?: string;
    website?: string;
    linkedin_url?: string;
    reminders_enabled: boolean;
    reminder_days?: string;
}

export interface SupervisorCreate {
    name: string;
    university?: string;
    email?: string;
    email_sent_date?: string;
    response_sentiment?: string;
    follow_up_due_date?: string;
    notes?: string;
    research_interests?: string;
    lab_website?: string;
    research_area?: string;
    website?: string;
    linkedin_url?: string;
    reminders_enabled?: boolean;
    reminder_days?: string;
}

export const SupervisorService = {
    getAll: async () => {
        const response = await api.get<Supervisor[]>('supervisors/');
        return response.data;
    },
    get: async (id: number) => {
        const response = await api.get<Supervisor>(`supervisors/${id}`);
        return response.data;
    },
    create: async (data: SupervisorCreate) => {
        const response = await api.post<Supervisor>('supervisors/', data);
        return response.data;
    },
    update: async (id: number, data: Partial<SupervisorCreate>) => {
        const response = await api.patch<Supervisor>(`supervisors/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete<Supervisor>(`supervisors/${id}`);
        return response.data;
    }
};
