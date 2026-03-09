// Admin - Create New Project with authentication
import AdminLayout from '../../../components/AdminLayout'
import { useState } from 'react'
import { useRouter } from 'next/router'
import api, { getAccessToken } from '../../../lib/auth'

export default function NewProject() {
    const router = useRouter()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [loading, setLoading] = useState(false)
    const [projectUrl, setProjectUrl] = useState('')
    const [githubUrl, setGithubUrl] = useState('')
    const [error, setError] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        if (!file) {
            setError('Please select a cover image')
            return
        }

        setLoading(true)
        setError(null)

        try {
            // Request presigned URL
            const presignRes = await api.post('/api/proxy/uploads/presign', {
                filename: file.name,
                content_type: file.type
            })
            const { upload_url, public_url } = presignRes.data

            // Upload file to S3/MinIO
            await api.put(upload_url, file, {
                headers: { 'Content-Type': file.type }
            })

            // Create project
            const project = {
                title,
                slug: title.toLowerCase().replace(/\s+/g, '-'),
                description,
                cover_image_url: public_url,
                published: true,
                featured: featured,
                project_url: projectUrl,
                github_url: githubUrl
            }
            await api.post('/api/proxy/projects', project)

            alert('Project created successfully!')
            router.push('/thedondrubo/projects')
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create project. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AdminLayout>
            <div className="max-w-3xl">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Create New Project</h2>
                    <p className="text-gray-400">Add a new project to your portfolio</p>
                </div>

                {/* Form */}
                <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-2xl border border-blue-400/20 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                                Project Title *
                            </label>
                            <input
                                id="title"
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter project title"
                                required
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
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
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
                                    value={projectUrl}
                                    onChange={(e) => setProjectUrl(e.target.value)}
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
                                    value={githubUrl}
                                    onChange={(e) => setGithubUrl(e.target.value)}
                                    placeholder="https://github.com/..."
                                    className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                                />
                            </div>
                        </div>

                        {/* Cover Image */}
                        <div>
                            <label htmlFor="file" className="block text-sm font-medium text-gray-300 mb-2">
                                Cover Image *
                            </label>
                            <div className="relative">
                                <input
                                    id="file"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setFile(e.target.files[0])}
                                    required
                                    className="w-full px-4 py-3 bg-[#0a1628]/50 border border-blue-400/30 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 file:cursor-pointer focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                                />
                            </div>
                            {file && (
                                <p className="mt-2 text-sm text-gray-400">Selected: {file.name}</p>
                            )}
                        </div>

                        {/* Featured Toggle */}
                        <div className="p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-400/30 rounded-xl">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={featured}
                                    onChange={(e) => setFeatured(e.target.checked)}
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
                                {loading ? 'Creating...' : 'Create Project'}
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
