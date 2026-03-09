import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'DOCTOR' | 'ADMIN';
    expertise?: string;
    qualifications?: string;
    district?: string;
    upazila?: string;
    address?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    setUser: (user: User) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            setAuth: (user, token) => {
                localStorage.setItem('auth_token', token);
                set({ user, token });
            },
            setUser: (user) => {
                set({ user });
            },
            logout: () => {
                localStorage.removeItem('auth_token');
                set({ user: null, token: null });
                window.location.href = '/login';
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
