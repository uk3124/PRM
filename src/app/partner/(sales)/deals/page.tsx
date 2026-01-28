import { getEffectiveSession } from "@/lib/session";
import { DealsClient } from "./DealsClient";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export default async function DealRegistrationPage() {
    const session = await getEffectiveSession();
    if (!session) redirect("/login");

    // Fetch the deal registration form for redirection
    const dealForm = await prisma.form.findFirst({
        where: {
            title: { contains: 'Deal Registration' },
            status: 'PUBLISHED',
        }
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Deal Registration</h1>
                <p className="text-gray-500">Register new deals and track their approval status.</p>
            </div>
            <DealsClient dealFormId={dealForm?.id} />
        </div>
    );
}

