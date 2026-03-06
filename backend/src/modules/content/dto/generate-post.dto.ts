import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GeneratePostDto {
    @ApiProperty({ example: 'trà sữa Đà Nẵng' })
    @IsString()
    @IsNotEmpty()
    keyword: string;

    @ApiProperty({ example: 'trẻ trung, vui nhộn', required: false })
    @IsString()
    @IsOptional()
    tone?: string;

    @ApiProperty({ example: 'sales', required: false })
    @IsString()
    @IsOptional()
    @IsIn(['sales', 'brand_awareness', 'engagement'])
    goal?: string;

    @ApiProperty({ example: 'facebook', required: false })
    @IsString()
    @IsOptional()
    platform?: string;

    @ApiProperty({ example: 'Tập trung vào khách Gen Z', required: false })
    @IsString()
    @IsOptional()
    additionalNotes?: string;
}
