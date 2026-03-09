import api from '@/lib/api';
import { DocumentLink, DocumentLinkCreate } from '../types/documentLink';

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
