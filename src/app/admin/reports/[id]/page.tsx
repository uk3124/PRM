import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { executeReportQuery, QueryConfig } from "@/lib/reporting";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ReportChart from "@/components/reports/ReportChart";

export default async function ReportViewPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const { id } = await params;

    const report = await prisma.report.findUnique({
        where: { id },
        include: {
            user: { select: { name: true } }
        }
    });

    if (!report || report.userId !== session?.user?.id) {
        notFound();
    }

    let data: any[] = [];
    let error: string | null = null;

    try {
        data = await executeReportQuery(report.queryConfig as unknown as QueryConfig);
    } catch (e) {
        error = "Failed to load report data.";
    }

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <button className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1">
                    <Link href="/admin/reports" className="flex items-center gap-1"><ChevronLeft size={16} /> Back to Reports</Link>
                </button>
            </div>

            <div>
                <h1 className="text-3xl font-bold tracking-tight">{report.title}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <p>{report.description}</p>
                    {report.description && <span className="text-gray-300">|</span>}
                    <p>Created by: {(report as any).user?.name || "Unknown"}</p>
                </div>
            </div>

            <div className="border rounded-lg shadow-sm bg-white dark:bg-zinc-900 overflow-hidden">
                {error ? (
                    <div className="p-12 text-center text-red-500">{error}</div>
                ) : data.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">No data found matching the criteria.</div>
                ) : (
                    <>
                        {report.type === 'CHART' && (
                            <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
                                <ReportChart data={data} type="BAR" />
                            </div>
                        )}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 uppercase">
                                    <tr>
                                        {Object.keys(data[0]).map((key) => (
                                            <th key={key} className="px-6 py-3">{key}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((row, i) => (
                                        <tr key={i} className="border-b dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800/50">
                                            {Object.values(row).map((val: any, j) => (
                                                <td key={j} className="px-6 py-4">
                                                    {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
