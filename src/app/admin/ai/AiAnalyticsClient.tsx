"use client";

import { useState } from "react";
import { format } from "date-fns";
import { MessageSquare, User, Bot, Search } from "lucide-react";

interface ChatMessage {
    id: string;
    role: string;
    content: string;
    createdAt: Date;
    session: {
        user: {
            name: string | null;
            email: string | null;
        } | null;
    };
}

export default function AiAnalyticsClient({ messages }: { messages: ChatMessage[] }) {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredMessages = messages.filter(msg =>
        msg.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.session.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.session.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="p-6 border-b border-gray-100 flex gap-4 bg-gray-50/50">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search logs..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] transition-all text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-[#040E15]">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Timestamp</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Message Content</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredMessages.map((msg) => (
                            <tr key={msg.id} className="hover:bg-gray-50 transition-colors group">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                    {format(new Date(msg.createdAt), "MMM d, HH:mm:ss")}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {msg.session?.user ? (
                                        <div className="flex items-center gap-2 text-sm text-gray-900 font-medium">
                                            <div className="w-8 h-8 rounded-full bg-[#00BDD5]/10 flex items-center justify-center text-[#00BDD5]">
                                                <User size={14} />
                                            </div>
                                            <div>
                                                <div>{msg.session.user.name}</div>
                                                <div className="text-xs text-gray-400 font-normal">{msg.session.user.email}</div>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-gray-400 italic">Anonymous</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit
                                        ${msg.role === 'user'
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'bg-[#00BDD5]/10 text-[#008A9B]'
                                        }
                                    `}>
                                        {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                                        {msg.role.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm text-gray-600 line-clamp-3 font-medium max-w-xl leading-relaxed">
                                        {msg.content}
                                    </p>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredMessages.length === 0 && (
                    <div className="p-12 text-center text-gray-400">
                        No logs found matching your search.
                    </div>
                )}
            </div>
        </div>
    );
}
