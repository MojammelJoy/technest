import type { DashboardStats, SalesDataPoint, TopProduct, TopCategory } from "@/types";
import { products } from "./products";
import { orders } from "./orders";
import { users } from "./users";

/* ═══════════════════════════════════════════════════════
   DASHBOARD STATISTICS

   Entity counts (products/orders/customers) are derived from the actual
   mock catalog so they can't contradict the counts shown on the Products/
   Orders/Customers admin pages one click away. Revenue, growth %, and
   conversion rate are illustrative "at scale" figures — the small demo
   catalog has no real traffic/history to derive those from.
═══════════════════════════════════════════════════════ */
export const dashboardStats: DashboardStats = {
  totalRevenue: 284_930.47,
  totalOrders:  orders.length,
  totalCustomers: users.length,
  totalProducts: products.length,
  revenueGrowth:    18.4,   // % vs last period
  ordersGrowth:     12.7,
  customersGrowth:  24.1,
  avgOrderValue:    154.26,
  conversionRate:   3.82,
};

/* ═══════════════════════════════════════════════════════
   MONTHLY REVENUE — last 12 months
═══════════════════════════════════════════════════════ */
export const monthlySalesData: SalesDataPoint[] = [
  { date: "2023-04", revenue: 18_420, orders: 112 },
  { date: "2023-05", revenue: 21_840, orders: 138 },
  { date: "2023-06", revenue: 19_230, orders: 121 },
  { date: "2023-07", revenue: 23_780, orders: 156 },
  { date: "2023-08", revenue: 26_140, orders: 174 },
  { date: "2023-09", revenue: 22_910, orders: 148 },
  { date: "2023-10", revenue: 29_360, orders: 192 },
  { date: "2023-11", revenue: 38_490, orders: 261 },  // Black Friday spike
  { date: "2023-12", revenue: 47_820, orders: 318 },  // Holiday peak
  { date: "2024-01", revenue: 24_630, orders: 158 },  // Post-holiday dip
  { date: "2024-02", revenue: 27_940, orders: 181 },
  { date: "2024-03", revenue: 31_260, orders: 208 },  // Latest month
];

/* ═══════════════════════════════════════════════════════
   WEEKLY REVENUE — last 7 days
═══════════════════════════════════════════════════════ */
export const weeklySalesData: SalesDataPoint[] = [
  { date: "Mon", revenue: 4_820, orders: 31 },
  { date: "Tue", revenue: 6_140, orders: 42 },
  { date: "Wed", revenue: 5_380, orders: 36 },
  { date: "Thu", revenue: 7_290, orders: 49 },
  { date: "Fri", revenue: 9_640, orders: 64 },
  { date: "Sat", revenue: 8_730, orders: 58 },
  { date: "Sun", revenue: 6_290, orders: 42 },
];

/* ═══════════════════════════════════════════════════════
   TOP-SELLING PRODUCTS
═══════════════════════════════════════════════════════ */
export const topProducts: TopProduct[] = [
  {
    productId: "prod-010",
    productName: "Apple AirPods Pro (2nd Gen)",
    productImage: "https://images.unsplash.com/photo-1603351154351-b5ca5f88c41e?w=80&h=80&fit=crop",
    totalSold: 2_284,
    totalRevenue: 568_826.16,
  },
  {
    productId: "prod-008",
    productName: "Sony WH-1000XM5",
    productImage: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop",
    totalSold: 1_482,
    totalRevenue: 518_781.18,
  },
  {
    productId: "prod-016",
    productName: "Logitech G Pro X Superlight 2",
    productImage: "https://images.unsplash.com/photo-1625842268584-a8acce1ddc29?w=80&h=80&fit=crop",
    totalSold: 1_247,
    totalRevenue: 199_512.53,
  },
  {
    productId: "prod-021",
    productName: "Samsung 990 Pro 2TB NVMe SSD",
    productImage: "https://images.unsplash.com/photo-1601737487795-dab272f52420?w=80&h=80&fit=crop",
    totalSold: 1_843,
    totalRevenue: 331_494.57,
  },
  {
    productId: "prod-029",
    productName: 'Apple MacBook Air 15" M3',
    productImage: "https://images.unsplash.com/photo-1541807084-5c52e6a33082?w=80&h=80&fit=crop",
    totalSold: 568,
    totalRevenue: 737_624.00,
  },
  {
    productId: "prod-001",
    productName: "iPhone 15 Pro Max",
    productImage: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=80&h=80&fit=crop",
    totalSold: 524,
    totalRevenue: 628_376.00,
  },
];

