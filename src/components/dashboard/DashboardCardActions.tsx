"use client";

import { Edit, Trash2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { deleteDashboard } from "@/app/actions/dashboards";
import { useState } from "react";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Modal } from "@/components/ui/Modal";

import { useRouter } from "next/navigation";

interface DashboardCardActionsProps {
    dashboardId: string;
    title: string;
    redirectTo?: string;
    variant?: 'card' | 'inline';
}

export default function DashboardCardActions({ dashboardId, title, redirectTo, variant = 'card' }: DashboardCardActionsProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        const res = await deleteDashboard(dashboardId);

        if (!res.success) {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setErrorMessage(res.error || "Failed to delete dashboard");
            setShowErrorModal(true);
        } else {
            setShowDeleteModal(false);
            if (redirectTo) {
                router.push(redirectTo);
            }
        }
    };

    const containerReqs = variant === 'card'
        ? "absolute top-4 right-4 bg-white/90 opacity-0 group-hover:opacity-100 z-10"
        : "opacity-100 relative";

    return (
        <>
            <div className={`flex gap-2 transition-opacity p-1.5 rounded-lg border border-gray-100 shadow-sm ${containerReqs}`}>
                {/* Note: Edit link might need to be different if there's a specific dashboard builder page */}
                <Link
                    href={`/admin/dashboards/builder?id=${dashboardId}`}
                    className="p-1.5 text-gray-500 hover:text-[#00BDD5] hover:bg-cyan-50 rounded-md transition-colors"
                    title="Edit Dashboard"
                    onClick={(e) => e.stopPropagation()}
                >
                    <Edit size={16} />
                </Link>
                <button
                    onClick={handleDeleteClick}
                    className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                    title="Delete Dashboard"
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <ConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                title="Delete Dashboard"
                message={`Are you sure you want to delete "${title}"? This action cannot be undone.`}
                confirmText="Delete"
                isDestructive={true}
                isLoading={isDeleting}
            />

            <Modal isOpen={showErrorModal} onClose={() => setShowErrorModal(false)} title="Error">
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
        </>
    );
}
