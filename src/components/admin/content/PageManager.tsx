"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2, Pencil, ExternalLink, FileText } from "lucide-react";
import Link from "next/link";
import { deletePage } from "@/app/actions/content";
import { useRouter } from "next/navigation";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

interface Page {
    id: string;
    slug: string;
    title: string;
    published: boolean;
    updatedAt: Date;
}

interface PageManagerProps {
    initialPages: Page[];
}

export default function PageManager({ initialPages }: PageManagerProps) {
    const [pages, setPages] = useState(initialPages);
    const router = useRouter();

    // Confirmation Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [pageToDelete, setPageToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);


    const handleDeleteRequest = (id: string) => {
        setPageToDelete(id);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!pageToDelete) return;
        setIsDeleting(true);
        try {
            await deletePage(pageToDelete);
            setPages(pages.filter((p) => p.id !== pageToDelete));
            router.refresh();
            setDeleteModalOpen(false);
            setPageToDelete(null);
        } catch (error) {
            console.error("Failed to delete page", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Custom Pages</h2>
                <Link
                    href="/admin/content/pages/new"
                    className="flex items-center gap-2 px-4 py-2 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-lg transition-colors font-medium"
                >
                    <Plus size={18} />
                    Create Page
                </Link>
            </div>

            <div className="space-y-3">
                {pages.length === 0 ? (
                    <div className="text-center py-10 bg-gray-800 rounded-lg border border-gray-700 border-dashed text-gray-400">
                        No custom pages found. Create one to get started.
                    </div>
                ) : (
                    pages.map((page) => (
                        <div
                            key={page.id}
                            className="bg-gray-800 rounded-lg p-4 flex items-center gap-4 border border-gray-700 shadow-sm"
                        >
                            <div className="p-3 bg-gray-700 rounded-lg text-gray-400">
                                <FileText size={24} />
                            </div>

                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-white truncate">
                                    {page.title}
                                </h3>
                                <div className="flex items-center gap-3 mt-1 text-sm">
                                    <span className="text-gray-400 px-2 py-0.5 bg-gray-700 rounded font-mono text-xs">
                                        /{page.slug}
                                    </span>
                                    <span
                                        className={`text-xs px-2 py-0.5 rounded-full ${page.published
                                            ? "bg-green-500/10 text-green-500 border border-green-500/20"
                                            : "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                                            }`}
                                    >
                                        {page.published ? "Published" : "Draft"}
                                    </span>
                                    <span className="text-gray-500 text-xs">
                                        Updated {new Date(page.updatedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/partner/pages/${page.slug}`}
                                    target="_blank"
                                    className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors"
                                    title="View Page"
                                >
                                    <ExternalLink size={18} />
                                </Link>
                                <Link
                                    href={`/admin/content/pages/${page.slug}`}
                                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                                    title="Edit"
                                >
                                    <Pencil size={18} />
                                </Link>
                                <button
                                    onClick={() => handleDeleteRequest(page.id)}
                                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Page?"
                message="Are you sure you want to delete this page? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    );
}
