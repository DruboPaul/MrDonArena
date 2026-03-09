// Admin - Edit Project with authentication
import AdminLayout from '../../../../components/AdminLayout'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import api from '../../../../lib/auth'

export default function EditProject() {
    const router = useRouter()
    const { id } = router.query
    const [project, setProject] = useState(null)
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (id) {
            fetch('/api/proxy/projects/' + id)
                .then(r => r.json())
                .then(setProject)
                .catch(() => setError('Failed to load project'))
        }
    }, [id])

    async function handleSave(e) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            let cover_image_url = project.cover_image_url || project.cover_image;

            // Handle image upload if a new file is selected
            if (file) {
                const presignRes = await api.post('/api/proxy/uploads/presign', {
                    filename: file.name,
                    content_type: file.type
                })
                const { upload_url, public_url } = presignRes.data

                await api.put(upload_url, file, {
                    headers: { 'Content-Type': file.type }
                })
                cover_image_url = public_url;
            }

            const payload = {
                ...project,
                cover_image_url,
                cover_image: cover_image_url // backward compatibility
            };

            await api.put('/api/proxy/projects/' + id, payload)
            alert('Project updated successfully!')
            router.push('/thedondrubo/projects')
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update project')
        } finally {
            setLoading(false)
        }
    }

    if (!project) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="text-white">Loading project...</div>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout>
            <div className="max-w-3xl">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Edit Project</h2>
                    <p className="text-gray-400">Update project details</p>
                </div>

                {/* Form */}
                <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-2xl border border-blue-400/20 p-8">
                    <form onSubmit={handleSave} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                                Project Title *
                            </label>
                            <input
                                id="title"
                                type="text"
                                value={project.title}
                                onChange={(e) => setProject({ ...project, title: e.target.value })}
                                placeholder="Enter project title"
                                required
                                className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                            />
                        </div>

                        {/* Slug */}
                        <div>
                            <label htmlFor="slug" className="block text-sm font-medium text-gray-300 mb-2">
                                Slug
                            </label>
                            <input
                                id="slug"
                                type="text"
                                value={project.slug}
                                onChange={(e) => setProject({ ...project, slug: e.target.value })}
                                placeholder="project-slug"
                                className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                                Description *
                            </label>
                            <textarea
                                id="description"
                                value={project.description}
                                onChange={(e) => setProject({ ...project, description: e.target.value })}
                                placeholder="Describe your project"
                                required
                                rows={4}
                                className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all resize-none"
                            />
                        </div>

                        {/* Project Links */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="projectUrl" className="block text-sm font-medium text-gray-300 mb-2">
                                    Live Link (View Live)
                                </label>
                                <input
                                    id="projectUrl"
                                    type="url"
                                    value={project.projectUrl || project.project_url || ''}
                                    onChange={(e) => setProject({ ...project, project_url: e.target.value, projectUrl: e.target.value })}
                                    placeholder="https://..."
                                    className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                                />
                            </div>
                            <div>
                                <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-300 mb-2">
                                    GitHub Link (View Code)
                                </label>
                                <input
                                    id="githubUrl"
                                    type="url"
                                    value={project.githubUrl || project.github_url || ''}
                                    onChange={(e) => setProject({ ...project, github_url: e.target.value, githubUrl: e.target.value })}
                                    placeholder="https://github.com/..."
                                    className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                                />
                            </div>
                        </div>

                        {/* Image Management */}
                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-300">
                                Project Cover Image
                            </label>

                            <div className="flex flex-col md:flex-row gap-6 items-start">
                                {/* Current Image Preview */}
                                <div className="w-full md:w-1/2">
                                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Current Image</p>
                                    <div className="relative h-48 rounded-xl overflow-hidden border-2 border-blue-400/20 shadow-inner bg-[#0a1628]/50">
                                        {(project.cover_image_url || project.cover_image) ? (
                                            <img
                                                src={project.cover_image_url || project.cover_image}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                                                No image set
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Upload New Image */}
                                <div className="w-full md:w-1/2">
                                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Update Image</p>
                                    <div className="p-6 border-2 border-dashed border-blue-400/20 rounded-xl bg-[#0a1628]/30 hover:bg-[#0a1628]/50 transition-colors">
                                        <input
                                            id="file-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setFile(e.target.files[0])}
                                            className="hidden"
                                        />
                                        <label
                                            htmlFor="file-upload"
                                            className="flex flex-col items-center justify-center cursor-pointer space-y-2"
                                        >
                                            <div className="p-3 bg-blue-500/10 rounded-full text-blue-400">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                            </div>
                                            <span className="text-sm text-blue-300 font-medium">
                                                {file ? file.name : 'Click to select new image'}
                                            </span>
                                            <p className="text-xs text-gray-500">Recommended: 1200x800px</p>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Published Status */}
                        <div className="flex items-center gap-3">
                            <input
                                id="published"
                                type="checkbox"
                                checked={project.published}
                                onChange={(e) => setProject({ ...project, published: e.target.checked })}
                                className="w-5 h-5 bg-[#0a1628]/50 border border-blue-400/30 rounded text-blue-500 focus:ring-2 focus:ring-blue-400/20"
                            />
                            <label htmlFor="published" className="text-gray-300">
                                Published (visible on portfolio)
                            </label>
                        </div>

                        {/* Featured Toggle */}
                        <div className="p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-400/30 rounded-xl">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={project.featured || false}
                                    onChange={(e) => setProject({ ...project, featured: e.target.checked })}
                                    className="w-5 h-5 rounded border-yellow-400/50 bg-[#0a1628] text-yellow-500 focus:ring-yellow-400/20"
                                />
                                <div>
                                    <span className="text-yellow-300 font-semibold">⭐ Featured Project</span>
                                    <p className="text-gray-500 text-sm">Show this project on the homepage</p>
                                </div>
                            </label>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                                <p className="text-red-400 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                type="button"
                                onClick={() => router.push('/thedondrubo/projects')}
                                className="px-6 py-3 bg-gray-500/10 hover:bg-gray-500/20 text-gray-300 border border-gray-500/30 rounded-lg transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    )
}

export async function getServerSideProps() {
    return { props: {} }
}
