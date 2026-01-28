
import { PrismaClient } from '../src/generated/client/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    console.log('🗑️  Clearing all deals...');
    try {
        const { count } = await prisma.deal.deleteMany({});
        console.log(`✅ Deleted ${count} deals.`);
    } catch (error) {
        console.error('❌ Failed to delete deals:', error);
    }
}

main().finally(() => prisma.$disconnect());
