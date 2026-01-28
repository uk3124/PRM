import { getAdminDashboardMetrics } from "@/app/actions/dashboard";
import { Activity, Server, Shield, AlertTriangle, Users, Terminal, Building2, MessageSquare, Book } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import UserAnalyticsCharts from "./UserAnalyticsCharts";

export default async function AdminOverview() {
    const metrics = await getAdminDashboardMetrics();

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-[#040E15]">System Overview</h1>
                    <p className="text-gray-500 mt-2">Real-time system health and security monitoring.</p>
                </div>
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                    <div className={`w-3 h-3 rounded-full ${metrics.systemHealth === 'Healthy' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className="font-semibold text-sm text-[#040E15]">System Status: {metrics.systemHealth}</span>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Partners Card */}
                <Link href="/admin/partners" className="block transform transition-transform hover:scale-[1.02]">
                    <div className="bg-[#040E15] rounded-[24px] p-6 text-white relative overflow-hidden group h-full">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Users size={100} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 text-gray-400 text-sm font-medium mb-2">
                                <Building2 size={16} /> Total Partners
                            </div>
                            <div className="text-4xl font-bold mb-1">{metrics.partnerCount}</div>
                            <div className="text-xs text-[#00D98E]">Active Ecosystem</div>
                        </div>
                    </div>
                </Link>

                {/* AI Usage Card */}
                <Link href="/admin/ai" className="block transform transition-transform hover:scale-[1.02]">
                    <div className="bg-gradient-to-br from-[#00D98E] to-[#00BDD5] rounded-[24px] p-6 text-white shadow-lg relative overflow-hidden h-full">
                        <div className="absolute -bottom-4 -right-4 opacity-20 transform rotate-12">
                            <MessageSquare size={120} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 text-white/80 text-sm font-medium mb-4">
                                <MessageSquare size={16} /> AI Interactions
                            </div>
                            <div className="text-4xl font-bold mb-1">{metrics.aiMessageCount}</div>
                            <div className="text-xs text-white/90 font-medium p-1 bg-white/20 rounded inline-block">Total Chat Messages</div>
                        </div>
                    </div>
                </Link>

                {/* Knowledge Base Card */}
                <Link href="/admin/knowledge" className="block transform transition-transform hover:scale-[1.02]">
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100 group hover:border-[#00BDD5] transition-all h-full">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-cyan-50 text-[#00BDD5] rounded-2xl group-hover:bg-cyan-100 transition-colors">
                                <Book size={20} />
                            </div>
                            <span className="text-xs font-bold bg-cyan-50 text-cyan-600 px-2 py-1 rounded-full">RAG</span>
                        </div>
                        <div className="text-3xl font-bold text-[#040E15] mb-1">{metrics.knowledgeCount}</div>
                        <div className="text-xs text-gray-500 font-medium">Indexed Documents</div>
                    </div>
                </Link>

                {/* Error Card */}
                <Link href="/admin/errors" className="block transform transition-transform hover:scale-[1.02]">
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100 group hover:border-red-200 transition-all h-full">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-red-50 text-red-500 rounded-2xl group-hover:bg-red-100 transition-colors">
                                <AlertTriangle size={20} />
                            </div>
                            <span className="text-xs font-bold bg-red-50 text-red-600 px-2 py-1 rounded-full">24h</span>
                        </div>
                        <div className="text-3xl font-bold text-[#040E15] mb-1">{metrics.errorCount}</div>
                        <div className="text-xs text-gray-500 font-medium">System Errors</div>
                    </div>
                </Link>
            </div>

            {/* Detailed Sections */}
            <div className="grid lg:grid-cols-2 gap-8">
                {/* Audit Stream */}
                <div className="bg-white rounded-[24px] border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                        <h3 className="font-bold text-[#040E15] flex items-center gap-2">
                            <Terminal size={18} className="text-gray-400" />
                            Audit Stream
                        </h3>
                        <Link href="/admin/audit" className="text-xs font-bold text-[#00BDD5] hover:underline">View All</Link>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {metrics.recentAuditLogs.map(log => (
                            <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
                                <div className="mt-1">
                                    <div className="w-2 h-2 rounded-full bg-[#00BDD5]"></div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-semibold text-[#040E15]">{log.action}</p>
                                        <span className="text-xs text-gray-400 font-mono">{format(log.createdAt, 'HH:mm:ss')}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        by <span className="font-medium">{log.actor.name}</span> ({log.actor.email})
                                    </p>
                                </div>
                            </div>
                        ))}
                        {metrics.recentAuditLogs.length === 0 && (
                            <div className="p-8 text-center text-gray-400 text-sm">No recent activity</div>
                        )}
                    </div>
                </div>

                {/* User Analytics Charts */}
                <UserAnalyticsCharts
                    userGrowthData={metrics.userGrowthData || []}
                    activityData={metrics.activityData || []}
                />
            </div>
        </div>
    );
}
