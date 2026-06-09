import React from 'react';
import { Loader2 } from 'lucide-react';

export default function DataTable({
    columns,
    data,
    loading,
    emptyMessage = "No records found",
    emptyIcon: EmptyIcon,
    onRowClick,
    className = ""
}) {
    return (
        <div className={`overflow-x-auto custom-scrollbar ${className}`}>
            <table className="data-table w-full border-collapse">
                <thead>
                    <tr>
                        {columns.map((col, idx) => (
                            <th
                                key={idx}
                                className={col.className || ''}
                                style={col.width ? { width: col.width } : {}}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-12 text-center">
                                <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
                                <span className="text-md font-semibold text-slate-500">Loading Data...</span>
                            </td>
                        </tr>
                    ) : data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-16 text-center">
                                {EmptyIcon && <EmptyIcon size={40} className="mx-auto mb-3 text-slate-200" />}
                                <p className="text-md font-semibold text-slate-500">{emptyMessage}</p>
                            </td>
                        </tr>
                    ) : (
                        data.map((row, rowIdx) => (
                            <tr
                                key={row._id || row.id || rowIdx}
                                onClick={() => onRowClick?.(row)}
                                className={`hover:bg-slate-50/50 transition-all group ${onRowClick ? 'cursor-pointer' : ''}`}
                            >
                                {columns.map((col, colIdx) => (
                                    <td
                                        key={colIdx}
                                        className={`px-6 py-4 ${col.className || ''}`}
                                    >
                                        {col.cell ? col.cell(row) : row[col.accessor]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
