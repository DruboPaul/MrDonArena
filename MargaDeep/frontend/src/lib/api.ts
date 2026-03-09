import axios from 'axios';
import Cookies from 'js-cookie';

// Use environment variable for API URL, fallback to localhost for development
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1/';

const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token and ensure trailing slashes
api.interceptors.request.use((config) => {
    const token = Cookies.get('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // CRITICAL FIX: Ensure all paths end with trailing slash.
    // FastAPI redirects /path to /path/ with a 307, but behind Railway's
    // reverse proxy this redirect uses http:// instead of https://,
    // causing Mixed Content errors that the browser blocks as "Network Error".
    if (config.url && !config.url.endsWith('/') && !config.url.includes('?')) {
        config.url = config.url + '/';
    } else if (config.url && config.url.includes('?') && !config.url.split('?')[0].endsWith('/')) {
        const [path, query] = config.url.split('?');
        config.url = path + '/?' + query;
    }

    return config;
});

// Response interceptor: auto-redirect on 401 (expired/invalid token)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            Cookies.remove('token');
            if (typeof window !== 'undefined' && !window.location.pathname.includes('/login') && !window.location.pathname.includes('/thedondrubo')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
