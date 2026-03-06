import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { SocialService } from '../social/social.service';

@Injectable()
export class SchedulerService {
    private readonly logger = new Logger(SchedulerService.name);
    private isRunning = false;

    constructor(
        private prisma: PrismaService,
        private socialService: SocialService,
    ) { }

    /**
     * Check for scheduled posts every minute and publish them
     */
    @Cron(CronExpression.EVERY_MINUTE)
    async handleScheduledPosts() {
        if (this.isRunning) {
            return; // Prevent concurrent runs
        }

        this.isRunning = true;

        try {
            const now = new Date();

            // Find all posts that are scheduled and due
            const duePosts = await this.prisma.post.findMany({
                where: {
                    status: 'SCHEDULED',
                    scheduledAt: { lte: now },
                    retryCount: { lt: 3 }, // Max 3 retries
                },
                include: {
                    tenant: true,
                    media: true,
                },
                take: 10, // Process max 10 at a time
            });

            if (duePosts.length === 0) {
                this.isRunning = false;
                return;
            }

            this.logger.log(`📅 Found ${duePosts.length} scheduled post(s) to publish`);

            for (const post of duePosts) {
                try {
                    // Update status to PUBLISHING
                    await this.prisma.post.update({
                        where: { id: post.id },
                        data: { status: 'PUBLISHING' },
                    });

                    // Publish based on platform
                    if (post.platform === 'FACEBOOK') {
                        const result = await this.socialService.publishToFacebook(
                            post.id,
                            post.tenantId,
                        );

                        if (result.success) {
                            this.logger.log(
                                `✅ Post ${post.id} published to Facebook (ID: ${result.platformPostId})`,
                            );
                        } else {
                            this.logger.warn(
                                `⚠️ Post ${post.id} failed to publish: ${result.error}`,
                            );

                            // Increment retry count
                            await this.prisma.post.update({
                                where: { id: post.id },
                                data: {
                                    status: post.retryCount + 1 >= 3 ? 'FAILED' : 'SCHEDULED',
                                    retryCount: { increment: 1 },
                                    errorMessage: result.error,
                                },
                            });
                        }
                    } else {
                        this.logger.warn(
                            `Platform ${post.platform} not yet supported. Post ${post.id} skipped.`,
                        );
                        await this.prisma.post.update({
                            where: { id: post.id },
                            data: { status: 'SCHEDULED' }, // Keep scheduled for now
                        });
                    }
                } catch (error) {
                    this.logger.error(`Error publishing post ${post.id}`, error);

                    await this.prisma.post.update({
                        where: { id: post.id },
                        data: {
                            status: post.retryCount + 1 >= 3 ? 'FAILED' : 'SCHEDULED',
                            retryCount: { increment: 1 },
                            errorMessage:
                                error instanceof Error ? error.message : 'Unknown error',
                        },
                    });
                }
            }
        } finally {
            this.isRunning = false;
        }
    }
}
