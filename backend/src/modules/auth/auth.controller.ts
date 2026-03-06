import {
    Controller,
    Post,
    Get,
    Body,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    @ApiOperation({ summary: 'Register new account + tenant' })
    async register(@Body() dto: RegisterDto) {
        return { success: true, data: await this.authService.register(dto) };
    }

    @Post('login')
    @ApiOperation({ summary: 'Login' })
    async login(@Body() dto: LoginDto) {
        return { success: true, data: await this.authService.login(dto) };
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get current user profile' })
    async getProfile(@Request() req: any) {
        return { success: true, data: await this.authService.getProfile(req.user.sub) };
    }
}
