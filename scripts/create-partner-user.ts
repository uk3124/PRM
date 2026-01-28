
import { PrismaClient } from '../src/generated/client/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    const email = 'partner@test.com';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
        where: { email },
        update: {
            password: hashedPassword,
            role: 'PARTNER_USER',
        },
        create: {
            name: 'Test Partner',
            email,
            password: hashedPassword,
            role: 'PARTNER_USER',
            partnerProfile: {
                create: {
                    companyName: 'Test Partner Inc',
                    partnerType: 'Reseller',
                    tier: 'Gold',
                    region: 'North America',
                    status: 'Active',
                },
            },
        },
    });

    console.log(`Created/Updated user: ${user.email} with password: ${password}`);
}

main().finally(() => prisma.$disconnect());
