import { useState, useEffect, useCallback, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ShoppingCart, Heart, User, Menu, X, Sun, Moon,
  Laptop, Smartphone, Headphones, Gamepad2, Tv, Camera,
  ChevronDown, ChevronRight, LogOut, Settings, Package,
  Bell, Zap, TrendingUp,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useCartStore, selectCartItemCount } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useThemeStore } from "@/store/themeStore";
import { ROUTES, NAV_LINKS } from "@/constants";
import { cn, getInitials } from "@/lib/utils";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useScrollDirection } from "@/hooks/useScrollDirection";

/* ── Mega Menu categories ── */
const megaMenuCategories = [
  {
    label: "Laptops",
    icon: Laptop,
    href: "/categories/laptops",
    items: [
      { label: "Gaming Laptops", href: "/categories/gaming-laptops" },
      { label: "Business Laptops", href: "/categories/business-laptops" },
      { label: "Ultrabooks", href: "/categories/ultrabooks" },
      { label: "MacBooks", href: "/brands/apple?category=laptops" },
    ],
  },
  {
    label: "Smartphones",
    icon: Smartphone,
    href: "/categories/smartphones",
    items: [
      { label: "iPhones", href: "/brands/apple?category=smartphones" },
      { label: "Android Phones", href: "/categories/android" },
      { label: "Budget Phones", href: "/categories/budget-phones" },
      { label: "Flagship Phones", href: "/categories/flagship" },
    ],
  },
  {
    label: "Audio",
    icon: Headphones,
    href: "/categories/audio",
    items: [
      { label: "Headphones", href: "/categories/headphones" },
      { label: "Earbuds & TWS", href: "/categories/earbuds" },
      { label: "Speakers", href: "/categories/speakers" },
      { label: "Soundbars", href: "/categories/soundbars" },
    ],
  },
  {
    label: "Gaming",
    icon: Gamepad2,
    href: "/categories/gaming",
    items: [
      { label: "Gaming Laptops", href: "/categories/gaming-laptops" },
      { label: "Gaming Monitors", href: "/categories/gaming-monitors" },
      { label: "Controllers", href: "/categories/controllers" },
      { label: "Gaming Chairs", href: "/categories/gaming-chairs" },
    ],
  },
  {
    label: "TVs & Displays",
    icon: Tv,
    href: "/categories/displays",
    items: [
      { label: "Smart TVs", href: "/categories/smart-tvs" },
      { label: "4K & 8K TVs", href: "/categories/4k-tvs" },
      { label: "Monitors", href: "/categories/monitors" },
      { label: "Projectors", href: "/categories/projectors" },
    ],
  },
  {
    label: "Cameras",
    icon: Camera,
    href: "/categories/cameras",
    items: [
      { label: "DSLR Cameras", href: "/categories/dslr" },
      { label: "Mirrorless", href: "/categories/mirrorless" },
      { label: "Action Cameras", href: "/categories/action-cameras" },
      { label: "Drones", href: "/categories/drones" },
    ],
  },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const cartCount = useCartStore(selectCartItemCount);
  const wishlistCount = useWishlistStore((s) => s.count);
  const { resolvedTheme, toggleTheme } = useThemeStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const { isHidden } = useScrollDirection();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);

  useClickOutside(userMenuRef, () => setUserMenuOpen(false));
  useClickOutside(megaMenuRef, () => setMegaMenuOpen(false));

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setMegaMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  /* Scroll detection */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Focus search on open */
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  /* Prevent body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  /* Close search overlay on Escape */
  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!searchQuery.trim()) return;
      navigate(`${ROUTES.PRODUCTS}?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    },
    [searchQuery, navigate]
  );

  const handleLogout = useCallback(() => {
    logout();
    setUserMenuOpen(false);
    navigate(ROUTES.HOME);
  }, [logout, navigate]);

  const isDark = resolvedTheme === "dark";

  return (
    <>
      {/* ── Announcement Bar ── */}
      <div className="bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground">
        <span className="flex items-center justify-center gap-1.5">
          <Zap className="h-3 w-3" />
          Free shipping on orders over $100 · Use code{" "}
          <strong>TECH20</strong> for 20% off
          <ChevronRight className="h-3 w-3" />
        </span>
      </div>

      {/* ── Main Navbar ── */}
      <motion.header
        animate={{
          y: isHidden && !mobileMenuOpen ? -100 : 0,
          opacity: isHidden && !mobileMenuOpen ? 0 : 1,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={cn(
          "sticky top-0 z-navbar transition-all duration-300",
          scrolled
            ? "border-b border-border/50 bg-background/90 backdrop-blur-xl shadow-sm"
            : "bg-background"
        )}
      >
        <div className="container mx-auto">
          <div className="flex h-16 items-center justify-between gap-4">

            {/* ── Logo ── */}
            <Link
              to={ROUTES.HOME}
              className="flex shrink-0 items-center gap-2 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary shadow-glow-sm transition-transform group-hover:scale-105">
                <Zap className="h-4.5 w-4.5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Tech<span className="text-primary">Nest</span>
              </span>
            </Link>

            {/* ── Desktop Navigation ── */}
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.slice(0, 2).map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  end={link.href === ROUTES.HOME}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {/* Categories mega menu trigger */}
              <div ref={megaMenuRef} className="relative">
                <button
                  onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                    megaMenuOpen
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  Categories
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      megaMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {/* Mega Menu */}
                <AnimatePresence>
                  {megaMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute left-0 top-full mt-2 w-[min(700px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-modal"
                    >
                      <div className="grid grid-cols-3 gap-0 p-4">
                        {megaMenuCategories.map((cat) => {
                          const Icon = cat.icon;
                          return (
                            <div key={cat.label} className="rounded-xl p-3 hover:bg-accent/50 transition-colors">
                              <Link
                                to={cat.href}
                                onClick={() => setMegaMenuOpen(false)}
                                className="mb-2 flex items-center gap-2"
                              >
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                                  <Icon className="h-4 w-4 text-primary" />
                                </span>
                                <span className="text-sm font-semibold text-foreground">
                                  {cat.label}
                                </span>
                              </Link>
                              <ul className="space-y-1 pl-9">
                                {cat.items.map((item) => (
                                  <li key={item.label}>
                                    <Link
                                      to={item.href}
                                      onClick={() => setMegaMenuOpen(false)}
                                      className="text-xs text-muted-foreground transition-colors hover:text-primary"
                                    >
                                      {item.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                      {/* Promo bar */}
                      <div className="flex items-center justify-between border-t border-border bg-muted/30 px-6 py-3">
                        <Link
                          to={ROUTES.CATEGORIES}
                          onClick={() => setMegaMenuOpen(false)}
                          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                          View all categories
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`${ROUTES.PRODUCTS}?onSale=true`}
                          onClick={() => setMegaMenuOpen(false)}
                          className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          Today's Deals
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {NAV_LINKS.slice(3).map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* ── Right actions ── */}
            <div className="flex items-center gap-1">
              {/* Search button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
                aria-label="Search"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="hidden h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-accent hover:text-foreground sm:flex"
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isDark ? "moon" : "sun"}
                    initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                    transition={{ duration: 0.18 }}
                  >
                    {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                  </motion.span>
                </AnimatePresence>
              </button>

              {/* Wishlist */}
              <Link
                to={ROUTES.WISHLIST}
                className="relative hidden h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-accent hover:text-foreground sm:flex"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart className="h-[18px] w-[18px]" />
                <AnimatePresence>
                  {wishlistCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white"
                    >
                      {wishlistCount > 9 ? "9+" : wishlistCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {/* Cart */}
              <Link
                to={ROUTES.CART}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
                aria-label={`Cart (${cartCount} items)`}
              >
                <ShoppingCart className="h-[18px] w-[18px]" />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
                    >
                      {cartCount > 9 ? "9+" : cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {/* User menu */}
              {isAuthenticated && user ? (
                <div ref={userMenuRef} className="relative hidden sm:block">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl transition-all hover:ring-2 hover:ring-primary/20"
                    aria-label="User menu"
                    aria-expanded={userMenuOpen}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.displayName}
                        className="h-9 w-9 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                        {getInitials(user.displayName)}
                      </div>
                    )}
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-card shadow-modal"
                      >
                        {/* User info */}
                        <div className="border-b border-border p-4">
                          <p className="text-sm font-semibold text-foreground">
                            {user.displayName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>

                        {/* Menu items */}
                        <div className="p-2">
                          {[
                            { label: "My Profile", href: ROUTES.PROFILE, icon: User },
                            { label: "My Orders", href: ROUTES.MY_ORDERS, icon: Package },
                            { label: "Wishlist", href: ROUTES.WISHLIST, icon: Heart },
                            { label: "Notifications", href: "#", icon: Bell },
                            { label: "Settings", href: "#", icon: Settings },
                          ].map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.label}
                                to={item.href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-accent"
                              >
                                <Icon className="h-4 w-4 text-muted-foreground" />
                                {item.label}
                              </Link>
                            );
                          })}
                        </div>

                        {/* Admin link */}
                        {(user.role === "admin" || user.role === "superadmin") && (
                          <div className="border-t border-border p-2">
                            <Link
                              to={ROUTES.ADMIN}
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                            >
                              <Settings className="h-4 w-4" />
                              Admin Dashboard
                            </Link>
                          </div>
                        )}

                        {/* Logout */}
                        <div className="border-t border-border p-2">
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    to={ROUTES.LOGIN}
                    className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    Sign in
                  </Link>
                  <Link
                    to={ROUTES.REGISTER}
                    className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Get started
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="ml-1 flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-accent hover:text-foreground lg:hidden"
                aria-label="Toggle mobile menu"
                aria-expanded={mobileMenuOpen}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={mobileMenuOpen ? "close" : "open"}
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.15 }}
                  >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* ── Search overlay ── */}
      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 z-modal bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed left-1/2 top-4 z-modal w-full max-w-2xl -translate-x-1/2 px-4"
            >
              <form onSubmit={handleSearch}>
                <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-modal">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands, categories..."
                    className="w-full bg-transparent py-4 pl-12 pr-14 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </form>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Press{" "}
                <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-mono">
                  ESC
                </kbd>{" "}
                to close
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Mobile menu ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-modal bg-background/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-modal flex h-full w-80 max-w-full flex-col bg-card shadow-modal lg:hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border p-4">
                <Link
                  to={ROUTES.HOME}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                    <Zap className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <span className="font-bold">
                    Tech<span className="text-primary">Nest</span>
                  </span>
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* User info (mobile) */}
              {isAuthenticated && user && (
                <div className="border-b border-border p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                      {getInitials(user.displayName)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{user.displayName}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Nav links */}
              <div className="flex-1 overflow-y-auto p-4">
                <nav className="space-y-1">
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.href}
                      to={link.href}
                      end={link.href === ROUTES.HOME}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-accent"
                        )
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </nav>

                <div className="my-4 h-px bg-border" />

                {/* Categories */}
                <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Categories
                </p>
                <nav className="space-y-1">
                  {megaMenuCategories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <Link
                        key={cat.label}
                        to={cat.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-accent"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-3.5 w-3.5 text-primary" />
                        </span>
                        {cat.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* Theme toggle mobile */}
                <div className="my-4 h-px bg-border" />
                <button
                  onClick={toggleTheme}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-accent"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {isDark ? "Light mode" : "Dark mode"}
                </button>
              </div>

              {/* Footer actions */}
              <div className="border-t border-border p-4">
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={ROUTES.LOGIN}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center rounded-xl border border-border py-2.5 text-sm font-medium text-foreground hover:bg-accent"
                    >
                      Sign in
                    </Link>
                    <Link
                      to={ROUTES.REGISTER}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
