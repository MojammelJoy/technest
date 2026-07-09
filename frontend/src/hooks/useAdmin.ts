import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/constants";
import {
  adminDashboardService, adminCustomerService,
  productService, categoryService, brandService,
} from "@/services";
import type { Product, Category, Brand, UserRole } from "@/types";

/* ── Dashboard ── */
export function useAdminDashboard() {
  return useQuery({
    queryKey: [QUERY_KEYS.ADMIN_STATS],
    queryFn: () => adminDashboardService.getStats(),
    staleTime: 1000 * 60 * 5,
  });
}

/* ── Customers ── */
export function useAdminCustomers(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: [QUERY_KEYS.ADMIN_CUSTOMERS, params],
    queryFn: () => adminCustomerService.list(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateCustomerRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      adminCustomerService.updateRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_CUSTOMERS] });
      toast.success("Customer role updated");
    },
    onError: (error: Error) => {
      toast.error("Couldn't update role", { description: error.message });
    },
  });
}

/* ── Products (admin) ── */
export function useAdminProducts(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: [QUERY_KEYS.ADMIN_PRODUCTS, params],
    queryFn: () => productService.listForAdmin(params),
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Product>) => productService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] });
      toast.success("Product created");
    },
    onError: (error: Error) => toast.error("Couldn't create product", { description: error.message }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Product> }) => productService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] });
      toast.success("Product updated");
    },
    onError: (error: Error) => toast.error("Couldn't update product", { description: error.message }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productService.delete(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] });
      const previous = queryClient.getQueriesData({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] });
      queryClient.setQueriesData(
        { queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] },
        (old: { data: Product[] } | undefined) =>
          old ? { ...old, data: old.data.filter((p) => p.id !== id) } : old
      );
      return { previous };
    },
    onError: (error: Error, _id, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error("Couldn't delete product", { description: error.message });
    },
    onSuccess: () => toast.success("Product deleted"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] }),
  });
}

/* ── Categories (admin) ── */
export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Category>) => categoryService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CATEGORIES] });
      toast.success("Category created");
    },
    onError: (error: Error) => toast.error("Couldn't create category", { description: error.message }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Category> }) => categoryService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CATEGORIES] });
      toast.success("Category updated");
    },
    onError: (error: Error) => toast.error("Couldn't update category", { description: error.message }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CATEGORIES] });
      toast.success("Category deleted");
    },
    onError: (error: Error) => toast.error("Couldn't delete category", { description: error.message }),
  });
}

/* ── Brands (admin) ── */
export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Brand>) => brandService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BRANDS] });
      toast.success("Brand created");
    },
    onError: (error: Error) => toast.error("Couldn't create brand", { description: error.message }),
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Brand> }) => brandService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BRANDS] });
      toast.success("Brand updated");
    },
    onError: (error: Error) => toast.error("Couldn't update brand", { description: error.message }),
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BRANDS] });
      toast.success("Brand deleted");
    },
    onError: (error: Error) => toast.error("Couldn't delete brand", { description: error.message }),
  });
}
