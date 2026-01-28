import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Plus, FileBarChart, Calendar, BarChart, Table } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { format } from "date-fns";
import ReportCardActions from "@/components/reports/ReportCardActions";

export default async function ReportsPage() {
    const session = await auth();

    const reports = await prisma.report.findMany({
        where: {
            userId: session?.user?.id
        },
        include: {
            user: { select: { name: true } }
        },
        orderBy: {
            updatedAt: 'desc'
        }
    });

    const getIcon = (type: string) => {
        switch (type) {
            case 'CHART': return <BarChart className="w-5 h-5 text-[#00BDD5]" />;
            case 'TABLE': return <Table className="w-5 h-5 text-[#FFE000]" />;
            default: return <FileBarChart className="w-5 h-5 text-[#00D98E]" />;
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'CHART': return 'border-[#00BDD5]';
            case 'TABLE': return 'border-[#FFE000]';
            default: return 'border-[#00D98E]';
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-[#040E15]">Reports & Analytics</h1>
                    <p className="text-gray-500 mt-2">Create and manage custom data reports.</p>
                </div>
                <Link href="/admin/reports/builder">
                    <Button leftIcon={<Plus size={20} />} className="shadow-lg">
                        New Report
                    </Button>
                </Link>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {reports.map((report) => (
                    <div key={report.id} className="block group relative">
                        <div className={`
                            bg-white rounded-[24px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] 
                            border-l-4 ${getColor(report.type)} 
                            hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] 
                            transition-all duration-300 transform group-hover:-translate-y-1 h-full
                            relative
                        `}>
                            {/* Actions on top of the link */}
                            <div className="absolute top-4 right-4 z-20">
                                <ReportCardActions reportId={report.id} title={report.title} />
                            </div>

                            {/* Main Card Link (Overlay) */}
                            <Link href={`/admin/reports/${report.id}`} className="absolute inset-0 z-10 rounded-[24px]" aria-label={`View ${report.title}`} />

                            <div className="flex justify-between items-start mb-6 pointer-events-none">
                                <div className="p-3 bg-gray-50 rounded-2xl group-hover:bg-gray-100 transition-colors">
                                    {getIcon(report.type)}
                                </div>
                                <span className="text-xs font-semibold px-3 py-1 bg-gray-100 rounded-full text-gray-500 tracking-wide uppercase">
                                    {report.type}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-[#040E15] mb-2 group-hover:text-[#00BDD5] transition-colors pointer-events-none">
                                {report.title}
                            </h3>
                            <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10 pointer-events-none">
                                {report.description || "No description provided for this report."}
                            </p>

                            <div className="flex items-center text-xs text-gray-400 font-medium pt-4 border-t border-gray-100 pointer-events-none justify-between">
                                <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-2" />
                                    Updated {format(report.updatedAt, 'MMM d, yyyy')}
                                </div>
                                <div>
                                    By: {(report as any).user?.name || "Unknown"}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Create New Placeholder Card */}
                <Link href="/admin/reports/builder" className="block group border-2 border-dashed border-gray-300 rounded-[24px] p-8 hover:border-[#00BDD5] hover:bg-[#00BDD5]/5 transition-all duration-300 flex flex-col items-center justify-center text-center h-[280px]">
                    <div className="w-16 h-16 rounded-full bg-gray-100 group-hover:bg-[#00BDD5]/20 flex items-center justify-center mb-4 transition-colors">
                        <Plus className="w-8 h-8 text-gray-400 group-hover:text-[#00BDD5]" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-400 group-hover:text-[#00BDD5] mb-1">Create New Report</h3>
                    <p className="text-sm text-gray-400">Build a new report from scratch</p>
                </Link>
            </div>
        </div>
    );
}
