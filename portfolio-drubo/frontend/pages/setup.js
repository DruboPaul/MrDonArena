import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

export default function Setup() {
    const [mongoUri, setMongoUri] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');
    const router = useRouter();

    async function handleSubmit(e) {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        try {
            // "proxy" rewrites usually map /api/proxy/X to backend /v1/X
            const res = await axios.post('/api/proxy/setup', {
                mongo_uri: mongoUri,
                admin_email: email,
                admin_password: password
            });

            setStatus('success');
            setMessage(res.data.message || 'Setup complete!');
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.detail || 'Setup failed. Check console.');
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#071027] text-white p-4">
            <div className="max-w-md w-full bg-[#0a1628] p-8 rounded-2xl border border-white/10 shadow-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                        Portfolio Setup
                    </h1>
                    <p className="text-gray-400 mt-2 text-sm">
                        Configure your Database & Admin Account
                    </p>
                </div>

                {status === 'success' ? (
                    <div className="text-center space-y-4">
                        <div className="text-5xl">🎉</div>
                        <h2 className="text-xl font-semibold text-green-400">Setup Successful!</h2>
                        <p className="text-gray-300 text-sm leading-relaxed">
                            Configuration has been saved.
                            <br />
                            <span className="font-bold text-yellow-400 block mt-2">
                                IMPORTANT: Please manually restart your Backend Server now to apply changes.
                            </span>
                        </p>
                        <button
                            onClick={() => router.push('/login')}
                            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
                        >
                            Go to Admin Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                                MongoDB Connection URL
                            </label>
                            <input
                                value={mongoUri}
                                onChange={(e) => setMongoUri(e.target.value)}
                                placeholder="mongodb+srv://user:pass@cluster..."
                                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-black focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                                required
                            />
                            <p className="text-[10px] text-gray-500 mt-1">
                                Local: mongodb://localhost:27017 or Cloud Atlas URI
                            </p>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                                Admin Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-black focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                                Admin Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-black focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                                required
                            />
                        </div>

                        {status === 'error' && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                                ⚠️ {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className={`w-full py-3 rounded-xl font-semibold text-sm shadow-lg transition-all ${status === 'loading'
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-blue-500/20'
                                }`}
                        >
                            {status === 'loading' ? 'Verifying & Configuring...' : 'Complete Setup'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export async function getServerSideProps() {
    return { props: {} }
}
