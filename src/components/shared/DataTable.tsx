"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, MoreHorizontal, Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState, LoadingState } from "@/components/shared/states";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  className?: string;
  sortable?: boolean;
  /** Giá trị dùng để sắp xếp/tìm kiếm. */
  value?: (row: T) => string | number;
  cell?: (row: T) => ReactNode;
};

export type RowAction<T> = {
  label: string;
  onSelect: (row: T) => void;
  tone?: "default" | "danger";
};

export type FilterConfig<T> = {
  key: string;
  label: string;
  options: { label: string; value: string }[];
  match: (row: T, value: string) => boolean;
};

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  rowActions,
  filters,
  initialFilters,
  searchPlaceholder = "Search...",
  pageSize = 8,
  loading = false,
  emptyTitle,
  emptyDescription,
  toolbarExtra,
  className,
  hideToolbar = false,
  hidePagination = false,
  rowClassName,
  rowId,
  fitToContainer = false,
}: {
  data: T[];
  columns: Column<T>[];
  rowActions?: RowAction<T>[];
  filters?: FilterConfig<T>[];
  initialFilters?: Record<string, string>;
  searchPlaceholder?: string;
  pageSize?: number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbarExtra?: ReactNode;
  className?: string;
  hideToolbar?: boolean;
  hidePagination?: boolean;
  rowClassName?: (row: T) => string | undefined;
  rowId?: (row: T) => string;
  /** Cho phép bảng co theo chiều rộng container thay vì tạo scroll ngang. */
  fitToContainer?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [filterValues, setFilterValues] = useState<Record<string, string>>(() => initialFilters ?? {});

  const rows = useMemo(() => {
    let result = [...data];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter((row) =>
        columns.some((col) => String(col.value?.(row) ?? "").toLowerCase().includes(q)),
      );
    }

    for (const filter of filters ?? []) {
      const value = filterValues[filter.key];
      if (value && value !== "all") {
        result = result.filter((row) => filter.match(row, value));
      }
    }

    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.value) {
        result.sort((a, b) => {
          const av = col.value!(a);
          const bv = col.value!(b);
          const cmp =
            typeof av === "number" && typeof bv === "number"
              ? av - bv
              : String(av).localeCompare(String(bv), "vi");
          return sort.dir === "asc" ? cmp : -cmp;
        });
      }
    }

    return result;
  }, [data, columns, filters, filterValues, query, sort]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = hidePagination ? rows : rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function toggleSort(key: string) {
    setSort((prev) =>
      prev?.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  return (
    <div className={cn("card-surface overflow-hidden bg-[#111622] border border-white/[0.08] rounded-xl", className)}>
      {!hideToolbar && (
        <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] p-4">
          <div className="relative w-full sm:min-w-56 sm:flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
            />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="pl-9"
            />
          </div>
          {(filters ?? []).map((filter) => (
            <div key={filter.key} className="w-full sm:w-52">
              <Select
                value={filterValues[filter.key] ?? "all"}
                onValueChange={(value) => {
                  setFilterValues((prev) => ({ ...prev, [filter.key]: value }));
                  setPage(1);
                }}
              >
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder={filter.label} />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  <SelectItem value="all">{filter.label}: All</SelectItem>
                  {filter.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          {toolbarExtra}
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : pageRows.length === 0 ? (
        <EmptyState
          title={emptyTitle ?? "No results found"}
          {...(emptyDescription ? { description: emptyDescription } : {})}
        />
      ) : (
        <>
          {/* Mobile-First Card View (< md) */}
          <div className="md:hidden divide-y divide-zinc-800/70">
            {pageRows.map((row) => {
              const primaryCol = columns[0];
              const actionCol = columns.find(
                (c) => c.key === "actions" || c.key === "action" || c.key === "a",
              );
              const detailCols = columns.slice(1).filter((c) => c !== actionCol);

              return (
                <div
                  key={row.id}
                  id={rowId ? `${rowId(row)}-mobile` : undefined}
                  className={cn(
                    "p-4 space-y-3 transition-colors",
                    rowClassName?.(row),
                  )}
                >
                  {/* Card Header: Primary column + Row/Column Actions */}
                  <div className="flex items-start justify-between gap-3">
                    {primaryCol && (
                      <div className="min-w-0 flex-1 text-sm text-zinc-100">
                        {primaryCol.cell
                          ? primaryCol.cell(row)
                          : String(primaryCol.value?.(row) ?? "")}
                      </div>
                    )}

                    {rowActions?.length ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-9 shrink-0"
                            aria-label="Open actions menu"
                          >
                            <MoreHorizontal size={16} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {rowActions.map((action) => (
                            <DropdownMenuItem
                              key={action.label}
                              onSelect={() => action.onSelect(row)}
                              className={
                                action.tone === "danger"
                                  ? "text-rose-400"
                                  : undefined
                              }
                            >
                              {action.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </div>

                  {/* Card Details: Remaining Columns */}
                  {detailCols.length > 0 && (
                    <div className="grid grid-cols-1 gap-2.5 pt-2.5 border-t border-white/[0.06]">
                      {detailCols.map((col) => (
                        <div
                          key={col.key}
                          className="flex items-start justify-between gap-3 text-xs min-w-0"
                        >
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 shrink-0 pt-0.5">
                            {col.header}
                          </span>
                          <div className="min-w-0 text-right text-zinc-200 break-words">
                            {col.cell
                              ? col.cell(row)
                              : String(col.value?.(row) ?? "")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Card Footer: Inline Action Column */}
                  {actionCol && (
                    <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-end gap-2">
                      {actionCol.cell
                        ? actionCol.cell(row)
                        : String(actionCol.value?.(row) ?? "")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop / Tablet Table View (>= md) */}
          <div className={cn("hidden md:block", fitToContainer ? "overflow-hidden" : "overflow-x-auto")}>
            <table className={cn("w-full text-sm", fitToContainer ? "table-fixed" : "whitespace-nowrap")}>
              <thead>
                <tr className="border-b border-white/[0.08] text-left bg-[#090d14]">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        "px-4 py-3 text-[10px] font-medium text-zinc-400 uppercase tracking-wider",
                        !fitToContainer && "whitespace-nowrap",
                        fitToContainer && "max-w-0 overflow-hidden",
                        col.className,
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-white"
                        >
                          {col.header}
                          {sort?.key === col.key ? (
                            sort.dir === "asc" ? (
                              <ArrowUp size={12} className="text-emerald-400" />
                            ) : (
                              <ArrowDown size={12} className="text-emerald-400" />
                            )
                          ) : (
                            <ChevronsUpDown size={12} className="opacity-50" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  ))}
                  {rowActions?.length ? (
                    <th className="px-4 py-3 text-right text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      Actions
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {pageRows.map((row) => (
                  <tr
                    key={row.id}
                    id={rowId ? rowId(row) : undefined}
                    className={cn(
                      "transition-colors hover:bg-zinc-800/30",
                      rowClassName?.(row)
                    )}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={cn("px-4 py-3 align-middle text-zinc-200 text-xs", fitToContainer && "max-w-0 overflow-hidden", col.className)}>
                        {col.cell ? col.cell(row) : String(col.value?.(row) ?? "")}
                      </td>
                    ))}
                    {rowActions?.length ? (
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Open actions menu">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {rowActions.map((action) => (
                              <DropdownMenuItem
                                key={action.label}
                                onSelect={() => action.onSelect(row)}
                                className={action.tone === "danger" ? "text-rose-400" : undefined}
                              >
                                {action.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!hidePagination && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] p-4 text-xs text-zinc-400 tabular-nums">
          <p>
            Showing <span className="font-semibold text-zinc-200">{pageRows.length}</span> of {rows.length} records
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </Button>
            <span className="px-2 font-medium text-zinc-300">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
