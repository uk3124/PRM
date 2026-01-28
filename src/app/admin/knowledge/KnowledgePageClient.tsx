"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { syncPages, uploadKnowledge, deleteEmbedding } from "@/app/actions/knowledge";
import { prisma } from "@/lib/db";
import { Loader2, RefreshCw, Upload, Trash2, FileText, Database } from "lucide-react";

// Note: In a real app we'd pass data from server component. 
// For simplicity in this iteration, we'll fetch data via server action or just pass it down if we convert this to a server component properly.
// Let's make this a Client Component but we need the data passed in.
// Actually, let's make the page.tsx a Server Component that fetches data and passes it to a Client Component.
// But first, let's just write the Server Component part in page.tsx and a client part for interactions.

export default function KnowledgePageClient({ knowledgeItems }: { knowledgeItems: any[] }) {
    const [isSyncing, setIsSyncing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            const res = await syncPages();
            if (res.success) {
                alert(`Synced ${res.count} chunks successfully.`);
                window.location.reload();
            } else {
                alert("Failed to sync: " + res.error);
            }
        } finally {
            setIsSyncing(false);
        }
    };

    const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsUploading(true);
        const formData = new FormData(e.currentTarget);
        try {
            const res = await uploadKnowledge(formData);
            if (res.success) {
                alert("Document uploaded successfully.");
                window.location.reload();
            } else {
                alert("Failed to upload: " + res.error);
            }
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        await deleteEmbedding(id);
        window.location.reload();
    };

    return (
        <div className="p-8 max-w-6xl mx-auto font-sans">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#040E15]">Knowledge Library</h1>
                    <p className="text-zinc-500 mt-2">Manage the AI's knowledge base. Content here is used to answer user questions.</p>
                </div>
                <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="flex items-center gap-2 px-4 py-2 bg-[#00BDD5] text-[#040E15] font-bold rounded-lg hover:bg-[#00BDD5]/80 disabled:opacity-50 transition-colors"
                >
                    {isSyncing ? <Loader2 className="animate-spin" /> : <RefreshCw size={18} />}
                    Sync Pages
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Upload Section */}
                <div className="md:col-span-1">
                    <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                            <Upload size={20} className="text-[#00BDD5]" />
                            Upload Document
                        </h3>
                        <form onSubmit={handleUpload} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-500 mb-1">File (Text/Markdown)</label>
                                <input type="file" name="file" accept=".txt,.md" required className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#00BDD5]/10 file:text-[#00BDD5] hover:file:bg-[#00BDD5]/20" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-500 mb-1">Note / Description</label>
                                <input name="note" className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:border-[#00BDD5]" placeholder="e.g. Q1 Sales Report" />
                            </div>
                            <button type="submit" disabled={isUploading} className="w-full py-2 bg-[#040E15] text-white rounded-lg hover:bg-[#040E15]/90 disabled:opacity-50 text-sm font-medium">
                                {isUploading ? "Uploading..." : "Add to Library"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* List Section */}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-100 flex justify-between items-center">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Database size={18} className="text-[#00BDD5]" />
                                Indexed Items ({knowledgeItems.length})
                            </h3>
                        </div>
                        <div className="divide-y divide-zinc-100 max-h-[600px] overflow-y-auto">
                            {knowledgeItems.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 italic">No knowledge items found. Sync pages or upload a document.</div>
                            ) : (
                                knowledgeItems.map((item) => (
                                    <div key={item.id} className="p-4 flex items-start justify-between hover:bg-zinc-50 transition-colors">
                                        <div className="flex items-start gap-3">
                                            <div className="mt-1 p-2 bg-[#00BDD5]/10 rounded text-[#00BDD5]">
                                                <FileText size={16} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm text-[#040E15]">{item.source}</p>
                                                <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{item.content.substring(0, 100)}...</p>
                                                <div className="mt-2 flex gap-2">
                                                    <span className="text-[10px] px-2 py-0.5 bg-zinc-100 text-zinc-500 rounded-full">
                                                        {new Date(item.createdAt).toLocaleDateString()}
                                                    </span>
                                                    {item.targetRoles && (
                                                        <span className="text-[10px] px-2 py-0.5 bg-zinc-100 text-zinc-500 rounded-full">
                                                            {item.targetRoles}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDelete(item.id)} className="text-zinc-400 hover:text-red-500 p-2">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
