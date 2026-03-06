import { create } from 'zustand';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
}

interface Tenant {
    id: string;
    name: string;
    slug: string;
}

interface AuthState {
    user: User | null;
    tenant: Tenant | null;
    isAuthenticated: boolean;
    setAuth: (user: User, tenant: Tenant, accessToken: string) => void;
    logout: () => void;
    loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    tenant: null,
    isAuthenticated: false,

    setAuth: (user, tenant, accessToken) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('tenant', JSON.stringify(tenant));
        }
        set({ user, tenant, isAuthenticated: true });
    },

    logout: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            localStorage.removeItem('tenant');
        }
        set({ user: null, tenant: null, isAuthenticated: false });
    },

    loadFromStorage: () => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            const userStr = localStorage.getItem('user');
            const tenantStr = localStorage.getItem('tenant');

            if (token && userStr && tenantStr) {
                try {
                    set({
                        user: JSON.parse(userStr),
                        tenant: JSON.parse(tenantStr),
                        isAuthenticated: true,
                    });
                } catch {
                    // Invalid stored data
                }
            }
        }
    },
}));
