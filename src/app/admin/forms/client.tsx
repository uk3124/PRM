'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { useRouter } from 'next/navigation';
import { deleteForm } from '@/app/actions/form';
import { Plus, Edit, Trash, Eye } from 'lucide-react';
import Link from 'next/link';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';


interface FormListClientProps {
    initialForms: any[];
}

export default function FormListClient({ initialForms }: FormListClientProps) {
    const router = useRouter();

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDeleteClick = (id: string) => {
        setItemToDelete(id);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        setDeletingId(itemToDelete);
        try {
            const result = await deleteForm(itemToDelete);
            if (result.success) {
                router.refresh(); // Refresh server data
                setDeleteModalOpen(false);
                setItemToDelete(null);
            } else {
                alert('Failed to delete form');
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('An error occurred while deleting');
        } finally {
            setDeletingId(null);
        }
    };

    const columns = [
        {
            header: 'Title',
            accessorKey: 'title',
        },
        {
            header: 'Description',
            accessorKey: 'description',
        },
        {
            header: 'Status',
            accessorKey: 'status',
            cell: (item: any) => (
                <span className={`px-2 py-1 text-xs rounded-full ${item.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                    item.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                    {item.status}
                </span>
            )
        },
        {
            header: 'Updated At',
            accessorKey: (item: any) => new Date(item.updatedAt).toLocaleDateString(),
        },
        {
            header: 'Actions',
            accessorKey: 'actions',
            cell: (item: any) => (
                <div className="flex space-x-2">
                    <Link href={`/admin/forms/builder?id=${item.id}`}>
                        <button className="p-1 hover:bg-gray-100 rounded-md text-blue-600" title="Edit">
                            <Edit size={16} />
                        </button>
                    </Link>
                    <button
                        onClick={() => {
                            const url = `${window.location.origin}/partner/forms/${item.id}`;
                            navigator.clipboard.writeText(url);
                            alert('Form URL copied to clipboard: ' + url);
                        }}
                        className="p-1 hover:bg-gray-100 rounded-md text-gray-600"
                        title="Copy URL"
                    >
                        <span className="text-xs font-bold">LINK</span>
                    </button>
                    <Link href={`/partner/forms/${item.id}`} target="_blank">
                        <button className="p-1 hover:bg-gray-100 rounded-md text-gray-600" title="Preview">
                            <Eye size={16} />
                        </button>
                    </Link>
                    <button
                        onClick={() => handleDeleteClick(item.id)}
                        disabled={deletingId === item.id}
                        className="p-1 hover:bg-gray-100 rounded-md text-red-600 disabled:opacity-50"
                        title="Delete"
                    >
                        {deletingId === item.id ? (
                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <Trash size={16} />
                        )}
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-[#040E15]">Form Management</h1>
                    <p className="text-gray-500">Create and manage dynamic forms for partners.</p>
                </div>
                <Link href="/admin/forms/builder">
                    <button className="button-pill-primary flex items-center space-x-2">
                        <Plus size={18} />
                        <span>Create New Form</span>
                    </button>
                </Link>
            </div>

            <DataTable
                data={initialForms}
                columns={columns}
                onSearch={() => { }} // Placeholder
                searchPlaceholder="Search forms..."
                filters={[
                    {
                        key: 'status',
                        label: 'Status',
                        options: [
                            { label: 'Published', value: 'PUBLISHED' },
                            { label: 'Draft', value: 'DRAFT' }
                        ]
                    }
                ]}
            />

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Form"
                message="Are you sure you want to delete this form? This action cannot be undone and will delete all submissions associated with this form."
                confirmText="Delete Form"
                isDestructive={true}
                isLoading={!!deletingId}
            />
        </div>
    );
}
