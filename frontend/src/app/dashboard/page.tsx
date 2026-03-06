'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';

interface Stats {
    total: number;
    draft: number;
    ready: number;
    scheduled: number;
    published: number;
    failed: number;
}

export default function DashboardPage() {
    const { tenant } = useAuthStore();
    const [stats, setStats] = useState<Stats | null>(null);
    const [recentPosts, setRecentPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            const [statsRes, postsRes] = await Promise.all([
                api.getPostStats(),
                api.getPosts({ limit: 5 }),
            ]);
            setStats(statsRes.data);
            setRecentPosts(postsRes.data || []);
        } catch (err) {
            console.error('Failed to load dashboard data', err);
        } finally {
            setLoading(false);
        }
    }

    const statCards = stats
        ? [
            { label: 'Tổng bài viết', value: stats.total, icon: '📄', color: 'from-blue-500 to-blue-600' },
            { label: 'Sẵn sàng', value: stats.ready, icon: '✅', color: 'from-emerald-500 to-emerald-600' },
            { label: 'Đã lên lịch', value: stats.scheduled, icon: '📅', color: 'from-amber-500 to-amber-600' },
            { label: 'Đã đăng', value: stats.published, icon: '🚀', color: 'from-purple-500 to-purple-600' },
        ]
        : [];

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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-pulse text-dark-400">Đang tải dữ liệu...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-dark-50">
                    Xin chào 👋
                </h1>
                <p className="text-dark-400 mt-1">
                    Chào mừng đến với <span className="text-primary-400">{tenant?.name}</span>
                </p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => (
                    <div key={card.label} className="glass-card p-5 hover:scale-[1.02] transition-all-smooth">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-2xl">{card.icon}</span>
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${card.color} opacity-20`} />
                        </div>
                        <p className="text-3xl font-bold text-dark-50">{card.value}</p>
                        <p className="text-sm text-dark-400 mt-1">{card.label}</p>
                    </div>
                ))}
            </div>

            {/* Quick actions */}
            <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-dark-100 mb-4">⚡ Hành Động Nhanh</h2>
                <div className="flex flex-wrap gap-3">
                    <Link href="/dashboard/create" className="btn btn-primary">
                        🤖 Tạo bài bằng AI
                    </Link>
                    <Link href="/dashboard/content" className="btn btn-secondary">
                        📝 Quản lý nội dung
                    </Link>
                    <Link href="/dashboard/social" className="btn btn-secondary">
                        📱 Kết nối Facebook
                    </Link>
                </div>
            </div>

            {/* Recent posts */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-dark-100">📋 Bài Viết Gần Đây</h2>
                    <Link href="/dashboard/content" className="text-sm text-primary-400 hover:text-primary-300">
                        Xem tất cả →
                    </Link>
                </div>

                {recentPosts.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-dark-500 text-lg mb-2">Chưa có bài viết nào</p>
                        <p className="text-dark-600 text-sm mb-4">Bắt đầu bằng cách tạo bài viết đầu tiên với AI</p>
                        <Link href="/dashboard/create" className="btn btn-primary">
                            🤖 Tạo bài ngay
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentPosts.map((post: any) => (
                            <div
                                key={post.id}
                                className="flex items-start gap-4 p-4 rounded-xl bg-dark-800/50 hover:bg-dark-800 transition-all-smooth"
                            >
                                {/* Thumbnail */}
                                {post.media?.[0]?.url ? (
                                    <img
                                        src={post.media[0].url}
                                        alt=""
                                        className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                                    />
                                ) : (
                                    <div className="w-14 h-14 rounded-lg bg-dark-700 flex items-center justify-center text-dark-500 flex-shrink-0">
                                        📝
                                    </div>
                                )}

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-dark-200 line-clamp-2">
                                        {post.caption?.substring(0, 120) || 'Chưa có caption'}
                                        {(post.caption?.length || 0) > 120 ? '...' : ''}
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`badge ${getStatusBadge(post.status)}`}>
                                            {getStatusLabel(post.status)}
                                        </span>
                                        <span className="text-xs text-dark-500">
                                            {post.platform}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