/* ═══════════════════════════════════════════════════════
   TOP CATEGORIES BY REVENUE
═══════════════════════════════════════════════════════ */
export const topCategories: TopCategory[] = [
  { categoryId: "cat-02", categoryName: "Laptops",            totalSold: 1_248, revenue: 2_184_320 },
  { categoryId: "cat-01", categoryName: "Smartphones",        totalSold: 2_840, revenue: 1_932_480 },
  { categoryId: "cat-05", categoryName: "Headphones & Audio", totalSold: 5_620, revenue:   842_310 },
  { categoryId: "cat-06", categoryName: "Gaming",             totalSold: 3_182, revenue:   621_480 },
  { categoryId: "cat-03", categoryName: "Tablets",            totalSold:   724, revenue:   618_240 },
  { categoryId: "cat-08", categoryName: "Cameras",            totalSold:   412, revenue:   594_180 },
  { categoryId: "cat-04", categoryName: "Smart Watches",      totalSold:   984, revenue:   512_640 },
  { categoryId: "cat-07", categoryName: "Monitors",           totalSold:   628, revenue:   421_360 },
];

/* ═══════════════════════════════════════════════════════
   ORDER STATUS DISTRIBUTION
═══════════════════════════════════════════════════════ */
export const orderStatusBreakdown = [
  { status: "pending",          count:  42, label: "Pending",          color: "#f59e0b" },
  { status: "confirmed",        count:  87, label: "Confirmed",        color: "#3b82f6" },
  { status: "processing",       count: 124, label: "Processing",       color: "#8b5cf6" },
  { status: "shipped",          count: 318, label: "Shipped",          color: "#06b6d4" },
  { status: "out_for_delivery", count:  64, label: "Out for Delivery", color: "#10b981" },
  { status: "delivered",        count: 1142, label: "Delivered",       color: "#22c55e" },
  { status: "cancelled",        count:  38, label: "Cancelled",        color: "#ef4444" },
  { status: "refunded",         count:  32, label: "Refunded",         color: "#6b7280" },
];

/* ═══════════════════════════════════════════════════════
   REVENUE BY CATEGORY (pie/donut chart)
═══════════════════════════════════════════════════════ */
export const revenueByCategory = [
  { category: "Laptops",            revenue: 2_184_320, color: "#6366f1", percent: 30.4 },
  { category: "Smartphones",        revenue: 1_932_480, color: "#8b5cf6", percent: 26.9 },
  { category: "Headphones & Audio", revenue:   842_310, color: "#ec4899", percent: 11.7 },
  { category: "Gaming",             revenue:   621_480, color: "#f59e0b", percent:  8.6 },
  { category: "Tablets",            revenue:   618_240, color: "#10b981", percent:  8.6 },
  { category: "Cameras",            revenue:   594_180, color: "#06b6d4", percent:  8.3 },
  { category: "Other",              revenue:   395_580, color: "#94a3b8", percent:  5.5 },
];

