import { topProducts } from "@/data";
import { formatCurrency, formatCompactNumber } from "@/lib/utils";

export default function TopProductsTable() {
  return (
    <div className="space-y-3">
      {topProducts.map((p, i) => (
        <div key={p.productId} className="flex items-center gap-3">
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
            i === 0 ? "bg-amber-500 text-white" :
            i === 1 ? "bg-slate-400 text-white" :
            i === 2 ? "bg-amber-700 text-white" :
            "bg-secondary text-muted-foreground"
          }`}>
            {i + 1}
          </span>
          <img
            src={p.productImage}
            alt={p.productName}
            className="h-10 w-10 shrink-0 rounded-xl border border-border bg-secondary/30 object-contain p-1"
            loading="lazy"
          />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-xs font-semibold text-foreground">{p.productName}</p>
            <p className="text-[11px] text-muted-foreground">{formatCompactNumber(p.totalSold)} sold</p>
          </div>
          <p className="shrink-0 text-sm font-bold text-foreground">
            {formatCurrency(p.totalRevenue)}
          </p>
        </div>
      ))}
    </div>
  );
}
