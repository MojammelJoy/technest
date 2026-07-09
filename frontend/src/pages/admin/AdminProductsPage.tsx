import { useState, useMemo, useCallback, useEffect, useRef, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus, Trash2, Star, Package,
  X, Eye, Pencil, Check, Loader2,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { useSEO } from "@/hooks/useSEO";
import { useCategories, useBrands } from "@/hooks/useProducts";
import { useAdminProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from "@/hooks/useAdmin";
import type { Category, Brand } from "@/types";
import { formatCurrency, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import AdminDataTable, { type Column } from "@/features/admin/components/AdminDataTable";
import SearchInput from "@/components/shared/SearchInput";
import ErrorState from "@/components/shared/ErrorState";

const productSchema = z.object({
  name:             z.string().min(2, "Name is required"),
  sku:              z.string().min(2, "SKU is required"),
  /* Minimums match the real backend's createProductSchema exactly — a
     product missing these (or shorter than this) is rejected by the
     API's own validation before it ever reaches the database. */
  shortDescription: z.string().min(10, "Short description must be at least 10 characters").max(300),
  description:      z.string().min(20, "Description must be at least 20 characters").max(10_000),
  thumbnailUrl:     z.string().url("Thumbnail must be a valid image URL"),
  price:            z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice:   z.coerce.number().nonnegative().optional().or(z.literal("")),
  categoryId:       z.string().min(1, "Category is required"),
  brandId:          z.string().min(1, "Brand is required"),
  stock:            z.coerce.number().int().nonnegative("Stock cannot be negative"),
  status:           z.enum(["published", "draft", "archived"]),
});
type ProductInput = z.infer<typeof productSchema>;

/* ── Add / Edit form ──
   forwardRef because framer-motion's AnimatePresence (mode="popLayout")
   needs a ref to the rendered DOM node to measure it during the exit
   transition — without this it warned "Function components cannot be
   given refs" and silently failed to measure the exiting form. */
const ProductForm = forwardRef<HTMLDivElement, {
  initial?: Record<string, unknown>;
  categories: Category[];
  brands: Brand[];
  categoriesLoading: boolean;
  brandsLoading: boolean;
  categoriesError: boolean;
  brandsError: boolean;
  onRetryCategories: () => void;
  onRetryBrands: () => void;
  onSave: (data: ProductInput) => void;
  onCancel: () => void;
}>(function ProductForm({
  initial, categories, brands, categoriesLoading, brandsLoading, categoriesError, brandsError,
  onRetryCategories, onRetryBrands, onSave, onCancel,
}, ref) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name:             (initial?.name as string) ?? "",
      sku:              (initial?.sku as string) ?? "",
      shortDescription: (initial?.shortDescription as string) ?? "",
      description:      (initial?.description as string) ?? "",
      thumbnailUrl:     (initial?.thumbnailUrl as string) ?? "",
      price:            (initial?.price as number) ?? 0,
      compareAtPrice:   (initial?.compareAtPrice as number) ?? undefined,
      /* No auto-selecting categories[0]/brands[0] — the admin must
         explicitly choose one; an unselected "" correctly fails the
         schema's categoryId/brandId .min(1) check and blocks submit. */
      categoryId:       (initial?.categoryId as string) ?? "",
      brandId:          (initial?.brandId as string) ?? "",
      stock:            (initial?.stock as number) ?? 0,
      status:           (initial?.status as ProductInput["status"]) ?? "draft",
    },
  });

  const submit = async (data: ProductInput) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    onSave(data);
    setSaving(false);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className="rounded-2xl border border-primary/30 bg-card p-5 shadow-elevated"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold text-foreground">{initial ? "Edit Product" : "Add Product"}</h3>
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} className={cn(errors.name && "border-destructive")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" {...register("sku")} className={cn(errors.sku && "border-destructive")} />
            {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="shortDescription">Short Description</Label>
          <Input
            id="shortDescription"
            {...register("shortDescription")}
            className={cn(errors.shortDescription && "border-destructive")}
            placeholder="A one-line summary shown on product cards"
          />
          {errors.shortDescription && <p className="text-xs text-destructive">{errors.shortDescription.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            {...register("description")}
            error={errors.description?.message}
            placeholder="Full product description shown on the product detail page"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="thumbnailUrl">Thumbnail Image URL</Label>
          <Input
            id="thumbnailUrl"
            {...register("thumbnailUrl")}
            className={cn(errors.thumbnailUrl && "border-destructive")}
            placeholder="https://…"
          />
          {errors.thumbnailUrl && <p className="text-xs text-destructive">{errors.thumbnailUrl.message}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="price">Price</Label>
            <Input id="price" type="number" step="0.01" {...register("price")} className={cn(errors.price && "border-destructive")} />
            {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="compareAtPrice">Compare-at Price</Label>
            <Input id="compareAtPrice" type="number" step="0.01" {...register("compareAtPrice")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stock">Stock</Label>
            <Input id="stock" type="number" {...register("stock")} className={cn(errors.stock && "border-destructive")} />
            {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              disabled={categoriesLoading || categories.length === 0}
              {...register("categoryId")}
              className={cn(
                "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                errors.categoryId && "border-destructive"
              )}
            >
              <option value="">
                {categoriesLoading ? "Loading categories…" : categories.length === 0 ? "No categories available" : "Select a category…"}
              </option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
            {categoriesError && (
              <p className="text-xs text-destructive">
                Couldn't load categories.{" "}
                <button type="button" onClick={onRetryCategories} className="underline hover:no-underline">Retry</button>
              </p>
            )}
            {!categoriesLoading && !categoriesError && categories.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No categories yet — create one in <span className="font-medium">Admin → Categories</span> first.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="brandId">Brand</Label>
            <select
              id="brandId"
              disabled={brandsLoading || brands.length === 0}
              {...register("brandId")}
              className={cn(
                "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                errors.brandId && "border-destructive"
              )}
            >
              <option value="">
                {brandsLoading ? "Loading brands…" : brands.length === 0 ? "No brands available" : "Select a brand…"}
              </option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            {errors.brandId && <p className="text-xs text-destructive">{errors.brandId.message}</p>}
            {brandsError && (
              <p className="text-xs text-destructive">
                Couldn't load brands.{" "}
                <button type="button" onClick={onRetryBrands} className="underline hover:no-underline">Retry</button>
              </p>
            )}
            {!brandsLoading && !brandsError && brands.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No brands yet — create one in <span className="font-medium">Admin → Brands</span> first.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              {...register("status")}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Check className="h-4 w-4" /> Save</>}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        </div>
      </form>
    </motion.div>
  );
});

/* ── Status badge ── */
function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-success/10 text-success",
    draft:     "bg-warning/10 text-warning",
    archived:  "bg-muted text-muted-foreground",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", map[status] ?? "bg-muted text-muted-foreground")}>
      {status}
    </span>
  );
}

/* ── Delete confirm dialog ── */
function DeleteConfirmDialog({
  count, onConfirm, onCancel,
}: { count: number; onConfirm: () => void; onCancel: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-modal flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={`Delete ${count} product${count !== 1 ? "s" : ""}`}
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-modal"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10">
          <Trash2 className="h-6 w-6 text-destructive" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Delete {count} product{count !== 1 ? "s" : ""}?</h3>
        <p className="mt-2 text-sm text-muted-foreground">This action cannot be undone. All selected products will be permanently removed.</p>
        <div className="mt-5 flex gap-3">
          <Button onClick={onConfirm} variant="destructive" className="flex-1">Delete</Button>
          <Button ref={cancelRef} onClick={onCancel} variant="outline" className="flex-1">Cancel</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AdminProductsPage() {
  useSEO({ title: "Manage Products", noIndex: true });
  const [search, setSearch]         = useState("");
  const [catFilter, setCatFilter]   = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [statusFilter, setStatus]   = useState("all");
  const [selectedIds, setSelected]  = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDelete] = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [editProduct, setEditProduct] = useState<Record<string, unknown> | null>(null);

  /* AdminDataTable paginates client-side, so it needs the whole catalog
     up front rather than one server-paginated page — 100 is the backend's
     own max allowed page size (see paginationQuerySchema). */
  const { data, isLoading, error, refetch } = useAdminProducts({ limit: 100 });
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  /* Must come from the real catalog, not mock data — the backend
     validates categoryId/brandId as real cuids referencing actual
     rows, so submitting a mock id like "cat-01" is rejected outright. */
  const {
    data: categories = [], isLoading: categoriesLoading, error: categoriesError, refetch: refetchCategories,
  } = useCategories();
  const {
    data: brands = [], isLoading: brandsLoading, error: brandsError, refetch: refetchBrands,
  } = useBrands();

  /* Guarantees the dropdowns are current at the moment the form opens,
     regardless of how long ago a category/brand was created elsewhere
     (e.g. on the Admin Categories/Brands pages) — rather than relying
     solely on query-cache invalidation timing across page navigations. */
  useEffect(() => {
    if (showForm || editProduct) {
      refetchCategories();
      refetchBrands();
    }
  }, [showForm, editProduct, refetchCategories, refetchBrands]);

  const allProducts = useMemo(
    () => (data?.data ?? []) as unknown as Record<string, unknown>[],
    [data]
  );

  /* Filter */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return allProducts.filter((p) => {
      const matchQ = !q ||
        (p.name as string).toLowerCase().includes(q) ||
        (p.sku as string).toLowerCase().includes(q) ||
        ((p.brand as { name: string }).name).toLowerCase().includes(q);
      const matchCat = catFilter === "all" || (p.category as { id: string }).id === catFilter;
      const matchBrand = brandFilter === "all" || (p.brand as { id: string }).id === brandFilter;
      const matchStatus = statusFilter === "all" || (p.status as string) === statusFilter;
      return matchQ && matchCat && matchBrand && matchStatus;
    });
  }, [allProducts, search, catFilter, brandFilter, statusFilter]);

  const handleBulkDelete = useCallback(() => {
    Array.from(selectedIds).forEach((id) => deleteProduct.mutate(id));
    setSelected(new Set());
    setShowDelete(false);
  }, [selectedIds, deleteProduct]);

  const handleToggleFeatured = useCallback((id: string, isFeatured: boolean) => {
    updateProduct.mutate({ id, data: { isFeatured: !isFeatured } });
  }, [updateProduct]);

  const handleDelete = useCallback((id: string) => {
    deleteProduct.mutate(id);
    setSelected((prev) => { const n = new Set(prev); n.delete(id); return n; });
  }, [deleteProduct]);

  const handleView = useCallback((row: Record<string, unknown>) => {
    window.open(ROUTES.PRODUCT_DETAIL(row.slug as string), "_blank", "noopener,noreferrer");
  }, []);

  const handleSaveProduct = useCallback((data: ProductInput) => {
    const payload = { ...data, compareAtPrice: data.compareAtPrice === "" ? undefined : data.compareAtPrice };

    if (editProduct) {
      updateProduct.mutate(
        { id: editProduct.id as string, data: payload },
        { onSuccess: () => { setShowForm(false); setEditProduct(null); } }
      );
    } else {
      createProduct.mutate(payload, {
        onSuccess: () => { setShowForm(false); setEditProduct(null); },
      });
    }
  }, [editProduct, createProduct, updateProduct]);

  const columns: Column<Record<string, unknown>>[] = useMemo(() => [
    {
      key: "name", header: "Product", sortable: true, width: "320px",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
            <img src={row.thumbnailUrl as string} alt={row.name as string} className="h-full w-full object-contain p-1" loading="lazy" />
          </div>
          <div className="min-w-0">
            <p className="line-clamp-1 text-xs font-semibold text-foreground">{row.name as string}</p>
            <p className="text-[10px] text-muted-foreground">{row.sku as string}</p>
          </div>
        </div>
      ),
    },
    {
      key: "brand", header: "Brand", sortable: true,
      render: (row) => <span className="text-xs text-muted-foreground">{(row.brand as { name: string }).name}</span>,
    },
    {
      key: "price", header: "Price", sortable: true, align: "right",
      render: (row) => (
        <div className="text-right">
          <p className="text-xs font-bold text-foreground">{formatCurrency(row.price as number)}</p>
          {(row.compareAtPrice as number) > (row.price as number) && (
            <p className="text-[10px] text-muted-foreground line-through">{formatCurrency(row.compareAtPrice as number)}</p>
          )}
        </div>
      ),
    },
    {
      key: "stock", header: "Stock", sortable: true, align: "center",
      render: (row) => {
        const s = row.stock as number;
        return (
          <span className={cn("text-xs font-semibold", s === 0 ? "text-destructive" : s <= 5 ? "text-warning" : "text-success")}>
            {s === 0 ? "Out" : s}
          </span>
        );
      },
    },
    {
      key: "rating", header: "Rating", sortable: true, align: "center",
      render: (row) => (
        <div className="flex items-center justify-center gap-1">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-foreground">{(row.rating as number).toFixed(1)}</span>
        </div>
      ),
    },
    {
      key: "status", header: "Status", sortable: true,
      render: (row) => <StatusPill status={row.status as string} />,
    },
    {
      key: "isFeatured", header: "Featured", align: "center",
      render: (row) => (
        <Checkbox
          checked={row.isFeatured as boolean}
          onCheckedChange={() => handleToggleFeatured(row.id as string, row.isFeatured as boolean)}
          aria-label="Toggle featured"
        />
      ),
    },
    {
      key: "actions", header: "Actions", align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="icon-sm" variant="ghost" className="h-7 w-7" onClick={() => handleView(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon-sm" variant="ghost" className="h-7 w-7"
            onClick={() => { setEditProduct(row); setShowForm(false); }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon-sm" variant="ghost"
            className="h-7 w-7 text-destructive hover:bg-destructive/10"
            onClick={() => handleDelete(row.id as string)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ], [handleToggleFeatured, handleView, handleDelete]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">{allProducts.length} products in catalogue</p>
        </div>
        {!showForm && !editProduct && (
          <Button className="gap-2" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        )}
      </div>

      {/* Add / Edit form */}
      <AnimatePresence mode="popLayout">
        {(showForm || editProduct) && (
          <ProductForm
            key="form"
            initial={editProduct ?? undefined}
            categories={categories}
            brands={brands}
            categoriesLoading={categoriesLoading}
            brandsLoading={brandsLoading}
            categoriesError={!!categoriesError}
            brandsError={!!brandsError}
            onRetryCategories={refetchCategories}
            onRetryBrands={refetchBrands}
            onSave={handleSaveProduct}
            onCancel={() => { setShowForm(false); setEditProduct(null); }}
          />
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search products, SKU, brand…"
          className="min-w-[240px] flex-1"
        />

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Bulk actions */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3"
          >
            <span className="text-sm font-semibold text-primary">{selectedIds.size} selected</span>
            <Button
              size="sm" variant="destructive" className="gap-1.5"
              onClick={() => setShowDelete(true)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Selected
            </Button>
            <Button size="sm" variant="outline" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      {error ? (
        <ErrorState type="generic" onRetry={() => refetch()} />
      ) : (
        <AdminDataTable
          columns={columns}
          data={filtered}
          keyField="id"
          isLoading={isLoading}
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelected}
          pageSize={10}
          emptyState={
            <div className="flex flex-col items-center gap-3 py-8">
              <Package className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No products found</p>
            </div>
          }
        />
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <DeleteConfirmDialog
            count={selectedIds.size}
            onConfirm={handleBulkDelete}
            onCancel={() => setShowDelete(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
