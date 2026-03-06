import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        // Check if user exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(dto.password, 12);

        // Create tenant + user in transaction
        const result = await this.prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: {
                    name: dto.tenantName || dto.name + "'s Business",
                    slug: this.generateSlug(dto.tenantName || dto.name),
                },
            });

            const user = await tx.user.create({
                data: {
                    email: dto.email,
                    passwordHash,
                    name: dto.name,
                    role: 'BIZ_ADMIN',
                    tenantId: tenant.id,
                },
            });

            return { user, tenant };
        });

        // Generate tokens
        const tokens = this.generateTokens(result.user.id, result.user.tenantId!, result.user.role);

        return {
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.user.role,
            },
            tenant: {
                id: result.tenant.id,
                name: result.tenant.name,
                slug: result.tenant.slug,
            },
            ...tokens,
        };
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            include: { tenant: true },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Account is disabled');
        }

        const tokens = this.generateTokens(user.id, user.tenantId!, user.role);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            tenant: user.tenant
                ? {
                    id: user.tenant.id,
                    name: user.tenant.name,
                    slug: user.tenant.slug,
                }
                : null,
            ...tokens,
        };
    }

    async getProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { tenant: true },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenant: user.tenant
                ? {
                    id: user.tenant.id,
                    name: user.tenant.name,
                    slug: user.tenant.slug,
                }
                : null,
        };
    }

    private generateTokens(userId: string, tenantId: string, role: string) {
        const payload = { sub: userId, tenantId, role };
        return {
            accessToken: this.jwtService.sign(payload),
            expiresIn: 900, // 15 minutes
        };
    }

    private generateSlug(name: string): string {
        return (
            name
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim() +
            '-' +
            Date.now().toString(36)
        );
    }
}
