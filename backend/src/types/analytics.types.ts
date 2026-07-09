export interface SalesDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  productImage: string;
  totalSold: number;
  totalRevenue: number;
}

export interface TopCategory {
  categoryId: string;
  categoryName: string;
  totalSold: number;
  revenue: number;
}

export interface RevenueByPaymentMethod {
  paymentMethod: string;
  revenue: number;
  orderCount: number;
}

export interface RevenueAnalyticsResponse {
  topProducts: TopProduct[];
  topCategories: TopCategory[];
  revenueByPaymentMethod: RevenueByPaymentMethod[];
}
