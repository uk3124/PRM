import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function logActivity(
    action: string,
    entity: string,
    entityId: string,
    details?: any
) {
    try {
        const session = await auth();
        const actorId = session?.user?.id;

        if (!actorId) {
            console.warn("Audit Log: No actor found for activity", { action, entity, entityId });
            return;
        }

        await prisma.activityLog.create({
            data: {
                action,
                entity,
                entityId,
                details: details ? JSON.stringify(details) : undefined,
                actorId,
            },
        });
    } catch (error) {
        console.error("Failed to log activity:", error);
        // Do not throw, audit logging failure should not block the main action unless strict compliance is required
    }
}
