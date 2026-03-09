const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function unlockAdmin() {
    try {
        const email = 'drubo.paul.research@gmail.com';
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            console.log('Admin user not found');
            return;
        }

        await prisma.user.update({
            where: { email },
            data: {
                loginAttempts: 0,
                lockedUntil: null
            }
        });

        console.log(`Admin user ${email} unlocked successfully.`);
    } catch (error) {
        console.error('Error unlocking admin:', error);
    } finally {
        await prisma.$disconnect();
    }
}

unlockAdmin();
