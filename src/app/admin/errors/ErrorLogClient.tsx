"use client";

import { useState } from "react";
import { format } from "date-fns";
import { AlertTriangle, User, Search, RefreshCw } from "lucide-react";

interface ErrorLog {
    id: string;
    message: string;
    stack: string | null;
    createdAt: Date;
    user: {
        email: string | null;
    } | null;
}

export default function ErrorLogClient({ errors }: { errors: ErrorLog[] }) {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredErrors = errors.filter(error =>
        error.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        error.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="p-6 border-b border-gray-100 flex gap-4 bg-gray-50/50">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search errors..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Timestamp</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Error Message</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredErrors.map((error) => (
                            <tr key={error.id} className="hover:bg-red-50/10 transition-colors group">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                    {format(new Date(error.createdAt), "MMM d, HH:mm:ss")}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle size={16} className="text-red-500 mt-0.5 shrink-0" />
                                        <span className="text-sm font-medium text-gray-900 line-clamp-2">{error.message}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {error.user ? (
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                                <User size={12} className="text-gray-400" />
                                            </div>
                                            {error.user.email}
                                        </div>
                                    ) : (
                                        <span className="text-xs text-gray-400 italic">System</span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    {error.stack && (
                                        <details className="group/details">
                                            <summary className="text-xs font-bold text-red-500 cursor-pointer hover:underline list-none">View Stack</summary>
                                            <div className="mt-2 p-3 bg-[#0E141B] rounded-lg text-xs font-mono text-red-300 overflow-x-auto whitespace-pre-wrap max-h-40 custom-scrollbar">
                                                {error.stack}
                                            </div>
                                        </details>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredErrors.length === 0 && (
                    <div className="p-12 text-center text-gray-400">
                        No errors found matching your search.
                    </div>
                )}
            </div>
        </div>
    );
}
