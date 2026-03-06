import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SettingsService {
    private readonly logger = new Logger(SettingsService.name);

    constructor(private prisma: PrismaService) { }

    async getSettings(tenantId: string) {
        let settings = await this.prisma.tenantSettings.findUnique({
            where: { tenantId },
        });

        if (!settings) {
            settings = await this.prisma.tenantSettings.create({
                data: { tenantId },
            });
        }

        return {
            id: settings.id,
            aiProvider: settings.aiProvider || 'gemini',
            geminiApiKey: settings.geminiApiKey ? this.maskKey(settings.geminiApiKey) : null,
            openaiApiKey: settings.openaiApiKey ? this.maskKey(settings.openaiApiKey) : null,
            openaiModel: settings.openaiModel,
            facebookAppId: settings.facebookAppId || null,
            facebookAppSecret: settings.facebookAppSecret ? this.maskKey(settings.facebookAppSecret) : null,
            hasGeminiKey: !!settings.geminiApiKey,
            hasOpenaiKey: !!settings.openaiApiKey,
            hasFacebookCredentials: !!(settings.facebookAppId && settings.facebookAppSecret),
        };
    }

    async getRawSettings(tenantId: string) {
        return this.prisma.tenantSettings.findUnique({
            where: { tenantId },
        });
    }

    async updateSettings(tenantId: string, data: {
        aiProvider?: string;
        geminiApiKey?: string;
        openaiApiKey?: string;
        openaiModel?: string;
        facebookAppId?: string;
        facebookAppSecret?: string;
    }) {
        const updateData: any = {};

        if (data.aiProvider !== undefined) {
            updateData.aiProvider = data.aiProvider;
        }
        if (data.geminiApiKey !== undefined && !data.geminiApiKey.includes('****')) {
            updateData.geminiApiKey = data.geminiApiKey || null;
        }
        if (data.openaiApiKey !== undefined && !data.openaiApiKey.includes('****')) {
            updateData.openaiApiKey = data.openaiApiKey || null;
        }
        if (data.openaiModel !== undefined) {
            updateData.openaiModel = data.openaiModel;
        }
        if (data.facebookAppId !== undefined) {
            updateData.facebookAppId = data.facebookAppId || null;
        }
        if (data.facebookAppSecret !== undefined && !data.facebookAppSecret.includes('****')) {
            updateData.facebookAppSecret = data.facebookAppSecret || null;
        }

        const settings = await this.prisma.tenantSettings.upsert({
            where: { tenantId },
            create: { tenantId, ...updateData },
            update: updateData,
        });

        this.logger.log(`Settings updated for tenant ${tenantId}`);

        return {
            id: settings.id,
            aiProvider: settings.aiProvider || 'gemini',
            geminiApiKey: settings.geminiApiKey ? this.maskKey(settings.geminiApiKey) : null,
            openaiApiKey: settings.openaiApiKey ? this.maskKey(settings.openaiApiKey) : null,
            openaiModel: settings.openaiModel,
            facebookAppId: settings.facebookAppId || null,
            facebookAppSecret: settings.facebookAppSecret ? this.maskKey(settings.facebookAppSecret) : null,
            hasGeminiKey: !!settings.geminiApiKey,
            hasOpenaiKey: !!settings.openaiApiKey,
            hasFacebookCredentials: !!(settings.facebookAppId && settings.facebookAppSecret),
        };
    }

    private maskKey(key: string): string {
        if (key.length <= 8) return '****';
        return key.substring(0, 4) + '****' + key.substring(key.length - 4);
    }
}
