"use server";

import { prisma } from "@/lib/db";
import { OllamaClient } from "@/lib/ai/ollama";
import { revalidatePath } from "next/cache";

export async function syncPages() {
    try {
        const ollama = new OllamaClient();
        const pages = await prisma.page.findMany({
            where: { published: true }
        });

        let count = 0;

        // Clear existing page embeddings first to avoid duplicates
        // Note: In a smarter system, we'd check for updates.
        await prisma.documentEmbedding.deleteMany({
            where: { source: { startsWith: "Page:" } }
        });

        for (const page of pages) {
            // Simple chunking: use the whole content if small, or split by paragraphs
            // For this MVP, we'll just take the whole content if < 1000 chars, or first 1000.
            // Better: split by logical sections.

            // Let's rely on JSON content if possible? Page content is stringified JSON from Tiptap.
            // We need to extract text from Tiptap JSON.
            let textContent = page.content;
            try {
                const contentJson = JSON.parse(page.content);
                // Recursive extraction of text from TipTap JSON
                const extractText = (node: any): string => {
                    if (node.type === 'text') return node.text;
                    if (node.content) return node.content.map(extractText).join(' ');
                    return '';
                };
                textContent = extractText(contentJson);
            } catch (e) {
                // If not JSON, treat as raw text
            }

            if (!textContent || textContent.trim().length < 10) continue;

            const chunks = textContent.match(/.{1,1000}/g) || [];

            for (const chunk of chunks) {
                const embedding = await ollama.embeddings(chunk);

                await prisma.documentEmbedding.create({
                    data: {
                        content: chunk,
                        source: `Page: ${page.title} (${page.slug})`,
                        embedding: JSON.stringify(embedding),
                        targetRoles: page.targetRoles,
                        targetPartners: page.targetPartners
                    }
                });
                count++;
            }
        }

        revalidatePath('/admin/knowledge');
        return { success: true, count };
    } catch (error) {
        console.error("Sync Pages Error:", error);
        return { success: false, error: "Failed to sync pages" };
    }
}

export async function uploadKnowledge(formData: FormData) {
    try {
        const file = formData.get("file") as File;
        const note = formData.get("note") as string;

        if (!file) return { success: false, error: "No file provided" };

        const text = await file.text(); // Assumes text/markdown file. detailed PDF parsing can be added later.

        const ollama = new OllamaClient();
        const embedding = await ollama.embeddings(text.slice(0, 2000)); // Limit for now

        await prisma.documentEmbedding.create({
            data: {
                content: text,
                source: `Document: ${file.name} - ${note}`,
                embedding: JSON.stringify(embedding),
                targetRoles: "ALL", // Default to public for now
            }
        });

        revalidatePath('/admin/knowledge');
        return { success: true };
    } catch (error) {
        console.error("Upload Knowledge Error:", error);
        return { success: false, error: "Failed to upload document" };
    }
}

export async function deleteEmbedding(id: string) {
    try {
        await prisma.documentEmbedding.delete({ where: { id } });
        revalidatePath('/admin/knowledge');
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to delete item" };
    }
}
