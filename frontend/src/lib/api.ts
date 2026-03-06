const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
    private baseUrl: string;

    constructor() {
        this.baseUrl = API_URL;
    }

    private getHeaders(): HeadersInit {
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }
        return headers;
    }

    private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseUrl}${path}`;
        const res = await fetch(url, {
            ...options,
            headers: { ...this.getHeaders(), ...(options.headers || {}) },
        });

        if (res.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('accessToken');
                window.location.href = '/login';
            }
            throw new Error('Unauthorized');
        }

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data?.error?.message || data?.message || 'Request failed');
        }

        return data;
    }

    // Auth
    async register(body: { email: string; password: string; name: string; tenantName?: string }) {
        return this.request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) });
    }

    async login(body: { email: string; password: string }) {
        return this.request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) });
    }

    async getProfile() {
        return this.request<any>('/auth/me');
    }

    // Content
    async getPosts(params?: { status?: string; page?: number; limit?: number }) {
        const query = new URLSearchParams();
        if (params?.status) query.set('status', params.status);
        if (params?.page) query.set('page', String(params.page));
        if (params?.limit) query.set('limit', String(params.limit));
        return this.request<any>(`/content?${query.toString()}`);
    }

    async getPost(id: string) {
        return this.request<any>(`/content/${id}`);
    }

    async getPostStats() {
        return this.request<any>('/content/stats');
    }

    async generatePost(body: {
        keyword: string;
        tone?: string;
        goal?: string;
        platform?: string;
        additionalNotes?: string;
    }) {
        return this.request<any>('/content/generate', { method: 'POST', body: JSON.stringify(body) });
    }

    async createPost(body: { caption: string; platform?: string; hashtags?: string[] }) {
        return this.request<any>('/content', { method: 'POST', body: JSON.stringify(body) });
    }

    async updatePost(id: string, body: any) {
        return this.request<any>(`/content/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
    }

    async approvePost(id: string) {
        return this.request<any>(`/content/${id}/approve`, { method: 'POST' });
    }

    async schedulePost(id: string, scheduledAt: string) {
        return this.request<any>(`/content/${id}/schedule`, {
            method: 'POST',
            body: JSON.stringify({ scheduledAt }),
        });
    }

    async deletePost(id: string) {
        return this.request<any>(`/content/${id}`, { method: 'DELETE' });
    }

    // Social
    async getSocialAccounts() {
        return this.request<any>('/social');
    }

    async getConnectUrl() {
        return this.request<any>('/social/connect/facebook');
    }

    async connectWithToken(token: string) {
        return this.request<any>('/social/connect-token', {
            method: 'POST',
            body: JSON.stringify({ token }),
        });
    }

    async publishPost(postId: string) {
        return this.request<any>(`/social/${postId}/publish`, { method: 'POST' });
    }

    async disconnectAccount(id: string) {
        return this.request<any>(`/social/${id}`, { method: 'DELETE' });
    }

    // AI
    async generatePrompt(body: { keyword: string; tone?: string; goal?: string; platform?: string; additionalNotes?: string }) {
        return this.request<any>('/ai/generate-prompt', { method: 'POST', body: JSON.stringify(body) });
    }

    async generateFromPrompt(body: { prompt: string; platform?: string }) {
        return this.request<any>('/ai/generate-from-prompt', { method: 'POST', body: JSON.stringify(body) });
    }

    async generateCaption(body: { keyword: string; tone?: string; goal?: string }) {
        return this.request<any>('/ai/generate-caption', { method: 'POST', body: JSON.stringify(body) });
    }

    // Settings
    async getSettings() {
        return this.request<any>('/settings');
    }

    async updateSettings(body: {
        openaiApiKey?: string;
        openaiModel?: string;
        facebookAppId?: string;
        facebookAppSecret?: string;
    }) {
        return this.request<any>('/settings', { method: 'PATCH', body: JSON.stringify(body) });
    }
}

export const api = new ApiClient();
