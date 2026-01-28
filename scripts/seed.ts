// scripts/seed.ts
import { PrismaClient } from '../src/generated/client/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient({
    log: ['info', 'warn', 'error'],
});

async function main() {
    console.log('🌱 Starting database seed...\n');

    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // ========================================
    // Clean existing data (optional - comment out to preserve data)
    // ========================================
    console.log('🗑️  Cleaning existing data...');
    await prisma.auditLog.deleteMany({});
    await prisma.deal.deleteMany({});
    await prisma.partnerProfile.deleteMany({});
    await prisma.session.deleteMany({});
    await prisma.account.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('✅ Cleaned up existing data\n');

    // ========================================
    // Create Admin Users
    // ========================================
    console.log('👨‍💼 Creating admin users...');

    const devAdmin = await prisma.user.create({
        data: {
            name: 'Dev Admin',
            email: 'admin@infoblox.com',
            password: hashedPassword,
            role: 'DEV_ADMIN',
        },
    });
    console.log(`  ✓ Created DEV_ADMIN: ${devAdmin.email}`);

    const businessAdmin = await prisma.user.create({
        data: {
            name: 'Business Admin',
            email: 'business@infoblox.com',
            password: hashedPassword,
            role: 'BUSINESS_ADMIN',
        },
    });
    console.log(`  ✓ Created BUSINESS_ADMIN: ${businessAdmin.email}`);

    const devAdmin2 = await prisma.user.create({
        data: {
            name: 'Sarah Chen',
            email: 'sarah.chen@infoblox.com',
            password: hashedPassword,
            role: 'DEV_ADMIN',
        },
    });
    console.log(`  ✓ Created DEV_ADMIN: ${devAdmin2.email}\n`);

    // ========================================
    // Create Partner Users with Profiles (Expanded)
    // ========================================
    console.log('🤝 Creating partner users with profiles...');

    const partnerTypes = ['Reseller', 'Distributor', 'MSP', 'VAR', 'SI'];
    const tiers = ['Registered', 'Silver', 'Gold', 'Platinum'];
    const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];
    const statuses = ['Active', 'Inactive', 'Pending'];

    const partners = [];

    // Create 10 specific partners first (for consistent demos)
    const demoPartners = [
        { name: 'John Smith', email: 'john.smith@acmecorp.com', company: 'Acme Corporation' },
        { name: 'Maria Garcia', email: 'maria@techsolutions.com', company: 'TechSolutions Inc' },
        { name: 'David Lee', email: 'david.lee@globalsys.com', company: 'Global Systems' },
        { name: 'Emma Wilson', email: 'emma@netsecure.com', company: 'NetSecure Partners' },
        { name: 'Ahmed Hassan', email: 'ahmed@cloudpro.com', company: 'CloudPro Solutions' },
        { name: 'Sophie Martin', email: 'sophie@innovatetech.com', company: 'InnovateTech' },
        { name: 'Raj Patel', email: 'raj@infosystems.com', company: 'InfoSystems Ltd' },
        { name: 'Lisa Anderson', email: 'lisa@securenet.com', company: 'SecureNet Services' },
        { name: 'Carlos Rodriguez', email: 'carlos@datalink.com', company: 'DataLink Partners' },
        { name: 'Yuki Tanaka', email: 'yuki@networksol.com', company: 'NetworkSol Co' },
    ];

    for (const p of demoPartners) {
        partners.push(await prisma.user.create({
            data: {
                name: p.name,
                email: p.email,
                password: hashedPassword,
                role: 'PARTNER_USER',
                partnerProfile: {
                    create: {
                        companyName: p.company,
                        partnerType: partnerTypes[Math.floor(Math.random() * partnerTypes.length)],
                        tier: tiers[Math.floor(Math.random() * tiers.length)],
                        region: regions[Math.floor(Math.random() * regions.length)],
                        status: 'Active',
                    },
                },
            },
            include: { partnerProfile: true },
        }));
    }

    // Create 40 more random partners
    for (let i = 1; i <= 40; i++) {
        const companyName = `Partner Corp ${i}`;
        partners.push(await prisma.user.create({
            data: {
                name: `Partner User ${i}`,
                email: `partner${i}@example.com`,
                password: hashedPassword,
                role: 'PARTNER_USER',
                partnerProfile: {
                    create: {
                        companyName: companyName,
                        partnerType: partnerTypes[Math.floor(Math.random() * partnerTypes.length)],
                        tier: tiers[Math.floor(Math.random() * tiers.length)],
                        region: regions[Math.floor(Math.random() * regions.length)],
                        status: Math.random() > 0.9 ? 'Inactive' : 'Active',
                    },
                },
            },
            include: { partnerProfile: true },
        }));
    }
    console.log(`  ✓ Created ${partners.length} partner users in total`);
    console.log('');

    // ========================================
    // Create Deals (Expanded)
    // ========================================
    console.log('💼 Creating sample deals...');

    const dealStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'NEGOTIATION'];
    const industries = ['Finance', 'Healthcare', 'Retail', 'Education', 'Government', 'Manufacturing', 'Tech'];
    const dealTitles = ['DNS Security', 'DDI Upgrade', 'Threat Defense', 'Cloud Migration', 'Network Automation', 'Security Audit'];

    let dealsCount = 0;

    for (const partner of partners) {
        // Create 2-8 deals per partner
        const numDeals = Math.floor(Math.random() * 6) + 2;

        for (let j = 0; j < numDeals; j++) {
            const industry = industries[Math.floor(Math.random() * industries.length)];
            const title = dealTitles[Math.floor(Math.random() * dealTitles.length)];

            await prisma.deal.create({
                data: {
                    title: `${title} for ${industry} Client ${j + 1}`,
                    description: `Comprehensive ${title} solution including implementation and support.`,
                    amount: Math.floor(Math.random() * 200000) + 10000,
                    company: `${industry} Client ${Math.floor(Math.random() * 1000)}`,
                    contactName: `Contact ${j}`,
                    contactEmail: `contact${j}@client.com`,
                    status: dealStatuses[Math.floor(Math.random() * dealStatuses.length)],
                    userId: partner.id,
                    createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)), // Random past date
                },
            });
            dealsCount++;
        }
    }
    console.log(`  ✓ Created ${dealsCount} deals across ${partners.length} partners\n`);

    // ========================================
    // Create Forms & Submissions
    // ========================================
    console.log('📝 Creating forms and submissions...');

    // 1. MDF Request Form
    const mdfForm = await prisma.form.create({
        data: {
            title: "MDF Request Form",
            description: "Request Marketing Development Funds for your campaigns.",
            status: "PUBLISHED",
            schema: JSON.stringify({
                fields: [
                    { id: "f1", type: "text", label: "Campaign Name", required: true },
                    { id: "f2", type: "number", label: "Requested Amount", required: true },
                    { id: "f3", type: "date", label: "Start Date", required: true },
                    { id: "f4", type: "textarea", label: "Description", required: false }
                ]
            }),
        }
    });

    // 2. Deal Registration Form (Alternative)
    const dealRegForm = await prisma.form.create({
        data: {
            title: "Special Bid Request",
            description: "Request special pricing for large deals.",
            status: "PUBLISHED",
            schema: JSON.stringify({
                fields: [
                    { id: "f1", type: "text", label: "Customer Name", required: true },
                    { id: "f2", type: "text", label: "Opportunity ID", required: true },
                    { id: "f3", type: "number", label: "Target Discount %", required: true },
                    { id: "f4", type: "textarea", label: "Justification", required: true }
                ]
            }),
        }
    });

    // Create sample submissions
    let submissionCount = 0;
    for (const partner of partners.slice(0, 20)) { // First 20 partners submit forms
        if (Math.random() > 0.5) {
            await prisma.formSubmission.create({
                data: {
                    formId: mdfForm.id,
                    submittedBy: partner.id,
                    data: JSON.stringify({ "f1": "Q3 Marketing Push", "f2": 5000, "f3": "2024-07-01" }),
                }
            });
            submissionCount++;
        }
        if (Math.random() > 0.7) {
            await prisma.formSubmission.create({
                data: {
                    formId: dealRegForm.id,
                    submittedBy: partner.id,
                    data: JSON.stringify({ "f1": "Big Bank Corp", "f2": "OPP-12345", "f3": 15, "f4": "Competitive takeout" }),
                }
            });
            submissionCount++;
        }
    }
    console.log(`  ✓ Created 2 forms and ${submissionCount} submissions\n`);


    // ========================================
    // Create Audit Logs (Expanded)
    // ========================================
    console.log('📜 Creating audit logs...');

    const auditActions = ['USER_LOGIN', 'DEAL_CREATE', 'DEAL_UPDATE', 'DOCUMENT_DOWNLOAD', 'PROFILE_UPDATE'];
    let auditCount = 0;

    for (let i = 0; i < 100; i++) {
        const randomPartner = partners[Math.floor(Math.random() * partners.length)];
        const action = auditActions[Math.floor(Math.random() * auditActions.length)];

        await prisma.auditLog.create({
            data: {
                action: action,
                actorId: randomPartner.id,
                metadata: JSON.stringify({ timestamp: new Date().toISOString() }),
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 5000000000)), // Random past date
            }
        });
        auditCount++;
    }

    // Add some Impersonation logs
    for (let i = 0; i < 10; i++) {
        await prisma.auditLog.create({
            data: {
                action: 'IMPERSONATE_START',
                actorId: devAdmin.id,
                targetId: partners[i].id,
                metadata: JSON.stringify({ targetEmail: partners[i].email }),
            }
        });
        auditCount++;
    }

    console.log(`  ✓ Created ${auditCount} audit log entries\n`);

    // ========================================
    // Summary
    // ========================================
    console.log('✨ Seed completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   • Admin Users: 3`);
    console.log(`   • Partner Users: ${partners.length}`);
    console.log(`   • Deals: ${dealsCount}`);
    console.log(`   • Audit Logs: ${auditCount}\n`);
    console.log('🔐 Login Credentials:');
    console.log('   Admin: admin@infoblox.com / password123');
    console.log('   Business Admin: business@infoblox.com / password123');
    console.log('   Partner Example: john.smith@acmecorp.com / password123');
    console.log('');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
