import React, { useState, useEffect } from 'react';
import { Skeleton } from './Skeleton';
import { ChevronLeftIcon, ChevronRightIcon, InboxIcon } from '@heroicons/react/24/outline';

export interface Column<T> {
  field: keyof T | string;
  headerName: string;
  width?: string;
  renderCell?: (row: T) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface DataGridProps<T> {
  rows: T[];
  columns: Column<T>[];
  onRowClick?: (row: T) => void;
  loading?: boolean;
}

// Generic component
export function TailwindDataGrid<T extends { id: string | number }>({ 
  rows, 
  columns, 
  onRowClick,
  loading 
}: DataGridProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset to page 1 when data changes (e.g. filtering)
  useEffect(() => {
    setCurrentPage(1);
  }, [rows]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden p-4 space-y-4">
         <div className="flex justify-between pb-4 border-b">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-24" />
         </div>
         {Array.from({ length: 5 }).map((_, i) => (
             <div key={i} className="flex gap-4">
                 <Skeleton className="h-4 w-1/4" />
                 <Skeleton className="h-4 w-1/4" />
                 <Skeleton className="h-4 w-1/4" />
                 <Skeleton className="h-4 w-1/4" />
             </div>
         ))}
      </div>
    );
  }

  const totalPages = Math.ceil(rows.length / pageSize);
  const startIdx = (currentPage - 1) * pageSize;
  const paginatedRows = rows.slice(startIdx, startIdx + pageSize);

  const handlePrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                  }`}
                  style={{ width: col.width }}
                >
                  {col.headerName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rows.length === 0 ? (
               <tr>
                 <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                   <div className="flex flex-col items-center justify-center">
                        <div className="bg-gray-100 p-3 rounded-full mb-3">
                            <InboxIcon className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-base font-medium text-gray-900">No data available</p>
                        <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
                            There are no records to display at the moment. Add new items to get started.
                        </p>
                   </div>
                 </td>
               </tr>
            ) : (
              paginatedRows.map((row) => (
                <tr 
                  key={row.id} 
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-all duration-200 group ${
                    onRowClick 
                        ? 'cursor-pointer hover:bg-blue-50 active:bg-blue-100 active:scale-[0.99]' 
                        : 'hover:bg-gray-50'
                  }`}
                >
                  {columns.map((col, idx) => {
                    const cellValue = (row as any)[col.field];
                    return (
                      <td
                        key={idx}
                        className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${
                          col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                        }`}
                      >
                        {col.renderCell ? col.renderCell(row) : cellValue}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Controls */}
      {rows.length > 0 && (
          <div className="bg-white px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-500">
                Showing <span className="font-medium">{startIdx + 1}</span> to <span className="font-medium">{Math.min(startIdx + pageSize, rows.length)}</span> of <span className="font-medium">{rows.length}</span> results
            </div>
            <div className="flex space-x-2">
                <button 
                    onClick={handlePrev} 
                    disabled={currentPage === 1}
                    className="p-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeftIcon className="h-4 w-4" />
                </button>
                <button 
                    onClick={handleNext} 
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="p-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRightIcon className="h-4 w-4" />
                </button>
            </div>
          </div>
      )}
    </div>
  );
}