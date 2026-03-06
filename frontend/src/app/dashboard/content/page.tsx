'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function ContentListPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [publishingId, setPublishingId] = useState<string | null>(null);

    useEffect(() => {
        loadPosts();
    }, [filter]);

    async function loadPosts() {
        setLoading(true);
        try {
            const res = await api.getPosts({ status: filter || undefined, limit: 50 });
            setPosts(res.data || []);
        } catch (err) {
            console.error('Failed to load posts', err);
        } finally {
            setLoading(false);
        }
    }

    async function handlePublish(postId: string) {
        setPublishingId(postId);
        try {
            await api.publishPost(postId);
            loadPosts();
        } catch (err) {
            console.error('Publish failed', err);
        } finally {
            setPublishingId(null);
        }
    }

    async function handleDelete(postId: string) {
        if (!confirm('Bạn có chắc muốn xóa bài viết này?')) return;
        try {
            await api.deletePost(postId);
            loadPosts();
        } catch (err) {
            console.error('Delete failed', err);
        }
    }

    function getStatusBadge(status: string) {
        const map: Record<string, string> = {
            DRAFT: 'badge-draft',
            READY: 'badge-ready',
            SCHEDULED: 'badge-scheduled',
            PUBLISHED: 'badge-published',
            FAILED: 'badge-failed',
            GENERATING: 'badge-generating',
            PUBLISHING: 'badge-publishing',
        };
        return map[status] || 'badge-draft';
    }

    function getStatusLabel(status: string) {
        const map: Record<string, string> = {
            DRAFT: 'Nháp',
            READY: 'Sẵn sàng',
            SCHEDULED: 'Đã lên lịch',
            PUBLISHED: 'Đã đăng',
            FAILED: 'Lỗi',
            GENERATING: 'Đang tạo',
            PUBLISHING: 'Đang đăng',
        };
        return map[status] || status;
    }

    const statusFilters = [
        { value: '', label: 'Tất cả' },
        { value: 'READY', label: 'Sẵn sàng' },
        { value: 'SCHEDULED', label: 'Đã lên lịch' },
        { value: 'PUBLISHED', label: 'Đã đăng' },
        { value: 'DRAFT', label: 'Nháp' },
        { value: 'FAILED', label: 'Lỗi' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-dark-50">📝 Quản Lý Nội Dung</h1>
                    <p className="text-dark-400 mt-1">
                        Quản lý tất cả bài viết của bạn
                    </p>
                </div>
                <Link href="/dashboard/create" className="btn btn-primary">
                    🤖 Tạo bài mới
                </Link>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {statusFilters.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => setFilter(f.value)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all-smooth ${filter === f.value
                                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                : 'text-dark-400 bg-dark-800 hover:bg-dark-700 border border-dark-700'
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Posts list */}
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <div className="animate-pulse text-dark-400">Đang tải...</div>
                </div>
            ) : posts.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <span className="text-5xl block mb-4">📭</span>
                    <p className="text-dark-400 text-lg">Không có bài viết nào</p>
                    <p className="text-dark-500 text-sm mt-1 mb-4">
                        {filter ? 'Thử chọn filter khác' : 'Tạo bài viết đầu tiên của bạn ngay'}
                    </p>
                    <Link href="/dashboard/create" className="btn btn-primary">
                        🤖 Tạo bài bằng AI
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            className="glass-card p-5 hover:border-dark-500 transition-all-smooth"
                        >
                            <div className="flex gap-4">
                                {/* Thumbnail */}
                                {post.media?.[0]?.url ? (
                                    <img
                                        src={post.media[0].url}
                                        alt=""
                                        className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-xl bg-dark-700 flex items-center justify-center text-2xl flex-shrink-0">
                                        📝
                                    </div>
                                )}

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-dark-200 line-clamp-2 mb-2">
                                        {post.caption?.substring(0, 200) || 'Chưa có caption'}
                                    </p>

                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className={`badge ${getStatusBadge(post.status)}`}>
                                            {getStatusLabel(post.status)}
                                        </span>
                                        <span className="text-xs text-dark-500">{post.platform}</span>
                                        {post.scheduledAt && (
                                            <span className="text-xs text-amber-400">
                                                📅 {new Date(post.scheduledAt).toLocaleString('vi-VN')}
                                            </span>
                                        )}
                                        {post.publishedAt && (
                                            <span className="text-xs text-green-400">
                                                ✅ {new Date(post.publishedAt).toLocaleString('vi-VN')}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    {(post.status === 'READY' || post.status === 'SCHEDULED') && (
                                        <button
                                            onClick={() => handlePublish(post.id)}
                                            disabled={publishingId === post.id}
                                            className="btn btn-primary text-xs px-3 py-1.5"
                                        >
                                            {publishingId === post.id ? '...' : '🚀 Đăng'}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(post.id)}
                                        className="btn btn-ghost text-xs text-red-400 hover:text-red-300 px-2 py-1.5"
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
