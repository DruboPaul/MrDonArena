// Full CMS Admin Dashboard - Manage all frontend content
import AdminLayout from '../../components/AdminLayout'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import useSWR from 'swr'

export default function Dashboard() {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [activeTab, setActiveTab] = useState('overview')
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')

    const fetcher = (url) => fetch(url).then(r => r.json())
    const { data: content, mutate } = useSWR('/api/proxy/content', fetcher)
    const { data: projectsData } = useSWR('/api/proxy/projects', fetcher)

    const projects = projectsData?.items || []

    // Form state for different sections
    const [heroData, setHeroData] = useState({})
    const [aboutData, setAboutData] = useState({})
    const [contactData, setContactData] = useState({})
    const [driveFolders, setDriveFolders] = useState([])
    const [newFolder, setNewFolder] = useState({ name: '', url: '' })
    const [dbSettings, setDbSettings] = useState({ mongo_uri: '' })
    const [skillsData, setSkillsData] = useState({})

    useEffect(() => {
        setMounted(true)
        if (router.query.tab) {
            setActiveTab(router.query.tab)
        }
    }, [router.query.tab])

    useEffect(() => {
        if (content) {
            setHeroData(content.hero || {})
            setAboutData(content.about || {})
            setContactData(content.contact || {})
            setDriveFolders(content.drive_folders || [])
            setDbSettings(content.database || { mongo_uri: '' })
            setSkillsData(content.skills || {})
        }
    }, [content])

    const saveSection = async (section, data) => {
        setSaving(true)
        setMessage('')
        try {
            const res = await fetch(`/api/proxy/content/${section}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            if (res.ok) {
                setMessage(`✅ ${section} saved successfully!`)
                mutate()
            } else {
                setMessage(`❌ Failed to save ${section}`)
            }
        } catch (err) {
            setMessage(`❌ Error: ${err.message}`)
        }
        setSaving(false)
        setTimeout(() => setMessage(''), 3000)
    }

    const addDriveFolder = async () => {
        if (!newFolder.name || !newFolder.url) return
        try {
            const res = await fetch('/api/proxy/content/drive-folders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newFolder)
            })
            if (res.ok) {
                setNewFolder({ name: '', url: '' })
                mutate()
                setMessage('✅ Folder added!')
            }
        } catch (err) {
            setMessage('❌ Failed to add folder')
        }
        setTimeout(() => setMessage(''), 3000)
    }

    const deleteDriveFolder = async (id) => {
        try {
            await fetch(`/api/proxy/content/drive-folders/${id}`, { method: 'DELETE' })
            mutate()
            setMessage('✅ Folder deleted!')
        } catch (err) {
            setMessage('❌ Failed to delete folder')
        }
        setTimeout(() => setMessage(''), 3000)
    }

    if (!mounted) return null

    const tabs = [
        { id: 'overview', label: '📊 Overview', icon: '📊' },
        { id: 'hero', label: '🏠 Hero Section', icon: '🏠' },
        { id: 'about', label: '👤 About', icon: '👤' },
        { id: 'contact', label: '📧 Contact', icon: '📧' },
        { id: 'drive', label: '📁 Drive Folders', icon: '📁' },
        { id: 'database', label: '🗄️ Database', icon: '🗄️' },
        { id: 'projects', label: '📦 Projects', icon: '📦' },
        { id: 'skills', label: '🛠️ Skills', icon: '🛠️' },
    ]

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-2xl border border-blue-400/20 p-6">
                    <h2 className="text-2xl font-bold text-white mb-1">Content Management System 🎨</h2>
                    <p className="text-gray-400 text-sm">Manage all your portfolio content from one place</p>
                </div>

                {/* Message */}
                {message && (
                    <div className={`p-4 rounded-lg ${message.includes('✅') ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                        {message}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 bg-[#0a1628]/40 p-2 rounded-xl">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id)
                                router.push({ query: { tab: tab.id } }, undefined, { shallow: true })
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                ? 'bg-blue-500 text-white'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="bg-gradient-to-br from-[#0a1628]/60 to-[#1e2447]/60 backdrop-blur-sm rounded-2xl border border-blue-400/20 p-6">

                    {/* Overview Tab */}
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-white mb-4">Dashboard Overview</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
                                    <p className="text-gray-400 text-sm">Total Projects</p>
                                    <p className="text-3xl font-bold text-white">{projects.length}</p>
                                </div>
                                <div className="bg-green-500/10 border border-green-400/20 rounded-lg p-4">
                                    <p className="text-gray-400 text-sm">Published</p>
                                    <p className="text-3xl font-bold text-white">{projects.filter(p => p.published).length}</p>
                                </div>
                                <div className="bg-purple-500/10 border border-purple-400/20 rounded-lg p-4">
                                    <p className="text-gray-400 text-sm">Drive Folders</p>
                                    <p className="text-3xl font-bold text-white">{driveFolders.length}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Hero Section Tab */}
                    {activeTab === 'hero' && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4">Hero Section</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Title</label>
                                    <input
                                        type="text"
                                        value={heroData.title || ''}
                                        onChange={(e) => setHeroData({ ...heroData, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Subtitle</label>
                                    <input
                                        type="text"
                                        value={heroData.subtitle || ''}
                                        onChange={(e) => setHeroData({ ...heroData, subtitle: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm mb-1">Description</label>
                                <textarea
                                    value={heroData.description || ''}
                                    onChange={(e) => setHeroData({ ...heroData, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                />
                            </div>

                            {/* CV Link Input - NEW */}
                            <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
                                <label className="block text-blue-300 font-semibold mb-2">CV Link (Direct URL)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="url"
                                        value={heroData.cv_link || ''} // New field
                                        onChange={(e) => setHeroData({ ...heroData, cv_link: e.target.value })}
                                        placeholder="https://drive.google.com/file/d/..."
                                        className="flex-1 px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <p className="text-xs text-gray-400 mt-2">
                                    This link will override other CV settings if provided. Leave empty to use default/settings.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">CV Button</label>
                                    <div className="w-full px-4 py-3 bg-[#0a1628]/50 border border-green-400/20 rounded-lg text-green-400 flex items-center gap-2">
                                        <span>🔒</span>
                                        <span className="font-semibold">View CV</span>
                                        <span className="text-gray-500 text-xs ml-auto">(always View CV, cannot be changed)</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Button 2 Text</label>
                                    <input
                                        type="text"
                                        value={heroData.button2_text || ''}
                                        onChange={(e) => setHeroData({ ...heroData, button2_text: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                            </div>

                            <div className="border-t border-white/10 pt-4 mt-4">
                                <h4 className="text-lg font-semibold text-white mb-3">🎨 Styling</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Background Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={heroData.background_color || '#071027'}
                                                onChange={(e) => setHeroData({ ...heroData, background_color: e.target.value })}
                                                className="w-12 h-10 rounded cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={heroData.background_color || '#071027'}
                                                onChange={(e) => setHeroData({ ...heroData, background_color: e.target.value })}
                                                className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Text Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={heroData.text_color || '#ffffff'}
                                                onChange={(e) => setHeroData({ ...heroData, text_color: e.target.value })}
                                                className="w-12 h-10 rounded cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={heroData.text_color || '#ffffff'}
                                                onChange={(e) => setHeroData({ ...heroData, text_color: e.target.value })}
                                                className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Background Image URL</label>
                                        <input
                                            type="text"
                                            value={heroData.background_image || ''}
                                            onChange={(e) => setHeroData({ ...heroData, background_image: e.target.value })}
                                            placeholder="https://drive.google.com/..."
                                            className="w-full px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => saveSection('hero', { ...heroData, button1_text: 'View CV' })}
                                disabled={saving}
                                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Hero Section'}
                            </button>
                        </div>
                    )}

                    {/* About Tab */}
                    {activeTab === 'about' && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4">About Section</h3>

                            <div>
                                <label className="block text-gray-400 text-sm mb-1">Section Title</label>
                                <input
                                    type="text"
                                    value={aboutData.title || ''}
                                    onChange={(e) => setAboutData({ ...aboutData, title: e.target.value })}
                                    className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm mb-1">Bio / About Text</label>
                                <textarea
                                    value={aboutData.bio || ''}
                                    onChange={(e) => setAboutData({ ...aboutData, bio: e.target.value })}
                                    rows={6}
                                    className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm mb-1">Profile Photo URL</label>
                                <div className="flex gap-4 items-start">
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={aboutData.profile_image || ''}
                                            onChange={(e) => {
                                                let val = e.target.value;
                                                // Auto-convert Google Drive viewer links to direct image links
                                                if (val.includes('drive.google.com') && val.includes('/view')) {
                                                    const fileId = val.match(/\/d\/(.+?)\//)?.[1];
                                                    if (fileId) val = `https://drive.google.com/uc?export=view&id=${fileId}`;
                                                }
                                                setAboutData({ ...aboutData, profile_image: val })
                                            }}
                                            placeholder="https://drive.google.com/..."
                                            className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                        />
                                        <p className="text-xs text-gray-500 mt-2">
                                            Paste a Google Drive or direct image link.
                                        </p>
                                    </div>
                                    {aboutData.profile_image && (
                                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-500/50 bg-[#0a1628]">
                                            <img
                                                src={aboutData.profile_image}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                                onError={(e) => e.target.style.display = 'none'}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-white/10 pt-4 mt-4">
                                <h4 className="text-lg font-semibold text-white mb-3">🎨 Styling</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Background Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={aboutData.background_color || '#071027'}
                                                onChange={(e) => setAboutData({ ...aboutData, background_color: e.target.value })}
                                                className="w-12 h-10 rounded cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={aboutData.background_color || '#071027'}
                                                onChange={(e) => setAboutData({ ...aboutData, background_color: e.target.value })}
                                                className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Text Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={aboutData.text_color || '#ffffff'}
                                                onChange={(e) => setAboutData({ ...aboutData, text_color: e.target.value })}
                                                className="w-12 h-10 rounded cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={aboutData.text_color || '#ffffff'}
                                                onChange={(e) => setAboutData({ ...aboutData, text_color: e.target.value })}
                                                className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Background Image URL</label>
                                        <input
                                            type="text"
                                            value={aboutData.background_image || ''}
                                            onChange={(e) => setAboutData({ ...aboutData, background_image: e.target.value })}
                                            placeholder="https://drive.google.com/..."
                                            className="w-full px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => saveSection('about', aboutData)}
                                disabled={saving}
                                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save About Section'}
                            </button>
                        </div>
                    )}

                    {/* Contact Tab */}
                    {activeTab === 'contact' && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4">Contact Section</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={contactData.email || ''}
                                        onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        value={contactData.phone || ''}
                                        onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">GitHub URL</label>
                                    <input
                                        type="url"
                                        value={contactData.github || ''}
                                        onChange={(e) => setContactData({ ...contactData, github: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">LinkedIn URL</label>
                                    <input
                                        type="url"
                                        value={contactData.linkedin || ''}
                                        onChange={(e) => setContactData({ ...contactData, linkedin: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-gray-400 text-sm mb-1">Location</label>
                                    <input
                                        type="text"
                                        value={contactData.location || ''}
                                        onChange={(e) => setContactData({ ...contactData, location: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => saveSection('contact', contactData)}
                                disabled={saving}
                                className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Contact Info'}
                            </button>
                        </div>
                    )}

                    {/* Drive Folders Tab */}
                    {activeTab === 'drive' && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4">Google Drive Folders</h3>
                            <p className="text-gray-400 text-sm">Add public Google Drive folder links to use files in your portfolio.</p>

                            {/* Add New Folder */}
                            <div className="bg-[#0a1628]/50 p-4 rounded-lg border border-blue-400/20">
                                <h4 className="text-white font-semibold mb-3">➕ Add New Folder</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <input
                                        type="text"
                                        placeholder="Folder Name (e.g., Portfolio Images)"
                                        value={newFolder.name}
                                        onChange={(e) => setNewFolder({ ...newFolder, name: e.target.value })}
                                        className="px-4 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                    />
                                    <input
                                        type="url"
                                        placeholder="Google Drive Folder URL"
                                        value={newFolder.url}
                                        onChange={(e) => setNewFolder({ ...newFolder, url: e.target.value })}
                                        className="px-4 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                    />
                                    <button
                                        onClick={addDriveFolder}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                                    >
                                        Add Folder
                                    </button>
                                </div>
                            </div>

                            {/* Existing Folders */}
                            <div className="space-y-3">
                                {driveFolders.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No folders added yet</p>
                                ) : (
                                    driveFolders.map((folder) => (
                                        <div key={folder.id} className="flex items-center justify-between p-4 bg-[#0a1628]/30 border border-blue-400/10 rounded-lg">
                                            <div className="flex-1">
                                                <p className="text-white font-medium">{folder.name}</p>
                                                <a href={folder.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 text-sm hover:underline truncate block max-w-md">
                                                    {folder.url}
                                                </a>
                                            </div>
                                            <div className="flex gap-2">
                                                <a
                                                    href={folder.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded text-sm hover:bg-blue-500/30"
                                                >
                                                    Open
                                                </a>
                                                <button
                                                    onClick={() => deleteDriveFolder(folder.id)}
                                                    className="px-3 py-1 bg-red-500/20 text-red-400 rounded text-sm hover:bg-red-500/30"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mt-4">
                                <p className="text-yellow-400 text-sm">
                                    💡 <strong>Tip:</strong> To use a file in your portfolio, open the folder, right-click on a file,
                                    get the shareable link, and paste it in the relevant section (e.g., profile photo, project image).
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Database Tab */}
                    {activeTab === 'database' && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4">Database Settings</h3>

                            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
                                <p className="text-green-400 text-sm">
                                    ✅ <strong>Auto-Apply:</strong> Changes take effect immediately after saving. No restart needed!
                                </p>
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm mb-1">MongoDB Connection URL</label>
                                <input
                                    type="text"
                                    value={dbSettings.mongo_uri || ''}
                                    onChange={(e) => setDbSettings({ ...dbSettings, mongo_uri: e.target.value })}
                                    placeholder="mongodb+srv://user:pass@cluster.mongodb.net/database"
                                    className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                />
                                <p className="text-gray-500 text-xs mt-1">
                                    Get your connection string from MongoDB Atlas or use mongodb://localhost:27017 for local
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={async () => {
                                        setMessage('🔄 Testing connection...');
                                        try {
                                            const res = await fetch('/api/proxy/content/database/test', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ mongo_uri: dbSettings.mongo_uri })
                                            });
                                            const result = await res.json();
                                            if (result.success) {
                                                setMessage('✅ Connection successful!');
                                            } else {
                                                setMessage(`❌ Connection failed: ${result.message}`);
                                            }
                                        } catch (err) {
                                            setMessage(`❌ Test failed: ${err.message}`);
                                        }
                                        setTimeout(() => setMessage(''), 5000);
                                    }}
                                    className="flex-1 py-3 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg font-semibold hover:bg-blue-500/30 transition-all"
                                >
                                    🔍 Test Connection
                                </button>
                                <button
                                    onClick={() => saveSection('database', dbSettings)}
                                    disabled={saving}
                                    className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : '💾 Save & Apply'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Projects Tab */}
                    {activeTab === 'projects' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-white">Projects</h3>
                                <a
                                    href="/thedondrubo/projects/new"
                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                                >
                                    + New Project
                                </a>
                            </div>

                            {projects.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No projects yet. Create your first project!</p>
                            ) : (
                                <div className="space-y-3">
                                    {projects.map((project) => (
                                        <div key={project._id} className="flex items-center justify-between p-4 bg-[#0a1628]/30 border border-blue-400/10 rounded-lg">
                                            <div>
                                                <p className="text-white font-medium">{project.title}</p>
                                                <p className="text-gray-500 text-sm">{project.slug}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`px-2 py-1 rounded text-xs ${project.published
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {project.published ? 'Published' : 'Draft'}
                                                </span>
                                                <a
                                                    href={`/thedondrubo/projects/edit/${project._id}`}
                                                    className="text-blue-400 hover:text-blue-300 text-sm"
                                                >
                                                    Edit
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Skills Tab */}
                    {activeTab === 'skills' && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-white mb-4">Skills Section Settings</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Section Title</label>
                                    <input
                                        type="text"
                                        value={skillsData.title || ''}
                                        onChange={(e) => setSkillsData({ ...skillsData, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">
                                        Rotation Speed (ms) — <span className="text-blue-400">{skillsData.rotation_speed || 1500}ms</span>
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs text-gray-500">Fast (500)</span>
                                        <input
                                            type="range"
                                            min="500"
                                            max="10000"
                                            step="500"
                                            value={skillsData.rotation_speed || 1500}
                                            onChange={(e) => setSkillsData({ ...skillsData, rotation_speed: parseInt(e.target.value) })}
                                            className="flex-1 h-2 bg-[#0a1628] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                        />
                                        <span className="text-xs text-gray-500">Slow (10000)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Background Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={skillsData.background_color || '#071027'}
                                            onChange={(e) => setSkillsData({ ...skillsData, background_color: e.target.value })}
                                            className="w-12 h-10 rounded cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={skillsData.background_color || '#071027'}
                                            onChange={(e) => setSkillsData({ ...skillsData, background_color: e.target.value })}
                                            className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Text Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={skillsData.text_color || '#ffffff'}
                                            onChange={(e) => setSkillsData({ ...skillsData, text_color: e.target.value })}
                                            className="w-12 h-10 rounded cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={skillsData.text_color || '#ffffff'}
                                            onChange={(e) => setSkillsData({ ...skillsData, text_color: e.target.value })}
                                            className="flex-1 px-3 py-2 bg-[#0a1628] border border-blue-400/20 rounded-lg text-white text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => saveSection('skills', skillsData)}
                                disabled={saving}
                                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Skills Settings'}
                            </button>

                            <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
                                <p className="text-sm text-blue-300">
                                    💡 <strong>Tip:</strong> The rotation speed controls how fast the 3D cards loop. A lower number (e.g., 1000ms) means a faster, smoother animation. A higher number (e.g., 5000ms) is slower.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    )
}

export async function getServerSideProps() {
    return { props: {} }
}
