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
        const { title, description, type, queryConfig, dashboardId } = body;

        const report = await prisma.report.create({
            data: {
                title,
                description,
                type,
                queryConfig, // Saved as Json
                userId: session.user.id,
                dashboards: {
                    connect: dashboardId ? [{ id: dashboardId }] : []
                }
            }
        });

        await logActivity("CREATE_REPORT", "Report", report.title, { type, description });

        return NextResponse.json(report);
    } catch (error) {
        console.error("Error creating report:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
