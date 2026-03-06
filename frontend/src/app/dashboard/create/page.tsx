'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

type Step = 'input' | 'prompt' | 'result';

export default function CreateContentPage() {
    const [step, setStep] = useState<Step>('input');

    // Step 1: Input form
    const [form, setForm] = useState({
        keyword: '',
        tone: '',
        goal: 'sales',
        platform: 'facebook',
        additionalNotes: '',
    });

    // Step 2: Editable prompt
    const [prompt, setPrompt] = useState('');
    const [generatingPrompt, setGeneratingPrompt] = useState(false);

    // Step 3: Result
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');
    const [scheduling, setScheduling] = useState(false);
    const [scheduleDate, setScheduleDate] = useState('');
    const [publishing, setPublishing] = useState(false);

    // Step 1 → Step 2: Generate prompt
    const handleGeneratePrompt = async (e: React.FormEvent) => {
        e.preventDefault();
        setGeneratingPrompt(true);
        setError('');

        try {
            const res = await api.generatePrompt(form);
            setPrompt(res.data.fullPrompt);
            setStep('prompt');
        } catch (err: any) {
            setError(err.message || 'Tạo prompt thất bại');
        } finally {
            setGeneratingPrompt(false);
        }
    };

    // Step 2 → Step 3: Generate content from prompt
    const handleGenerateContent = async () => {
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await api.generateFromPrompt({
                prompt,
                platform: form.platform,
            });
            setResult(res.data);
            setStep('result');
        } catch (err: any) {
            setError(err.message || 'Tạo nội dung thất bại');
        } finally {
            setLoading(false);
        }
    };

    // Save as post
    const handleSavePost = async () => {
        if (!result) return;
        setLoading(true);
        setError('');

        try {
            const res = await api.createPost({
                caption: result.caption,
                platform: form.platform,
                hashtags: result.hashtags,
            });
            setResult({ ...res.data, saved: true });
        } catch (err: any) {
            setError(err.message || 'Lưu bài thất bại');
        } finally {
            setLoading(false);
        }
    };

    const handleSchedule = async () => {
        if (!result?.id || !scheduleDate) return;
        setScheduling(true);
        try {
            await api.schedulePost(result.id, new Date(scheduleDate).toISOString());
            setResult({ ...result, status: 'SCHEDULED' });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setScheduling(false);
        }
    };

    const handlePublishNow = async () => {
        if (!result?.id) return;
        setPublishing(true);
        try {
            const res = await api.publishPost(result.id);
            if (res.data?.success) {
                setResult({ ...result, status: 'PUBLISHED' });
            } else {
                setError(res.data?.error || 'Đăng bài thất bại');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setPublishing(false);
        }
    };

    const handleStartOver = () => {
        setStep('input');
        setPrompt('');
        setResult(null);
        setError('');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-dark-50">🤖 Tạo Bài Viết Bằng AI</h1>
                <p className="text-dark-400 mt-1">3 bước: Nhập thông tin → Chỉnh sửa prompt → Nhận bài viết</p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center gap-2">
                {[
                    { key: 'input', label: '1. Thông tin', icon: '📝' },
                    { key: 'prompt', label: '2. Chỉnh Prompt', icon: '✏️' },
                    { key: 'result', label: '3. Bài viết', icon: '✨' },
                ].map((s, i) => (
                    <div key={s.key} className="flex items-center gap-2">
                        {i > 0 && <div className={`w-8 h-0.5 ${step === s.key || (s.key === 'result' && step === 'result') || (s.key === 'prompt' && step !== 'input') ? 'bg-primary-500' : 'bg-dark-700'}`} />}
                        <button
                            onClick={() => {
                                if (s.key === 'input') handleStartOver();
                                else if (s.key === 'prompt' && prompt) setStep('prompt');
                                else if (s.key === 'result' && result) setStep('result');
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${step === s.key
                                    ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                    : 'text-dark-500 hover:text-dark-300'
                                }`}
                        >
                            <span>{s.icon}</span>
                            {s.label}
                        </button>
                    </div>
                ))}
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-red-900/30 border border-red-800/50 text-red-300 text-sm">
                    {error}
                </div>
            )}

            {/* ===== STEP 1: INPUT ===== */}
            {step === 'input' && (
                <div className="glass-card p-6 max-w-2xl">
                    <h2 className="text-lg font-semibold text-dark-100 mb-4">📝 Nhập Thông Tin Bài Viết</h2>

                    <form onSubmit={handleGeneratePrompt} className="space-y-4">
                        <div>
                            <label className="label">Keyword / Chủ đề *</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="VD: trà sữa Đà Nẵng, thời trang nam, marketing online..."
                                value={form.keyword}
                                onChange={(e) => setForm({ ...form, keyword: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="label">Mục tiêu</label>
                                <select
                                    className="select"
                                    value={form.goal}
                                    onChange={(e) => setForm({ ...form, goal: e.target.value })}
                                >
                                    <option value="sales">🎯 Tăng Doanh Số</option>
                                    <option value="brand_awareness">📢 Nhận Diện Thương Hiệu</option>
                                    <option value="engagement">💬 Tăng Tương Tác</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Nền tảng</label>
                                <select
                                    className="select"
                                    value={form.platform}
                                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                                >
                                    <option value="facebook">Facebook</option>
                                    <option value="instagram">Instagram</option>
                                    <option value="tiktok">TikTok</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="label">Tone of Voice</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="VD: trẻ trung, chuyên nghiệp, vui nhộn, sang trọng..."
                                value={form.tone}
                                onChange={(e) => setForm({ ...form, tone: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="label">Ghi chú thêm</label>
                            <textarea
                                className="textarea"
                                rows={2}
                                placeholder="VD: Tập trung Gen Z, không đề cập giá, thêm CTA mạnh..."
                                value={form.additionalNotes}
                                onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary w-full" disabled={generatingPrompt}>
                            {generatingPrompt ? (
                                <span className="flex items-center gap-2 justify-center">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Đang tạo prompt...
                                </span>
                            ) : (
                                '✏️ Tạo Prompt → Bước 2'
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* ===== STEP 2: EDIT PROMPT ===== */}
            {step === 'prompt' && (
                <div className="space-y-4 max-w-3xl">
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-dark-100">✏️ Chỉnh Sửa Prompt</h2>
                            <button
                                onClick={() => setStep('input')}
                                className="btn btn-ghost text-xs"
                            >
                                ← Quay lại
                            </button>
                        </div>

                        <p className="text-xs text-dark-500 mb-3">
                            Đây là prompt sẽ gửi cho AI. Bạn có thể chỉnh sửa tùy ý trước khi tạo bài viết.
                        </p>

                        <textarea
                            className="textarea font-mono text-sm"
                            rows={14}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />

                        <div className="flex gap-3 mt-4">
                            <button
                                className="btn btn-primary flex-1"
                                onClick={handleGenerateContent}
                                disabled={loading || !prompt.trim()}
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2 justify-center">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        AI đang tạo nội dung...
                                    </span>
                                ) : (
                                    '✨ Tạo Bài Viết từ Prompt'
                                )}
                            </button>
                            <button
                                className="btn btn-ghost"
                                onClick={async () => {
                                    setGeneratingPrompt(true);
                                    try {
                                        const res = await api.generatePrompt(form);
                                        setPrompt(res.data.fullPrompt);
                                    } catch { }
                                    setGeneratingPrompt(false);
                                }}
                                disabled={generatingPrompt}
                            >
                                🔄 Reset
                            </button>
                        </div>
                    </div>

                    {/* Tips */}
                    <div className="glass-card p-4 border-l-4 border-blue-500">
                        <h3 className="text-sm font-semibold text-blue-300 mb-2">💡 Mẹo chỉnh prompt</h3>
                        <ul className="text-dark-400 text-xs space-y-1">
                            <li>• Thêm thông tin sản phẩm/dịch vụ cụ thể để AI viết chính xác hơn</li>
                            <li>• Thêm &quot;Giá: 199K&quot; nếu muốn AI đề cập giá</li>
                            <li>• Thêm &quot;Viết ngắn gọn, tối đa 3 dòng&quot; để kiểm soát độ dài</li>
                            <li>• Thêm &quot;Sử dụng nhiều emoji&quot; hoặc &quot;Không dùng emoji&quot; theo ý muốn</li>
                        </ul>
                    </div>
                </div>
            )}

            {/* ===== STEP 3: RESULT ===== */}
            {step === 'result' && result && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Preview */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-dark-100">✨ Bài Viết Đã Tạo</h2>
                            <span className="text-xs text-dark-500 uppercase">{form.platform}</span>
                        </div>

                        {/* Caption */}
                        <div className="p-4 rounded-xl bg-dark-800 border border-dark-600">
                            <p className="text-dark-200 text-sm whitespace-pre-wrap leading-relaxed">
                                {result.caption}
                            </p>

                            {result.hashtags?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-3">
                                    {result.hashtags.map((tag: string, i: number) => (
                                        <span key={i} className="text-xs text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Edit buttons */}
                        <div className="flex gap-2 mt-4">
                            <button
                                className="btn btn-ghost flex-1 text-sm"
                                onClick={() => setStep('prompt')}
                            >
                                ✏️ Sửa Prompt & Tạo Lại
                            </button>
                            <button
                                className="btn btn-ghost text-sm"
                                onClick={handleStartOver}
                            >
                                🔄 Bắt Đầu Lại
                            </button>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="glass-card p-6">
                        <h2 className="text-lg font-semibold text-dark-100 mb-4">🚀 Hành Động</h2>

                        {!result.saved && !result.id ? (
                            <div className="space-y-3">
                                <p className="text-sm text-dark-400">Lưu bài viết này vào hệ thống để lên lịch hoặc đăng ngay.</p>
                                <button
                                    className="btn btn-primary w-full"
                                    onClick={handleSavePost}
                                    disabled={loading}
                                >
                                    {loading ? 'Đang lưu...' : '💾 Lưu Bài Viết'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="p-3 rounded-xl bg-green-900/20 border border-green-800/30 text-green-300 text-sm">
                                    ✅ Đã lưu vào hệ thống
                                </div>

                                {result.status !== 'PUBLISHED' && result.status !== 'SCHEDULED' && (
                                    <>
                                        {/* Schedule */}
                                        <div>
                                            <label className="label text-xs">Lên lịch đăng</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="datetime-local"
                                                    className="input flex-1"
                                                    value={scheduleDate}
                                                    onChange={(e) => setScheduleDate(e.target.value)}
                                                />
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={handleSchedule}
                                                    disabled={scheduling || !scheduleDate}
                                                >
                                                    {scheduling ? '...' : '📅 Lên lịch'}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Publish now */}
                                        <button
                                            className="btn btn-primary w-full"
                                            onClick={handlePublishNow}
                                            disabled={publishing}
                                        >
                                            {publishing ? (
                                                <span className="flex items-center gap-2 justify-center">
                                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                    </svg>
                                                    Đang đăng...
                                                </span>
                                            ) : (
                                                '🚀 Đăng Ngay Lên Facebook'
                                            )}
                                        </button>
                                    </>
                                )}

                                {result.status === 'PUBLISHED' && (
                                    <div className="p-4 rounded-xl bg-green-900/20 border border-green-800/30 text-center">
                                        <p className="text-green-300 font-medium">🎉 Bài viết đã được đăng thành công!</p>
                                    </div>
                                )}

                                {result.status === 'SCHEDULED' && (
                                    <div className="p-4 rounded-xl bg-amber-900/20 border border-amber-800/30 text-center">
                                        <p className="text-amber-300 font-medium">📅 Bài viết sẽ tự động đăng vào thời gian đã chọn</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
