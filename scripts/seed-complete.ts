
import { PrismaClient } from '../src/generated/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient({
    log: ['info', 'warn', 'error'],
});

async function main() {
    console.log('🌱 Starting COMPLETE database seed...\n');

    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // ========================================
    // 1. Clean existing data
    // ========================================
    console.log('🗑️  Cleaning existing data...');
    // Delete in order to avoid foreign key constraints
    await prisma.chatMessage.deleteMany({});
    await prisma.chatSession.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.deal.deleteMany({});
    await prisma.formSubmission.deleteMany({});
    await prisma.form.deleteMany({});
    await prisma.carouselSlide.deleteMany({});
    await prisma.quickAction.deleteMany({});
    await prisma.portalWidget.deleteMany({});
    await prisma.navigationItem.deleteMany({});
    await prisma.page.deleteMany({});
    await prisma.documentEmbedding.deleteMany({});
    await prisma.partnerProfile.deleteMany({});
    await prisma.session.deleteMany({});
    await prisma.account.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('✅ Cleaned up existing data\n');

    // ========================================
    // 2. Create Admin Users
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

    const businessAdmin = await prisma.user.create({
        data: {
            name: 'Business Admin',
            email: 'business@infoblox.com',
            password: hashedPassword,
            role: 'BUSINESS_ADMIN',
        },
    });

    console.log(`  ✓ Created Admins: ${devAdmin.email}, ${businessAdmin.email}\n`);

    // ========================================
    // 3. Create Partner Users with Profiles
    // ========================================
    console.log('🤝 Creating partner users...');

    const partnersData = [
        { name: 'John Smith', email: 'john.smith@acmecorp.com', company: 'Acme Corporation', type: 'Reseller', tier: 'Platinum', region: 'North America' },
        { name: 'Maria Garcia', email: 'maria@techsolutions.com', company: 'TechSolutions Inc', type: 'Distributor', tier: 'Gold', region: 'Latin America' },
        { name: 'David Lee', email: 'david.lee@globalsys.com', company: 'Global Systems', type: 'Reseller', tier: 'Silver', region: 'Asia Pacific' },
        { name: 'Emma Wilson', email: 'emma@netsecure.com', company: 'NetSecure Partners', type: 'MSP', tier: 'Platinum', region: 'Europe' },
        { name: 'Ahmed Hassan', email: 'ahmed@cloudpro.com', company: 'CloudPro Solutions', type: 'Reseller', tier: 'Gold', region: 'Middle East' },
    ];

    const partners = [];
    for (const p of partnersData) {
        const partner = await prisma.user.create({
            data: {
                name: p.name,
                email: p.email,
                password: hashedPassword,
                role: 'PARTNER_USER',
                partnerProfile: {
                    create: {
                        companyName: p.company,
                        partnerType: p.type,
                        tier: p.tier,
                        region: p.region,
                        status: 'Active',
                    },
                },
            },
            include: { partnerProfile: true },
        });
        partners.push(partner);
    }
    console.log(`  ✓ Created ${partners.length} partners\n`);

    // ========================================
    // 4. Create Deals
    // ========================================
    console.log('💼 Creating deals...');
    const user = partners[0]; // John Smith
    await prisma.deal.createMany({
        data: [
            { userId: user.id, title: 'DNS Security Upgrade', company: 'Enterprise Corp', amount: 125000, status: 'APPROVED', contactName: 'Robert Johnson', contactEmail: 'rjohnson@enterprisecorp.com', description: 'Upgrade to latest DNS security' },
            { userId: user.id, title: 'DDI Platform Migration', company: 'TechStart Inc', amount: 85000, status: 'PENDING', contactName: 'Jennifer Lee', contactEmail: 'jlee@techstart.com', description: 'Migration to Infoblox DDI' },
            { userId: user.id, title: 'BloxOne Threat Defense', company: 'Financial Services Ltd', amount: 210000, status: 'APPROVED', contactName: 'Michael Brown', contactEmail: 'mbrown@finservices.com', description: 'Threat defense implementation' },
        ]
    });
    console.log('  ✓ Created deals for John Smith\n');

    // ========================================
    // 5. Create Portal Content (Carousel, Widgets, Quick Actions)
    // ========================================
    console.log('🎨 Seeding portal content...');

    await prisma.carouselSlide.createMany({
        data: [
            {
                title: "Infoblox Threat Intel",
                subtitle: "WE WATCH. WE HUNT. WE CAPTURE.",
                description: "Infoblox Threat Defense™ Migration! Check out all of the campaign assets here.",
                imageUrl: "https://placehold.co/600x400/1a3a2f/00d98e?text=Threat+Defense", // Using placeholder for now
                ctaText: "Learn More",
                ctaLink: "/partner/resources",
                order: 0,
                active: true,
            },
            {
                title: "Welcome to Launchpad",
                subtitle: "Your Partner Success Platform",
                description: "Access all your resources, training, and tools in one place.",
                imageUrl: "https://placehold.co/600x400/0b121a/00a4d9?text=Launchpad",
                ctaText: "Get Started",
                ctaLink: "/partner/dashboard",
                order: 1,
                active: true,
            },
        ],
    });

    await prisma.quickAction.createMany({
        data: [
            { title: "SUBMIT DEAL REGISTRATION", icon: "📋", linkUrl: "/partner/deals", bgColor: "#00A4D9", order: 0, active: true },
            { title: "SUBMIT SPIF CLAIM", icon: "💰", linkUrl: "/partner/resources", bgColor: "#00A4D9", order: 1, active: true },
            { title: "CONTACT MY CHANNEL PARTNER", icon: "📞", linkUrl: "/partner/resources", bgColor: "#00A4D9", order: 2, active: true },
        ],
    });

    await prisma.portalWidget.createMany({
        data: [
            { title: "Skilled to Secure", description: "Get a launch-ready LaunchPad and eSAPPHIRE™", imageUrl: "https://placehold.co/300x200/0088b3/ffffff?text=Skilled", linkUrl: "/partner/resources", category: "Training", order: 0, active: true },
            { title: "Download Certificate", description: "Access your partner certifications and badges", imageUrl: "https://placehold.co/300x200/00d98e/0b121a?text=Certificate", linkUrl: "/partner/resources", category: "Resources", order: 1, active: true },
        ],
    });
    console.log('  ✓ Created portal content\n');

    // ========================================
    // 6. Seed Navigation & Pages
    // ========================================
    console.log('🧭 Seeding navigation...');

    async function createPage(title: string, slug: string) {
        return prisma.page.create({
            data: {
                title, slug,
                content: `<h2>${title}</h2><p>Placeholder content.</p>`,
                published: true,
                targetRoles: 'PARTNER_USER',
            }
        });
    }

    const homePage = await createPage('Home', 'home');
    await prisma.navigationItem.create({
        data: { label: 'Home', slug: 'home', pageId: homePage.id, order: 0, active: true }
    });

    // Sales Section
    const salesPage = await createPage('Sales', 'sales');
    const salesNav = await prisma.navigationItem.create({
        data: { label: 'Sales', slug: 'sales', pageId: salesPage.id, order: 1, active: true }
    });

    const salesChildren = [
        { label: 'Sales Console', slug: 'sales-console' },
        { label: 'Account Mapping', slug: 'account-mapping' },
        { label: 'Customer Connect', slug: 'customer-connect' },
    ];
    let salesOrder = 0;
    for (const child of salesChildren) {
        const p = await createPage(child.label, child.slug);
        await prisma.navigationItem.create({
            data: { label: child.label, slug: child.slug, pageId: p.id, parentId: salesNav.id, order: salesOrder++, active: true }
        });
    }

    console.log('  ✓ Created navigation structure\n');

    // ========================================
    // 7. Seed Forms (For Forms Admin)
    // ========================================
    console.log('📝 Seeding forms...');
    const mdfForm = await prisma.form.create({
        data: {
            title: 'MDF Request Form',
            description: 'Request Marketing Development Funds',
            status: 'PUBLISHED',
            schema: {
                fields: [
                    { name: 'programName', label: 'Program Name', type: 'text', required: true },
                    { name: 'amount', label: 'Amount Requested', type: 'number', required: true },
                    { name: 'description', label: 'Description', type: 'textarea', required: false },
                ]
            }
        }
    });

    const leadForm = await prisma.form.create({
        data: {
            title: 'Lead Submission',
            description: 'Submit a new sales lead',
            status: 'PUBLISHED',
            schema: {
                fields: [
                    { name: 'prospectName', label: 'Prospect Name', type: 'text', required: true },
                    { name: 'contactEmail', label: 'Contact Email', type: 'email', required: true },
                ]
            }
        }
    });
    console.log('  ✓ Created sample forms\n');

    // ========================================
    // 8. Seed Document Embeddings (Chatbot Knowledge)
    // ========================================
    console.log('🧠 Seeding AI knowledge base...');
    // IMPORTANT: In a real app, these would be vector embeddings.
    // For our mock implementation in `ai-service.ts`, we just need content presence.

    await prisma.documentEmbedding.createMany({
        data: [
            {
                content: "The Infoblox Skilled to Secure program provides partners with training, certifications, and rewards for building expertise in DNS, DHCP, and IPAM (DDI).",
                source: "Partner Program Guide",
                embedding: "[]", // Mock embedding
                targetRoles: "PARTNER_USER",
            },
            {
                content: "Deal Registration allows partners to register opportunities and receive protected margins. Approved deals get 20% margin protection.",
                source: "Deal Registration Policy",
                embedding: "[]",
                targetRoles: "PARTNER_USER",
            },
            {
                content: "BloxOne Threat Defense uses DNS to detect and block malware, ransomware, and C&C communications at the network edge.",
                source: "Product: BloxOne",
                embedding: "[]",
                targetRoles: "PARTNER_USER",
            },
            {
                content: "Marketing Development Funds (MDF) are available for Gold and Platinum partners to execute co-marketing campaigns.",
                source: "MDF Guidelines",
                embedding: "[]", // Mock embedding
                targetRoles: "PARTNER_USER",
            }
        ]
    });
    console.log('  ✓ Created knowledge base entries\n');

    console.log('✨ Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
