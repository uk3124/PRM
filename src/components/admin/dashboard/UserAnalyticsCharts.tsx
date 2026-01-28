"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";
import { Users, Activity } from "lucide-react";
import { useState } from "react";

interface ChartData {
    name: string;
    count: number;
}

interface UserAnalyticsProps {
    userGrowthData: ChartData[];
    activityData: ChartData[];
}

export default function UserAnalyticsCharts({ userGrowthData, activityData }: UserAnalyticsProps) {
    const [activeTab, setActiveTab] = useState<'growth' | 'activity'>('growth');

    return (
        <div className="bg-[#0E141B] rounded-[24px] border border-gray-800 shadow-xl overflow-hidden flex flex-col h-[400px]">
            {/* Header */}
            <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#1A232E]">
                <h3 className="font-bold text-white flex items-center gap-2">
                    {activeTab === 'growth' ? <Users size={18} className="text-[#00BDD5]" /> : <Activity size={18} className="text-[#00D98E]" />}
                    {activeTab === 'growth' ? 'User Growth' : 'Activity Trend'}
                </h3>
                <div className="flex bg-[#0E141B] p-1 rounded-lg border border-gray-800">
                    <button
                        onClick={() => setActiveTab('growth')}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'growth' ? 'bg-[#00BDD5] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Growth
                    </button>
                    <button
                        onClick={() => setActiveTab('activity')}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'activity' ? 'bg-[#00D98E] text-[#040E15] shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Activity
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    {activeTab === 'growth' ? (
                        <BarChart data={userGrowthData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                            <XAxis
                                dataKey="name"
                                stroke="#9ca3af"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1A232E', borderColor: '#374151', borderRadius: '12px', color: '#fff' }}
                                itemStyle={{ color: '#00BDD5' }}
                                cursor={{ fill: '#1f2937', opacity: 0.4 }}
                            />
                            <Bar
                                dataKey="count"
                                fill="#00BDD5"
                                radius={[4, 4, 0, 0]}
                                barSize={40}
                            />
                        </BarChart>
                    ) : (
                        <AreaChart data={activityData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                            <XAxis
                                dataKey="name"
                                stroke="#9ca3af"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1A232E', borderColor: '#374151', borderRadius: '12px', color: '#fff' }}
                                itemStyle={{ color: '#00D98E' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="count"
                                stroke="#00D98E"
                                fill="url(#colorActivity)"
                                strokeWidth={3}
                            />
                            <defs>
                                <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00D98E" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00D98E" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                        </AreaChart>
                    )}
                </ResponsiveContainer>
            </div>

            <div className="px-6 pb-4 flex justify-between text-xs text-gray-500 font-mono">
                <span>Last {activeTab === 'growth' ? '6 Months' : '7 Days'}</span>
                <span>{activeTab === 'growth' ? 'New Users' : 'Events Logged'}</span>
            </div>
        </div>
    );
}
