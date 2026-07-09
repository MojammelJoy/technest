import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/constants";
import { orderService, type CreateOrderPayload } from "@/services";
import { useAuthStore } from "@/store/authStore";
import type { Order } from "@/types";

export function useOrders() {
  const userId = useAuthStore((s) => s.user?.id ?? "");

  return useQuery({
    queryKey: [QUERY_KEYS.ORDERS, userId],
    queryFn:  () => orderService.getMyOrders(userId),
    enabled:  !!userId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.ORDER, id],
    queryFn:  () => orderService.getById(id),
    enabled:  !!id,
    staleTime: 1000 * 60 * 5,
  });
}

/* ── Create Order ── */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id ?? "");

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => orderService.create(payload),
    onSuccess: (order: Order) => {
      queryClient.setQueryData([QUERY_KEYS.ORDER, order.id], order);
      queryClient.setQueryData(
        [QUERY_KEYS.ORDERS, userId],
        (prev?: Order[]) => (prev ? [order, ...prev] : [order])
      );
    },
    onError: (error: Error) => {
      toast.error("Couldn't place order", {
        description: error.message ?? "Please try again.",
      });
    },
  });
}

/* ── Cancel Order ── */
export function useCancelOrder() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id ?? "");

  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      orderService.cancel(orderId, reason),
    onSuccess: (updated: Order) => {
      queryClient.setQueryData([QUERY_KEYS.ORDER, updated.id], updated);
      queryClient.setQueryData(
        [QUERY_KEYS.ORDERS, userId],
        (prev?: Order[]) => prev?.map((o) => (o.id === updated.id ? updated : o))
      );
      toast.success("Order cancelled", {
        description: `${updated.orderNumber} has been cancelled successfully.`,
      });
    },
    onError: (error: Error) => {
      toast.error("Couldn't cancel order", {
        description: error.message ?? "Please try again.",
      });
    },
  });
}

/* ── Admin: all orders ── */
export function useAdminOrders(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: [QUERY_KEYS.ADMIN_ORDERS, params],
    queryFn: () => orderService.getAllForAdmin(params),
    staleTime: 1000 * 60 * 2,
  });
}

/* ── Admin: update order status ── */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order["status"] }) =>
      orderService.updateStatus(id, status),
    onSuccess: (updated: Order) => {
      queryClient.setQueryData([QUERY_KEYS.ORDER, updated.id], updated);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_ORDERS] });
      toast.success("Order status updated", {
        description: `${updated.orderNumber} is now ${updated.status.replace(/_/g, " ")}.`,
      });
    },
    onError: (error: Error) => {
      toast.error("Couldn't update order status", {
        description: error.message ?? "Please try again.",
      });
    },
  });
}
