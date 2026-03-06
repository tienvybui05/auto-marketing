import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Auto Marketing Tool — AI Marketing Automation',
    description: 'Nền tảng SaaS tự động hóa marketing bằng AI',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="vi" className="dark">
            <body className="antialiased">{children}</body>
        </html>
    );
}
