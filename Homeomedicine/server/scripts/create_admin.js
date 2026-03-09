const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'debug_admin@local.com' },
        update: {},
        create: {
            name: 'Debug Admin',
            email: 'debug_admin@local.com',
            phone: '01999888777',
            password: password,
            role: 'ADMIN',
            isActive: true
        }
    });
    console.log('Created admin:', admin);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
