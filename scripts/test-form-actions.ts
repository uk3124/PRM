
import { createForm, updateForm, getFormById } from '../src/app/actions/form';
import { prisma } from '../src/lib/db';

async function main() {
    console.log('--- STARTING FORM ACTION TESTS ---');

    console.log('1. Testing createForm...');
    const createRes = await createForm(
        'Test Form ' + Date.now(),
        'Description',
        [{ id: '1', type: 'text', label: 'Test Field', required: true }],
        'PUBLISHED',
        'Reseller'
    );

    if (!createRes.success || !createRes.form) {
        console.error('FAILED to create form:', createRes.error);
        return;
    }
    console.log('SUCCESS: Created form:', createRes.form.id, createRes.form.status, createRes.form.partnerType);

    if (createRes.form.status !== 'PUBLISHED' || createRes.form.partnerType !== 'Reseller') {
        console.error('MISMATCH: Expected status=PUBLISHED, partnerType=Reseller. Got:', createRes.form.status, createRes.form.partnerType);
    }

    console.log('2. Testing updateForm...');
    const updateRes = await updateForm(createRes.form.id, {
        status: 'DRAFT',
        partnerType: 'Distributor',
        title: 'Updated Title'
    });

    if (!updateRes.success || !updateRes.form) {
        console.error('FAILED to update form:', updateRes.error);
        return;
    }
    console.log('SUCCESS: Updated form:', updateRes.form.id, updateRes.form.status, updateRes.form.partnerType);

    if (updateRes.form.status !== 'DRAFT' || updateRes.form.partnerType !== 'Distributor') {
        console.error('MISMATCH: Expected status=DRAFT, partnerType=Distributor. Got:', updateRes.form.status, updateRes.form.partnerType);
    }

    // Cleanup
    await prisma.form.delete({ where: { id: createRes.form.id } });
    console.log('Test complete. Cleanup done.');
}

main().catch(console.error);
