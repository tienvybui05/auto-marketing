import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SocialService } from './social.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Social Accounts')
@Controller('social')
export class SocialController {
    constructor(private socialService: SocialService) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'List connected social accounts' })
    async findAll(@Request() req: any) {
        const accounts = await this.socialService.findAll(req.user.tenantId);
        return { success: true, data: accounts };
    }

    /**
     * SIMPLE METHOD: Connect by pasting a Page Access Token directly
     */
    @Post('connect-token')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Connect Facebook Page via direct token' })
    async connectWithToken(
        @Request() req: any,
        @Body() body: { token: string },
    ) {
        const result = await this.socialService.connectWithToken(body.token, req.user.tenantId);
        return { success: true, data: result };
    }

    @Get('connect/facebook')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get Facebook OAuth URL' })
    async connectFacebook() {
        const authUrl = this.socialService.getConnectUrl();
        return { success: true, data: { authUrl } };
    }

    @Get('callback/facebook')
    @ApiOperation({ summary: 'Facebook OAuth callback' })
    async callbackFacebook(
        @Query('code') code: string,
        @Query('tenantId') tenantId: string,
    ) {
        const result = await this.socialService.handleCallback(code, tenantId || 'default');
        return { success: true, data: result };
    }

    @Post(':id/publish')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Publish a post to Facebook now' })
    async publishNow(
        @Param('id') postId: string,
        @Request() req: any,
    ) {
        const result = await this.socialService.publishToFacebook(postId, req.user.tenantId);
        return { success: true, data: result };
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Disconnect a social account' })
    async disconnect(@Param('id') id: string, @Request() req: any) {
        return { success: true, data: await this.socialService.disconnect(id, req.user.tenantId) };
    }
}
