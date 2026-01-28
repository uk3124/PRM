import { prisma } from "@/lib/db";
import { OllamaClient } from "./ollama";

// Calculate cosine similarity between two vectors
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((acc, val, i) => acc + val * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((acc, val) => acc + val * val, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((acc, val) => acc + val * val, 0));
    return dotProduct / (magnitudeA * magnitudeB);
}

export const retrieveDocuments = async (query: string): Promise<string> => {
    try {
        const ollama = new OllamaClient();

        // 1. Generate embedding for the query
        const queryEmbedding = await ollama.embeddings(query);

        // 2. Fetch all document embeddings from DB
        // Optimization: In a real production app with millions of rows, use pgvector or similar.
        // For local SQLite/small scale, processing in memory is fine.
        const allDocs = await prisma.documentEmbedding.findMany();

        if (allDocs.length === 0) {
            return "No knowledge base documents found.";
        }

        // 3. Compute similarity and rank
        const scoredDocs = allDocs.map(doc => {
            let embedding: number[];
            try {
                embedding = JSON.parse(doc.embedding);
            } catch (e) {
                console.error(`Failed to parse embedding for doc ${doc.id}`, e);
                return { doc, score: -1 };
            }

            return {
                doc,
                score: cosineSimilarity(queryEmbedding, embedding)
            };
        });

        // 4. Sort by score descending and take top K
        const sortedDocs = scoredDocs
            .filter(item => item.score > 0.5) // Filter low relevance
            .sort((a, b) => b.score - a.score)
            .slice(0, 3); // Top 3 chunks

        if (sortedDocs.length === 0) {
            return "No relevant documents found in the knowledge base.";
        }

        return sortedDocs.map(item => `[Source: ${item.doc.source}]\n${item.doc.content}`).join("\n\n");

    } catch (error) {
        console.error("RAG Retrieval Error:", error);
        return "Error retrieving documents.";
    }
};
