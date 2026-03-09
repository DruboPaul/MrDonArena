// Admin Settings - ORCID & CV Version Management
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { getAccessToken } from '../../lib/auth';

export async function getServerSideProps() {
    return { props: {} }
}

export default function AdminSettings() {
    // ORCID State
    const [orcid, setOrcid] = useState('');
    const [orcidSaving, setOrcidSaving] = useState(false);
    const [orcidMsg, setOrcidMsg] = useState('');

    // CV State
    const [cvVersions, setCvVersions] = useState([]);
    const [activeCv, setActiveCv] = useState('');
    const [newCvUrl, setNewCvUrl] = useState('');
    const [cvSaving, setCvSaving] = useState(false);
    const [cvMsg, setCvMsg] = useState('');

    // Password State
    const [pwData, setPwData] = useState({ current: '', new: '', confirm: '' });
    const [pwStatus, setPwStatus] = useState({ loading: false, msg: '', error: false });
    const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

    // Profile Photo State
    const [photoUrl, setPhotoUrl] = useState('');
    const [photoPos, setPhotoPos] = useState({ x: 0, y: 0, scale: 1.0 });
    const [photoColor, setPhotoColor] = useState('#0a1628');
    const [photoSaving, setPhotoSaving] = useState(false);
    const [photoMsg, setPhotoMsg] = useState('');

    // Load settings & CV versions
    const loadData = useCallback(async () => {
        try {
            const [settingsRes, cvRes] = await Promise.all([
                axios.get('/api/proxy/settings'),
                axios.get('/api/proxy/cv/versions')
            ]);
            setOrcid(settingsRes.data.orcid || '');
            setCvVersions(cvRes.data.versions || []);
            setActiveCv(cvRes.data.active || '');
            setPhotoUrl(settingsRes.data.profile_photo || '');
            setPhotoPos({
                x: settingsRes.data.photo_x || 0,
                y: settingsRes.data.photo_y || 0,
                scale: settingsRes.data.photo_scale || 1.0
            });
            setPhotoColor(settingsRes.data.photo_bg_color || '#0a1628');
        } catch (err) {
            console.error('Error loading settings:', err);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    // ORCID Save
    const saveOrcid = async () => {
        setOrcidSaving(true);
        setOrcidMsg('');
        try {
            const token = getAccessToken();
            await axios.put('/api/proxy/settings', { orcid }, {
                headers: { Authorization: 'Bearer ' + token }
            });
            setOrcidMsg('✓ ORCID saved successfully!');
            setTimeout(() => setOrcidMsg(''), 3000);
        } catch (err) {
            setOrcidMsg('✗ Failed to save: ' + (err.response?.data?.detail || err.message));
        } finally {
            setOrcidSaving(false);
        }
    };

    // Profile Photo Save
    const savePhotoSettings = async () => {
        setPhotoSaving(true);
        setPhotoMsg('');
        try {
            const token = getAccessToken();
            await axios.put('/api/proxy/settings', {
                profile_photo: photoUrl,
                photo_x: photoPos.x,
                photo_y: photoPos.y,
                photo_scale: photoPos.scale,
                photo_bg_color: photoColor
            }, {
                headers: { Authorization: 'Bearer ' + token }
            });
            setPhotoMsg('✓ Photo settings saved!');
            setTimeout(() => setPhotoMsg(''), 3000);
        } catch (err) {
            setPhotoMsg('✗ Failed: ' + (err.response?.data?.detail || err.message));
        } finally {
            setPhotoSaving(false);
        }
    };

    // Save CV Link
    const saveCvLink = async () => {
        if (!newCvUrl) return;
        setCvSaving(true);
        setCvMsg('');
        try {
            const token = getAccessToken();
            await axios.post('/api/proxy/cv/link', {
                url: newCvUrl,
                label: `Version ${new Date().toLocaleDateString()}`
            }, {
                headers: { Authorization: 'Bearer ' + token }
            });
            setCvMsg('✓ CV Link saved!');
            setNewCvUrl('');
            await loadData();
            setTimeout(() => setCvMsg(''), 3000);
        } catch (err) {
            setCvMsg('✗ Failed: ' + (err.response?.data?.detail || err.message));
        } finally {
            setCvSaving(false);
        }
    };

    // Delete CV Version
    const deleteCvVersion = async (url) => {
        if (!confirm('Are you sure you want to delete this version?')) return;
        try {
            const token = getAccessToken();
            await axios.delete(`/api/proxy/cv/versions?url=${encodeURIComponent(url)}`, {
                headers: { Authorization: 'Bearer ' + token }
            });
            await loadData();
        } catch (err) {
            alert('Failed to delete version: ' + (err.response?.data?.detail || err.message));
        }
    };

    // Change Password
    const changePassword = async () => {
        if (!pwData.current || !pwData.new || !pwData.confirm) {
            setPwStatus({ loading: false, msg: 'All fields are required', error: true });
            return;
        }
        if (pwData.new !== pwData.confirm) {
            setPwStatus({ loading: false, msg: 'New passwords do not match', error: true });
            return;
        }
        if (pwData.new.length < 6) {
            setPwStatus({ loading: false, msg: 'Password must be at least 6 characters', error: true });
            return;
        }

        setPwStatus({ loading: true, msg: '', error: false });
        try {
            const token = getAccessToken();
            await axios.put('/api/proxy/admin/password', {
                current_password: pwData.current,
                new_password: pwData.new
            }, {
                headers: { Authorization: 'Bearer ' + token }
            });
            setPwStatus({ loading: false, msg: '✓ Password changed successfully!', error: false });
            setPwData({ current: '', new: '', confirm: '' });
        } catch (err) {
            setPwStatus({ loading: false, msg: '✗ ' + (err.response?.data?.detail || err.message), error: true });
        }
    };

    const formatDate = (dateStr) => {
        try {
            return new Date(dateStr).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch { return dateStr; }
    };

    return (
        <AdminLayout title="Settings">
            <div className="max-w-3xl space-y-8">

                {/* ORCID Section */}
                <div className="bg-[#0a1628] p-8 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-400" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 01-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.869 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-1.547-.953-3.722-3.916-3.722h-2.403z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">ORCID iD</h3>
                            <p className="text-sm text-gray-400">Connect your ORCID researcher profile</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">ORCID ID</label>
                            <div className="flex gap-3">
                                <div className="flex-1 relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                                        https://orcid.org/
                                    </span>
                                    <input
                                        type="text"
                                        value={orcid}
                                        onChange={e => setOrcid(e.target.value)}
                                        placeholder="0000-0002-1234-5678"
                                        className="w-full bg-[#071027] border border-white/10 rounded-lg p-3 pl-40 text-white focus:outline-none focus:border-green-500 transition-colors"
                                    />
                                </div>
                                <button
                                    onClick={saveOrcid}
                                    disabled={orcidSaving}
                                    className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {orcidSaving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                            {orcid && (
                                <p className="mt-2 text-sm text-gray-500">
                                    Preview: <a href={`https://orcid.org/${orcid}`} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">
                                        https://orcid.org/{orcid}
                                    </a>
                                </p>
                            )}
                            {orcidMsg && (
                                <p className={`mt-2 text-sm ${orcidMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>
                                    {orcidMsg}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Profile Photo Section */}
                <div className="bg-[#0a1628] p-8 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                            <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Profile Photo & Frame</h3>
                            <p className="text-sm text-gray-400">Update your photo and adjust its position within the frame</p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Photo URL</label>
                                <input
                                    type="text"
                                    value={photoUrl}
                                    onChange={e => setPhotoUrl(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-[#071027] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                                />
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Adjust Position</h4>

                                <div>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Left / Right (X)</span>
                                        <span>{photoPos.x}px</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="-100"
                                        max="100"
                                        value={photoPos.x}
                                        onChange={e => setPhotoPos({ ...photoPos, x: parseInt(e.target.value) })}
                                        className="w-full accent-cyan-500"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Up / Down (Y)</span>
                                        <span>{photoPos.y}px</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="-100"
                                        max="100"
                                        value={photoPos.y}
                                        onChange={e => setPhotoPos({ ...photoPos, y: parseInt(e.target.value) })}
                                        className="w-full accent-cyan-500"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Zoom (Scale)</span>
                                        <span>{photoPos.scale}x</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="2"
                                        step="0.05"
                                        value={photoPos.scale}
                                        onChange={e => setPhotoPos({ ...photoPos, scale: parseFloat(e.target.value) })}
                                        className="w-full accent-cyan-500"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Frame Background Color</span>
                                        <span>{photoColor}</span>
                                    </div>
                                    <div className="flex gap-3">
                                        <input
                                            type="color"
                                            value={photoColor}
                                            onChange={e => setPhotoColor(e.target.value)}
                                            className="h-10 w-20 bg-[#071027] border border-white/10 rounded cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={photoColor}
                                            onChange={e => setPhotoColor(e.target.value)}
                                            placeholder="#0a1628"
                                            className="flex-1 bg-[#071027] border border-white/10 rounded-lg p-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={savePhotoSettings}
                                disabled={photoSaving}
                                className="w-full px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                            >
                                {photoSaving ? 'Saving...' : 'Save Photo Settings'}
                            </button>
                            {photoMsg && (
                                <p className={`mt-2 text-sm ${photoMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>
                                    {photoMsg}
                                </p>
                            )}
                        </div>

                        {/* Preview Frame */}
                        <div className="flex flex-col items-center justify-center p-6 bg-[#071027]/50 rounded-2xl border border-white/5">
                            <span className="text-xs text-gray-500 uppercase tracking-widest mb-4">Preview</span>
                            <div
                                className="relative w-48 h-48 rounded-full border-4 border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)] overflow-hidden"
                                style={{ backgroundColor: photoColor }}
                            >
                                {photoUrl ? (
                                    <img
                                        src={photoUrl}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                        style={{
                                            transform: `scale(${photoPos.scale}) translate(${photoPos.x}px, ${photoPos.y}px)`,
                                            transformOrigin: 'center'
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-cyan-900/10 text-cyan-500/30">
                                        <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* CV Link Section */}
                <div className="bg-[#0a1628] p-8 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">CV Link</h3>
                            <p className="text-sm text-gray-400">Manage your CV URL (Google Drive, etc.)</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">New CV URL</label>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={newCvUrl}
                                    onChange={e => setNewCvUrl(e.target.value)}
                                    placeholder="https://drive.google.com/..."
                                    className="flex-1 bg-[#071027] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                                />
                                <button
                                    onClick={saveCvLink}
                                    disabled={cvSaving}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {cvSaving ? 'Saving...' : 'Save URL'}
                                </button>
                            </div>
                            {cvMsg && (
                                <p className={`mt-2 text-sm ${cvMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>
                                    {cvMsg}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Active CV */}
                    {activeCv && (
                        <div className="mt-6 p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-2">
                                Currently Active CV
                            </h4>
                            <a
                                href={activeCv}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white hover:underline break-all"
                            >
                                {activeCv}
                            </a>
                        </div>
                    )}

                    {/* Version History */}
                    {cvVersions.length > 0 && (
                        <div className="mt-8">
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                                History
                            </h4>
                            <div className="space-y-3 max-h-60 overflow-y-auto">
                                {cvVersions.map((v, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-[#071027]"
                                    >
                                        <div className="flex-1 min-w-0 mr-4">
                                            <div className="flex items-center gap-2">
                                                <p className="text-white text-sm font-medium truncate">{v.url}</p>
                                                {activeCv === v.url && (
                                                    <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold uppercase">
                                                        Active
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500">{formatDate(v.date)}</p>
                                        </div>
                                        <button
                                            onClick={() => deleteCvVersion(v.url)}
                                            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                            title="Delete version"
                                        >
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Password Change Section */}
                <div className="bg-[#0a1628] p-8 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Security</h3>
                            <p className="text-sm text-gray-400">Update your admin password</p>
                        </div>
                    </div>

                    <div className="space-y-4 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Current Password</label>
                            <div className="relative">
                                <input
                                    type={showPw.current ? "text" : "password"}
                                    value={pwData.current}
                                    onChange={e => setPwData({ ...pwData, current: e.target.value })}
                                    className="w-full bg-[#071027] border border-white/10 rounded-lg p-3 pr-10 text-white focus:outline-none focus:border-purple-500 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPw({ ...showPw, current: !showPw.current })}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                >
                                    {showPw.current ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showPw.new ? "text" : "password"}
                                        value={pwData.new}
                                        onChange={e => setPwData({ ...pwData, new: e.target.value })}
                                        className="w-full bg-[#071027] border border-white/10 rounded-lg p-3 pr-10 text-white focus:outline-none focus:border-purple-500 transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPw({ ...showPw, new: !showPw.new })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showPw.new ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Confirm New</label>
                                <div className="relative">
                                    <input
                                        type={showPw.confirm ? "text" : "password"}
                                        value={pwData.confirm}
                                        onChange={e => setPwData({ ...pwData, confirm: e.target.value })}
                                        className="w-full bg-[#071027] border border-white/10 rounded-lg p-3 pr-10 text-white focus:outline-none focus:border-purple-500 transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPw({ ...showPw, confirm: !showPw.confirm })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showPw.confirm ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {pwStatus.msg && (
                            <div className={`p-3 rounded-lg text-sm ${pwStatus.error ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                                {pwStatus.msg}
                            </div>
                        )}

                        <button
                            onClick={changePassword}
                            disabled={pwStatus.loading}
                            className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                        >
                            {pwStatus.loading ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}


