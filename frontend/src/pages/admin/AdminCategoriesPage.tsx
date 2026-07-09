import { useState, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Grid2X2, X, Check, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCategories } from "@/hooks/useProducts";
import { useCreateCategory, useUpdateCategory, useDeleteCategory } from "@/hooks/useAdmin";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorState from "@/components/shared/ErrorState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { Category } from "@/types";

const categorySchema = z.object({
  name:        z.string().min(2, "Name is required"),
  slug:        z.string().min(2, "Slug is required"),
  description: z.string().min(10, "Description is required"),
});
type CategoryInput = z.infer<typeof categorySchema>;

const CategoryForm = forwardRef<HTMLDivElement, {
  initial?: Category; onSave: (data: CategoryInput) => void; onCancel: () => void;
}>(function CategoryForm({ initial, onSave, onCancel }, ref) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name:        initial?.name        ?? "",
      slug:        initial?.slug        ?? "",
      description: initial?.description ?? "",
    },
  });

  const submit = async (data: CategoryInput) => {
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
        <h3 className="font-bold text-foreground">{initial ? "Edit Category" : "Add Category"}</h3>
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

export default function AdminCategoriesPage() {
  useSEO({ title: "Manage Categories", noIndex: true });
  const { data: cats = [], isLoading, error, refetch } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [showForm, setShowForm] = useState(false);
  const [editCat, setEditCat]   = useState<Category | null>(null);
  const [deleteCat, setDeleteCat] = useState<Category | null>(null);

  const handleSave = (data: CategoryInput) => {
    if (editCat) {
      updateCategory.mutate(
        { id: editCat.id, data },
        { onSuccess: () => { setShowForm(false); setEditCat(null); } }
      );
    } else {
      createCategory.mutate(data, {
        onSuccess: () => { setShowForm(false); setEditCat(null); },
      });
    }
  };

  const handleDelete = (id: string) => {
    deleteCategory.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">{cats.length} categories</p>
        </div>
        {!showForm && !editCat && (
          <Button className="gap-2" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add Category
          </Button>
        )}
      </div>

      {error && <ErrorState type="generic" onRetry={() => refetch()} />}

      <AnimatePresence mode="popLayout">
        {(showForm || editCat) && (
          <CategoryForm
            key="form"
            initial={editCat ?? undefined}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditCat(null); }}
          />
        )}
      </AnimatePresence>

      {/* Category grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: i * 0.03 }}
            layout
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary/30">
              {cat.image
                ? <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                : <Grid2X2 className="h-6 w-6 text-muted-foreground/50" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{cat.name}</p>
              <p className="text-xs text-muted-foreground">{cat.productCount ?? 0} products</p>
              <p className="text-[11px] text-muted-foreground">/{cat.slug}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <Button
                size="icon-sm" variant="ghost" className="h-7 w-7"
                aria-label={`Edit ${cat.name}`}
                onClick={() => { setEditCat(cat); setShowForm(false); }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon-sm" variant="ghost"
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                aria-label={`Delete ${cat.name}`}
                onClick={() => setDeleteCat(cat)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {!isLoading && !error && cats.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-secondary/20 py-16 text-center">
          <Grid2X2 className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No categories yet</p>
          <Button size="sm" onClick={() => setShowForm(true)}>Add Category</Button>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteCat}
        onOpenChange={(open) => !open && setDeleteCat(null)}
        title={`Delete ${deleteCat?.name ?? "category"}?`}
        description="This action cannot be undone. The category will be permanently removed."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteCat) return;
          handleDelete(deleteCat.id);
          setDeleteCat(null);
        }}
      />
    </div>
  );
}
