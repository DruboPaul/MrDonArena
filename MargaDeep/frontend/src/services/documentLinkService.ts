import api from '@/lib/api';

export interface DocumentLink {
    id: number;
    title: string;
    url: string;
    category?: string;
    notes?: string;
    user_id: number;
    created_at: string;
}

export interface DocumentLinkCreate {
    title: string;
    url: string;
    category?: string;
    notes?: string;
}

export const documentLinkService = {
    getAll: async (): Promise<DocumentLink[]> => {
        const response = await api.get('document-links/');
        return response.data;
    },

    create: async (data: DocumentLinkCreate): Promise<DocumentLink> => {
        const response = await api.post('document-links/', data);
        return response.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`document-links/${id}`);
    }
};
