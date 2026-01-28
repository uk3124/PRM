import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Plus, LayoutDashboard, Calendar, PieChart } from "lucide-react";
import { format } from "date-fns";
import DashboardCardActions from "@/components/dashboard/DashboardCardActions";
import { Button } from "@/components/ui/Button";

export default async function DashboardsPage() {
    const session = await auth();

    const dashboards = await prisma.dashboard.findMany({
        where: {
            userId: session?.user?.id
        },
        include: {
            _count: {
                select: { reports: true }
            },
            user: { select: { name: true } }
        },
        orderBy: {
            updatedAt: 'desc'
        }
    });

    return (
        <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-[#040E15]">Dashboards</h1>
                    <p className="text-gray-500 mt-2">Organize your reports into visual dashboards.</p>
                </div>
                <Link href="/admin/dashboards/new">
                    <Button leftIcon={<Plus size={20} />} className="shadow-lg">
                        New Dashboard
                    </Button>
                </Link>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {dashboards.map((dashboard) => (
                    <Link href={`/admin/dashboards/${dashboard.id}`} key={dashboard.id} className="block group">
                        <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-l-4 border-[#00BDD5] hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-all duration-300 transform group-hover:-translate-y-1 h-full relative">
                            <DashboardCardActions dashboardId={dashboard.id} title={dashboard.title} />
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-gray-50 rounded-2xl group-hover:bg-gray-100 transition-colors">
                                    <LayoutDashboard className="w-5 h-5 text-[#00BDD5]" />
                                </div>
                                <span className="text-xs font-semibold px-3 py-1 bg-cyan-50 text-cyan-600 rounded-full tracking-wide uppercase">
                                    {dashboard._count.reports} Reports
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-[#040E15] mb-2 group-hover:text-[#00BDD5] transition-colors">
                                {dashboard.title}
                            </h3>
                            <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">
                                {dashboard.description || "No description provided."}
                            </p>

                            <div className="flex items-center text-xs text-gray-400 font-medium pt-4 border-t border-gray-100 justify-between">
                                <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-2" />
                                    Updated {format(dashboard.updatedAt, 'MMM d, yyyy')}
                                </div>
                                <div>
                                    By: {(dashboard as any).user?.name || "Unknown"}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}

                {/* Create New Placeholder Card */}
                <Link href="/admin/dashboards/new" className="block group border-2 border-dashed border-gray-300 rounded-[24px] p-8 hover:border-[#00BDD5] hover:bg-[#00BDD5]/5 transition-all duration-300 flex flex-col items-center justify-center text-center h-[280px]">
                    <div className="w-16 h-16 rounded-full bg-gray-100 group-hover:bg-[#00BDD5]/20 flex items-center justify-center mb-4 transition-colors">
                        <Plus className="w-8 h-8 text-gray-400 group-hover:text-[#00BDD5]" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-400 group-hover:text-[#00BDD5] mb-1">Create New Dashboard</h3>
                    <p className="text-sm text-gray-400">Combine reports into a single view</p>
                </Link>
            </div>
        </div>
    );
}
