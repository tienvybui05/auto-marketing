import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SocialService {
    private readonly logger = new Logger(SocialService.name);

    constructor(
        private prisma: PrismaService,
        private config: ConfigService,
    ) { }

    // =============================================
    // CONNECT VIA DIRECT TOKEN (SIMPLE METHOD)
    // =============================================

    /**
     * Connect Facebook Page by pasting a Page Access Token directly.
     * Validates the token via Facebook Graph API and saves it.
     */
    async connectWithToken(token: string, tenantId: string) {
        try {
            // Validate token and get page info
            const res = await fetch(
                `https://graph.facebook.com/v21.0/me?fields=id,name,access_token&access_token=${token}`,
            );
            const data = await res.json();

            if (data.error) {
                throw new BadRequestException(
                    `Token không hợp lệ: ${data.error.message}`,
                );
            }

            const pageId = data.id;
            const pageName = data.name || 'Facebook Page';

            // Save as social account
            const account = await this.prisma.socialAccount.upsert({
                where: {
                    tenantId_platform_accountId: {
                        tenantId,
                        platform: 'FACEBOOK',
                        accountId: pageId,
                    },
                },
                update: {
                    accessToken: token,
                    accountName: pageName,
                    pageName: pageName,
                    pageId: pageId,
                    isActive: true,
                },
                create: {
                    tenantId,
                    platform: 'FACEBOOK',
                    accountId: pageId,
                    accountName: pageName,
                    pageId: pageId,
                    pageName: pageName,
                    accessToken: token,
                },
            });

            this.logger.log(`Facebook Page "${pageName}" (${pageId}) connected via token for tenant ${tenantId}`);

            return {
                connected: true,
                accounts: 1,
                pages: [pageName],
                pageId,
            };
        } catch (error) {
            if (error instanceof BadRequestException) throw error;
            this.logger.error('Failed to connect with token', error);
            throw new BadRequestException('Không thể xác thực token. Vui lòng kiểm tra lại.');
        }
    }

    // =============================================
    // CONNECT VIA OAUTH (ADVANCED METHOD)
    // =============================================

    getConnectUrl(): string {
        const appId = this.config.get<string>('FACEBOOK_APP_ID');
        const redirectUri = this.config.get<string>(
            'FACEBOOK_REDIRECT_URI',
            'http://localhost:3001/api/social/callback/facebook',
        );

        if (!appId || appId === 'your-facebook-app-id') {
            return `http://localhost:3001/api/social/callback/facebook?code=mock_code`;
        }

        const scopes = 'pages_manage_posts,pages_read_engagement,pages_show_list';
        return `https://www.facebook.com/v21.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=${scopes}&response_type=code`;
    }

    async handleCallback(code: string, tenantId: string) {
        const appId = this.config.get<string>('FACEBOOK_APP_ID');
        const appSecret = this.config.get<string>('FACEBOOK_APP_SECRET');
        const redirectUri = this.config.get<string>('FACEBOOK_REDIRECT_URI');

        if (!appId || appId === 'your-facebook-app-id' || code === 'mock_code') {
            return this.mockConnect(tenantId);
        }

        try {
            const tokenUrl = `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri!)}&client_secret=${appSecret}&code=${code}`;
            const tokenRes = await fetch(tokenUrl);
            const tokenData = await tokenRes.json();

            if (tokenData.error) {
                throw new BadRequestException(tokenData.error.message);
            }

            const userAccessToken = tokenData.access_token;
            const pagesUrl = `https://graph.facebook.com/v21.0/me/accounts?access_token=${userAccessToken}`;
            const pagesRes = await fetch(pagesUrl);
            const pagesData = await pagesRes.json();

            if (!pagesData.data || pagesData.data.length === 0) {
                throw new BadRequestException('No Facebook Pages found.');
            }

            const accounts = [];
            for (const page of pagesData.data) {
                const account = await this.prisma.socialAccount.upsert({
                    where: {
                        tenantId_platform_accountId: {
                            tenantId,
                            platform: 'FACEBOOK',
                            accountId: page.id,
                        },
                    },
                    update: {
                        accessToken: page.access_token,
                        accountName: page.name,
                        pageName: page.name,
                        isActive: true,
                    },
                    create: {
                        tenantId,
                        platform: 'FACEBOOK',
                        accountId: page.id,
                        accountName: page.name,
                        pageId: page.id,
                        pageName: page.name,
                        accessToken: page.access_token,
                    },
                });
                accounts.push(account);
            }

            return { connected: true, accounts: accounts.length, pages: pagesData.data.map((p: any) => p.name) };
        } catch (error) {
            this.logger.error('Facebook OAuth callback failed', error);
            throw error;
        }
    }

    // =============================================
    // CRUD
    // =============================================

    async findAll(tenantId: string) {
        return this.prisma.socialAccount.findMany({
            where: { tenantId, isActive: true },
            select: {
                id: true,
                platform: true,
                accountName: true,
                pageName: true,
                pageId: true,
                isActive: true,
                connectedAt: true,
            },
        });
    }

    async disconnect(id: string, tenantId: string) {
        const account = await this.prisma.socialAccount.findFirst({
            where: { id, tenantId },
        });
        if (!account) throw new NotFoundException('Social account not found');

        await this.prisma.socialAccount.update({
            where: { id },
            data: { isActive: false },
        });
        return { disconnected: true };
    }

    // =============================================
    // PUBLISH
    // =============================================

    async publishToFacebook(postId: string, tenantId: string): Promise<{ success: boolean; platformPostId?: string; error?: string }> {
        const post = await this.prisma.post.findFirst({
            where: { id: postId, tenantId },
            include: { media: true },
        });
        if (!post) throw new NotFoundException('Post not found');

        const socialAccount = await this.prisma.socialAccount.findFirst({
            where: { tenantId, platform: 'FACEBOOK', isActive: true },
        });
        if (!socialAccount) {
            throw new BadRequestException('Chưa kết nối Facebook Page. Vui lòng kết nối trước.');
        }

        // If token is mock, use mock mode
        if (socialAccount.accessToken === 'mock_access_token') {
            return this.mockPublish(postId, tenantId);
        }

        try {
            const pageId = socialAccount.pageId || socialAccount.accountId;
            const accessToken = socialAccount.accessToken;

            let result: any;
            const imageMedia = post.media.find((m) => m.type === 'IMAGE');

            if (imageMedia && imageMedia.url.startsWith('http')) {
                const url = `https://graph.facebook.com/v21.0/${pageId}/photos`;
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        url: imageMedia.url,
                        message: this.formatCaption(post.caption, post.hashtags),
                        access_token: accessToken,
                    }),
                });
                result = await res.json();
            } else {
                const url = `https://graph.facebook.com/v21.0/${pageId}/feed`;
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: this.formatCaption(post.caption, post.hashtags),
                        access_token: accessToken,
                    }),
                });
                result = await res.json();
            }

            if (result.error) {
                await this.prisma.publishLog.create({
                    data: { postId, platform: 'FACEBOOK', status: 'failed', errorMessage: result.error.message },
                });
                return { success: false, error: result.error.message };
            }

            const platformPostId = result.id || result.post_id;

            await this.prisma.publishLog.create({
                data: { postId, platform: 'FACEBOOK', platformPostId, status: 'success' },
            });

            await this.prisma.post.update({
                where: { id: postId },
                data: { status: 'PUBLISHED', publishedAt: new Date() },
            });

            return { success: true, platformPostId };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`Failed to publish post ${postId}`, error);

            await this.prisma.publishLog.create({
                data: { postId, platform: 'FACEBOOK', status: 'failed', errorMessage },
            });

            return { success: false, error: errorMessage };
        }
    }

    private formatCaption(caption: string | null, hashtags: string[]): string {
        let text = caption || '';
        if (hashtags.length > 0) text += '\n\n' + hashtags.join(' ');
        return text;
    }

    // =============================================
    // MOCK MODE
    // =============================================

    private async mockConnect(tenantId: string) {
        await this.prisma.socialAccount.upsert({
            where: {
                tenantId_platform_accountId: {
                    tenantId,
                    platform: 'FACEBOOK',
                    accountId: 'mock_page_123',
                },
            },
            update: { accessToken: 'mock_access_token', isActive: true },
            create: {
                tenantId,
                platform: 'FACEBOOK',
                accountId: 'mock_page_123',
                accountName: 'Demo Facebook Page',
                pageId: 'mock_page_123',
                pageName: 'Demo Facebook Page',
                accessToken: 'mock_access_token',
            },
        });

        return { connected: true, accounts: 1, pages: ['Demo Facebook Page (Mock Mode)'], mock: true };
    }

    private async mockPublish(postId: string, tenantId: string) {
        const mockPlatformPostId = `mock_${Date.now()}`;

        await this.prisma.publishLog.create({
            data: { postId, platform: 'FACEBOOK', platformPostId: mockPlatformPostId, status: 'success' },
        });

        await this.prisma.post.update({
            where: { id: postId },
            data: { status: 'PUBLISHED', publishedAt: new Date() },
        });

        this.logger.log(`📱 [MOCK] Post ${postId} published (mock ID: ${mockPlatformPostId})`);
        return { success: true, platformPostId: mockPlatformPostId, mock: true };
    }
}
