export interface University {
    id: number;
    name: string;
    ranking?: string;
    country: string;
    website?: string;
    application_deadline?: string;
    application_date?: string;
    status: string;
    requirements?: string;
    notes?: string;
    custom_data?: Record<string, any>;
    professors: Professor[];
}

export interface UniversityCreate {
    name: string;
    ranking?: string;
    country?: string;
    website?: string;
    application_deadline?: string;
    application_date?: string;
    status?: string;
    requirements?: string;
    notes?: string;
    custom_data?: Record<string, any>;
    professors?: ProfessorCreate[];
}

export interface Professor {
    id: number;
    name: string;
    email?: string;
    research_area?: string;
    project_topic?: string;
    status: string;
    apply_date?: string;
    university_id?: number;
    custom_data?: Record<string, any>;
}

export interface ProfessorCreate {
    name: string;
    email?: string;
    research_area?: string;
    project_topic?: string;
    status?: string;
    apply_date?: string;
    university_id?: number;
    custom_data?: Record<string, any>;
}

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
    lor_draft?: string;
    sort_order?: number;
    reminders_enabled?: boolean;
    reminder_days?: string;
}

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

export interface Project {
    id: number;
    title: string;
    description?: string;
    tech_stack?: string;
    github_link?: string;
    live_link?: string;
    status: string;
    priority: string;
    start_date?: string;
    end_date?: string;
    created_at: string;
}

export interface ProjectCreate {
    title: string;
    description?: string;
    tech_stack?: string;
    github_link?: string;
    live_link?: string;
    status?: string;
    priority?: string;
    start_date?: string;
    end_date?: string;
}

export interface Job {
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

export interface JobCreate {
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

export interface Note {
    id: number;
    title: string;
    content: string;
    is_sensitive: boolean;
    tags?: string;
    created_at: string;
    updated_at: string;
}

export interface NoteCreate {
    title: string;
    content: string;
    is_sensitive: boolean;
    tags?: string;
}

export interface SearchResult {
    universities: University[];
    jobs: Job[];
    notes: Note[];
    professors: Professor[];
    applications: Application[];
    projects: Project[];
}
