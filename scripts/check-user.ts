
import { PrismaClient } from '../src/generated/client/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findUnique({
        where: { email: 'john.smith@acmecorp.com' },
    });

    if (user) {
        console.log('User found:', user.email);
    } else {
        console.log('User not found');
    }
}

main().finally(() => prisma.$disconnect());
