import api from '../lib/api';
import { HRContact, HRContactCreate, JobApplication, JobApplicationCreate } from '../types';

export type { HRContact, HRContactCreate, JobApplication, JobApplicationCreate };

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
