import { ArrowUpDown } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS } from "@/constants";
import type { ProductSortBy } from "@/types";

interface SortControlProps {
  value: ProductSortBy;
  onChange: (sort: ProductSortBy) => void;
  className?: string;
}

export default function SortControl({ value, onChange, className }: SortControlProps) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <ArrowUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      <Select value={value} onValueChange={(v) => onChange(v as ProductSortBy)}>
        <SelectTrigger className="h-9 w-[190px] text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
