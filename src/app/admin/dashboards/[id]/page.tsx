import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { executeReportQuery, QueryConfig } from "@/lib/reporting";
import { format } from "date-fns";

import AddReportModal from "@/components/dashboard/AddReportModal";
import ReportChart from "@/components/reports/ReportChart";
import DashboardCardActions from "@/components/dashboard/DashboardCardActions";

export default async function DashboardViewPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const { id } = await params;

    const dashboard = await prisma.dashboard.findUnique({
        where: { id },
        include: {
            reports: true,
            user: { select: { name: true } }
        }
    });

    if (!dashboard || dashboard.userId !== session?.user?.id) {
        notFound();
    }

    // Execute all reports in parallel
    const reportResults = await Promise.all(
        dashboard.reports.map(async (report) => {
            try {
                const data = await executeReportQuery(report.queryConfig as unknown as QueryConfig);
                return { ...report, data, error: null };
            } catch (e) {
                return { ...report, data: [], error: "Failed to load data" };
            }
        })
    );

    return (
        <div className="p-6 space-y-6">

            <div className="flex items-center justify-between">
                <button className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1">
                    <Link href="/admin/dashboards" className="flex items-center gap-1"><ChevronLeft size={16} /> Back to Dashboards</Link>
                </button>
                <div className="flex items-center gap-2">
                    <DashboardCardActions
                        dashboardId={id}
                        title={dashboard.title}
                        redirectTo="/admin/dashboards"
                        variant="inline"
                    />
                    <Link
                        href={`/admin/reports/builder?dashboardId=${id}`}
                        className="bg-[#00BDD5] text-white text-xs px-4 py-2 rounded-full font-bold hover:bg-[#00a8be] transition-all flex items-center gap-2"
                    >
                        <Plus size={14} /> Create New Chart
                    </Link>
                    <AddReportModal dashboardId={id} />
                </div>
            </div>

            <div>
                <h1 className="text-3xl font-bold tracking-tight">{dashboard.title}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <p>{dashboard.description}</p>
                    {dashboard.description && <span className="text-gray-300">|</span>}
                    <p>Created by: {(dashboard as any).user?.name || "Unknown"}</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {reportResults.map((report) => (
                    <div key={report.id} className="border rounded-lg shadow-sm bg-white dark:bg-zinc-900 overflow-hidden flex flex-col">
                        <div className="p-4 border-b dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
                            <h3 className="font-semibold">{report.title}</h3>
                            {report.description && <p className="text-xs text-muted-foreground">{report.description}</p>}
                        </div>

                        <div className="p-4 flex-1 overflow-auto max-h-[400px]">
                            {report.error ? (
                                <div className="text-red-500 text-sm">{report.error}</div>
                            ) : report.data.length === 0 ? (
                                <div className="text-gray-500 text-sm text-center py-8">No data</div>
                            ) : report.type === 'BIG_NUMBER' ? (
                                <div className="flex items-center justify-center h-full">
                                    <span className="text-5xl font-bold text-blue-600">
                                        {/* Try to find the aggregated value */}
                                        {Object.values(report.data[0])[0] as string}
                                    </span>
                                </div>
                            ) : report.type === 'CHART' ? (
                                <ReportChart data={report.data} type="BAR" />
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 uppercase text-xs">
                                        <tr>
                                            {Object.keys(report.data[0]).map((key) => (
                                                <th key={key} className="px-4 py-2">{key}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.data.map((row: any, i: number) => (
                                            <tr key={i} className="border-b dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800/50">
                                                {Object.values(row).map((val: any, j: number) => (
                                                    <td key={j} className="px-4 py-2">
                                                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                        <div className="bg-gray-50 dark:bg-zinc-900 border-t dark:border-zinc-800 p-2 text-right">
                            <Link href={`/admin/reports/${report.id}`} className="text-xs text-blue-600 hover:underline">View Full Report</Link>
                        </div>
                    </div>
                ))}
                {reportResults.length === 0 && (
                    <div className="col-span-full text-center py-12 text-zinc-500 border dashed border-2 rounded-lg">
                        No reports on this dashboard. Go to Reports to create one and add it here.
                    </div>
                )}
            </div>
        </div>
    );
}
