import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
    constructor(private settingsService: SettingsService) { }

    @Get()
    async getSettings(@Req() req: any) {
        const data = await this.settingsService.getSettings(req.user.tenantId);
        return { success: true, data };
    }

    @Patch()
    async updateSettings(@Req() req: any, @Body() body: {
        aiProvider?: string;
        geminiApiKey?: string;
        openaiApiKey?: string;
        openaiModel?: string;
        facebookAppId?: string;
        facebookAppSecret?: string;
    }) {
        const data = await this.settingsService.updateSettings(req.user.tenantId, body);
        return { success: true, data, message: 'Cài đặt đã được cập nhật' };
    }
}
