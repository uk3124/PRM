import React from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

interface Column<T> {
    header: string;
    accessorKey: keyof T | ((item: T) => React.ReactNode);
    cell?: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    onSearch?: (term: string) => void;
    searchPlaceholder?: string;
    filters?: {
        key: keyof T;
        label: string;
        options: { label: string; value: string }[];
    }[];
    actionButton?: React.ReactNode;
}

export function DataTable<T extends { id: string | number }>({
    data,
    columns,
    onSearch,
    searchPlaceholder = "Search...",
    filters,
    actionButton,
}: DataTableProps<T>) {
    const [searchQuery, setSearchQuery] = React.useState("");
    const [activeFilters, setActiveFilters] = React.useState<Record<string, string>>({});

    // Filter data
    const filteredData = React.useMemo(() => {
        let result = data;

        // Search
        if (searchQuery && onSearch) {
            // Parent handles search if onSearch provided
        }

        // Local Search Implementation
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(item =>
                Object.values(item as any).some(val =>
                    String(val).toLowerCase().includes(lowerQuery)
                )
            );
        }

        // Filters
        Object.entries(activeFilters).forEach(([key, value]) => {
            if (value && value !== 'ALL') {
                result = result.filter(item => {
                    const itemValue = String((item as any)[key]);
                    return itemValue.includes(value);
                });
            }
        });

        return result;
    }, [data, searchQuery, activeFilters]);

    // Pagination Logic
    const [currentPage, setCurrentPage] = React.useState(1);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    // Reset page when search/filter changes
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, activeFilters]);

    // Export Logic
    const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
        try {
            // Prepare data for export
            const exportData = filteredData.map(item => {
                const row: Record<string, any> = {};
                columns.forEach(col => {
                    if (typeof col.accessorKey === 'string') {
                        // Handle nested properties if needed, but for now simple access
                        row[col.header] = (item as any)[col.accessorKey];
                    }
                });
                return row;
            });

            const timestamp = new Date().toISOString().split('T')[0];
            const filename = `export_${timestamp}`;

            if (format === 'csv') {
                const headers = columns.filter(c => typeof c.accessorKey === 'string').map(c => c.header);
                const csvContent = [
                    headers.join(','),
                    ...exportData.map(row => headers.map(header => {
                        const cell = row[header] === null || row[header] === undefined ? '' : row[header];
                        return JSON.stringify(cell);
                    }).join(','))
                ].join('\n');

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${filename}.csv`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else if (format === 'excel') {
                const XLSX = await import('xlsx');
                const ws = XLSX.utils.json_to_sheet(exportData);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
                XLSX.writeFile(wb, `${filename}.xlsx`);
            } else if (format === 'pdf') {
                // @ts-ignore
                const jsPDF = (await import('jspdf')).default;
                // @ts-ignore
                const autoTable = (await import('jspdf-autotable')).default;

                const doc = new jsPDF();
                const headers = columns.filter(c => typeof c.accessorKey === 'string').map(c => c.header);
                const rows = exportData.map(row => headers.map(h => row[h]));

                autoTable(doc, {
                    head: [headers],
                    body: rows,
                });
                doc.save(`${filename}.pdf`);
            }
        } catch (error) {
            console.error("Export failed:", error);
            alert("Export failed. Please check console for details.");
        }
    };

    return (
        <div className="bg-white dark:bg-[#0E141B] rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            {/* Table Header / Actions */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 flex-wrap">
                    {(onSearch || true) && ( // Always show search for now
                        <div className="relative max-w-sm w-full min-w-[200px]">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md leading-5 bg-white dark:bg-gray-900 placeholder-gray-400 focus:outline-none focus:placeholder-gray-500 focus:ring-1 focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm"
                                placeholder={searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    if (onSearch) onSearch(e.target.value);
                                }}
                            />
                        </div>
                    )}

                    {filters?.map((filter) => (
                        <select
                            key={String(filter.key)}
                            className="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm rounded-md border text-gray-700 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-700"
                            value={activeFilters[String(filter.key)] || ''}
                            onChange={(e) => setActiveFilters(prev => ({ ...prev, [String(filter.key)]: e.target.value }))}
                        >
                            <option value="">Filter by {filter.label}</option>
                            <option value="ALL">All {filter.label}s</option>
                            {filter.options.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    {/* Export Dropdown - Simplified as small buttons for now */}
                    <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 p-1">
                        <button type="button" onClick={() => handleExport('csv')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-xs font-medium text-gray-600 dark:text-gray-300 transition-colors" title="Export CSV">CSV</button>
                        <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1"></div>
                        <button type="button" onClick={() => handleExport('excel')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-xs font-medium text-gray-600 dark:text-gray-300 transition-colors" title="Export Excel">Excel</button>
                        <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1"></div>
                        <button type="button" onClick={() => handleExport('pdf')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-xs font-medium text-gray-600 dark:text-gray-300 transition-colors" title="Export PDF">PDF</button>
                    </div>

                    {actionButton && <div>{actionButton}</div>}
                </div>
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                            {columns.map((col, idx) => (
                                <th
                                    key={idx}
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-[#0E141B] divide-y divide-gray-200 dark:divide-gray-800">
                        {paginatedData.length > 0 ? (
                            paginatedData.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                                    {columns.map((col, idx) => (
                                        <td key={idx} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                            {col.cell
                                                ? col.cell(item)
                                                : typeof col.accessorKey === 'function'
                                                    ? col.accessorKey(item)
                                                    : (item[col.accessorKey] as React.ReactNode)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-gray-500">
                                    No data found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-gray-700 dark:text-gray-400">
                            Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredData.length)}</span> of{' '}
                            <span className="font-medium">{filteredData.length}</span> results
                        </p>
                    </div>
                    <div>
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                            >
                                <span className="sr-only">Previous</span>
                                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                            </button>
                            {/* Page Numbers (Simplified) */}
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let p = i + 1;
                                if (totalPages > 5 && currentPage > 3) p = currentPage - 2 + i;
                                if (p > totalPages) return null;
                                return (
                                    <button
                                        key={p}
                                        onClick={() => setCurrentPage(p)}
                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === p
                                            ? 'z-10 bg-infoblox-teal border-infoblox-teal text-white'
                                            : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                );
                            })}
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                            >
                                <span className="sr-only">Next</span>
                                <ChevronRight className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
    );
}
