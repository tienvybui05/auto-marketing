import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GenerateCaptionDto } from './dto/generate-caption.dto';

@ApiTags('AI')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
    constructor(private aiService: AiService) { }

    /**
     * Step 1: Generate prompt text from user parameters (keyword, tone, goal...)
     * Returns the prompt that user can review and edit before sending to AI
     */
    @Post('generate-prompt')
    @ApiOperation({ summary: 'Generate AI prompt from parameters (for user to review/edit)' })
    async generatePrompt(@Body() dto: GenerateCaptionDto) {
        const prompt = this.aiService.buildPromptForUser(dto);
        return {
            success: true,
            data: {
                systemPrompt: prompt.system,
                userPrompt: prompt.user,
                fullPrompt: prompt.full,
            },
        };
    }

    /**
     * Step 2: Generate content from user-edited prompt
     */
    @Post('generate-from-prompt')
    @ApiOperation({ summary: 'Generate content from a custom/edited prompt' })
    async generateFromPrompt(
        @Req() req: any,
        @Body() body: { prompt: string; platform?: string },
    ) {
        const tenantId = req.user.tenantId;
        const result = await this.aiService.generateFromCustomPrompt(body.prompt, tenantId);
        return { success: true, data: result };
    }

    @Post('generate-caption')
    @ApiOperation({ summary: 'Generate marketing caption using AI' })
    async generateCaption(@Req() req: any, @Body() dto: GenerateCaptionDto) {
        const tenantId = req.user.tenantId;
        const result = await this.aiService.generateCaption(dto, tenantId);
        return { success: true, data: result };
    }

    @Post('generate-content')
    @ApiOperation({ summary: 'Generate full content (caption + image)' })
    async generateContent(@Req() req: any, @Body() dto: GenerateCaptionDto) {
        const tenantId = req.user.tenantId;
        const result = await this.aiService.generateFullContent(dto, tenantId);
        return { success: true, data: result };
    }
}
