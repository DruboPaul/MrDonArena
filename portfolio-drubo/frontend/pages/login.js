// Combined Login + Setup Page
import { useState } from 'react';
import axios from 'axios';
import { setAccessToken } from '../lib/auth';
import { useRouter } from 'next/router';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const router = useRouter();

  // Setup section state
  const [showSetup, setShowSetup] = useState(false);
  const [mongoUri, setMongoUri] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupLoading, setSetupLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    try {
      const r = await axios.post('/api/proxy/auth/login', { email, password });
      const token = r.data.access_token;
      setAccessToken(token);
      router.push('/admin/list');
    } catch (err) {
      setError('Login failed. Check your credentials.');
    }
  }

  async function handleSetup(e) {
    e.preventDefault();
    setSetupLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await axios.post('/api/proxy/setup', {
        mongo_uri: mongoUri,
        admin_email: setupEmail,
        admin_password: setupPassword
      });
      setSuccess(res.data.message || 'Setup complete! Please restart the backend server.');
      // Pre-fill login form with new credentials
      setEmail(setupEmail);
      setPassword(setupPassword);
      setShowSetup(false);
    } catch (err) {
      setError(err.response?.data?.detail || 'Setup failed. Check console.');
    } finally {
      setSetupLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#071027] text-white p-4">
      <div className="max-w-md w-full bg-[#0a1628] p-8 rounded-2xl border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Admin Panel
          </h1>
          <p className="text-gray-400 mt-2 text-sm">
            Login or configure your portfolio
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="p-3 mb-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-xs">
            ✅ {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
            ⚠️ {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
              Email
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
              Password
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

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-semibold text-sm shadow-lg transition-all bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-blue-500/20"
          >
            Login
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-white/10"></div>
          <span className="px-3 text-gray-500 text-xs">OR</span>
          <div className="flex-1 border-t border-white/10"></div>
        </div>

        {/* Toggle Setup Button */}
        <button
          onClick={() => setShowSetup(!showSetup)}
          className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors flex items-center justify-center gap-2"
        >
          <span>{showSetup ? '▼' : '▶'}</span>
          <span>{showSetup ? 'Hide Setup Options' : 'Configure Database & Admin'}</span>
        </button>

        {/* Setup Section (Collapsible) */}
        {showSetup && (
          <form onSubmit={handleSetup} className="mt-4 p-4 bg-[#050c1f] rounded-xl border border-white/5 space-y-4">
            <p className="text-xs text-yellow-400 mb-2">
              ⚠️ This will update your database connection and admin credentials
            </p>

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
                value={setupEmail}
                onChange={(e) => setSetupEmail(e.target.value)}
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
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-black focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={setupLoading}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${setupLoading
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 text-white shadow-orange-500/20'
                }`}
            >
              {setupLoading ? 'Configuring...' : 'Save Configuration'}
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
