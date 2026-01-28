"use server";

import { prisma } from "@/lib/db";
import { getEffectiveSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData) {
    const session = await getEffectiveSession();
    if (!session || !session.user?.email) {
        return { success: false, error: "Unauthorized" };
    }

    const name = formData.get("name") as string;
    // Email updates might be sensitive, requiring verification. For now, let's allow basic name updates.
    // If we update email, we should check for uniqueness.

    try {
        await prisma.user.update({
            where: { email: session.user.email },
            data: { name },
        });

        revalidatePath("/admin/settings");
        return { success: true };
    } catch (error) {
        console.error("Failed to update profile:", error);
        return { success: false, error: "Failed to update profile" };
    }
}
