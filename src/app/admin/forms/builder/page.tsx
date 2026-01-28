import { getEffectiveSession } from "@/lib/session";
import { getFormById } from "@/app/actions/form";
import FormBuilderClient from "./FormBuilderClient";
import { redirect } from "next/navigation";

export default async function FormBuilderPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const session = await getEffectiveSession();
    const resolvedSearchParams = await searchParams;

    if (!session) {
        redirect("/login");
    }

    // Role check - strictly admin
    if (session.isImpersonating || (session.user.role !== 'ADMIN' && session.user.role !== 'DEV_ADMIN' && session.user.role !== 'BUSINESS_ADMIN')) {
        // ...
    }

    const id = resolvedSearchParams.id as string | undefined;
    let initialForm = undefined;

    if (id) {
        const { success, form } = await getFormById(id);
        if (success && form) {
            initialForm = form;
        }
    }

    return <FormBuilderClient initialForm={initialForm} />;
}
