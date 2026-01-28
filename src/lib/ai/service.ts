import { OllamaClient } from "./ollama";
import { retrieveDocuments } from "./rag";
import { getPipelineValue, listDeals, getPartnerInfo, getUserDetails } from "./tools";
import { classifyIntent } from "./intents";

export async function createChatStream(message: string, userId: string, history: any[]) {
    const encoder = new TextEncoder();

    return new ReadableStream({
        async start(controller) {
            try {
                const intent = await classifyIntent(message, history);
                let context = "";
                let systemInstructions = "You are a helpful Partner Portal assistant.";

                // Fetch basic user details first
                const userData = await getUserDetails(userId);
                const role = userData?.role || 'PARTNER_USER';
                const isAdmin = ['DEV_ADMIN', 'BUSINESS_ADMIN', 'ADMIN'].includes(role);

                // Gather context based on intent
                if (intent === "DATA_QUERY") {
                    if (message.toLowerCase().includes("pipeline") || message.toLowerCase().includes("value") || message.toLowerCase().includes("stats")) {
                        // Admins usually don't have personal pipeline, but we can return 0 or maybe system stats in future
                        const stats = await getPipelineValue(userId);
                        context = `User Pipeline Stats: ${JSON.stringify(stats)}`;
                    } else if (message.toLowerCase().includes("deal")) {
                        const deals = await listDeals(userId);
                        context = `Recent Deals: ${JSON.stringify(deals)}`;
                    } else if (message.toLowerCase().includes("tier") || message.toLowerCase().includes("level") || message.toLowerCase().includes("profile")) {
                        if (isAdmin) {
                            context = `Partner Profile: You are an Administrator, so you do not have a partner profile.`;
                        } else {
                            const info = await getPartnerInfo(userId);
                            context = `Partner Profile: ${JSON.stringify(info)}`;
                        }
                    }
                } else if (intent === "FAQ") {
                    const docs = await retrieveDocuments(message);
                    context = `Relevant Documentation:\n${docs}`;
                }

                const ollama = new OllamaClient();
                const partnerData = isAdmin ? { role } : await getPartnerInfo(userId);

                const systemPrompt = `
                    You are an AI assistant for the Partner Portal.
                    User Info: ${JSON.stringify(userData || {})}
                    Additional Info: ${JSON.stringify(partnerData || {})}
                    Is Admin: ${isAdmin}
                    
                    Context:
                    ${context}
                    
                    Instructions:
                    - Answer based on the provided Context.
                    - If you don't know, say so.
                    - Be professional but friendly.
                    - Format response in Markdown.
                    - Keep answers concise.
                    ${isAdmin ? "- The user is an Administrator. Acknowledge this if relevant (e.g. 'As an admin...')." : ""}
                `;

                const messages = [
                    { role: "system", content: systemPrompt },
                    ...history.map(m => ({ role: m.role, content: m.content })),
                    { role: "user", content: message }
                ];

                await ollama.chatStream(messages, (chunk) => {
                    controller.enqueue(encoder.encode(chunk));
                });

                controller.close();
            } catch (err) {
                console.error("Stream error in service.ts:", err);
                controller.error(err);
            }
        }
    });
}
