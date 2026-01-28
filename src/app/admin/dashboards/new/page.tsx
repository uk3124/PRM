'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Save } from "lucide-react";

export default function NewDashboardPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const handleSave = async () => {
        if (!title) return;
        setLoading(true);
        try {
            const res = await fetch("/api/dashboards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description })
            });

            if (res.ok) {
                router.push("/admin/dashboards");
                router.refresh();
            } else {
                alert("Failed to save dashboard");
            }
        } catch (e) {
            console.error(e);
            alert("Error saving dashboard");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1">
                    <ChevronLeft size={16} /> Back
                </button>
                <h1 className="text-2xl font-bold">New Dashboard</h1>
                <button
                    onClick={handleSave}
                    disabled={loading || !title}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
                >
                    {loading ? "Saving..." : <><Save size={16} /> Create</>}
                </button>
            </div>

            <div className="space-y-4 p-6 bg-white dark:bg-zinc-900 rounded-lg border dark:border-zinc-800 shadow-sm">
                <div>
                    <label className="block text-sm font-medium mb-1">Dashboard Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2 border rounded-md dark:bg-zinc-800 dark:border-zinc-700"
                        placeholder="e.g. Sales Overview"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-2 border rounded-md dark:bg-zinc-800 dark:border-zinc-700 h-24"
                        placeholder="Optional description"
                    />
                </div>
            </div>
        </div>
    );
}
