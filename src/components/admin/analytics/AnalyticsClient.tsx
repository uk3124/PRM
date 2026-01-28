"use client";

import { useState, useEffect } from "react";
import { getAnalyticsStats } from "@/app/actions/analytics";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { MapPin, Globe, Users, MousePointer } from "lucide-react";

export function AnalyticsClient() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const res = await getAnalyticsStats();
            setStats(res);
            setLoading(false);
        };
        load();
    }, []);

    if (loading) return <div>Loading Analytics...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <Users size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500">Total Views</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalViews}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                            <Globe size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500">Unique Visitors</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.uniqueVisitors}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                            <MapPin size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500">Top Country</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.countries[0]?.name || "N/A"}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                            <MousePointer size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500">Avg. Actions</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                        {stats.uniqueVisitors > 0 ? (stats.totalViews / stats.uniqueVisitors).toFixed(1) : 0}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Traffic Chart */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 h-[400px]">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Top Pages</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={stats.topPages} layout="vertical" margin={{ left: 40 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="path" width={150} tick={{ fontSize: 12 }} />
                            <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '12px' }} />
                            <Bar dataKey="count" fill="#00BDD5" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Countries Table */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Globe size={18} className="text-gray-400" />
                        User Locations
                    </h3>
                    <div className="space-y-4">
                        {stats.countries.map((c: any, i: number) => (
                            <div key={c.name} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                                        {i + 1}
                                    </span>
                                    <span className="font-medium text-gray-900">{c.name}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[#00BDD5] rounded-full"
                                            style={{ width: `${(c.count / stats.totalViews) * 100}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-sm font-bold text-gray-600">{c.count}</span>
                                </div>
                            </div>
                        ))}
                        {stats.countries.length === 0 && <div className="text-gray-400 text-center py-8">No location data yet</div>}
                    </div>
                </div>
            </div>
        </div>
    );
}
