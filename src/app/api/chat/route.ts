import { NextRequest, NextResponse } from "next/server";
import { getEffectiveSession } from "@/lib/session";
import { createChatStream } from "@/lib/ai/service";

export async function POST(req: NextRequest) {
    try {
        const session = await getEffectiveSession();
        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { messages } = await req.json();

        // Validate messages format
        if (!Array.isArray(messages) || messages.length === 0) {
            return new NextResponse("Invalid messages format", { status: 400 });
        }

        const lastMessage = messages[messages.length - 1];

        // Stream the response
        const stream = await createChatStream(lastMessage.content, session.user.id, messages.slice(0, -1));

        return new NextResponse(stream, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Transfer-Encoding": "chunked",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Chat API Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
