"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Plus, Check } from "lucide-react";
import { getAvailableReports, addReportToDashboard } from "@/app/actions/dashboards";
import { useRouter } from "next/navigation";

export default function AddReportModal({ dashboardId }: { dashboardId: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const loadReports = async () => {
        setLoading(true);
        const res = await getAvailableReports(dashboardId);
        if (res.success && res.reports) {
            setReports(res.reports);
        }
        setLoading(false);
    };

    const handleAdd = async (reportId: string) => {
        await addReportToDashboard(dashboardId, reportId);
        setIsOpen(false);
        router.refresh();
    };

    useEffect(() => {
        if (isOpen) {
            loadReports();
        }
    }, [isOpen]);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="button-pill-primary flex items-center gap-2 text-xs py-2 px-4"
            >
                <Plus size={16} /> Add Report
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Report to Dashboard">
                <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="text-center py-8 text-gray-400">Loading reports...</div>
                    ) : reports.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            No available reports found. <br />
                            <a href="/admin/reports" className="text-infoblox-cyan hover:underline">Create a new report</a> first.
                        </div>
                    ) : (
                        reports.map((report) => (
                            <button
                                key={report.id}
                                onClick={() => handleAdd(report.id)}
                                className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-infoblox-cyan hover:bg-gray-50 transition-all group flex items-center justify-between"
                            >
                                <div>
                                    <h4 className="font-bold text-[#040E15]">{report.title}</h4>
                                    <p className="text-sm text-gray-500">{report.type}</p>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 text-infoblox-cyan">
                                    <Plus size={20} />
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </Modal>
        </>
    );
}
