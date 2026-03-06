import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create a demo tenant
    const tenant = await prisma.tenant.upsert({
        where: { slug: 'demo-business' },
        update: {},
        create: {
            name: 'Demo Business',
            slug: 'demo-business',
            status: 'ACTIVE',
        },
    });
    console.log(`✅ Tenant created: ${tenant.name}`);

    // Create admin user
    const passwordHash = await bcrypt.hash('admin123', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@demo.com' },
        update: {},
        create: {
            email: 'admin@demo.com',
            passwordHash,
            name: 'Admin Demo',
            role: 'BIZ_ADMIN',
            tenantId: tenant.id,
        },
    });
    console.log(`✅ Admin user created: ${admin.email} (password: admin123)`);

    // Create some sample posts
    const samplePosts = [
        {
            caption:
                '🔥 Khám phá những xu hướng marketing mới nhất 2026!\n\n✨ AI đang thay đổi cách doanh nghiệp tiếp cận khách hàng. Đừng bỏ lỡ!\n\n👉 Liên hệ ngay để được tư vấn chiến lược marketing phù hợp.',
            hashtags: ['#marketing', '#AI', '#trend2026', '#digitalmarketing'],
            status: 'READY' as const,
        },
        {
            caption:
                '💫 Bí quyết tăng doanh số x3 chỉ trong 30 ngày!\n\n🎯 Content marketing + AI = Sức mạnh không giới hạn\n✅ Tiết kiệm 80% thời gian\n✅ Tăng reach 200%\n✅ ROI tăng gấp 3\n\n🛒 Dùng thử miễn phí ngay hôm nay!',
            hashtags: ['#sale', '#business', '#growth', '#roi'],
            status: 'DRAFT' as const,
        },
    ];

    for (const postData of samplePosts) {
        await prisma.post.create({
            data: {
                tenantId: tenant.id,
                type: 'IMAGE',
                caption: postData.caption,
                platform: 'FACEBOOK',
                hashtags: postData.hashtags,
                status: postData.status,
                approvalStatus: 'PENDING',
            },
        });
    }
    console.log(`✅ ${samplePosts.length} sample posts created`);

    console.log('\n🎉 Seed completed!');
    console.log('---');
    console.log('Login credentials:');
    console.log('  Email: admin@demo.com');
    console.log('  Password: admin123');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
