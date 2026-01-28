import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();

interface NavItemData {
    label: string;
    slug: string;
    children?: { label: string; slug: string }[];
}

const navigationStructure: NavItemData[] = [
    { label: 'Home', slug: 'home' },
    {
        label: 'Sales',
        slug: 'sales',
        children: [
            { label: 'Sales Console', slug: 'sales-console' },
            { label: 'Account Mapping', slug: 'account-mapping' },
            { label: 'Customer Connect', slug: 'customer-connect' },
            { label: 'Renewal Center', slug: 'renewal-center' },
            { label: 'Quotes and Pricing', slug: 'quotes-pricing' },
            { label: 'Demo Lab', slug: 'demo-lab' },
            { label: 'Universal DDI Configurator', slug: 'ddi-configurator' },
            { label: 'Technical Pre-Sales', slug: 'technical-pre-sales' },
        ]
    },
    {
        label: 'Marketing',
        slug: 'marketing',
        children: [
            { label: 'Marketing Home Page', slug: 'marketing-home' },
            { label: 'Marketing Collateral', slug: 'marketing-collateral' },
            { label: 'Marketing Portal', slug: 'marketing-portal' },
            { label: 'Branding Center', slug: 'branding-center' },
            { label: 'Events', slug: 'events' },
        ],
    },
    { label: 'Training', slug: 'training' },
    { label: 'Partner Program', slug: 'partner-program' },
    { label: 'Incentives & SPIFFs', slug: 'incentives-spiffs' },
    { label: 'Communications', slug: 'communications' },
    {
        label: 'Useful Links',
        slug: 'useful-links',
        children: [
            { label: 'How To Do Business', slug: 'how-to-do-business' },
            { label: 'Cloud Services Portal', slug: 'cloud-services-portal' },
            { label: 'Community', slug: 'community' },
            { label: 'BloxOne Service Status', slug: 'bloxone-service-status' },
            { label: 'Customer Community', slug: 'customer-community' },
        ],
    },
];

async function createPageForNavItem(title: string, slug: string): Promise<string> {
    // Check if page already exists
    const existing = await prisma.page.findUnique({ where: { slug } });
    if (existing) {
        return existing.id;
    }

    const page = await prisma.page.create({
        data: {
            title,
            slug,
            content: `<h2>Welcome to ${title}</h2><p>This is a placeholder page. An administrator can edit this content from the Admin Portal.</p>`,
            published: true,
            targetRoles: 'PARTNER_USER',
        },
    });
    return page.id;
}

async function main() {
    console.log('🚀 Seeding navigation structure and pages...\n');

    // Clear existing navigation items (optional - comment out if you want to preserve)
    console.log('🗑️  Clearing existing navigation items...');
    await prisma.navigationItem.deleteMany({});

    let mainOrder = 0;

    for (const navItem of navigationStructure) {
        console.log(`📁 Creating: ${navItem.label}`);

        // Create page for main nav item
        const pageId = await createPageForNavItem(navItem.label, navItem.slug);

        // Create top-level navigation item
        const mainNav = await prisma.navigationItem.create({
            data: {
                label: navItem.label,
                slug: navItem.slug,
                pageId,
                order: mainOrder++,
                active: true,
            },
        });

        // Create children if any
        if (navItem.children && navItem.children.length > 0) {
            let childOrder = 0;
            for (const child of navItem.children) {
                console.log(`   └─ ${child.label}`);
                const childPageId = await createPageForNavItem(child.label, child.slug);
                await prisma.navigationItem.create({
                    data: {
                        label: child.label,
                        slug: child.slug,
                        pageId: childPageId,
                        parentId: mainNav.id,
                        order: childOrder++,
                        active: true,
                    },
                });
            }
        }
    }

    console.log('\n✅ Navigation structure seeded successfully!');
    console.log('📊 Summary:');

    const navCount = await prisma.navigationItem.count();
    const pageCount = await prisma.page.count();
    console.log(`   - ${navCount} navigation items created`);
    console.log(`   - ${pageCount} pages in database`);
}

main()
    .catch((e) => {
        console.error('❌ Error seeding navigation:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
