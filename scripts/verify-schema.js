const { PrismaClient } = require('../src/generated/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Verifying Salesforce fields...');

    const testEmail = `test-sf-${Date.now()}@example.com`;
    const testSfId = `003${Date.now()}`; // Fake SF ID

    try {
        const user = await prisma.user.create({
            data: {
                email: testEmail,
                sfContactId: testSfId,
                partnerProfile: {
                    create: {
                        companyName: "Test SF Company",
                        partnerType: "Reseller",
                        sfAccountId: `001${Date.now()}`,
                        tier: "Gold",
                        status: "Active"
                    }
                }
            },
            include: {
                partnerProfile: true
            }
        });

        console.log('Successfully created user with SF fields:');
        console.log('User ID:', user.id);
        console.log('SF Contact ID:', user.sfContactId);
        console.log('SF Account ID:', user.partnerProfile?.sfAccountId);
        console.log('Tier:', user.partnerProfile?.tier);

        // Clean up
        await prisma.user.delete({ where: { id: user.id } });
        console.log('Cleaned up test user.');

    } catch (e) {
        console.error('Verification failed:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
