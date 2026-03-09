const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUsers() {
    try {
        const email1 = 'drubo.paul.research@gmail.com';
        const email2 = 'pauldruboraj064@gmail.com';

        const users = await prisma.user.findMany({
            where: {
                email: { in: [email1, email2] }
            }
        });

        console.log('User Details:');
        users.forEach(u => {
            console.log(`Email: ${u.email}`);
            console.log(`Role: ${u.role}`);
            console.log(`Login Attempts: ${u.loginAttempts}`);
            console.log(`Locked Until: ${u.lockoutUntil}`);
            console.log('---');
        });

    } catch (error) {
        console.error('Error checking users:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkUsers();
