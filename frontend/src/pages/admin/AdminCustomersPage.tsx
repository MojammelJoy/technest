import { useState, useMemo } from "react";
import { Users, ShieldCheck, ShieldOff } from "lucide-react";
import { users } from "@/data";
import { useSEO } from "@/hooks/useSEO";
import { formatRelativeTime, getInitials, cn } from "@/lib/utils";
import AdminDataTable, { type Column } from "@/features/admin/components/AdminDataTable";
import SearchInput from "@/components/shared/SearchInput";
import type { User } from "@/types";

export default function AdminCustomersPage() {
  useSEO({ title: "Manage Customers", noIndex: true });
  const [search, setSearch]   = useState("");
  const [roleFilter, setRole] = useState("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      const matchQ = !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || u.role === roleFilter;
      return matchQ && matchRole;
    });
  }, [search, roleFilter]);

  const columns: Column<User>[] = [
    {
      key: "displayName", header: "Customer", sortable: true, width: "240px",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.avatar ? (
            <img src={row.avatar} alt={row.displayName} className="h-8 w-8 rounded-xl object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
              {getInitials(row.displayName)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">{row.displayName}</p>
            <p className="text-[10px] text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "phone", header: "Phone",
      render: (row) => <span className="text-xs text-muted-foreground">{row.phone ?? "—"}</span>,
    },
    {
      key: "role", header: "Role",
      render: (row) => (
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", {
          "bg-primary/10 text-primary": row.role === "admin" || row.role === "superadmin",
          "bg-secondary text-muted-foreground": row.role === "customer",
        })}>
          {row.role}
        </span>
      ),
    },
    {
      key: "status", header: "Status",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {row.status === "active"
            ? <ShieldCheck className="h-3.5 w-3.5 text-success" />
            : <ShieldOff className="h-3.5 w-3.5 text-destructive" />}
          <span className={cn("text-xs font-semibold capitalize", {
            "text-success":     row.status === "active",
            "text-destructive": row.status !== "active",
          })}>
            {row.status}
          </span>
        </div>
      ),
    },
    {
      key: "isEmailVerified", header: "Verified", align: "center",
      render: (row) => (
        <span className={cn("text-xs font-semibold", row.isEmailVerified ? "text-success" : "text-warning")}>
          {row.isEmailVerified ? "Yes" : "No"}
        </span>
      ),
    },
    {
      key: "createdAt", header: "Joined", sortable: true,
      render: (row) => <span className="text-xs text-muted-foreground">{formatRelativeTime(row.createdAt)}</span>,
    },
    {
      key: "addresses", header: "Addresses", align: "center",
      render: (row) => <span className="text-xs text-muted-foreground">{row.addresses.length}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Customers</h1>
        <p className="mt-1 text-sm text-muted-foreground">{users.length} registered accounts</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name or email…"
          className="min-w-[240px] flex-1"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Filter by role"
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <AdminDataTable
        columns={columns as unknown as Column<Record<string, unknown>>[]}
        data={filtered as unknown as Record<string, unknown>[]}
        keyField="id"
        pageSize={10}
        emptyState={
          <div className="flex flex-col items-center gap-3 py-8">
            <Users className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No customers found</p>
          </div>
        }
      />
    </div>
  );
}
