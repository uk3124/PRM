"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Plus, FileText, DollarSign, Building, User, Mail, Trash2, ExternalLink, Eye, AlertTriangle } from "lucide-react";
import { getPartnerDeals, createDeal, deleteDeal } from "@/app/actions/deals";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface DealsClientProps {
    dealFormId?: string;
}

export function DealsClient({ dealFormId }: DealsClientProps) {
    const router = useRouter();
    const [deals, setDeals] = useState<any[]>([]); // Typed as any for speed, ideally Deal type
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState("");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [dealToDelete, setDealToDelete] = useState<string | null>(null);

    const handleDeleteClick = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setDealToDelete(id);
        setShowDeleteModal(true);
    };

    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const displayError = (msg: string) => {
        setErrorMessage(msg);
        setShowErrorModal(true);
    };

    const confirmDelete = async () => {
        if (!dealToDelete) return;

        const res = await deleteDeal(dealToDelete);
        if (res.success) {
            loadDeals();
            setShowDeleteModal(false);
            setDealToDelete(null);
        } else {
            console.error(res.error);
            setShowDeleteModal(false);
            displayError(res.error || "Failed to delete deal");
        }
    };

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        amount: "",
        company: "",
        contactName: "",
        contactEmail: ""
    });

    useEffect(() => {
        loadDeals();
    }, []);

    const loadDeals = async () => {
        setLoading(true);
        const res = await getPartnerDeals();
        if (res.success && res.data) {
            setDeals(res.data);
        }
        setLoading(false);
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.amount || !formData.company) {
            setError("Please fill in required fields.");
            return;
        }

        const form = new FormData();
        Object.entries(formData).forEach(([key, value]) => form.append(key, value));

        const res = await createDeal(form);
        if (res.success) {
            setIsModalOpen(false);
            setFormData({ title: "", description: "", amount: "", company: "", contactName: "", contactEmail: "" });
            setError("");
            loadDeals();
        } else {
            setError(res.error || "Failed to create deal");
        }
    };

    const columns = [
        {
            header: "Deal Name",
            accessorKey: "title",
            cell: (item: any) => (
                <Link href={`/partner/deals/${item.id}`} className="text-infoblox-blue hover:underline font-medium flex items-center gap-1 group">
                    {item.title}
                    <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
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
                <div className="flex justify-end gap-2">
                    <Link href={`/partner/deals/${item.id}`}>
                        <button className="p-1 text-gray-400 hover:text-infoblox-blue transition-colors" title="View Details">
                            <Eye size={16} />
                        </button>
                    </Link>
                    {item.status !== 'APPROVED' && (
                        <button
                            onClick={(e) => handleDeleteClick(item.id, e)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Deal"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            )
        }
    ];

    return (
        <>
            <DataTable
                data={deals}
                columns={columns}
                actionButton={
                    <button
                        onClick={() => dealFormId ? router.push(`/partner/forms/${dealFormId}`) : setIsModalOpen(true)}
                        className="button-pill-secondary flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        REGISTER DEAL
                    </button>
                }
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

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register New Deal">
                {error && <div className="text-red-600 mb-4 text-sm">{error}</div>}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Deal Title *</label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FileText className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                                placeholder="e.g. Q1 Network Upgrade"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Company / Customer *</label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Building className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                                placeholder="Client Company Name"
                                value={formData.company}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Estimated Value ($) *</label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <DollarSign className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="number"
                                className="block w-full pl-10 border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            className="mt-1 block w-full border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contact Name</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-4 w-4 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    className="block w-full pl-10 border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                                    value={formData.contactName}
                                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    className="block w-full pl-10 border-gray-300 rounded-md focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm py-2 border"
                                    value={formData.contactEmail}
                                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 sm:mt-6">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-infoblox-teal text-base font-medium text-[#0E141B] hover:bg-teal-400 focus:outline-none sm:text-sm"
                        >
                            Submit Deal
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
