import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import KnowledgePageClient from "./KnowledgePageClient";
import ChatWidget from "@/components/chat/ChatWidget";

export default async function KnowledgePage() {
    const session = await getEffectiveSession();

    if (!session || !['ADMIN', 'BUSINESS_ADMIN', 'DEV_ADMIN'].includes(session.user.role)) {
        redirect("/login");
    }

    const knowledgeItems = await prisma.documentEmbedding.findMany({
        orderBy: { createdAt: 'desc' }
    });

    return (
        <>
            <KnowledgePageClient knowledgeItems={knowledgeItems} />
        </>
    );
}
