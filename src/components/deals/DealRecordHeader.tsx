'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building, Calendar, Edit2, Trash2, Check, X, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { Modal } from '@/components/ui/Modal';
import { updateDealStatus, deleteDeal } from '@/app/actions/deals';

interface DealRecordHeaderProps {
    deal: any; // Ideally typed, using any for speed per request
    role: 'ADMIN' | 'PARTNER';
}

export function DealRecordHeader({ deal: initialDeal, role }: DealRecordHeaderProps) {
    const router = useRouter();
    const [deal, setDeal] = useState(initialDeal);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const handleStatusUpdate = async (status: string) => {
        const res = await updateDealStatus(deal.id, status);
        if (res.success) {
            setDeal({ ...deal, status });
            router.refresh();
        } else {
            setErrorMessage(res.error || 'Failed to update status');
            setIsErrorModalOpen(true);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        const res = await deleteDeal(deal.id);
        setIsDeleting(false);

        if (res.success) {
            setIsDeleteModalOpen(false);
            router.push(role === 'ADMIN' ? '/admin/deals' : '/partner/deals');
        } else {
            setIsDeleteModalOpen(false);
            setErrorMessage(res.error || 'Failed to delete deal');
            setIsErrorModalOpen(true);
        }
    };

    return (
        <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
            {/* Breadcrumbs / Back Link */}
            <div className="px-6 py-2 border-b border-gray-100 bg-gray-50/50">
                <Link
                    href={role === 'ADMIN' ? '/admin/deals' : '/partner/deals'}
                    className="flex items-center text-xs font-medium text-gray-500 hover:text-infoblox-blue transition-colors w-fit"
                >
                    <ArrowLeft className="w-3 h-3 mr-1" />
                    Back to Deals
                </Link>
            </div>

            <div className="px-6 py-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    {/* Title & Icon */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded bg-infoblox-teal/10 flex items-center justify-center text-infoblox-teal border border-infoblox-teal/20">
                            <Building className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Opportunity</span>
                            </div>
                            <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                                {deal.title}
                            </h1>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 self-end md:self-auto">

                        {/* Status Badge (Salesforce Style) */}
                        <div className={`px-4 py-1.5 rounded-full text-sm font-bold border
                            ${deal.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' :
                                deal.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200' :
                                    deal.status === 'NEGOTIATION' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                        'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                            {deal.status}
                        </div>

                        <div className="h-8 w-px bg-gray-200 mx-2 hidden md:block"></div>

                        {/* Button Actions */}

                        {role === 'ADMIN' && deal.status === 'PENDING' && (
                            <>
                                <button
                                    onClick={() => handleStatusUpdate('APPROVED')}
                                    className="px-3 py-1.5 bg-white border border-gray-300 text-green-600 hover:bg-green-50 hover:border-green-200 rounded font-medium text-sm flex items-center shadow-sm"
                                >
                                    <Check className="w-4 h-4 mr-1.5" /> Approve
                                </button>
                                <button
                                    onClick={() => handleStatusUpdate('REJECTED')}
                                    className="px-3 py-1.5 bg-white border border-gray-300 text-red-600 hover:bg-red-50 hover:border-red-200 rounded font-medium text-sm flex items-center shadow-sm"
                                >
                                    <X className="w-4 h-4 mr-1.5" /> Reject
                                </button>
                            </>
                        )}

                        {/* Common Actions */}
                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-red-300 hover:text-red-600 rounded font-medium text-sm flex items-center shadow-sm transition-all"
                        >
                            <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                        </button>
                    </div>
                </div>
            </div>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Opportunity"
                message="Are you sure you want to delete this opportunity? This record will be permanently removed."
                confirmText="Delete"
                isDestructive={true}
                isLoading={isDeleting}
            />

            <Modal isOpen={isErrorModalOpen} onClose={() => setIsErrorModalOpen(false)} title="Error">
                <div className="flex flex-col items-center justify-center p-4 text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                        <AlertTriangle size={24} />
                    </div>
                    <p className="text-gray-600 mb-6">{errorMessage}</p>
                    <button
                        onClick={() => setIsErrorModalOpen(false)}
                        className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-full transition-colors"
                    >
                        Close
                    </button>
                </div>
            </Modal>
        </div>
    );
}
