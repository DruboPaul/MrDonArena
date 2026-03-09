from fastapi import APIRouter
from app.api.api_v1.endpoints import (
    universities, 
    professors, 
    jobs, 
    notes, 
    search, 
    applications,
    login,
    admin,
    tracks,
    batches,
    sharing,
    tokens,
    notifications,
    coupons,
    admin_phd,
    user_explorer,
    admin_job,
    user_job_explorer,
    documents,
    supervisors,
    dashboard_stats,
    opportunities,
    moderation,
    message_templates,
    drafts,
    projects,
    saved_links,
    global_documents,
    application_professors,
    document_links,
)

api_router = APIRouter()
api_router.include_router(universities.router, prefix="/universities", tags=["universities"])
api_router.include_router(professors.router, prefix="/professors", tags=["professors"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
api_router.include_router(notes.router, prefix="/notes", tags=["notes"])
api_router.include_router(batches.router, prefix="/batches", tags=["batches"]) # Added batches router
api_router.include_router(search.router, prefix="/search", tags=["search"])
api_router.include_router(applications.router, prefix="/applications", tags=["applications"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(tracks.router, prefix="/tracks", tags=["tracks"])
api_router.include_router(sharing.router, prefix="/sharing", tags=["sharing"])
api_router.include_router(tokens.router, prefix="/tokens", tags=["tokens"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"]) # Added notifications router
api_router.include_router(coupons.router, prefix="/coupons", tags=["coupons"])
api_router.include_router(admin_phd.router, prefix="/admin/phd", tags=["admin_phd"])
api_router.include_router(user_explorer.router, prefix="/explorer", tags=["explorer"])
api_router.include_router(admin_job.router, prefix="/admin/job", tags=["admin_job"])
api_router.include_router(user_job_explorer.router, prefix="/job-explorer", tags=["job_explorer"])
api_router.include_router(documents.router, prefix="/documents", tags=["documents"])
api_router.include_router(supervisors.router, prefix="/supervisors", tags=["supervisors"])
api_router.include_router(dashboard_stats.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(opportunities.router, prefix="/opportunities", tags=["opportunities"])
api_router.include_router(moderation.router, prefix="/moderation", tags=["moderation"])
api_router.include_router(message_templates.router, prefix="/message-templates", tags=["message_templates"])
api_router.include_router(drafts.router, prefix="/drafts", tags=["drafts"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(saved_links.router, prefix="/saved-links", tags=["saved_links"])
api_router.include_router(global_documents.router, prefix="/global-documents", tags=["global_documents"])
api_router.include_router(application_professors.router, prefix="/professors-led", tags=["application_professors"])
api_router.include_router(document_links.router, prefix="/document-links", tags=["document_links"])
api_router.include_router(login.router, tags=["auth"])
