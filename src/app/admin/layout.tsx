import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { redirect } from "next/navigation";
import ChatWidget from "@/components/chat/ChatWidget";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getEffectiveSession();

    // Check for valid admin roles
    const isAdmin = session?.user.role === 'ADMIN' ||
        session?.user.role === 'BUSINESS_ADMIN' ||
        session?.user.role === 'DEV_ADMIN';

    if (!session || !isAdmin) {
        redirect("/login");
    }

    return (
        <DashboardLayout
            role={session.isImpersonating ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "Admin User"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            // Pass implicit role if available, or just rely on the Layout wanting "ADMIN"
            // We need to modify DashboardLayout's check if we want to be strict.
            // But checkPermission helper handles the role check internally if we pass the role.
            // Wait, I am mocking the user object in DashboardLayout with: 
            // { role: role === 'ADMIN' ? (permissions ? 'BUSINESS_ADMIN' : 'DEV_ADMIN') : ... }
            // This is a bit hacky. It would be better to pass the actual role.
            // However, DashboardLayout props define role as 'ADMIN' | 'PARTNER'.
            // Let's pass the permissions string.
            permissions={(session.user as any).permissions || ""}
            userRole={session.user.role}
        >
            {children}
            <ChatWidget userName={session.user.name || "Admin"} />
        </DashboardLayout>
    );
}
