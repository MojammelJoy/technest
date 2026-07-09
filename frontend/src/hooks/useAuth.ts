import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { authService } from "@/services";
import { QUERY_KEYS, ROUTES } from "@/constants";
import type { LoginInput, RegisterInput } from "@/lib/validators";

/* ── Login ── */
export function useLogin() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ formData }: { formData: LoginInput; redirectTo?: string }) =>
      authService.login(formData),
    onSuccess: (data, variables) => {
      login(data.user, data.tokens);

      toast.success(`Welcome back, ${data.user.firstName}!`, {
        description: "You've been signed in successfully.",
      });

      navigate(variables.redirectTo ?? ROUTES.HOME, { replace: true });
    },
    onError: (error: Error) => {
      toast.error("Sign in failed", {
        description: error.message ?? "Invalid email or password. Please try again.",
      });
    },
  });
}

/* ── Register ── */
export function useRegister() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ formData }: { formData: RegisterInput; redirectTo?: string }) =>
      authService.register(formData),
    onSuccess: (data, variables) => {
      login(data.user, data.tokens);

      toast.success("Account created!", {
        description: "Welcome to TechNest. Start exploring.",
      });

      navigate(variables.redirectTo ?? ROUTES.HOME, { replace: true });
    },
    onError: (error: Error) => {
      toast.error("Registration failed", {
        description: error.message ?? "Something went wrong. Please try again.",
      });
    },
  });
}

/* ── Forgot password ── */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onError: () => {
      toast.error("Failed to send reset link", {
        description: "Please check your email address and try again.",
      });
    },
  });
}

/* ── Reset password ── */
export function useResetPassword() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authService.resetPassword(token, password),
    onSuccess: () => {
      toast.success("Password reset!", {
        description: "Your password has been updated. Please sign in.",
      });
      setTimeout(() => navigate(ROUTES.LOGIN, { replace: true }), 2000);
    },
    onError: () => {
      toast.error("Reset failed", {
        description: "The reset link may have expired. Please request a new one.",
      });
    },
  });
}

/* ── Logout ── */
export function useLogout() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    /* Best-effort — invalidate the session server-side (clears its
       cookie/refresh record). Local state is cleared regardless of
       whether this succeeds, so a network failure here never blocks
       sign-out from the user's point of view. */
    authService.logout().catch(() => {});
    logout();
    queryClient.clear();
    toast.success("Signed out successfully");
    navigate(ROUTES.HOME, { replace: true });
  };
}

/* ── Current user (session hydration / verification) ── */
export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: [QUERY_KEYS.PROFILE, "me"],
    queryFn: () => authService.getCurrentUser(),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}
