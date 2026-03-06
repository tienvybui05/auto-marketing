import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreatePostDto } from './dto/create-post.dto';
import { GeneratePostDto } from './dto/generate-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostStatus, ApprovalStatus, PostType, Platform } from '@prisma/client';

@Injectable()
export class ContentService {
    private readonly logger = new Logger(ContentService.name);

    constructor(
        private prisma: PrismaService,
        private aiService: AiService,
    ) { }

    async findAll(tenantId: string, query: { status?: string; page?: number; limit?: number }) {
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = { tenantId };
        if (query.status) {
            where.status = query.status.toUpperCase();
        }

        const [posts, total] = await Promise.all([
            this.prisma.post.findMany({
                where,
                include: { media: true },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.post.count({ where }),
        ]);

        return {
            posts,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async findOne(id: string, tenantId: string) {
        const post = await this.prisma.post.findFirst({
            where: { id, tenantId },
            include: { media: true, publishLogs: true },
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    async create(tenantId: string, dto: CreatePostDto) {
        return this.prisma.post.create({
            data: {
                tenantId,
                type: (dto.type as PostType) || 'IMAGE',
                caption: dto.caption,
                platform: (dto.platform as Platform) || 'FACEBOOK',
                hashtags: dto.hashtags || [],
                status: 'DRAFT',
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
            },
            include: { media: true },
        });
    }

    async generatePost(tenantId: string, dto: GeneratePostDto) {
        // Create draft post
        const post = await this.prisma.post.create({
            data: {
                tenantId,
                type: 'IMAGE',
                platform: (dto.platform?.toUpperCase() as any) || 'FACEBOOK',
                status: 'GENERATING',
                promptUsed: dto.keyword,
            },
        });

        try {
            // Generate content with AI
            const content = await this.aiService.generateFullContent({
                keyword: dto.keyword,
                tone: dto.tone,
                goal: dto.goal,
                platform: dto.platform,
                additionalNotes: dto.additionalNotes,
            }, tenantId);

            // Update post with generated content
            const updatedPost = await this.prisma.post.update({
                where: { id: post.id },
                data: {
                    caption: content.caption,
                    hashtags: content.hashtags,
                    status: 'READY',
                    promptUsed: `Keyword: ${dto.keyword} | Tone: ${dto.tone || 'default'} | Goal: ${dto.goal || 'general'}`,
                },
            });

            // Save image as media if generated
            if (content.imageUrl) {
                await this.prisma.postMedia.create({
                    data: {
                        postId: post.id,
                        type: 'IMAGE',
                        url: content.imageUrl,
                        altText: content.imagePrompt || dto.keyword,
                    },
                });
            }

            return this.prisma.post.findFirst({
                where: { id: post.id },
                include: { media: true },
            });
        } catch (error) {
            this.logger.error(`Content generation failed for post ${post.id}`, error);

            await this.prisma.post.update({
                where: { id: post.id },
                data: {
                    status: 'FAILED',
                    errorMessage: error instanceof Error ? error.message : 'Generation failed',
                },
            });

            throw error;
        }
    }

    async update(id: string, tenantId: string, dto: UpdatePostDto) {
        await this.findOne(id, tenantId); // Check exists

        return this.prisma.post.update({
            where: { id },
            data: {
                caption: dto.caption,
                hashtags: dto.hashtags,
                platform: dto.platform ? (dto.platform.toUpperCase() as any) : undefined,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
                status: dto.status ? (dto.status.toUpperCase() as any) : undefined,
            },
            include: { media: true },
        });
    }

    async approve(id: string, tenantId: string, userId: string) {
        await this.findOne(id, tenantId);

        return this.prisma.post.update({
            where: { id },
            data: {
                approvalStatus: 'APPROVED',
                approvedById: userId,
            },
            include: { media: true },
        });
    }

    async schedule(id: string, tenantId: string, scheduledAt: string) {
        await this.findOne(id, tenantId);

        return this.prisma.post.update({
            where: { id },
            data: {
                scheduledAt: new Date(scheduledAt),
                status: 'SCHEDULED',
                approvalStatus: 'APPROVED',
            },
            include: { media: true },
        });
    }

    async delete(id: string, tenantId: string) {
        await this.findOne(id, tenantId);

        await this.prisma.post.delete({ where: { id } });
        return { deleted: true };
    }

    async getStats(tenantId: string) {
        const [total, draft, ready, scheduled, published, failed] = await Promise.all([
            this.prisma.post.count({ where: { tenantId } }),
            this.prisma.post.count({ where: { tenantId, status: 'DRAFT' } }),
            this.prisma.post.count({ where: { tenantId, status: 'READY' } }),
            this.prisma.post.count({ where: { tenantId, status: 'SCHEDULED' } }),
            this.prisma.post.count({ where: { tenantId, status: 'PUBLISHED' } }),
            this.prisma.post.count({ where: { tenantId, status: 'FAILED' } }),
        ]);

        return { total, draft, ready, scheduled, published, failed };
    }
}
