import api from '../lib/api';
import { Note, NoteCreate, SearchResult } from '../types';

export const NoteService = {
    getAll: async () => {
        const response = await api.get<Note[]>('notes/');
        return response.data;
    },
    create: async (data: NoteCreate) => {
        const response = await api.post<Note>('notes/', data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete<Note>(`notes/${id}`);
        return response.data;
    }
};

export const SearchService = {
    search: async (query: string) => {
        const response = await api.get<SearchResult>(`search/?q=${query}`);
        return response.data;
    }
};
