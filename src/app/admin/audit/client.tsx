"use client";

import { DataTable } from "@/components/ui/DataTable";
import { format } from "date-fns";
import { Shield, Activity } from "lucide-react";

export default function AuditLogClient({ logs }: { logs: any[] }) {
    const columns = [
        {
            header: "Timestamp",
            accessorKey: (log: any) => (
                <span className="font-mono text-gray-500">
                    {format(new Date(log.createdAt), "MMM d, HH:mm:ss")}
                </span>
            )
        },
        {
            header: "Action",
            accessorKey: "action",
            cell: (log: any) => {
                let color = "bg-gray-100 text-gray-700";
                if (log.action.includes("CREATE")) color = "bg-green-100 text-green-700";
                if (log.action.includes("UPDATE")) color = "bg-blue-100 text-blue-700";
                if (log.action.includes("DELETE")) color = "bg-red-100 text-red-700";
                if (log.action.includes("IMPERSONATE")) color = "bg-purple-100 text-purple-700";

                return (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${color}`}>
                        {log.action}
                    </span>
                );
            }
        },
        {
            header: "Entity",
            accessorKey: "entity",
            cell: (log: any) => (
                <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-[#040E15]">{log.entity}</span>
                    <span className="text-gray-300 mx-1">/</span>
                    <span className="text-gray-400 font-normal text-xs font-mono">{log.entityId.substring(0, 8)}...</span>
                </div>
            )
        },
        {
            header: "Actor",
            accessorKey: "actorId",
            cell: (log: any) => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-bold">
                        {log.actor.name?.charAt(0) || "U"}
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-[#040E15]">{log.actor.name}</span>
                        <span className="text-xs text-gray-400">{log.actor.email}</span>
                    </div>
                </div>
            )
        },
        {
            header: "Details",
            accessorKey: "details",
            cell: (log: any) => (
                <span className="text-gray-500 max-w-xs truncate block" title={log.details ? JSON.stringify(log.details) : ""}>
                    {log.details ? JSON.stringify(log.details).substring(0, 50) + (JSON.stringify(log.details).length > 50 ? "..." : "") : "-"}
                </span>
            )
        }
    ];

    const filters = [
        {
            key: "action",
            label: "Action",
            options: [
                { label: "Create", value: "CREATE" },
                { label: "Update", value: "UPDATE" },
                { label: "Delete", value: "DELETE" },
                { label: "Login", value: "LOGIN" },
                { label: "Impersonate", value: "IMPERSONATE" }
            ]
        },
        {
            key: "entity",
            label: "Entity",
            options: [
                { label: "User", value: "User" },
                { label: "Report", value: "Report" },
                { label: "Dashboard", value: "Dashboard" },
                { label: "Deal", value: "Deal" }
            ]
        }
    ];

    return (
        <DataTable
            data={logs}
            columns={columns}
            searchPlaceholder="Search logs by action, entity, or user..."
            filters={filters as any}
        />
    );
}
