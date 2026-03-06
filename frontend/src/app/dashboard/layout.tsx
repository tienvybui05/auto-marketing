'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/dashboard/content', label: 'Nội dung', icon: '📝' },
    { path: '/dashboard/create', label: 'Tạo bài AI', icon: '🤖' },
    { path: '/dashboard/social', label: 'Kết nối MXH', icon: '📱' },
    { path: '/dashboard/settings', label: 'Cài đặt', icon: '⚙️' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, tenant, isAuthenticated, loadFromStorage, logout } = useAuthStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        loadFromStorage();
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && !isAuthenticated) {
            router.push('/login');
        }
    }, [mounted, isAuthenticated, router]);

    if (!mounted || !isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-pulse text-dark-400">Đang tải...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <aside className="w-64 bg-dark-900 border-r border-dark-700 flex flex-col fixed h-full z-20">
                {/* Logo */}
                <div className="p-5 border-b border-dark-700">
                    <Link href="/dashboard" className="text-xl font-bold gradient-text">
                        🚀 Auto Marketing
                    </Link>
                </div>

                {/* Nav */}
                <nav className="flex-1 p-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                href={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all-smooth ${isActive
                                    ? 'bg-gradient-to-r from-primary-500/20 to-accent-600/20 text-primary-300 border border-primary-500/20'
                                    : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'
                                    }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User info */}
                <div className="p-4 border-t border-dark-700">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-primary-500 to-accent-600 flex items-center justify-center text-sm font-bold text-white">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-dark-100 truncate">{user?.name}</p>
                            <p className="text-xs text-dark-500 truncate">{tenant?.name}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            logout();
                            router.push('/login');
                        }}
                        className="w-full btn btn-ghost text-xs justify-start"
                    >
                        🚪 Đăng xuất
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 ml-64">
                <div className="p-6 max-w-7xl mx-auto">{children}</div>
            </main>
        </div>
    );
}
