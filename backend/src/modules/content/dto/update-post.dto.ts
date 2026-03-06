import { IsString, IsOptional, IsArray, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePostDto {
    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    caption?: string;

    @ApiProperty({ required: false })
    @IsArray()
    @IsOptional()
    hashtags?: string[];

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    platform?: string;

    @ApiProperty({ required: false })
    @IsDateString()
    @IsOptional()
    scheduledAt?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    status?: string;
}
