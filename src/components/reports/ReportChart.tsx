"use client";

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell
} from 'recharts';

interface ReportChartProps {
    data: any[];
    type?: string;
    title?: string;
}

const COLORS = ['#00BDD5', '#00D98E', '#040E15', '#FF8042', '#FFBB28'];

export default function ReportChart({ data, type = 'BAR', title }: ReportChartProps) {
    if (!data || data.length === 0) return <div>No data to chart</div>;

    // Auto-detect keys
    const keys = Object.keys(data[0]);
    const xKey = keys[0]; // Assume first column is X-axis (category)
    // Find numeric keys for Y-axis
    const yKeys = keys.filter(key => typeof data[0][key] === 'number');

    if (yKeys.length === 0) return <div className="p-4 text-red-500">No numeric data found to chart.</div>;

    return (
        <div className="w-full h-[400px] bg-white dark:bg-zinc-900 rounded-xl p-4 border border-gray-100 dark:border-zinc-800">
            {title && <h3 className="text-lg font-bold mb-4">{title}</h3>}
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey={xKey} />
                    <YAxis />
                    <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Legend />
                    {yKeys.map((key, index) => (
                        <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
