import api from '../lib/api';

export interface HRContact {
    id: number;
    name: string;
    role?: string;
    company?: string;
    email?: string;
    linkedin_url?: string;
    notes?: string;
    user_id: number;
}

export interface HRContactCreate {
    name: string;
    role?: string;
    company?: string;
    email?: string;
    linkedin_url?: string;
    notes?: string;
}

export interface JobApplication {
    id: number;
    title: string;
    organization: string;
    job_type: string;
    country: string;
    status: string;
    deadline?: string;
    apply_date?: string;
    interview_date?: string;
    url?: string;
    source_link?: string;
    application_link?: string;
    company_linkedin?: string;
    requirements?: string;
    notes?: string;
    cv_link?: string;
    cover_letter_draft?: string;
    email_draft?: string;
    referral_draft?: string;
    sop_draft?: string;
    hr_contact_id?: number;
    custom_data?: Record<string, any>;
    reminders_enabled: boolean;
    reminder_days?: string;
    created_at: string;
    updated_at: string;
}

export interface JobApplicationCreate {
    title: string;
    organization: string;
    job_type: string;
    country: string;
    status?: string;
    deadline?: string;
    apply_date?: string;
    interview_date?: string;
    url?: string;
    source_link?: string;
    application_link?: string;
    company_linkedin?: string;
    requirements?: string;
    notes?: string;
    cv_link?: string;
    cover_letter_draft?: string;
    email_draft?: string;
    referral_draft?: string;
    sop_draft?: string;
    hr_contact_id?: number;
    custom_data?: Record<string, any>;
    reminders_enabled?: boolean;
    reminder_days?: string;
}

export const JobService = {
    // Jobs
    getAllJobs: async () => {
        const response = await api.get<JobApplication[]>('jobs/');
        return response.data;
    },
    createJob: async (data: JobApplicationCreate) => {
        const response = await api.post<JobApplication>('jobs/', data);
        return response.data;
    },
    updateJob: async (id: number, data: Partial<JobApplicationCreate>) => {
        const response = await api.patch<JobApplication>(`jobs/${id}`, data);
        return response.data;
    },
    deleteJob: async (id: number) => {
        const response = await api.delete<JobApplication>(`jobs/${id}`);
        return response.data;
    },

    // HR Contacts
    getAllHR: async () => {
        const response = await api.get<HRContact[]>('jobs/hr/');
        return response.data;
    },
    getAllHRContacts: async () => JobService.getAllHR(),
    createHR: async (data: HRContactCreate) => {
        const response = await api.post<HRContact>('jobs/hr/', data);
        return response.data;
    },
    updateHR: async (id: number, data: Partial<HRContactCreate>) => {
        const response = await api.patch<HRContact>(`jobs/hr/${id}`, data);
        return response.data;
    },
    deleteHR: async (id: number) => {
        const response = await api.delete<HRContact>(`jobs/hr/${id}`);
        return response.data;
    }
};
