import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface StatsCardProps {
    title: string;
    value: string;
    trend?: 'up' | 'down';
    trendValue?: string;
    icon?: React.ReactNode;
}

export function StatsCard({ title, value, trend, trendValue, icon }: StatsCardProps) {
    return (
        <div className="bg-white dark:bg-[#0E141B] p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
                {icon && <div className="text-infoblox-teal">{icon}</div>}
            </div>
            <div className="flex items-end justify-between">
                <div>
                    <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</span>
                </div>
                {trend && trendValue && (
                    <div className={`flex items-center text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                        {trend === 'up' ? <ArrowUp className="w-4 h-4 mr-1" /> : <ArrowDown className="w-4 h-4 mr-1" />}
                        {trendValue}
                    </div>
                )}
            </div>
        </div>
    );
}
