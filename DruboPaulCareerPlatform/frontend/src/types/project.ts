export interface Project {
    id: number;
    title: string;
    description?: string;
    tech_stack?: string;
    github_url?: string;
    live_url?: string;
    document_url?: string;
    image_url?: string;
    status: string;
    created_at: string;
    updated_at: string;

    // Advanced Fields
    start_date?: string;
    end_date?: string;
    research_paper_title?: string;
    objectives?: string;
    methodology?: string;
    test_outcomes?: string;
    results?: string;
    deployment_url?: string;
    publication_link?: string;
    team_members?: string;
    notes?: string;
}

export interface ProjectCreate {
    title: string;
    description?: string;
    tech_stack?: string;
    github_url?: string;
    live_url?: string;
    document_url?: string;
    image_url?: string;
    status: string;

    start_date?: string;
    end_date?: string;
    research_paper_title?: string;
    objectives?: string;
    methodology?: string;
    test_outcomes?: string;
    results?: string;
    deployment_url?: string;
    publication_link?: string;
    team_members?: string;
    notes?: string;
}
