import { PrismaClient } from '../src/generated/client/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findUnique({
        where: { email: 'admin@infoblox.com' },
    });

    if (!user) {
        console.log('User not found!');
    } else {
        console.log('User found:', user.email, user.role);
        console.log('Stored hash:', user.password);

        if (user.password) {
            const isValid = await bcrypt.compare('password123', user.password);
            console.log('Password valid:', isValid);
        } else {
            console.log('No password set.');
        }
    }
}

main()
    .catch((e) => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
