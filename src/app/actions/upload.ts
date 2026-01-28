'use server';

import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { getEffectiveSession } from '@/lib/session';

export async function uploadFile(formData: FormData) {
    const session = await getEffectiveSession();
    if (!session || !session.user || !session.user.id) {
        return { success: false, error: "Unauthorized" };
    }

    const file = formData.get('file') as File;
    if (!file) {
        return { success: false, error: "No file provided" };
    }

    // specific validation: only allow certain types if needed, for now allow all but maybe limit size?
    // checking logic here if needed.

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_'); // Sanitize
    const filename = `${uniqueSuffix}-${originalName}`;

    // Ensure upload directory exists
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    try {
        await mkdir(uploadDir, { recursive: true });
    } catch (e) {
        console.error("Failed to create upload directory", e);
    }

    const filepath = join(uploadDir, filename);

    try {
        await writeFile(filepath, buffer);
        // Return public URL
        return { success: true, url: `/uploads/${filename}`, name: file.name };
    } catch (error) {
        console.error("Error saving file:", error);
        return { success: false, error: "Failed to save file" };
    }
}
