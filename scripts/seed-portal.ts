import { prisma } from "../src/lib/db";

async function seedPortalContent() {
    console.log("🌱 Seeding portal content...");

    // Clear existing portal content
    await prisma.carouselSlide.deleteMany();
    await prisma.quickAction.deleteMany();
    await prisma.portalWidget.deleteMany();

    // Seed Carousel Slides
    await prisma.carouselSlide.createMany({
        data: [
            {
                title: "Infoblox Threat Intel",
                subtitle: "WE WATCH. WE HUNT. WE CAPTURE.",
                description: "Infoblox Threat Defense™ Migration! Check out all of the campaign assets here.",
                imageUrl: "https://placehold.co/600x400/1a3a2f/00d98e?text=Threat+Defense",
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
            {
                title: "The Partner Power Move",
                subtitle: "Accelerate Your Growth",
                description: "Unlock exclusive benefits and maximize your partnership value.",
                imageUrl: "https://placehold.co/600x400/1a2332/ffe000?text=Power+Move",
                ctaText: "Discover Benefits",
                ctaLink: "/partner/resources",
                order: 2,
                active: true,
            },
        ],
    });

    // Seed Quick Actions
    await prisma.quickAction.createMany({
        data: [
            {
                title: "SUBMIT DEAL REGISTRATION",
                icon: "📋",
                linkUrl: "/partner/deals",
                bgColor: "#00A4D9",
                order: 0,
                active: true,
                roles: "PARTNER_USER",
            },
            {
                title: "SUBMIT SPIF CLAIM",
                icon: "💰",
                linkUrl: "/partner/resources",
                bgColor: "#00A4D9",
                order: 1,
                active: true,
                roles: "PARTNER_USER",
            },
            {
                title: "CONTACT MY CHANNEL PARTNER",
                icon: "📞",
                linkUrl: "/partner/resources",
                bgColor: "#00A4D9",
                order: 2,
                active: true,
                roles: "PARTNER_USER",
            },
        ],
    });

    // Seed Portal Widgets
    await prisma.portalWidget.createMany({
        data: [
            {
                title: "Skilled to Secure",
                description: "Get a launch-ready LaunchPad and eSAPPHIRE™",
                imageUrl: "https://placehold.co/300x200/0088b3/ffffff?text=Skilled",
                linkUrl: "/partner/resources",
                category: "Training",
                order: 0,
                active: true,
            },
            {
                title: "Download Certificate",
                description: "Access your partner certifications and badges",
                imageUrl: "https://placehold.co/300x200/00d98e/0b121a?text=Certificate",
                linkUrl: "/partner/resources",
                category: "Resources",
                order: 1,
                active: true,
            },
            {
                title: "Welcome to LaunchPad",
                description: "Get started with your partner journey",
                imageUrl: "https://placehold.co/300x200/1a2332/00a4d9?text=LaunchPad",
                linkUrl: "/partner/dashboard",
                category: "Getting Started",
                order: 2,
                active: true,
            },
            {
                title: "Team Collaboration",
                description: "Collaborative tools for your team's success",
                imageUrl: "https://placehold.co/300x200/ffe000/0b121a?text=Team",
                linkUrl: "/partner/resources",
                category: "Collaboration",
                order: 3,
                active: true,
            },
            {
                title: "The Partner Power Move",
                description: "Transform your business with strategic insights",
                imageUrl: "https://placehold.co/300x200/00a4d9/ffffff?text=Power+Move",
                linkUrl: "/partner/resources",
                category: "Strategy",
                order: 4,
                active: true,
            },
        ],
    });

    await prisma.page.deleteMany();
    await prisma.navigationItem.deleteMany();
    await prisma.documentEmbedding.deleteMany();

    // Seed Pages
    const pages = await prisma.page.createMany({
        data: [
            {
                slug: "program-guide",
                title: "Partner Program Guide",
                content: "<h1>Partner Program 2024</h1><p>Welcome to our new partner program. Here are the tiers and benefits...</p><h2>Tiers</h2><ul><li>Silver: Basic access</li><li>Gold: MDF + Deal Reg</li><li>Platinum: Dedicated support</li></ul>",
                published: true,
                targetRoles: "PARTNER_USER,DEV_ADMIN,BUSINESS_ADMIN"
            },
            {
                slug: "marketing-benefits",
                title: "Marketing Benefits",
                content: "<h1>Marketing Development Funds (MDF)</h1><p>Eligible partners can request up to $10k per quarter for approved activities.</p>",
                published: true,
                targetRoles: "PARTNER_USER"
            },
            {
                slug: "technical-enablement",
                title: "Technical Enablement",
                content: "<h1>Technical Certifications</h1><p>Get certified on our latest products. Visit the Learning Center for more.</p>",
                published: true,
                targetRoles: "PARTNER_USER"
            }
        ]
    });

    // Seed Navigation
    // 1. Resources
    const navResources = await prisma.navigationItem.create({
        data: {
            label: "Resources",
            order: 0,
            children: {
                create: [
                    { label: "Program Guide", slug: "program-guide", order: 0 },
                    { label: "Marketing", slug: "marketing-benefits", order: 1 },
                    { label: "Training Portal", externalUrl: "https://learning.infoblox.com", order: 2 }
                ]
            }
        }
    });

    // 2. Deal Management
    await prisma.navigationItem.create({
        data: {
            label: "Business",
            order: 1,
            children: {
                create: [
                    { label: "My Deals", slug: "deals", externalUrl: "/partner/deals", order: 0 },
                    { label: "Register Deal", externalUrl: "/partner/deals/new", order: 1 }
                ]
            }
        }
    });

    // 3. Community (Page)
    await prisma.page.create({
        data: {
            slug: "community",
            title: "Partner Community",
            content: "<h1>Community Forums</h1><p>Connect with other partners.</p>",
            published: true,
            targetRoles: "PARTNER_USER",
            navigationItem: {
                create: {
                    label: "Community",
                    order: 2
                }
            }
        }
    });

    // Seed Document Embeddings (Knowledge Base)
    // We use a simple mock embedding vector for now as real embeddings require the API
    const mockVector = JSON.stringify(new Array(1536).fill(0.1));

    await prisma.documentEmbedding.createMany({
        data: [
            {
                content: "The Infoblox Partner Program offers three tiers: Silver, Gold, and Platinum. Gold partners receive 15% deal registration discount.",
                source: "Partner Program Guide",
                embedding: mockVector,
                targetRoles: "PARTNER_USER"
            },
            {
                content: "To submit a deal registration, go to the Business menu and click 'Register Deal'. You must provide customer contact info and estimated value.",
                source: "How to Register a Deal",
                embedding: mockVector,
                targetRoles: "PARTNER_USER"
            },
            {
                content: "MDF (Marketing Development Funds) requests are reviewed quarterly. Submit your request using the MDF Form in the resource center.",
                source: "MDF Policy",
                embedding: mockVector,
                targetRoles: "PARTNER_USER"
            },
            {
                content: "Technical support is available 24/7 for Platinum partners. Gold and Silver partners have 8x5 support access.",
                source: "Support SLA",
                embedding: mockVector,
                targetRoles: "PARTNER_USER"
            }
        ]
    });

    console.log("✅ Portal content seeded successfully!");
}

async function main() {
    try {
        await seedPortalContent();
    } catch (error) {
        console.error("Error seeding portal content:", error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
