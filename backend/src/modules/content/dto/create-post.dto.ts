import { IsString, IsOptional, IsArray, IsDateString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({ example: '🔥 Trà sữa ngon nhất Đà Nẵng...' })
    @IsString()
    caption: string;

    @ApiProperty({ example: 'IMAGE', required: false })
    @IsString()
    @IsOptional()
    @IsIn(['TEXT', 'IMAGE', 'CAROUSEL', 'VIDEO', 'REEL', 'STORY'])
    type?: string;

    @ApiProperty({ example: 'FACEBOOK', required: false })
    @IsString()
    @IsOptional()
    platform?: string;

    @ApiProperty({ example: ['#trasua', '#danang'], required: false })
    @IsArray()
    @IsOptional()
    hashtags?: string[];

    @ApiProperty({ example: '2026-03-10T14:00:00Z', required: false })
    @IsDateString()
    @IsOptional()
    scheduledAt?: string;
}
