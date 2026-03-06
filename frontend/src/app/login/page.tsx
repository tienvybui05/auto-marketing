'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function LoginPage() {
    const router = useRouter();
    const { setAuth } = useAuthStore();
    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        email: '',
        password: '',
        name: '',
        tenantName: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let data;
            if (isRegister) {
                const res = await api.register(form);
                data = res.data;
            } else {
                const res = await api.login({ email: form.email, password: form.password });
                data = res.data;
            }

            setAuth(data.user, data.tenant, data.accessToken);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
            </div>

            <div className="glass-card w-full max-w-md p-8 relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold gradient-text mb-2">
                        🚀 Auto Marketing
                    </h1>
                    <p className="text-dark-400 text-sm">
                        AI-powered marketing automation platform
                    </p>
                </div>

                {/* Toggle */}
                <div className="flex rounded-xl bg-dark-800 p-1 mb-6">
                    <button
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all-smooth ${!isRegister
                                ? 'bg-gradient-to-r from-primary-500 to-accent-600 text-white'
                                : 'text-dark-400 hover:text-dark-200'
                            }`}
                        onClick={() => setIsRegister(false)}
                    >
                        Đăng Nhập
                    </button>
                    <button
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all-smooth ${isRegister
                                ? 'bg-gradient-to-r from-primary-500 to-accent-600 text-white'
                                : 'text-dark-400 hover:text-dark-200'
                            }`}
                        onClick={() => setIsRegister(true)}
                    >
                        Đăng Ký
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-red-900/30 border border-red-800/50 text-red-300 text-sm">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {isRegister && (
                        <>
                            <div>
                                <label className="label">Họ tên</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Nguyễn Văn A"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Tên doanh nghiệp</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="VD: Quán Trà Sữa ABC"
                                    value={form.tenantName}
                                    onChange={(e) => setForm({ ...form, tenantName: e.target.value })}
                                />
                            </div>
                        </>
                    )}

                    <div>
                        <label className="label">Email</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="email@example.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="label">Mật khẩu</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                            minLength={6}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Đang xử lý...
                            </span>
                        ) : isRegister ? (
                            'Tạo tài khoản'
                        ) : (
                            'Đăng nhập'
                        )}
                    </button>
                </form>

                {/* Demo credentials */}
                {!isRegister && (
                    <div className="mt-6 p-3 rounded-xl bg-dark-800/50 border border-dark-700">
                        <p className="text-xs text-dark-400 mb-1">📌 Demo account:</p>
                        <p className="text-xs text-dark-300">
                            Email: <code className="text-primary-400">admin@demo.com</code> | Password:{' '}
                            <code className="text-primary-400">admin123</code>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
