'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function SocialAccountsPage() {
    const [accounts, setAccounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [connectResult, setConnectResult] = useState<any>(null);

    // Token paste form
    const [showTokenForm, setShowTokenForm] = useState(false);
    const [token, setToken] = useState('');
    const [connecting, setConnecting] = useState(false);

    useEffect(() => {
        loadAccounts();
    }, []);

    async function loadAccounts() {
        try {
            const res = await api.getSocialAccounts();
            setAccounts(res.data || []);
        } catch (err) {
            console.error('Failed to load accounts', err);
        } finally {
            setLoading(false);
        }
    }

    async function handleConnectWithToken() {
        if (!token.trim()) return;
        setConnecting(true);
        setConnectResult(null);

        try {
            const res = await api.connectWithToken(token.trim());
            setConnectResult(res.data);
            setToken('');
            setShowTokenForm(false);
            loadAccounts();
        } catch (err: any) {
            setConnectResult({ error: err.message });
        } finally {
            setConnecting(false);
        }
    }

    async function handleDisconnect(id: string) {
        if (!confirm('Bạn có chắc muốn ngắt kết nối tài khoản này?')) return;
        try {
            await api.disconnectAccount(id);
            loadAccounts();
        } catch (err) {
            console.error('Disconnect failed', err);
        }
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-dark-50">📱 Kết Nối Mạng Xã Hội</h1>
                <p className="text-dark-400 mt-1">Kết nối Facebook Page để đăng bài tự động</p>
            </div>

            {/* Connect result message */}
            {connectResult && (
                <div className={`p-4 rounded-xl ${connectResult.error
                    ? 'bg-red-900/20 border border-red-800/30 text-red-300'
                    : 'bg-green-900/20 border border-green-800/30 text-green-300'
                    }`}>
                    {connectResult.error ? (
                        <p>❌ {connectResult.error}</p>
                    ) : (
                        <p>✅ Kết nối thành công! Page: <strong>{connectResult.pages?.join(', ')}</strong></p>
                    )}
                </div>
            )}

            {/* Connect Section */}
            <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-dark-100 mb-4">🔗 Kết Nối Facebook Page</h2>

                {!showTokenForm ? (
                    <div className="space-y-4">
                        {/* Main button */}
                        <button
                            onClick={() => setShowTokenForm(true)}
                            className="flex items-center gap-4 p-5 rounded-xl bg-dark-800 border-2 border-dark-600 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all w-full text-left"
                        >
                            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                                f
                            </div>
                            <div>
                                <p className="font-semibold text-dark-100 text-lg">Kết nối Facebook Page</p>
                                <p className="text-sm text-dark-500 mt-0.5">
                                    Dán Page Access Token để kết nối nhanh
                                </p>
                            </div>
                            <span className="ml-auto text-dark-500 text-2xl">→</span>
                        </button>

                        {/* Coming soon */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-800/50 border border-dark-700 opacity-50 cursor-not-allowed">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg flex-shrink-0">📷</div>
                                <div>
                                    <p className="font-medium text-dark-300 text-sm">Instagram</p>
                                    <p className="text-xs text-dark-600">Sắp ra mắt</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-800/50 border border-dark-700 opacity-50 cursor-not-allowed">
                                <div className="w-10 h-10 rounded-xl bg-dark-600 flex items-center justify-center text-lg flex-shrink-0">🎵</div>
                                <div>
                                    <p className="font-medium text-dark-300 text-sm">TikTok</p>
                                    <p className="text-xs text-dark-600">Sắp ra mắt</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-medium text-dark-200">🔑 Dán Page Access Token</h3>
                            <button onClick={() => setShowTokenForm(false)} className="btn btn-ghost text-xs">← Quay lại</button>
                        </div>

                        {/* Steps guide */}
                        <div className="p-4 rounded-xl bg-blue-900/10 border border-blue-800/30 space-y-2">
                            <p className="text-sm font-medium text-blue-300">📋 Cách lấy token:</p>
                            <ol className="text-xs text-dark-400 space-y-1.5 list-decimal list-inside">
                                <li>
                                    Vào{' '}
                                    <a href="https://developers.facebook.com/tools/explorer/" target="_blank" className="text-blue-400 hover:text-blue-300 underline">
                                        Graph API Explorer
                                    </a>
                                </li>
                                <li>Ở &quot;Meta App&quot;, chọn app của bạn (hoặc tạo mới)</li>
                                <li>Ở &quot;User or Page&quot;, chọn <strong>&quot;Page Access Token&quot;</strong> → chọn Page cần kết nối</li>
                                <li>Tick permissions: <code className="text-xs bg-dark-700 px-1 rounded">pages_manage_posts</code>, <code className="text-xs bg-dark-700 px-1 rounded">pages_read_engagement</code></li>
                                <li>Bấm <strong>&quot;Generate Access Token&quot;</strong> → cho phép → copy token</li>
                            </ol>
                        </div>

                        {/* Token input */}
                        <div>
                            <textarea
                                className="textarea font-mono text-xs"
                                rows={3}
                                placeholder="Dán Page Access Token vào đây..."
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                            />
                        </div>

                        <button
                            className="btn btn-primary w-full"
                            onClick={handleConnectWithToken}
                            disabled={connecting || !token.trim()}
                        >
                            {connecting ? (
                                <span className="flex items-center gap-2 justify-center">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Đang xác thực token...
                                </span>
                            ) : (
                                '🔗 Kết Nối Facebook Page'
                            )}
                        </button>

                        <p className="text-xs text-dark-600 text-center">
                            ⏱ Token từ Graph Explorer sống ~1 giờ. Để dùng lâu dài, cần tạo Long-lived Token.
                        </p>
                    </div>
                )}
            </div>

            {/* Connected accounts */}
            <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-dark-100 mb-4">
                    ✅ Tài Khoản Đã Kết Nối ({accounts.length})
                </h2>

                {loading ? (
                    <div className="text-dark-400 animate-pulse">Đang tải...</div>
                ) : accounts.length === 0 ? (
                    <div className="text-center py-8">
                        <span className="text-4xl block mb-3">🔌</span>
                        <p className="text-dark-400">Chưa kết nối tài khoản nào</p>
                        <p className="text-dark-500 text-sm mt-1">Bấm &quot;Kết nối Facebook Page&quot; bên trên để bắt đầu</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {accounts.map((account: any) => (
                            <div
                                key={account.id}
                                className="flex items-center justify-between p-4 rounded-xl bg-dark-800/50 border border-dark-600"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                                        f
                                    </div>
                                    <div>
                                        <p className="font-medium text-dark-100">
                                            {account.pageName || account.accountName}
                                        </p>
                                        <p className="text-xs text-dark-500">
                                            {account.platform} • Kết nối {new Date(account.connectedAt).toLocaleDateString('vi-VN')}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="badge bg-green-900/50 text-green-300">Active</span>
                                    <button
                                        onClick={() => handleDisconnect(account.id)}
                                        className="btn btn-ghost text-xs text-red-400 hover:text-red-300"
                                    >
                                        Ngắt kết nối
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Info box */}
            <div className="glass-card p-5 border-l-4 border-primary-500">
                <h3 className="text-sm font-semibold text-primary-300 mb-2">💡 Hướng dẫn</h3>
                <ul className="text-dark-400 text-sm space-y-1">
                    <li>• Lấy Page Access Token từ <a href="https://developers.facebook.com/tools/explorer/" target="_blank" className="text-blue-400 hover:text-blue-300">Graph API Explorer</a></li>
                    <li>• Dán token → hệ thống tự xác thực và lấy thông tin Page</li>
                    <li>• Sau khi kết nối, bạn có thể đăng bài tự động lên Page đó</li>
                    <li>• Token từ Graph Explorer sống ~1 giờ, nhưng đủ để test</li>
                </ul>
            </div>
        </div>
    );
}
