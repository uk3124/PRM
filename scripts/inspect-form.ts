
import { PrismaClient } from '../src/generated/client/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    const form = await prisma.form.findFirst({
        where: { title: { contains: 'Deal Registration' } }
    });

    if (form) {
        console.log('Form ID:', form.id);
        console.log('Schema:', JSON.stringify(form.schema, null, 2));
    } else {
        console.log('Form not found');
    }
}

main().finally(() => prisma.$disconnect());
