'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function SettingsPage() {
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [form, setForm] = useState({
        aiProvider: 'gemini',
        geminiApiKey: '',
        openaiApiKey: '',
        openaiModel: 'gpt-4o-mini',
        facebookAppId: '',
        facebookAppSecret: '',
    });

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        try {
            const res = await api.getSettings();
            const data = res.data;
            setSettings(data);
            setForm({
                aiProvider: data.aiProvider || 'gemini',
                geminiApiKey: data.geminiApiKey || '',
                openaiApiKey: data.openaiApiKey || '',
                openaiModel: data.openaiModel || 'gpt-4o-mini',
                facebookAppId: data.facebookAppId || '',
                facebookAppSecret: data.facebookAppSecret || '',
            });
        } catch (err) {
            console.error('Failed to load settings', err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSave(section: 'ai' | 'facebook') {
        setSaving(section);
        setMessage(null);

        try {
            const body: any = {};
            if (section === 'ai') {
                body.aiProvider = form.aiProvider;
                body.geminiApiKey = form.geminiApiKey;
                body.openaiApiKey = form.openaiApiKey;
                body.openaiModel = form.openaiModel;
            } else {
                body.facebookAppId = form.facebookAppId;
                body.facebookAppSecret = form.facebookAppSecret;
            }

            const res = await api.updateSettings(body);
            setSettings(res.data);
            setMessage({
                type: 'success',
                text: section === 'ai' ? '✅ Đã lưu cài đặt AI!' : '✅ Đã lưu cài đặt Facebook!'
            });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Lưu thất bại' });
        } finally {
            setSaving(null);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-pulse text-dark-400">Đang tải...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-dark-50">⚙️ Cài Đặt</h1>
                <p className="text-dark-400 mt-1">Cấu hình API keys cho AI và mạng xã hội</p>
            </div>

            {/* Message */}
            {message && (
                <div className={`p-4 rounded-xl ${message.type === 'success'
                        ? 'bg-green-900/20 border border-green-800/30 text-green-300'
                        : 'bg-red-900/20 border border-red-800/30 text-red-300'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* AI Provider Settings */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-lg">
                        🤖
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-dark-100">AI Provider</h2>
                        <p className="text-xs text-dark-500">
                            {settings?.hasGeminiKey || settings?.hasOpenaiKey
                                ? `✅ Đang dùng: ${form.aiProvider === 'gemini' ? 'Google Gemini (miễn phí)' : 'OpenAI (trả phí)'}`
                                : '⚠️ Chưa cấu hình — đang dùng chế độ Mock (nội dung mẫu)'}
                        </p>
                    </div>
                </div>

                <div className="space-y-5">
                    {/* Provider Selection */}
                    <div>
                        <label className="label">Chọn AI Provider</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setForm({ ...form, aiProvider: 'gemini' })}
                                className={`p-4 rounded-xl border-2 transition-all text-left ${form.aiProvider === 'gemini'
                                        ? 'border-blue-500 bg-blue-500/10'
                                        : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">✨</span>
                                    <span className="font-semibold text-dark-100">Google Gemini</span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-600/20 text-green-400 font-medium">
                                        FREE
                                    </span>
                                </div>
                                <p className="text-xs text-dark-500">Gemini 2.0 Flash — nhanh, chất lượng tốt, miễn phí</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setForm({ ...form, aiProvider: 'openai' })}
                                className={`p-4 rounded-xl border-2 transition-all text-left ${form.aiProvider === 'openai'
                                        ? 'border-emerald-500 bg-emerald-500/10'
                                        : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">🧠</span>
                                    <span className="font-semibold text-dark-100">OpenAI</span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-600/20 text-amber-400 font-medium">
                                        TRẢ PHÍ
                                    </span>
                                </div>
                                <p className="text-xs text-dark-500">GPT-4o + DALL-E 3 — chất lượng cao, tạo cả hình</p>
                            </button>
                        </div>
                    </div>

                    {/* Gemini Settings */}
                    {form.aiProvider === 'gemini' && (
                        <div className="p-4 rounded-xl bg-blue-900/10 border border-blue-800/30 space-y-3">
                            <h3 className="text-sm font-semibold text-blue-300">✨ Google Gemini API Key</h3>
                            <div>
                                <input
                                    type="password"
                                    className="input"
                                    placeholder="AIza..."
                                    value={form.geminiApiKey}
                                    onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
                                />
                                <p className="text-xs text-dark-600 mt-1">
                                    Lấy API key miễn phí tại{' '}
                                    <a href="https://aistudio.google.com/apikey" target="_blank" className="text-blue-400 hover:text-blue-300">
                                        aistudio.google.com/apikey
                                    </a>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* OpenAI Settings */}
                    {form.aiProvider === 'openai' && (
                        <div className="p-4 rounded-xl bg-emerald-900/10 border border-emerald-800/30 space-y-3">
                            <h3 className="text-sm font-semibold text-emerald-300">🧠 OpenAI API Key</h3>
                            <div>
                                <input
                                    type="password"
                                    className="input"
                                    placeholder="sk-proj-..."
                                    value={form.openaiApiKey}
                                    onChange={(e) => setForm({ ...form, openaiApiKey: e.target.value })}
                                />
                                <p className="text-xs text-dark-600 mt-1">
                                    Lấy API key tại{' '}
                                    <a href="https://platform.openai.com/api-keys" target="_blank" className="text-emerald-400 hover:text-emerald-300">
                                        platform.openai.com/api-keys
                                    </a>
                                </p>
                            </div>
                            <div>
                                <label className="label text-xs">Model</label>
                                <select
                                    className="select"
                                    value={form.openaiModel}
                                    onChange={(e) => setForm({ ...form, openaiModel: e.target.value })}
                                >
                                    <option value="gpt-4o-mini">GPT-4o Mini (nhanh, tiết kiệm)</option>
                                    <option value="gpt-4o">GPT-4o (chất lượng cao)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <button
                        className="btn btn-primary"
                        onClick={() => handleSave('ai')}
                        disabled={saving === 'ai'}
                    >
                        {saving === 'ai' ? 'Đang lưu...' : '💾 Lưu cài đặt AI'}
                    </button>
                </div>
            </div>

            {/* Facebook Settings */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold">
                        f
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-dark-100">Facebook App</h2>
                        <p className="text-xs text-dark-500">
                            {settings?.hasFacebookCredentials
                                ? '✅ Đã cấu hình — có thể kết nối Facebook Page'
                                : '⚠️ Chưa cấu hình — kết nối Facebook sẽ chạy ở chế độ Mock'}
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="label">App ID</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="123456789012345"
                            value={form.facebookAppId}
                            onChange={(e) => setForm({ ...form, facebookAppId: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="label">App Secret</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="abc123def456..."
                            value={form.facebookAppSecret}
                            onChange={(e) => setForm({ ...form, facebookAppSecret: e.target.value })}
                        />
                    </div>
                    <p className="text-xs text-dark-600">
                        Tạo Facebook App tại{' '}
                        <a href="https://developers.facebook.com" target="_blank" className="text-primary-400 hover:text-primary-300">
                            developers.facebook.com
                        </a>
                        {' '}→ Bật &quot;Facebook Login for Business&quot; → Thêm permissions: pages_manage_posts, pages_read_engagement
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={() => handleSave('facebook')}
                        disabled={saving === 'facebook'}
                    >
                        {saving === 'facebook' ? 'Đang lưu...' : '💾 Lưu cài đặt Facebook'}
                    </button>
                </div>
            </div>

            {/* Info */}
            <div className="glass-card p-5 border-l-4 border-amber-500">
                <h3 className="text-sm font-semibold text-amber-300 mb-2">🔒 Bảo mật</h3>
                <ul className="text-dark-400 text-sm space-y-1">
                    <li>• API keys được lưu an toàn trong database</li>
                    <li>• Keys chỉ hiển thị 4 ký tự đầu và cuối</li>
                    <li>• Xóa key (để trống) → hệ thống quay về Mock mode</li>
                </ul>
            </div>
        </div>
    );
}
