import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

/* Layouts */
import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import AdminLayout from "@/layouts/AdminLayout";

/* Route guards */
import PrivateRoute from "./PrivateRoute";
import AdminRoute from "./AdminRoute";

/* Error boundary */
import ErrorBoundary from "@/app/ErrorBoundary";

/* 404 — eager */
import NotFoundPage from "@/pages/NotFoundPage";

/* Suspense fallback */
import PageLoader from "@/app/PageLoader";

/* ── Lazy page imports ── */
const HomePage = lazy(() => import("@/pages/HomePage"));
const ProductsPage = lazy(() => import("@/pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
const BrandsPage = lazy(() => import("@/pages/BrandsPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));

const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));

const ProfilePage = lazy(() => import("@/pages/customer/ProfilePage"));
const WishlistPage = lazy(() => import("@/pages/customer/WishlistPage"));
const SavedItemsPage = lazy(() => import("@/pages/customer/SavedItemsPage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const OrderSuccessPage = lazy(() => import("@/pages/OrderSuccessPage"));
const MyOrdersPage = lazy(() => import("@/pages/customer/MyOrdersPage"));
const DashboardPage   = lazy(() => import("@/pages/customer/DashboardPage"));
const OrderDetailPage = lazy(() => import("@/pages/customer/OrderDetailPage"));
const AddressesPage   = lazy(() => import("@/pages/customer/AddressesPage"));
const SettingsPage    = lazy(() => import("@/pages/customer/SettingsPage"));
const SecurityPage    = lazy(() => import("@/pages/customer/SecurityPage"));

const AdminDashboardPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));
const AdminProductsPage = lazy(() => import("@/pages/admin/AdminProductsPage"));
const AdminCategoriesPage = lazy(() => import("@/pages/admin/AdminCategoriesPage"));
const AdminBrandsPage = lazy(() => import("@/pages/admin/AdminBrandsPage"));
const AdminOrdersPage = lazy(() => import("@/pages/admin/AdminOrdersPage"));
const AdminCustomersPage = lazy(() => import("@/pages/admin/AdminCustomersPage"));
const AdminAnalyticsPage = lazy(() => import("@/pages/admin/AdminAnalyticsPage"));

function S({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export function AppRoutes() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route index element={<S><HomePage /></S>} />
          <Route path="products" element={<S><ProductsPage /></S>} />
          <Route path="products/:slug" element={<S><ProductDetailPage /></S>} />
          <Route path="categories" element={<S><CategoriesPage /></S>} />
          <Route path="categories/:slug" element={<S><ProductsPage /></S>} />
          <Route path="brands" element={<S><BrandsPage /></S>} />
          <Route path="brands/:slug" element={<S><ProductsPage /></S>} />
          <Route path="about" element={<S><AboutPage /></S>} />
          <Route path="contact" element={<S><ContactPage /></S>} />
          <Route path="cart" element={<S><CartPage /></S>} />
        </Route>

        {/* Auth routes */}
        <Route path="auth" element={<AuthLayout />}>
          <Route path="login" element={<S><LoginPage /></S>} />
          <Route path="register" element={<S><RegisterPage /></S>} />
          <Route path="forgot-password" element={<S><ForgotPasswordPage /></S>} />
          <Route path="reset-password" element={<S><ResetPasswordPage /></S>} />
        </Route>

        {/* Customer routes — requires auth */}
        <Route element={<PrivateRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="checkout" element={<S><CheckoutPage /></S>} />
            <Route path="order-success" element={<S><OrderSuccessPage /></S>} />
          </Route>
          <Route path="account" element={<DashboardLayout />}>
            <Route index element={<S><DashboardPage /></S>} />
            <Route path="profile" element={<S><ProfilePage /></S>} />
            <Route path="orders" element={<S><MyOrdersPage /></S>} />
            <Route path="orders/:id" element={<S><OrderDetailPage /></S>} />
            <Route path="wishlist" element={<S><WishlistPage /></S>} />
            <Route path="saved-items" element={<S><SavedItemsPage /></S>} />
            <Route path="addresses" element={<S><AddressesPage /></S>} />
            <Route path="settings" element={<S><SettingsPage /></S>} />
            <Route path="security" element={<S><SecurityPage /></S>} />
          </Route>
        </Route>

        {/* Admin routes — requires admin role */}
        <Route path="admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<S><AdminDashboardPage /></S>} />
            <Route path="products" element={<S><AdminProductsPage /></S>} />
            <Route path="categories" element={<S><AdminCategoriesPage /></S>} />
            <Route path="brands" element={<S><AdminBrandsPage /></S>} />
            <Route path="orders" element={<S><AdminOrdersPage /></S>} />
            <Route path="customers" element={<S><AdminCustomersPage /></S>} />
            <Route path="analytics" element={<S><AdminAnalyticsPage /></S>} />
          </Route>
        </Route>

        {/* 404 */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
