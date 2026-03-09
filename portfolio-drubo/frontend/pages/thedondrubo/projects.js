import AdminLayout from '../../components/AdminLayout'
import dynamic from 'next/dynamic'
import useSWR from 'swr'
import Link from 'next/link'
import api, { getAccessToken } from '../../lib/auth'
import { useState } from 'react'

function ProjectsContent() {
    const fetcher = (url) => fetch(url).then(r => r.json())
    const { data, mutate } = useSWR('/api/proxy/projects', fetcher)
    const [deleteId, setDeleteId] = useState(null)
    const items = data?.items || []

    async function handleDelete(id) {
        if (!confirm('Are you sure you want to delete this project?')) return

        try {
            const token = getAccessToken()
            await api.delete('/api/proxy/projects/' + id)
            mutate()
            setDeleteId(null)
        } catch (err) {
            alert('Failed to delete project: ' + (err.response?.data?.message || err.message))
        }
    }

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold text-white">Manage Projects</h2>
                    <Link
                        href="/thedondrubo/projects/new"
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create New Project
                    </Link>
                </div>

                {/* Projects List */}
                {items.length === 0 ? (
                    <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-2xl border border-blue-400/20 p-12 text-center">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
                        <p className="text-gray-400 mb-6">Get started by creating your first project</p>
                        <Link
                            href="/thedondrubo/projects/new"
                            className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300"
                        >
                            Create Project
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map((project) => (
                            <div
                                key={project._id}
                                className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-xl border border-blue-400/20 p-6 hover:border-blue-400/40 transition-all"
                            >
                                <div className="flex items-start justify-between">
                                    {/* Project Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold text-white">{project.title}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${project.published
                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                                }`}>
                                                {project.published ? 'Published' : 'Draft'}
                                            </span>
                                        </div>
                                        <p className="text-gray-400 text-sm mb-2">Slug: {project.slug}</p>
                                        <p className="text-gray-300 line-clamp-2">{project.description}</p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-3 ml-4">
                                        <Link
                                            href={`/thedondrubo/projects/edit/${project._id}`}
                                            className="px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg transition-all flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                            Edit
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(project._id)}
                                            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg transition-all flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}

export async function getServerSideProps() {
    return { props: {} }
}

export default dynamic(() => Promise.resolve(ProjectsContent), { ssr: false })
