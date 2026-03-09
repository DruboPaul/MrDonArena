const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function promoteToAdmin() {
    try {
        const email = 'drubo.paul.research@gmail.com';
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            console.log('User not found');
            return;
        }

        await prisma.user.update({
            where: { email },
            data: {
                role: 'ADMIN'
            }
        });

        console.log(`User ${email} promoted to ADMIN successfully.`);
    } catch (error) {
        console.error('Error promoting user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

promoteToAdmin();
