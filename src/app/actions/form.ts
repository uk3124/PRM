'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function createForm(title: string, description: string, schema: any, status: string = 'DRAFT', partnerType: string | null = null) {
    console.log('Action: createForm', { title, description, status, partnerType });
    try {
        if (!prisma.form) {
            console.error('CRITICAL: prisma.form is undefined in action!');
            console.log('Available models:', Object.keys(prisma).filter(k => !k.startsWith('_')));
            throw new Error('Database client is stale. Please restart the server.');
        }

        const form = await prisma.form.create({
            data: {
                title,
                description,
                schema,
                status,
                partnerType,
            },
        })
        revalidatePath('/admin/forms')
        return { success: true, form }
    } catch (error) {
        console.error('Failed to create form:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create form' }
    }
}

export async function updateForm(id: string, data: { title?: string, description?: string, schema?: any, status?: string, partnerType?: string | null }) {
    console.log('Action: updateForm', { id, data });
    try {
        // Ensure data is clean
        const cleanData = {
            ...data,
            schema: data.schema ? JSON.parse(JSON.stringify(data.schema)) : undefined // Ensure simplified JSON
        };

        const form = await prisma.form.update({
            where: { id },
            data: cleanData,
        })
        revalidatePath('/admin/forms')
        return { success: true, form }
    } catch (error) {
        console.error('Failed to update form:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to update form' }
    }
}

export async function getForms() {
    try {
        const forms = await prisma.form.findMany({
            orderBy: { updatedAt: 'desc' },
        })
        return { success: true, forms }
    } catch (error) {
        console.error('Failed to get forms:', error)
        return { success: false, error: 'Failed to get forms' }
    }
}

export async function getFormById(id: string) {
    try {
        const form = await prisma.form.findUnique({
            where: { id },
        })
        if (!form) return { success: false, error: 'Form not found' }
        return { success: true, form }
    } catch (error) {
        console.error('Failed to get form:', error)
        return { success: false, error: 'Failed to get form' }
    }
}

export async function deleteForm(id: string) {
    try {
        await prisma.form.delete({
            where: { id }
        })
        revalidatePath('/admin/forms')
        return { success: true }
    } catch (error) {
        console.error("Failed to delete form", error)
        return { success: false, error: "Failed to delete form" }
    }
}

export async function submitForm(formId: string, data: any, userId: string) {
    try {
        const submission = await prisma.formSubmission.create({
            data: {
                formId,
                data,
                submittedBy: userId
            }
        })

        // Check if this is a Deal Registration form and create a Deal record
        const form = await prisma.form.findUnique({ where: { id: formId } });
        if (form && form.title.includes('Deal Registration')) {
            console.log('Detected Deal Registration submission, creating Deal record...');

            const formData = data as any;
            let schema: any[] = [];

            try {
                schema = typeof form.schema === 'string' ? JSON.parse(form.schema) : form.schema;
                if (!Array.isArray(schema)) schema = [];
            } catch (e) {
                console.error("Failed to parse form schema for deal mapping", e);
            }

            // Helper to find value by label
            const getValueByLabel = (labelFragment: string) => {
                const field = schema.find((f: any) => f.label && f.label.toLowerCase().includes(labelFragment.toLowerCase()));
                return field ? formData[field.id] : undefined;
            };

            const dealTitle = getValueByLabel('Deal Registration Name') || getValueByLabel('Title') || formData.title || 'Untitled Deal';
            const company = getValueByLabel('Customer Name') || getValueByLabel('Company') || formData.company || 'Unknown Company';

            let amountVal = 0;
            const amountRaw = getValueByLabel('Estimated Value') || getValueByLabel('Amount') || getValueByLabel('Value');
            if (amountRaw) {
                amountVal = parseFloat(String(amountRaw).replace(/[^0-9.]/g, ''));
            }

            let description = `Deal submitted via form: ${form.title}`;
            const productInterests = getValueByLabel('Product Interest');
            if (productInterests) {
                description += `\nProduct Interests: ${Array.isArray(productInterests) ? productInterests.join(', ') : productInterests}`;
            }

            // Attachments handling
            const uploadedFiles = getValueByLabel('Upload Files') || getValueByLabel('Attachments') || getValueByLabel('Files');
            let attachmentsJson = null;
            if (uploadedFiles) {
                // Try to normalize to array of objects or strings
                if (Array.isArray(uploadedFiles)) {
                    attachmentsJson = uploadedFiles;
                } else if (typeof uploadedFiles === 'string') {
                    try {
                        attachmentsJson = JSON.parse(uploadedFiles);
                    } catch (e) {
                        attachmentsJson = [uploadedFiles]; // Treat as single file URL string
                    }
                } else if (typeof uploadedFiles === 'object') {
                    attachmentsJson = [uploadedFiles];
                }
            }

            // Collect all other fields into description
            const mappedFields = [
                'Deal Registration Name', 'Title',
                'Customer Name', 'Company',
                'Estimated Value', 'Amount', 'Value',
                'Product Interest',
                'Upload Files', 'Attachments', 'Files',
                'Contact Name', 'Contact Email'
            ];

            description += `\n\n--- Additional Details ---`;

            // Iterate over schema to get labels for remaining fields
            if (Array.isArray(schema)) {
                schema.forEach((field: any) => {
                    // Skip if fields were likely mapped above (heuristic match)
                    if (mappedFields.some(m => field.label?.includes(m))) return;

                    const val = formData[field.id];
                    if (val !== undefined && val !== null && val !== '') {
                        const valStr = Array.isArray(val) ? val.join(', ') : String(val);
                        description += `\n${field.label}: ${valStr}`;
                    }
                });
            }

            await prisma.deal.create({
                data: {
                    title: String(dealTitle),
                    description: description,
                    amount: isNaN(amountVal) ? 0 : amountVal,
                    company: String(company),
                    contactName: String(getValueByLabel('Contact Name') || ''),
                    contactEmail: String(getValueByLabel('Contact Email') || ''),
                    userId: userId,
                    status: 'PENDING',
                    attachments: attachmentsJson ?? undefined,
                }
            });

            revalidatePath('/partner/deals');
            revalidatePath('/admin/deals');
        }


        return { success: true, submission }
    } catch (error) {
        console.error("Failed to submit form", error)
        return { success: false, error: "Failed to submit form" }
    }
}
