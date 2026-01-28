'use client'

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Save, Plus, Trash } from "lucide-react";

interface Props {
    dashboards: { id: string; title: string }[];
}

export default function ReportBuilderClient({ dashboards }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialDashboardId = searchParams.get('dashboardId') || "";

    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState<any>({
        title: "New Report",
        description: "",
        type: "TABLE",
        dashboardId: initialDashboardId,
        queryConfig: {
            model: "User",
            fields: ["email", "role"],
            filters: {},
            sortBy: "createdAt",
            sortOrder: "desc",
            limit: 10
        }
    });

    const models = ["User", "Deal", "FormSubmission", "PartnerProfile"];
    const fieldsByModel: Record<string, string[]> = {
        User: ["id", "name", "email", "role", "createdAt"],
        Deal: ["id", "title", "amount", "status", "company", "createdAt"],
        FormSubmission: ["id", "formId", "submittedBy", "createdAt"],
        PartnerProfile: ["id", "companyName", "partnerType", "tier", "status"]
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/reports", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(config)
            });

            if (res.ok) {
                if (config.dashboardId) {
                    router.push(`/admin/dashboards/${config.dashboardId}`);
                } else {
                    router.push("/admin/reports");
                }
                router.refresh();
            } else {
                alert("Failed to save report");
            }
        } catch (e) {
            console.error(e);
            alert("Error saving report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#040E15] hover:border-[#040E15] transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-[#040E15]">Report Builder</h1>
                        <p className="text-gray-500">Design your custom report.</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-[#00BDD5] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#00a8be] transition-all duration-300 shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                    {loading ? "Saving..." : <><Save size={20} /> Save Report</>}
                </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* General Settings */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100">
                        <h2 className="text-lg font-bold text-[#040E15] mb-6 flex items-center gap-2">
                            <span className="w-1 h-6 bg-[#00BDD5] rounded-full"></span>
                            General Settings
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Report Title</label>
                                <input
                                    type="text"
                                    value={config.title}
                                    onChange={(e) => setConfig({ ...config, title: e.target.value })}
                                    onFocus={() => {
                                        if (config.title === "New Report") {
                                            setConfig({ ...config, title: "" });
                                        }
                                    }}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={config.description}
                                    onChange={(e) => setConfig({ ...config, description: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] transition-all min-h-[100px]"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Add to Dashboard</label>
                                <select
                                    value={config.dashboardId || ""}
                                    onChange={(e) => setConfig({ ...config, dashboardId: e.target.value || null })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] transition-all"
                                >
                                    <option value="">None (Standalone)</option>
                                    {dashboards.map(d => (
                                        <option key={d.id} value={d.id}>{d.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Visualization Type</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['TABLE', 'CHART', 'BIG_NUMBER'].map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setConfig({ ...config, type })}
                                            className={`px-2 py-3 text-xs font-bold rounded-xl border transition-all ${config.type === type
                                                ? 'bg-[#00BDD5] text-white border-[#00BDD5]'
                                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                                }`}
                                        >
                                            {type.replace('_', ' ')}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Data Configuration */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100">
                        <h2 className="text-lg font-bold text-[#040E15] mb-6 flex items-center gap-2">
                            <span className="w-1 h-6 bg-[#00D98E] rounded-full"></span>
                            Data Configuration
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Data Source (Model)</label>
                                <select
                                    value={config.queryConfig.model}
                                    onChange={(e) => setConfig({
                                        ...config,
                                        queryConfig: {
                                            ...config.queryConfig,
                                            model: e.target.value,
                                            fields: [] // Reset fields on model change
                                        }
                                    })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00D98E]/20 focus:border-[#00D98E] transition-all"
                                >
                                    {models.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Limit Records</label>
                                <input
                                    type="number"
                                    value={config.queryConfig.limit}
                                    onChange={(e) => setConfig({
                                        ...config,
                                        queryConfig: { ...config.queryConfig, limit: parseInt(e.target.value) }
                                    })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00D98E]/20 focus:border-[#00D98E] transition-all"
                                />
                            </div>
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-4">Fields to Display</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {fieldsByModel[config.queryConfig.model]?.map(field => (
                                    <label
                                        key={field}
                                        className={`
                                            flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer
                                            ${config.queryConfig.fields.includes(field)
                                                ? 'bg-[#00D98E]/10 border-[#00D98E] text-[#006e48]'
                                                : 'bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100'}
                                        `}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={config.queryConfig.fields.includes(field)}
                                            onChange={(e) => {
                                                const newFields = e.target.checked
                                                    ? [...config.queryConfig.fields, field]
                                                    : config.queryConfig.fields.filter((f: string) => f !== field);
                                                setConfig({
                                                    ...config,
                                                    queryConfig: { ...config.queryConfig, fields: newFields }
                                                });
                                            }}
                                            className="w-4 h-4 rounded text-[#00D98E] focus:ring-[#00D98E]"
                                        />
                                        <span className="font-medium text-sm">{field}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
