import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import ReportBuilderClient from "./ReportBuilderClient";

export default async function ReportBuilderPage() {
    const session = await auth();

    const dashboards = await prisma.dashboard.findMany({
        where: {
            userId: session?.user?.id
        },
        select: { id: true, title: true }
    });

    return <ReportBuilderClient dashboards={dashboards} />;
}
