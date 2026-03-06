import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Optional OpenAI import
let OpenAI: any;
try { OpenAI = require('openai').default || require('openai'); } catch { }

export interface GenerateCaptionParams {
    keyword: string;
    tone?: string;
    goal?: string;
    platform?: string;
    language?: string;
    additionalNotes?: string;
}

export interface GeneratedContent {
    caption: string;
    hashtags: string[];
    imageUrl?: string;
    imagePrompt?: string;
}

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);

    constructor(
        private config: ConfigService,
        private prisma: PrismaService,
    ) { }

    // =============================================
    // MAIN PUBLIC METHODS
    // =============================================

    async generateCaption(params: GenerateCaptionParams, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const provider = await this.getProvider(tenantId);

        if (provider === 'gemini') {
            return this.geminiGenerateCaption(params, tenantId);
        } else if (provider === 'openai') {
            return this.openaiGenerateCaption(params, tenantId);
        }

        this.logger.warn('No AI key configured — using mock mode');
        return this.mockGenerateCaption(params);
    }

    async generateFullContent(params: GenerateCaptionParams, tenantId?: string): Promise<GeneratedContent> {
        const { caption, hashtags } = await this.generateCaption(params, tenantId);

        // Generate image (only OpenAI DALL-E supports this, use placeholder for Gemini)
        const provider = await this.getProvider(tenantId);
        let imageUrl: string;
        let imagePrompt: string | undefined;

        if (provider === 'openai') {
            imagePrompt = await this.openaiGenerateImagePrompt(params.keyword, caption, tenantId);
            imageUrl = await this.openaiGenerateImage(imagePrompt, tenantId);
        } else {
            imageUrl = this.mockGenerateImage();
        }

        return { caption, hashtags, imageUrl, imagePrompt };
    }

    /**
     * PUBLIC: Build prompt text for user to review and edit
     */
    buildPromptForUser(params: GenerateCaptionParams): {
        system: string;
        user: string;
        full: string;
    } {
        const system = this.buildSystemPrompt(params);
        const user = this.buildUserPrompt(params);
        return {
            system,
            user,
            full: `${system}\n\n---\n\n${user}`,
        };
    }

    /**
     * PUBLIC: Generate content from user-edited prompt text
     */
    async generateFromCustomPrompt(customPrompt: string, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const provider = await this.getProvider(tenantId);

        if (provider === 'gemini') {
            return this.geminiGenerateFromPrompt(customPrompt, tenantId);
        } else if (provider === 'openai') {
            return this.openaiGenerateFromPrompt(customPrompt, tenantId);
        }

        this.logger.warn('No AI key configured — using mock mode');
        return this.mockGenerateCaption({ keyword: 'custom prompt' });
    }

    private async geminiGenerateFromPrompt(prompt: string, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const genAI = await this.getGeminiClient(tenantId);
        if (!genAI) return this.mockGenerateCaption({ keyword: 'custom' });

        try {
            const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            return this.parseAiResponse(text);
        } catch (error) {
            this.logger.error('Gemini custom prompt failed', error);
            return this.mockGenerateCaption({ keyword: 'custom' });
        }
    }

    private async openaiGenerateFromPrompt(prompt: string, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const openai = await this.getOpenAiClient(tenantId);
        if (!openai) return this.mockGenerateCaption({ keyword: 'custom' });

        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.8,
                max_tokens: 1000,
            });
            const content = response.choices[0]?.message?.content || '';
            return this.parseAiResponse(content);
        } catch (error) {
            this.logger.error('OpenAI custom prompt failed', error);
            return this.mockGenerateCaption({ keyword: 'custom' });
        }
    }

    // =============================================
    // PROVIDER DETECTION
    // =============================================

    private async getProvider(tenantId?: string): Promise<'gemini' | 'openai' | 'mock'> {
        if (tenantId) {
            const settings = await this.prisma.tenantSettings.findUnique({
                where: { tenantId },
            });

            if (settings) {
                const provider = settings.aiProvider || 'gemini';
                if (provider === 'gemini' && settings.geminiApiKey) return 'gemini';
                if (provider === 'openai' && settings.openaiApiKey) return 'openai';
                // If preferred provider has no key, try the other
                if (settings.geminiApiKey) return 'gemini';
                if (settings.openaiApiKey) return 'openai';
            }
        }

        // Fallback to .env
        const geminiKey = this.config.get<string>('GEMINI_API_KEY');
        if (geminiKey && geminiKey !== 'your-gemini-api-key-here') return 'gemini';

        const openaiKey = this.config.get<string>('OPENAI_API_KEY');
        if (openaiKey && openaiKey !== 'sk-your-openai-api-key-here') return 'openai';

        return 'mock';
    }

    // =============================================
    // GEMINI IMPLEMENTATION
    // =============================================

    private async getGeminiClient(tenantId?: string): Promise<GoogleGenerativeAI | null> {
        if (tenantId) {
            const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
            if (settings?.geminiApiKey) {
                return new GoogleGenerativeAI(settings.geminiApiKey);
            }
        }
        const envKey = this.config.get<string>('GEMINI_API_KEY');
        if (envKey && envKey !== 'your-gemini-api-key-here') {
            return new GoogleGenerativeAI(envKey);
        }
        return null;
    }

    private async geminiGenerateCaption(params: GenerateCaptionParams, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const genAI = await this.getGeminiClient(tenantId);
        if (!genAI) return this.mockGenerateCaption(params);

        try {
            const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

            const prompt = `${this.buildSystemPrompt(params)}

${this.buildUserPrompt(params)}`;

            const result = await model.generateContent(prompt);
            const text = result.response.text();
            return this.parseAiResponse(text);
        } catch (error) {
            this.logger.error('Gemini caption generation failed', error);
            return this.mockGenerateCaption(params);
        }
    }

    // =============================================
    // OPENAI IMPLEMENTATION
    // =============================================

    private async getOpenAiClient(tenantId?: string): Promise<any | null> {
        if (!OpenAI) return null;

        if (tenantId) {
            const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
            if (settings?.openaiApiKey) {
                return new OpenAI({ apiKey: settings.openaiApiKey });
            }
        }
        const envKey = this.config.get<string>('OPENAI_API_KEY');
        if (envKey && envKey !== 'sk-your-openai-api-key-here') {
            return new OpenAI({ apiKey: envKey });
        }
        return null;
    }

    private async openaiGenerateCaption(params: GenerateCaptionParams, tenantId?: string): Promise<{
        caption: string;
        hashtags: string[];
    }> {
        const openai = await this.getOpenAiClient(tenantId);
        if (!openai) return this.mockGenerateCaption(params);

        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: this.buildSystemPrompt(params) },
                    { role: 'user', content: this.buildUserPrompt(params) },
                ],
                temperature: 0.8,
                max_tokens: 1000,
            });
            const content = response.choices[0]?.message?.content || '';
            return this.parseAiResponse(content);
        } catch (error) {
            this.logger.error('OpenAI caption generation failed', error);
            return this.mockGenerateCaption(params);
        }
    }

    private async openaiGenerateImage(prompt: string, tenantId?: string): Promise<string> {
        const openai = await this.getOpenAiClient(tenantId);
        if (!openai) return this.mockGenerateImage();

        try {
            const response = await openai.images.generate({
                model: 'dall-e-3',
                prompt,
                n: 1,
                size: '1024x1024' as const,
                quality: 'standard',
            });
            return response.data?.[0]?.url || this.mockGenerateImage();
        } catch (error) {
            this.logger.error('DALL-E image generation failed', error);
            return this.mockGenerateImage();
        }
    }

    private async openaiGenerateImagePrompt(keyword: string, caption: string, tenantId?: string): Promise<string> {
        const openai = await this.getOpenAiClient(tenantId);
        if (!openai) return `Professional marketing photo for "${keyword}"`;

        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are an expert at creating DALL-E image prompts. Respond with ONLY the prompt text.' },
                    { role: 'user', content: `Create a DALL-E prompt for a marketing image about "${keyword}". Caption: ${caption}. Professional, eye-catching, no text in image.` },
                ],
                temperature: 0.7,
                max_tokens: 200,
            });
            return response.choices[0]?.message?.content || `Professional marketing photo for "${keyword}"`;
        } catch {
            return `Professional marketing photo for "${keyword}"`;
        }
    }

    // =============================================
    // SHARED HELPERS
    // =============================================

    private buildSystemPrompt(params: GenerateCaptionParams): string {
        const platform = params.platform || 'Facebook';
        const tone = params.tone || 'chuyên nghiệp nhưng gần gũi';
        const language = params.language || 'Vietnamese';

        return `You are an expert Vietnamese social media marketing copywriter.
You create engaging, high-converting content for ${platform}.

RULES:
- Write in ${language}
- Tone: ${tone}
- Include 3-5 relevant hashtags at the end
- Use emojis naturally (not too many)
- Keep it concise but impactful
- Include a clear Call-to-Action (CTA)
- Format: Write the caption first, then a blank line, then hashtags starting with #

RESPONSE FORMAT:
[caption text with emojis and CTA]

#hashtag1 #hashtag2 #hashtag3`;
    }

    private buildUserPrompt(params: GenerateCaptionParams): string {
        let prompt = `Tạo 1 bài đăng ${params.platform || 'Facebook'} cho keyword: "${params.keyword}"`;

        if (params.goal === 'sales') {
            prompt += '\nMục tiêu: TĂNG DOANH SỐ — tập trung vào CTA mua hàng, khuyến mãi, giá trị sản phẩm.';
        } else if (params.goal === 'brand_awareness') {
            prompt += '\nMục tiêu: TĂNG NHẬN DIỆN THƯƠNG HIỆU — tập trung vào storytelling, viral, share.';
        } else if (params.goal === 'engagement') {
            prompt += '\nMục tiêu: TĂNG TƯƠNG TÁC — tập trung vào câu hỏi, poll, comment, share.';
        }

        if (params.additionalNotes) {
            prompt += `\nGhi chú thêm: ${params.additionalNotes}`;
        }

        return prompt;
    }

    private parseAiResponse(content: string): { caption: string; hashtags: string[] } {
        const hashtagRegex = /#[\wÀ-ỹ]+/g;
        const hashtags = content.match(hashtagRegex) || [];
        let caption = content;
        hashtags.forEach((tag) => { caption = caption.replace(tag, ''); });
        caption = caption.trim();
        return { caption, hashtags };
    }

    // =============================================
    // MOCK MODE
    // =============================================

    private mockGenerateCaption(params: GenerateCaptionParams): { caption: string; hashtags: string[] } {
        const keyword = params.keyword;
        const captions = [
            `🔥 Bạn đã thử ${keyword} chưa? Đây chính là trải nghiệm không thể bỏ lỡ!\n\n✨ Chất lượng tuyệt vời, giá cả phải chăng — chúng tôi tự hào mang đến cho bạn những sản phẩm/dịch vụ tốt nhất.\n\n👉 Liên hệ ngay hôm nay để được tư vấn miễn phí!\n📞 Inbox hoặc gọi hotline để biết thêm chi tiết`,
            `💫 ${keyword} — Xu hướng HOT nhất hiện nay!\n\n🎯 Tại sao hàng nghìn khách hàng đã tin tưởng chúng tôi?\n✅ Chất lượng đảm bảo\n✅ Giá tốt nhất thị trường\n✅ Dịch vụ chuyên nghiệp\n\n🛒 Đặt hàng ngay — Số lượng có hạn!`,
            `📣 DEAL HOT | ${keyword}\n\n🌟 Ưu đãi đặc biệt dành riêng cho bạn!\n\nĐừng bỏ lỡ cơ hội sở hữu sản phẩm/dịch vụ chất lượng với mức giá ưu đãi nhất.\n\n💬 Comment "QUAN TÂM" để nhận tư vấn ngay!\n👇👇👇`,
        ];
        const caption = captions[Math.floor(Math.random() * captions.length)];
        const hashtags = [`#${keyword.replace(/\s+/g, '')}`, '#marketing', '#sale', '#khuyenmai', '#trending'];
        return { caption, hashtags };
    }

    private mockGenerateImage(): string {
        return 'https://placehold.co/1024x1024/1a1a2e/eee?text=AI+Generated+Image';
    }
}
