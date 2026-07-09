import { useState, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Tag, X, Check, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useBrands } from "@/hooks/useProducts";
import { useCreateBrand, useUpdateBrand, useDeleteBrand } from "@/hooks/useAdmin";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorState from "@/components/shared/ErrorState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { Brand } from "@/types";

const brandSchema = z.object({
  name:        z.string().min(2, "Name is required"),
  slug:        z.string().min(2, "Slug is required"),
  description: z.string().min(10, "Description is required"),
});
type BrandInput = z.infer<typeof brandSchema>;

const BrandForm = forwardRef<HTMLDivElement, {
  initial?: Brand; onSave: (data: BrandInput) => void; onCancel: () => void;
}>(function BrandForm({ initial, onSave, onCancel }, ref) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<BrandInput>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name:        initial?.name        ?? "",
      slug:        initial?.slug        ?? "",
      description: initial?.description ?? "",
    },
  });

  const submit = async (data: BrandInput) => {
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
        <h3 className="font-bold text-foreground">{initial ? "Edit Brand" : "Add Brand"}</h3>
        <button onClick={onCancel} aria-label="Close form" className="text-muted-foreground hover:text-foreground">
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
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" {...register("slug")} className={cn(errors.slug && "border-destructive")} />
            {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            {...register("description")}
            rows={3}
            className={cn("flex min-h-[72px] w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring", errors.description && "border-destructive")}
          />
          {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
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

export default function AdminBrandsPage() {
  useSEO({ title: "Manage Brands", noIndex: true });
  const { data: brandList = [], isLoading, error, refetch } = useBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const [showForm, setShowForm] = useState(false);
  const [editBrand, setEditBrand]   = useState<Brand | null>(null);
  const [deleteBrandItem, setDeleteBrandItem] = useState<Brand | null>(null);

  const handleSave = (data: BrandInput) => {
    if (editBrand) {
      updateBrand.mutate(
        { id: editBrand.id, data },
        { onSuccess: () => { setShowForm(false); setEditBrand(null); } }
      );
    } else {
      createBrand.mutate(data, {
        onSuccess: () => { setShowForm(false); setEditBrand(null); },
      });
    }
  };

  const handleDelete = (id: string) => {
    deleteBrand.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Brands</h1>
          <p className="mt-1 text-sm text-muted-foreground">{brandList.length} brands</p>
        </div>
        {!showForm && !editBrand && (
          <Button className="gap-2" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add Brand
          </Button>
        )}
      </div>

      {error && <ErrorState type="generic" onRetry={() => refetch()} />}

      <AnimatePresence mode="popLayout">
        {(showForm || editBrand) && (
          <BrandForm
            key="form"
            initial={editBrand ?? undefined}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditBrand(null); }}
          />
        )}
      </AnimatePresence>

      {/* Brand grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brandList.map((brand, i) => (
          <motion.div
            key={brand.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: i * 0.03 }}
            layout
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary/30">
              {brand.logo
                ? <img src={brand.logo} alt={brand.name} className="h-full w-full object-cover" loading="lazy" />
                : <Tag className="h-6 w-6 text-muted-foreground/50" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{brand.name}</p>
              <p className="text-xs text-muted-foreground">{brand.productCount ?? 0} products</p>
              <p className="text-[11px] text-muted-foreground">/{brand.slug}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <Button
                size="icon-sm" variant="ghost" className="h-7 w-7"
                aria-label={`Edit ${brand.name}`}
                onClick={() => { setEditBrand(brand); setShowForm(false); }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon-sm" variant="ghost"
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                aria-label={`Delete ${brand.name}`}
                onClick={() => setDeleteBrandItem(brand)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {!isLoading && !error && brandList.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-secondary/20 py-16 text-center">
          <Tag className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No brands yet</p>
          <Button size="sm" onClick={() => setShowForm(true)}>Add Brand</Button>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteBrandItem}
        onOpenChange={(open) => !open && setDeleteBrandItem(null)}
        title={`Delete ${deleteBrandItem?.name ?? "brand"}?`}
        description="This action cannot be undone. The brand will be permanently removed."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteBrandItem) return;
          handleDelete(deleteBrandItem.id);
          setDeleteBrandItem(null);
        }}
      />
    </div>
  );
}
