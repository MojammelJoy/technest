import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, Grid2X2, ShoppingBag, Users,
  BarChart3, LogOut, Zap, ChevronLeft, ChevronRight,
  Settings, Bell, Tag, Award,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";
import { cn, getInitials } from "@/lib/utils";

const adminNavItems = [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", href: ROUTES.ADMIN, icon: LayoutDashboard, exact: true },
      { label: "Analytics", href: ROUTES.ADMIN_ANALYTICS, icon: BarChart3 },
    ],
  },
  {
    group: "Catalog",
    items: [
      { label: "Products", href: ROUTES.ADMIN_PRODUCTS, icon: Package },
      { label: "Categories", href: ROUTES.ADMIN_CATEGORIES, icon: Grid2X2 },
      { label: "Brands", href: ROUTES.ADMIN_BRANDS, icon: Award },
      { label: "Coupons", href: "#", icon: Tag },
    ],
  },
  {
    group: "Commerce",
    items: [
      { label: "Orders", href: ROUTES.ADMIN_ORDERS, icon: ShoppingBag, badge: 4 },
      { label: "Customers", href: ROUTES.ADMIN_CUSTOMERS, icon: Users },
    ],
  },
  {
    group: "System",
    items: [
      { label: "Notifications", href: "#", icon: Bell },
      { label: "Settings", href: "#", icon: Settings },
    ],
  },
];

interface AdminSidebarProps {
  className?: string;
}

export default function AdminSidebar({ className }: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-border bg-card transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-6 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card shadow-sm hover:bg-accent"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>

      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-4">
        <Link to={ROUTES.ADMIN} className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary">
            <Zap className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-bold leading-none text-foreground">
                TechNest
              </p>
              <p className="text-[10px] text-muted-foreground">Admin Panel</p>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {adminNavItems.map((group) => (
          <div key={group.group}>
            {!collapsed && (
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.group}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.label}
                    to={item.href}
                    end={"exact" in item ? item.exact : false}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                        collapsed && "justify-center px-2"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn("h-4.5 w-4.5 shrink-0", isActive && "text-primary")} />
                        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                        {!collapsed && "badge" in item && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-border p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
            {getInitials(user?.displayName ?? "A")}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {user?.displayName}
              </p>
              <p className="truncate text-[10px] text-muted-foreground">
                Administrator
              </p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
