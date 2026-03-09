export interface DocumentLink {
    id: number;
    title: string;
    url: string;
    category: string;
    notes?: string;
    user_id?: number;
    created_at: string;
    updated_at: string;
}

export interface DocumentLinkCreate {
    title: string;
    url: string;
    category?: string;
    notes?: string;
}
