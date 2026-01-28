import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logActivity } from "@/lib/audit";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { title, description } = body;

        const dashboard = await prisma.dashboard.create({
            data: {
                title,
                description,
                userId: session.user.id
            }
        });

        await logActivity("CREATE_DASHBOARD", "Dashboard", dashboard.title, { description });

        return NextResponse.json(dashboard);
    } catch (error) {
        console.error("Error creating dashboard:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
