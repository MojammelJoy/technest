import { NavLink, useNavigate } from "react-router-dom";
import {
  User, ShoppingBag, Heart, MapPin, Settings,
  LogOut, ChevronRight, Shield, Bookmark,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";
import { cn, getInitials } from "@/lib/utils";

const dashboardLinks = [
  {
    group: "Account",
    items: [
      { label: "My Profile", href: ROUTES.PROFILE, icon: User },
      { label: "My Orders", href: ROUTES.MY_ORDERS, icon: ShoppingBag },
      { label: "Wishlist", href: ROUTES.WISHLIST, icon: Heart },
      { label: "Saved Items", href: ROUTES.SAVED_ITEMS, icon: Bookmark },
    ],
  },
  {
    group: "Settings",
    items: [
      { label: "Saved Addresses", href: ROUTES.ADDRESSES, icon: MapPin },
      { label: "Security", href: ROUTES.ACCOUNT_SECURITY, icon: Shield },
      { label: "Settings", href: ROUTES.ACCOUNT_SETTINGS, icon: Settings },
    ],
  },
];

interface DashboardSidebarProps {
  className?: string;
}

export default function DashboardSidebar({ className }: DashboardSidebarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  return (
    <aside className={cn("flex flex-col", className)}>
      {/* User card */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user?.displayName ?? "User"}
              className="h-12 w-12 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-base font-bold text-primary">
              {getInitials(user?.displayName ?? "U")}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {user?.displayName ?? "Guest"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5">
        {dashboardLinks.map((group) => (
          <div key={group.group}>
            <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {group.group}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn("h-4 w-4", isActive && "text-primary")} />
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100",
                            isActive && "opacity-100"
                          )}
                        />
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="mt-6 border-t border-border pt-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
