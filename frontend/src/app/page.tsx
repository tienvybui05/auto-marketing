'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

export default function HomePage() {
    const router = useRouter();
    const { isAuthenticated, loadFromStorage } = useAuthStore();

    useEffect(() => {
        loadFromStorage();
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/dashboard');
        } else {
            router.push('/login');
        }
    }, [isAuthenticated, router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-pulse">
                <div className="text-2xl font-bold gradient-text">Auto Marketing Tool</div>
                <p className="text-dark-400 mt-2">Đang tải...</p>
            </div>
        </div>
    );
}
