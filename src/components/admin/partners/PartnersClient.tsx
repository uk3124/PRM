"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { getPartners, updatePartnerStatus, deletePartner } from "@/app/actions/partners";
import { Trash2, Shield } from "lucide-react";

export function PartnersClient() {
    const [partners, setPartners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPartners();
    }, []);

    const loadPartners = async () => {
        setLoading(true);
        const res = await getPartners();
        if (res.success && res.data) {
            setPartners(res.data);
        }
        setLoading(false);
    };

    const handleStatusChange = async (id: string, status: string) => {
        setPartners(prev => prev.map(p => p.id === id ? { ...p, status } : p));
        await updatePartnerStatus(id, status);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will delete the profile but NOT the user account.")) return;
        const res = await deletePartner(id);
        if (res.success) {
            setPartners(prev => prev.filter(p => p.id !== id));
        } else {
            alert(res.error);
        }
    };

    const columns = [
        { header: "Company", accessorKey: "companyName" },
        {
            header: "User",
            accessorKey: "user.email",
            cell: (item: any) => (
                <div>
                    <div className="font-medium text-gray-900">{item.user?.name}</div>
                    <div className="text-xs text-gray-500">{item.user?.email}</div>
                </div>
            )
        },
        { header: "Tier", accessorKey: "tier" },
        { header: "Region", accessorKey: "region" },
        {
            header: "Status",
            accessorKey: "status",
            cell: (item: any) => (
                <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    className="text-xs border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal"
                >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                </select>
            )
        },
        {
            header: "Actions",
            accessorKey: "id",
            cell: (item: any) => (
                <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                    title="Delete Profile"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            )
        }
    ];

    return (
        <DataTable
            data={partners}
            columns={columns}
            searchPlaceholder="Search partners..."
        />
    );
}
