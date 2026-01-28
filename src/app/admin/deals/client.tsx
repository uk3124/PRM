"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { getAllDeals, updateDealStatus } from "@/app/actions/deals";
import { Check, X, MessageSquare, Eye, Trash2, AlertTriangle } from "lucide-react";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";

export function AdminDealsClient() {
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDeals();
    }, []);

    const loadDeals = async () => {
        setLoading(true);
        const res = await getAllDeals();
        if (res.success && res.data) {
            setDeals(res.data);
        }
        setLoading(false);
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        // Optimistic update
        setDeals(prev => prev.map(d => d.id === id ? { ...d, status } : d));
        const res = await updateDealStatus(id, status);
        if (!res.success) {
            // Revert on failure
            loadDeals();
            alert("Failed to update status");
        }
    };

    const [dealToDelete, setDealToDelete] = useState<string | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleDeleteClick = (id: string) => {
        setDealToDelete(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!dealToDelete) return;

        const { deleteDeal } = await import("@/app/actions/deals");
        const res = await deleteDeal(dealToDelete);

        if (res.success) {
            setDeals(deals.filter(d => d.id !== dealToDelete));
            setShowDeleteModal(false);
            setDealToDelete(null);
        } else {
            setShowDeleteModal(false);
            setErrorMessage(res.error || "Failed to delete deal");
            setShowErrorModal(true);
        }
    };

    const columns = [
        { header: "Deal Name", accessorKey: "title" },
        {
            header: "Partner",
            accessorKey: "user",
            cell: (item: any) => (
                <div>
                    <div className="font-medium text-gray-900">{item.user?.name}</div>
                    <div className="text-xs text-gray-500">{item.user?.email}</div>
                </div>
            )
        },
        { header: "Company", accessorKey: "company" },
        {
            header: "Value",
            accessorKey: "amount",
            cell: (item: any) => `$${item.amount.toLocaleString()}`
        },
        {
            header: "Status",
            accessorKey: "status",
            cell: (item: any) => {
                const colors: Record<string, string> = {
                    PENDING: "bg-yellow-100 text-yellow-800",
                    APPROVED: "bg-green-100 text-green-800",
                    REJECTED: "bg-red-100 text-red-800",
                    NEGOTIATION: "bg-blue-100 text-blue-800"
                };
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[item.status] || "bg-gray-100 text-gray-800"}`}>
                        {item.status}
                    </span>
                );
            }
        },
        {
            header: "Actions",
            accessorKey: "id",
            cell: (item: any) => (
                <div className="flex space-x-2">
                    {item.status === 'PENDING' && (
                        <>
                            <button
                                onClick={() => handleStatusUpdate(item.id, 'APPROVED')}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                title="Approve"
                            >
                                <Check className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(item.id, 'REJECTED')}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Reject"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </>
                    )}
                    <Link
                        href={`/admin/deals/${item.id}`}
                        className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                        title="View Details"
                    >
                        <Eye className="w-4 h-4" />
                    </Link>
                    <button
                        onClick={() => handleDeleteClick(item.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Delete Deal"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-4">
            {/* Stats Row Placeholder */}
            {/* Stats Row Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-l-4 border-[#00BDD5]">
                    <div className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Deals</div>
                    <div className="text-3xl font-bold text-[#040E15] mt-2">{deals.length}</div>
                </div>
                <div className="bg-white p-6 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-l-4 border-[#FFE000]">
                    <div className="text-sm font-bold text-gray-500 uppercase tracking-wide">Action Required</div>
                    <div className="text-3xl font-bold text-[#040E15] mt-2">
                        {deals.filter(d => d.status === 'PENDING').length}
                    </div>
                </div>
            </div>

            <DataTable
                data={deals}
                columns={columns}
                searchPlaceholder="Search deals, partners..."
            />

            <ConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                title="Delete Deal"
                message="Are you sure you want to delete this deal? This action cannot be undone."
                confirmText="Delete"
                isDestructive={true}
            />

            <Modal isOpen={showErrorModal} onClose={() => setShowErrorModal(false)} title="Action Failed">
                <div className="flex flex-col items-center justify-center p-4 text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                        <AlertTriangle size={24} />
                    </div>
                    <p className="text-gray-600 mb-6">{errorMessage}</p>
                    <button
                        onClick={() => setShowErrorModal(false)}
                        className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-full transition-colors"
                    >
                        Close
                    </button>
                </div>
            </Modal>
        </div>
    );
}
