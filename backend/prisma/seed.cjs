const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    const tenant = await prisma.tenant.upsert({
        where: { slug: 'demo-business' },
        update: {},
        create: {
            name: 'Demo Business',
            slug: 'demo-business',
            status: 'ACTIVE',
        },
    });
    console.log('✅ Tenant created:', tenant.name);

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
    console.log('✅ Admin user created:', admin.email);

    await prisma.post.create({
        data: {
            tenantId: tenant.id,
            type: 'IMAGE',
            caption: '🔥 Khám phá xu hướng marketing mới nhất!\n\n✨ AI đang thay đổi cách doanh nghiệp tiếp cận khách hàng.\n\n👉 Liên hệ ngay để được tư vấn!',
            platform: 'FACEBOOK',
            hashtags: ['#marketing', '#AI', '#trend2026'],
            status: 'READY',
            approvalStatus: 'PENDING',
        },
    });
    console.log('✅ Sample post created');
    console.log('\n🎉 Done! Login: admin@demo.com / admin123');
}

main()
    .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
