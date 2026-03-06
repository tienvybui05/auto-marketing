import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePostDto } from './dto/create-post.dto';
import { GeneratePostDto } from './dto/generate-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@ApiTags('Content')
@Controller('content')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ContentController {
    constructor(private contentService: ContentService) { }

    @Get()
    @ApiOperation({ summary: 'List all posts' })
    async findAll(
        @Request() req: any,
        @Query('status') status?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        const result = await this.contentService.findAll(req.user.tenantId, {
            status,
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
        return { success: true, data: result.posts, meta: result.meta };
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get post statistics' })
    async getStats(@Request() req: any) {
        const stats = await this.contentService.getStats(req.user.tenantId);
        return { success: true, data: stats };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get post by ID' })
    async findOne(@Param('id') id: string, @Request() req: any) {
        const post = await this.contentService.findOne(id, req.user.tenantId);
        return { success: true, data: post };
    }

    @Post()
    @ApiOperation({ summary: 'Create a post manually' })
    async create(@Body() dto: CreatePostDto, @Request() req: any) {
        const post = await this.contentService.create(req.user.tenantId, dto);
        return { success: true, data: post };
    }

    @Post('generate')
    @ApiOperation({ summary: 'Generate post content using AI' })
    async generate(@Body() dto: GeneratePostDto, @Request() req: any) {
        const post = await this.contentService.generatePost(req.user.tenantId, dto);
        return { success: true, data: post };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a post' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdatePostDto,
        @Request() req: any,
    ) {
        const post = await this.contentService.update(id, req.user.tenantId, dto);
        return { success: true, data: post };
    }

    @Post(':id/approve')
    @ApiOperation({ summary: 'Approve a post' })
    async approve(@Param('id') id: string, @Request() req: any) {
        const post = await this.contentService.approve(id, req.user.tenantId, req.user.sub);
        return { success: true, data: post };
    }

    @Post(':id/schedule')
    @ApiOperation({ summary: 'Schedule a post for auto-publishing' })
    async schedule(
        @Param('id') id: string,
        @Body('scheduledAt') scheduledAt: string,
        @Request() req: any,
    ) {
        const post = await this.contentService.schedule(id, req.user.tenantId, scheduledAt);
        return { success: true, data: post };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a post' })
    async delete(@Param('id') id: string, @Request() req: any) {
        return { success: true, data: await this.contentService.delete(id, req.user.tenantId) };
    }
}
