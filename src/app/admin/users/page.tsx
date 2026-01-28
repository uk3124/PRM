import { getEffectiveSession } from "@/lib/session";
import { getUsers } from "@/app/actions/users";
import UsersClient from "./UsersClient";
import { redirect } from "next/navigation";

export default async function UsersPage() {
    const session = await getEffectiveSession();

    if (!session || session.user.role === 'PARTNER_USER') {
        // Configured in middleware, but double check
        redirect("/login");
    }

    const { data: users } = await getUsers();

    return (
        <UsersClient
            initialUsers={users || []}
            session={session}
        />
    );
}
