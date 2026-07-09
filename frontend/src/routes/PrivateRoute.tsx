import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";

interface PrivateRouteProps {
  /** Where to redirect after login; defaults to the attempted URL */
  redirectTo?: string;
}

export default function PrivateRoute({ redirectTo = ROUTES.LOGIN }: PrivateRouteProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}
