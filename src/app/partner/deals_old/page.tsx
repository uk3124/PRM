import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DealsClient } from "./client";
import { redirect } from "next/navigation";

export default async function PartnerDealsPage() {
    const session = await getEffectiveSession();
    if (!session) redirect("/login");

    const { user, isImpersonating, realUser } = session;

    // Fetch the deal registration form
    const { prisma } = await import("@/lib/db");
    const dealForm = await prisma.form.findFirst({
        where: {
            title: { contains: 'Deal Registration' },
            status: 'PUBLISHED',
        }
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Deals</h1>
                <p className="text-gray-500">Register and track your opportunities.</p>
            </div>
            <DealsClient dealFormId={dealForm?.id} />
        </div>
    );
}
