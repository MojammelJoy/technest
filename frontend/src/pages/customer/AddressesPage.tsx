import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { Plus, Pencil, Trash2, Check, Home, Briefcase, X, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import type { Address } from "@/types";

const addressSchema = z.object({
  label:      z.string().min(1, "Label is required"),
  firstName:  z.string().min(2, "First name required"),
  lastName:   z.string().min(2, "Last name required"),
  street:     z.string().min(5, "Street address required"),
  city:       z.string().min(2, "City required"),
  state:      z.string().min(1, "State/region required"),
  postalCode: z.string().min(3, "Postal code required"),
  country:    z.string().min(2, "Country required"),
  phone:      z.string().min(7, "Phone required"),
});
type AddressInput = z.infer<typeof addressSchema>;

const LABEL_PRESETS = ["Home", "Work", "Other"];

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: {
  address: Address;
  onEdit: (addr: Address) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}) {
  const Icon = address.label === "Work" ? Briefcase : Home;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.93 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className={cn(
        "relative rounded-2xl border-2 bg-card p-5 shadow-card transition-all",
        address.isDefault ? "border-primary" : "border-border"
      )}
    >
      {address.isDefault && (
        <span className="absolute right-4 top-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-white">
          Default
        </span>
      )}
      <div className="mb-3 flex items-center gap-2.5">
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl", address.isDefault ? "bg-primary/10" : "bg-secondary/60")}>
          <Icon className={cn("h-4 w-4", address.isDefault ? "text-primary" : "text-muted-foreground")} />
        </div>
        <span className="text-sm font-bold text-foreground">{address.label}</span>
      </div>
      <div className="space-y-0.5 text-sm">
        <p className="font-semibold text-foreground">{address.firstName} {address.lastName}</p>
        <p className="text-muted-foreground">{address.street}</p>
        <p className="text-muted-foreground">{address.city}, {address.state} {address.postalCode}</p>
        <p className="text-muted-foreground">{address.country}</p>
        <p className="text-muted-foreground">{address.phone}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onEdit(address)}>
          <Pencil className="h-3.5 w-3.5" /> Edit
        </Button>
        {!address.isDefault && (
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onSetDefault(address.id)}>
            <Check className="h-3.5 w-3.5" /> Set Default
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-destructive hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
          onClick={() => onDelete(address.id)}
        >
          <Trash2 className="h-3.5 w-3.5" /> Remove
        </Button>
      </div>
    </motion.div>
  );
}

function AddressForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Address;
  onSave: (data: AddressInput) => void;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label:      initial?.label      ?? "Home",
      firstName:  initial?.firstName  ?? "",
      lastName:   initial?.lastName   ?? "",
      street:     initial?.street     ?? "",
      city:       initial?.city       ?? "",
      state:      initial?.state      ?? "",
      postalCode: initial?.postalCode ?? "",
      country:    initial?.country    ?? "United States",
      phone:      initial?.phone      ?? "",
    },
  });

  const label = watch("label");

  const submit = async (data: AddressInput) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    onSave(data);
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="rounded-2xl border border-primary/30 bg-card p-6 shadow-elevated"
    >
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-bold text-foreground">
          {initial ? "Edit Address" : "Add New Address"}
        </h3>
        <button onClick={onCancel} aria-label="Close form" className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="space-y-4">
          {/* Label */}
          <div className="space-y-1.5">
            <Label>Label</Label>
            <div className="flex gap-2">
              {LABEL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setValue("label", preset)}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                    label === preset ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FieldRow label="First Name" id="firstName" register={register("firstName")} error={errors.firstName?.message} />
            <FieldRow label="Last Name"  id="lastName"  register={register("lastName")}  error={errors.lastName?.message} />
          </div>
          <FieldRow label="Street Address" id="street" register={register("street")} error={errors.street?.message} />
          <div className="grid gap-3 sm:grid-cols-3">
            <FieldRow label="City"        id="city"       register={register("city")}       error={errors.city?.message} />
            <FieldRow label="State"       id="state"      register={register("state")}      error={errors.state?.message} />
            <FieldRow label="Postal Code" id="postalCode" register={register("postalCode")} error={errors.postalCode?.message} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FieldRow label="Country" id="country" register={register("country")} error={errors.country?.message} />
            <FieldRow label="Phone"   id="phone"   register={register("phone")}   error={errors.phone?.message} />
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Check className="h-4 w-4" /> Save Address</>}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        </div>
      </form>
    </motion.div>
  );
}

function FieldRow({ label, id, register, error }: { label: string; id: string; register: object; error?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...(register as object)} className={cn(error && "border-destructive")} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function AddressesPage() {
  useSEO({ title: "Saved Addresses", noIndex: true });
  const user       = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [addresses, setAddresses] = useState<Address[]>(user?.addresses ?? []);
  const [showForm,  setShowForm]  = useState(false);
  const [editAddr,  setEditAddr]  = useState<Address | null>(null);

  const handleSave = (data: AddressInput) => {
    const next = editAddr
      ? addresses.map((a) => (a.id === editAddr.id ? { ...a, ...data } : a))
      : [...addresses, { ...data, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 } as Address];

    setAddresses(next);
    updateUser({ addresses: next });
    toast.success(editAddr ? "Address updated" : "Address added");
    setEditAddr(null);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    updateUser({ addresses: next });
    toast.success("Address removed");
  };

  const handleSetDefault = (id: string) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    updateUser({ addresses: next });
    toast.success("Default address updated");
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Saved Addresses"
        subtitle="Manage your delivery addresses for faster checkout."
        action={
          !showForm && !editAddr && (
            <Button size="sm" className="gap-2" onClick={() => setShowForm(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Address
            </Button>
          )
        }
      />

      <AnimatePresence mode="popLayout">
        {/* Form */}
        {(showForm || editAddr) && (
          <AddressForm
            key="form"
            initial={editAddr ?? undefined}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditAddr(null); }}
          />
        )}

        {/* Empty state */}
        {addresses.length === 0 && !showForm && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-border bg-secondary/20 py-16 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <MapPin className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">No saved addresses</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add an address to speed up checkout.
              </p>
            </div>
            <Button size="sm" className="gap-2" onClick={() => setShowForm(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Address
            </Button>
          </motion.div>
        )}

        {/* Address grid */}
        {addresses.length > 0 && (
          <motion.div
            key="grid"
            layout
            className="grid gap-4 sm:grid-cols-2"
          >
            <AnimatePresence>
              {addresses.map((addr) => (
                <AddressCard
                  key={addr.id}
                  address={addr}
                  onEdit={(a) => { setEditAddr(a); setShowForm(false); }}
                  onDelete={handleDelete}
                  onSetDefault={handleSetDefault}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
