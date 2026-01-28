import { getBusinessDashboardMetrics } from "@/app/actions/dashboard";
import { DollarSign, Briefcase, TrendingUp, Users, ArrowUpRight, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function BusinessOverview() {
    const metrics = await getBusinessDashboardMetrics();

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            notation: 'compact',
            maximumFractionDigits: 1
        }).format(amount);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#040E15] to-[#00BDD5]">
                        Business Performance
                    </h1>
                    <p className="text-gray-500 mt-2">Pipeline velocity and partner ecosystem insights.</p>
                </div>
                <div className="flex gap-2">
                    <button className="bg-[#040E15] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                        Download Report
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Revenue Card */}
                <div className="bg-white rounded-[24px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 relative overflow-hidden group hover:border-[#00BDD5]/30 transition-all">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00BDD5]/0 to-[#00BDD5]/10 rounded-bl-[100px] transition-all group-hover:scale-110"></div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2.5 bg-[#00BDD5]/10 rounded-xl text-[#00BDD5]">
                            <DollarSign size={20} />
                        </div>
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">Pipeline Value</span>
                    </div>
                    <div className="text-4xl font-extrabold text-[#040E15] mb-2 tracking-tight">
                        {formatCurrency(metrics.totalRevenue)}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-lg w-fit">
                        <TrendingUp size={14} />
                        <span>+12.5%</span>
                        <span className="text-gray-400 font-normal ml-1">vs last month</span>
                    </div>
                </div>

                {/* Active Deals */}
                <div className="bg-white rounded-[24px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 relative overflow-hidden group hover:border-[#FFE000]/50 transition-all">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#FFE000]/0 to-[#FFE000]/10 rounded-bl-[100px] transition-all group-hover:scale-110"></div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2.5 bg-[#FFE000]/20 rounded-xl text-[#Bda600]">
                            <Briefcase size={20} />
                        </div>
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">Active Deals</span>
                    </div>
                    <div className="text-4xl font-extrabold text-[#040E15] mb-2 tracking-tight">
                        {metrics.dealCount}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#040E15] bg-gray-50 px-2.5 py-1 rounded-lg w-fit">
                        <span>{metrics.pendingApprovals} pending</span>
                    </div>
                </div>

                {/* Partners */}
                <div className="bg-white rounded-[24px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 relative overflow-hidden group hover:border-[#00D98E]/30 transition-all">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00D98E]/0 to-[#00D98E]/10 rounded-bl-[100px] transition-all group-hover:scale-110"></div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2.5 bg-[#00D98E]/10 rounded-xl text-[#00a66d]">
                            <Users size={20} />
                        </div>
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">Active Partners</span>
                    </div>
                    <div className="text-4xl font-extrabold text-[#040E15] mb-2 tracking-tight">
                        {metrics.activePartners}
                    </div>
                    <div className="text-sm text-gray-400 font-medium">
                        Ecosytem Growth
                    </div>
                </div>

                <div className="bg-[#040E15] rounded-[24px] p-6 text-white shadow-[0_8px_30px_rgba(4,14,21,0.15)] relative overflow-hidden group cursor-pointer hover:shadow-xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <h3 className="text-lg font-bold mb-1">Q1 Goals</h3>
                    <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#00BDD5] to-[#00D98E] mb-4">
                        85%
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 mb-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-[#00BDD5] to-[#00D98E] h-full w-[85%] rounded-full"></div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-white/60 font-medium">
                        <span>On Track</span>
                        <ArrowUpRight size={14} />
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Deals Table */}
                <div className="lg:col-span-2 bg-white rounded-[24px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-[#040E15]">Recent Deal Registrations</h3>
                        <Link href="/admin/deals" className="flex items-center gap-1 text-sm font-bold text-[#00BDD5] hover:gap-2 transition-all">
                            View Pipeline <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-gray-100">
                                    <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Company</th>
                                    <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Partner</th>
                                    <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {metrics.recentDeals.map(deal => (
                                    <tr key={deal.id} className="group hover:bg-gray-50 transition-colors">
                                        <td className="py-4 font-semibold text-[#040E15] group-hover:text-[#00BDD5] transition-colors">{deal.company}</td>
                                        <td className="py-4 font-mono text-gray-600">{formatCurrency(deal.amount)}</td>
                                        <td className="py-4 text-sm text-gray-500">{deal.user.name}</td>
                                        <td className="py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold
                                                ${deal.status === 'PENDING' ? 'bg-[#FFE000]/10 text-[#d4b100]' : ''}
                                                ${deal.status === 'APPROVED' ? 'bg-[#00D98E]/10 text-[#00a66d]' : ''}
                                                ${deal.status === 'REJECTED' ? 'bg-red-50 text-red-600' : ''}
                                            `}>
                                                {deal.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {metrics.recentDeals.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-gray-400">No recent deals found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Partners */}
                <div className="bg-[#040E15] rounded-[24px] p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00BDD5]/20 to-transparent rounded-full blur-3xl -mr-20 -mt-20"></div>

                    <h3 className="text-xl font-bold mb-6 relative z-10">Top Partners</h3>

                    <div className="space-y-6 relative z-10">
                        {metrics.topPartners.map((partner, index) => (
                            <div key={partner.id} className="flex items-center gap-4 group">
                                <div className="font-mono text-white/30 text-lg font-bold w-6">0{index + 1}</div>
                                <div className="flex-1">
                                    <p className="font-bold text-white group-hover:text-[#00BDD5] transition-colors">{partner.companyName}</p>
                                    <div className="flex items-center gap-2 text-xs text-white/50">
                                        <span>{partner.tier}</span>
                                        <span className="w-1 h-1 rounded-full bg-white/30"></span>
                                        <span>{partner.partnerType}</span>
                                    </div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                        ))}
                        {metrics.topPartners.length === 0 && (
                            <div className="text-white/40 text-center py-8">No partners ranked yet.</div>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10">
                        <Link href="/admin/users" className="block w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-center text-sm font-bold transition-all">
                            View All Partners
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
