import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: 'admin@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'SecurePass123' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ example: 'Nguyễn Văn A' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'Quán Trà Sữa ABC', required: false })
    @IsString()
    @IsOptional()
    tenantName?: string;
}
