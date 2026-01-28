const { PrismaClient } = require('../src/generated/client');

const prisma = new PrismaClient();

async function main() {
    console.log('Checking Prisma Client...');
    if (!prisma.form) {
        console.error('ERROR: prisma.form is undefined!');
        console.log('Available models:', Object.keys(prisma).filter(k => !k.startsWith('_')));
        process.exit(1);
    }
    console.log('SUCCESS: prisma.form exists.');

    // Try a query
    try {
        const count = await prisma.form.count();
        console.log('Form count:', count);
    } catch (e) {
        console.error('Query failed:', e);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
