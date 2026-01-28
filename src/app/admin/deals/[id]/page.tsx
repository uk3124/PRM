import { getEffectiveSession } from "@/lib/session";
import { getDealById } from "@/app/actions/deals";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Paperclip, FileText, Calendar, DollarSign, Building, User, Mail } from "lucide-react";
import { DealRecordHeader } from '@/components/deals/DealRecordHeader';
import { DealRecordDetails } from '@/components/deals/DealRecordDetails';

export default async function AdminDealDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getEffectiveSession();
    if (!session) redirect("/login");
    // Extra check if needed, though middleware handles mostly
    if ((session.user as any).role === 'PARTNER_USER') redirect("/partner/dashboard");

    const resolvedParams = await params;
    const { success, deal, error } = await getDealById(resolvedParams.id);

    if (!success || !deal) {
        return (
            <DashboardLayout
                role="ADMIN"
                userName={session.user.name || "Admin"}
                isImpersonating={session.isImpersonating}
                partnerEmail={session.user.email || ""}
                adminName={session.realUser?.name || ""}
            >
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <h1 className="text-2xl font-bold text-gray-800">Deal Not Found</h1>
                    <p className="text-gray-500 mt-2">{error || "The deal you are looking for does not exist."}</p>
                    <Link href="/admin/deals" className="mt-4 text-infoblox-blue hover:underline">
                        &larr; Back to Deals
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    const attachments = (deal.attachments as any[]) || [];

    return (
        <DashboardLayout
            role="ADMIN"
            userName={session.user.name || "Admin"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
        >
            <div className="bg-gray-50 min-h-screen pb-20">
                <DealRecordHeader deal={deal} role="ADMIN" />
                <DealRecordDetails deal={deal} />
            </div>
        </DashboardLayout>
    );
}
