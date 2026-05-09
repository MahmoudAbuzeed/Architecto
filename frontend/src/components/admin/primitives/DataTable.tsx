import { useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Props<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  pageSize?: number;
  enableCsvExport?: boolean;
  csvFilename?: string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  density?: 'compact' | 'comfortable';
  // Server-side pagination override
  manualPagination?: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
}

export function DataTable<T>({
  columns,
  data,
  pageSize = 20,
  enableCsvExport = true,
  csvFilename = 'export.csv',
  emptyMessage = 'No rows.',
  onRowClick,
  density = 'comfortable',
  manualPagination,
}: Props<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
    manualPagination: !!manualPagination,
  });

  const exportCsv = () => {
    const visibleColumns = table.getVisibleLeafColumns();
    const headers = visibleColumns.map((c) => {
      const h = c.columnDef.header;
      return typeof h === 'string' ? h : c.id;
    });
    const rows = table.getRowModel().rows.map((row) =>
      visibleColumns.map((c) => {
        const cell = row.getAllCells().find((cell) => cell.column.id === c.id);
        const v = cell?.getValue();
        if (v === null || v === undefined) return '';
        const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
        return `"${s.replace(/"/g, '""')}"`;
      }).join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const rowPadding = density === 'compact' ? 'py-2' : 'py-3';

  const totalPages = manualPagination?.totalPages ?? table.getPageCount();
  const currentPage = manualPagination?.page ?? table.getState().pagination.pageIndex + 1;

  return (
    <div className="space-y-3">
      {enableCsvExport && data.length > 0 && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={exportCsv} className="gap-1.5">
            <Download className="h-3.5 w-3.5" />
            <span className="text-xs">CSV</span>
          </Button>
        </div>
      )}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="bg-muted/30 border-b border-border"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sortDir = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        className={cn(
                          'text-left px-4 py-2.5 text-xs font-medium text-muted-foreground',
                          canSort && 'cursor-pointer hover:text-foreground select-none',
                        )}
                        onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                          {canSort && (
                            <>
                              {sortDir === 'asc' && <ArrowUp className="h-3 w-3" />}
                              {sortDir === 'desc' && <ArrowDown className="h-3 w-3" />}
                              {sortDir === false && <ArrowUpDown className="h-3 w-3 opacity-40" />}
                            </>
                          )}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="text-center py-12 text-sm text-muted-foreground"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      'border-b border-border last:border-b-0 transition-colors',
                      onRowClick && 'cursor-pointer hover:bg-muted/40',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={cn('px-4 text-sm', rowPadding)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-muted-foreground">
            Page <span className="text-foreground tabular-nums">{currentPage}</span> /{' '}
            <span className="tabular-nums">{totalPages}</span>
            {!manualPagination && (
              <>
                {' · '}
                <span className="tabular-nums">{table.getFilteredRowModel().rows.length}</span> rows
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (manualPagination) manualPagination.onPageChange(Math.max(1, currentPage - 1));
                else table.previousPage();
              }}
              disabled={
                manualPagination ? currentPage <= 1 : !table.getCanPreviousPage()
              }
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (manualPagination)
                  manualPagination.onPageChange(Math.min(totalPages, currentPage + 1));
                else table.nextPage();
              }}
              disabled={
                manualPagination ? currentPage >= totalPages : !table.getCanNextPage()
              }
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
