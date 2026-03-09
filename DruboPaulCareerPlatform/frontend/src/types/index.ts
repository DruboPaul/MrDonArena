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
    reminders_enabled?: boolean;
    reminder_days?: string;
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
    reminders_enabled?: boolean;
    reminder_days?: string;
    professors?: ProfessorCreate[];
}

export interface Professor {
    id: number;
    name: string;
    email?: string;
    university?: string;
    research_area?: string;
    research_interests?: string;
    lab_website?: string;
    website?: string;
    project_topic?: string;
    status: string; // Maps to response_sentiment
    apply_date?: string;
    university_id?: number;
    custom_data?: Record<string, any>;
}

export interface ProfessorCreate {
    name: string;
    email?: string;
    university?: string;
    research_area?: string;
    research_interests?: string;
    lab_website?: string;
    website?: string;
    project_topic?: string;
    status?: string;
    apply_date?: string;
    university_id?: number;
    custom_data?: Record<string, any>;
}

export interface HRContact {
    id: number;
    name: string;
    company: string;
    email?: string;
    linkedin_url?: string;
    notes?: string;
    created_at?: string;
    updated_at?: string;
}

export interface HRContactCreate {
    name: string;
    company: string;
    email?: string;
    linkedin_url?: string;
    notes?: string;
}

export interface JobApplication {
    id: number;
    company_name: string;
    job_position: string;
    job_type?: string;
    country?: string;
    status: string;
    application_date?: string;
    interview_date?: string;
    company_website?: string;
    source_link?: string;
    application_link?: string;
    company_linkedin?: string;
    job_description?: string;
    cv_link?: string;
    cover_letter_draft?: string;
    email_draft?: string;
    referral_draft?: string;
    sop_draft?: string;
    hr_contact_id?: number | null;
    hr_contact?: HRContact | null;
    reminders_enabled?: boolean;
    reminder_days?: string;
    created_at?: string;
    updated_at?: string;
}

export interface JobApplicationCreate {
    company_name: string;
    job_position: string;
    job_type?: string;
    country?: string;
    status?: string;
    application_date?: string;
    interview_date?: string;
    company_website?: string;
    source_link?: string;
    application_link?: string;
    company_linkedin?: string;
    job_description?: string;
    cv_link?: string;
    cover_letter_draft?: string;
    email_draft?: string;
    referral_draft?: string;
    sop_draft?: string;
    hr_contact_id?: number | null;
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
    jobs: JobApplication[];
    notes: Note[];
    professors: Professor[];
}