/* ═══════════════════════════════════════════════════════
   TRAFFIC SOURCES
═══════════════════════════════════════════════════════ */
export const trafficSources = [
  { source: "Organic Search", sessions: 48_420, percent: 38.2, change: +5.4 },
  { source: "Direct",         sessions: 31_840, percent: 25.1, change: +2.1 },
  { source: "Social Media",   sessions: 22_680, percent: 17.9, change: +12.8 },
  { source: "Email",          sessions: 14_290, percent: 11.3, change: -1.2 },
  { source: "Paid Ads",       sessions:  7_180, percent:  5.7, change: +8.4 },
  { source: "Referral",       sessions:  2_230, percent:  1.8, change: -0.6 },
];

/* ═══════════════════════════════════════════════════════
   RECENT ACTIVITY FEED
═══════════════════════════════════════════════════════ */
export const recentActivity = [
  {
    id: "act-001",
    type: "order_placed" as const,
    message: "New order TN-2024-004001 placed by Alex Demo",
    time: "2 minutes ago",
    icon: "ShoppingBag",
    color: "primary",
  },
  {
    id: "act-002",
    type: "review_posted" as const,
    message: "New 5-star review on Sony WH-1000XM5",
    time: "18 minutes ago",
    icon: "Star",
    color: "warning",
  },
  {
    id: "act-003",
    type: "user_registered" as const,
    message: "New customer signed up: felix.mueller@example.com",
    time: "34 minutes ago",
    icon: "UserPlus",
    color: "success",
  },
  {
    id: "act-004",
    type: "order_delivered" as const,
    message: "Order TN-2024-001847 delivered successfully",
    time: "1 hour ago",
    icon: "PackageCheck",
    color: "success",
  },
  {
    id: "act-005",
    type: "low_stock" as const,
    message: "ASUS ROG Zephyrus G16 — only 5 units remaining",
    time: "2 hours ago",
    icon: "AlertTriangle",
    color: "warning",
  },
  {
    id: "act-006",
    type: "refund_processed" as const,
    message: "Refund of $252.54 processed for order TN-2024-001203",
    time: "3 hours ago",
    icon: "RefreshCw",
    color: "error",
  },
  {
    id: "act-007",
    type: "order_placed" as const,
    message: "New order TN-2024-003567 placed by Michael Chen",
    time: "5 hours ago",
    icon: "ShoppingBag",
    color: "primary",
  },
  {
    id: "act-008",
    type: "product_updated" as const,
    message: "Price updated on Apple MacBook Air 15\" M3",
    time: "6 hours ago",
    icon: "Package",
    color: "info",
  },
];

/* ═══════════════════════════════════════════════════════
   STATS COMPARISON CARDS (period over period)
═══════════════════════════════════════════════════════ */
export const statsCards = [
  {
    id: "stat-revenue",
    title: "Total Revenue",
    value: "$284,930",
    change: +18.4,
    changePeriod: "vs last month",
    icon: "DollarSign",
    color: "primary",
    trend: "up" as const,
  },
  {
    id: "stat-orders",
    title: "Total Orders",
    value: "1,847",
    change: +12.7,
    changePeriod: "vs last month",
    icon: "ShoppingBag",
    color: "success",
    trend: "up" as const,
  },
  {
    id: "stat-customers",
    title: "Active Customers",
    value: "6,234",
    change: +24.1,
    changePeriod: "vs last month",
    icon: "Users",
    color: "info",
    trend: "up" as const,
  },
  {
    id: "stat-aov",
    title: "Avg. Order Value",
    value: "$154.26",
    change: +5.2,
    changePeriod: "vs last month",
    icon: "TrendingUp",
    color: "warning",
    trend: "up" as const,
  },
  {
    id: "stat-products",
    title: "Total Products",
    value: "341",
    change: +8,
    changePeriod: "added this month",
    icon: "Package",
    color: "primary",
    trend: "up" as const,
  },
  {
    id: "stat-conversion",
    title: "Conversion Rate",
    value: "3.82%",
    change: -0.4,
    changePeriod: "vs last month",
    icon: "Percent",
    color: "error",
    trend: "down" as const,
  },
];
