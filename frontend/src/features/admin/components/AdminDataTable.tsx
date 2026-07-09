import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import Pagination from "@/components/shared/Pagination";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  align?: "left" | "center" | "right";
}

interface AdminDataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  isLoading?: boolean;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  emptyState?: React.ReactNode;
  pageSize?: number;
  className?: string;
}

type SortDir = "asc" | "desc" | null;

export default function AdminDataTable<T extends Record<string, unknown>>({
  columns, data, keyField,
  isLoading = false, selectable = false,
  selectedIds = new Set(), onSelectionChange,
  emptyState, pageSize = 10, className,
}: AdminDataTableProps<T>) {
  const [sortKey, setSortKey]   = useState<string | null>(null);
  const [sortDir, setSortDir]   = useState<SortDir>(null);
  const [page, setPage]         = useState(1);

  /* ── Sort ── */
  const handleSort = useCallback((key: string) => {
    if (sortKey !== key) { setSortKey(key); setSortDir("asc"); }
    else if (sortDir === "asc") setSortDir("desc");
    else { setSortKey(null); setSortDir(null); }
  }, [sortKey, sortDir]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  /* ── Pagination ── */
  const total      = sorted.length;
  const totalPages = Math.ceil(total / pageSize);
  const paged      = sorted.slice((page - 1) * pageSize, page * pageSize);

  /* Clamp back to a valid page when filtering/searching shrinks the data set */
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(1);
  }, [totalPages, page]);

  /* ── Selection ── */
  const pageIds   = new Set(paged.map((r) => String(r[keyField])));
  const allSelected = pageIds.size > 0 && [...pageIds].every((id) => selectedIds.has(id));
  const someSelected = !allSelected && [...pageIds].some((id) => selectedIds.has(id));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (allSelected) pageIds.forEach((id) => next.delete(id));
    else pageIds.forEach((id) => next.add(id));
    onSelectionChange(next);
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  const SortIcon = ({ k }: { k: string }) => {
    if (sortKey !== k) return <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />;
    return sortDir === "asc"
      ? <ChevronUp className="h-3.5 w-3.5 text-primary" />
      : <ChevronDown className="h-3.5 w-3.5 text-primary" />;
  };

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead className="border-b border-border bg-secondary/30">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3 text-left">
                  <Checkbox
                    checked={allSelected}
                    data-state={someSelected ? "indeterminate" : undefined}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground",
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left",
                    col.sortable && "cursor-pointer select-none hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 rounded-sm"
                  )}
                  onClick={() => col.sortable && handleSort(col.key)}
                  role={col.sortable ? "button" : undefined}
                  tabIndex={col.sortable ? 0 : undefined}
                  aria-sort={
                    col.sortable
                      ? sortKey === col.key
                        ? sortDir === "asc" ? "ascending" : sortDir === "desc" ? "descending" : "none"
                        : "none"
                      : undefined
                  }
                  onKeyDown={(e) => {
                    if (col.sortable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      handleSort(col.key);
                    }
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && <SortIcon k={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && Array.from({ length: pageSize > 6 ? 6 : pageSize }, (_, i) => (
              <tr key={i} className="border-b border-border last:border-b-0">
                {selectable && <td className="px-4 py-3"><div className="h-4 w-4 rounded bg-muted animate-pulse" /></td>}
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="h-4 rounded bg-muted animate-pulse" style={{ width: `${60 + Math.random() * 30}%` }} />
                  </td>
                ))}
              </tr>
            ))}

            {!isLoading && paged.length === 0 && (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16 text-center">
                  {emptyState ?? (
                    <div className="text-sm text-muted-foreground">No records found</div>
                  )}
                </td>
              </tr>
            )}

            <AnimatePresence initial={false}>
              {!isLoading && paged.map((row, i) => {
                const id = String(row[keyField]);
                return (
                  <motion.tr
                    key={id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className={cn(
                      "border-b border-border last:border-b-0 transition-colors hover:bg-accent/40",
                      selectedIds.has(id) && "bg-primary/5"
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selectedIds.has(id)}
                          onCheckedChange={() => toggleRow(id)}
                          aria-label={`Select row ${id}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          "whitespace-nowrap px-4 py-3 text-sm text-foreground",
                          col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : ""
                        )}
                      >
                        {col.render(row, i)}
                      </td>
                    ))}
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={pageSize}
        onPageChange={setPage}
        showLimitSelector={false}
        className="mt-4"
      />
    </div>
  );
}
