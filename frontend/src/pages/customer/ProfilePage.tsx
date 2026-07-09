import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { z } from "zod";
import {
  Camera, Loader2, Check, User, Mail,
  Phone, Calendar, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useSEO } from "@/hooks/useSEO";
import { env } from "@/config/env";
import { uploadService } from "@/services";
import { cn, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";

const profileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName:  z.string().min(2, "Last name must be at least 2 characters"),
  phone:     z.string().min(7, "Enter a valid phone number"),
});
type ProfileInput = z.infer<typeof profileSchema>;

function InfoRow({
  icon: Icon, label, value,
}: { icon: React.FC<{className?: string}>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 border-b border-border py-3.5 last:border-b-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/60">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  useSEO({ title: "My Profile", noIndex: true });
  const user       = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    if (!env.USE_MOCK_DATA) {
      setUploadingAvatar(true);
      uploadService
        .uploadAvatar(file)
        .then((avatarUrl) => {
          updateUser({ avatar: avatarUrl });
          toast.success("Profile photo updated");
        })
        .catch((error: Error) => {
          toast.error("Upload failed", { description: error.message });
        })
        .finally(() => setUploadingAvatar(false));
      return;
    }

    setUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = () => {
      updateUser({ avatar: reader.result as string });
      toast.success("Profile photo updated");
      setUploadingAvatar(false);
    };
    reader.onerror = () => {
      toast.error("Failed to read image file");
      setUploadingAvatar(false);
    };
    reader.readAsDataURL(file);
  };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName:  user?.lastName  ?? "",
      phone:     user?.phone     ?? "",
    },
  });

  const onSubmit = async (data: ProfileInput) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 900));
    updateUser({
      firstName:   data.firstName,
      lastName:    data.lastName,
      phone:       data.phone,
      displayName: `${data.firstName} ${data.lastName}`,
    });
    toast.success("Profile updated successfully");
    setSaving(false);
    setEditing(false);
  };

  if (!user) return null;

  const memberSince = new Date(user.createdAt).getFullYear();

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Profile"
        subtitle="View and update your personal information."
        action={
          !editing && (
            <Button onClick={() => setEditing(true)} variant="outline" size="sm">
              Edit Profile
            </Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Avatar card */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-card text-center"
        >
          <div className="relative">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.displayName}
                className="h-28 w-28 rounded-3xl border-4 border-border object-cover shadow-md"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-border bg-primary/10 text-3xl font-black text-primary shadow-md">
                {getInitials(user.displayName)}
              </div>
            )}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-background bg-primary text-white shadow-md hover:bg-primary/90 transition-colors disabled:opacity-60"
              aria-label="Change profile photo"
            >
              {uploadingAvatar
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Camera className="h-4 w-4" />}
            </button>
          </div>

          <div>
            <h3 className="text-lg font-bold text-foreground">{user.displayName}</h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>

          <div className="w-full rounded-2xl border border-border bg-secondary/30 p-3.5">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" />
              <span className="text-xs font-semibold text-success">Verified Account</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Email verified · {user.role === "admin" ? "Admin" : "Customer"} account
            </p>
          </div>

          <div className="w-full text-left text-xs text-muted-foreground">
            <p>Member since <strong className="text-foreground">{memberSince}</strong></p>
            {user.role === "admin" && (
              <p className="mt-1 rounded-lg bg-primary/10 px-2 py-1 text-primary font-semibold">
                Admin Access
              </p>
            )}
          </div>
        </motion.div>

        {/* Info / Edit form */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          {!editing ? (
            <>
              <h3 className="mb-4 font-bold text-foreground">Personal Information</h3>
              <InfoRow icon={User}     label="Full Name"    value={user.displayName} />
              <InfoRow icon={Mail}     label="Email"        value={user.email} />
              <InfoRow icon={Phone}    label="Phone"        value={user.phone ?? "Not set"} />
              <InfoRow icon={Calendar} label="Member Since" value={String(memberSince)} />
            </>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <h3 className="mb-5 font-bold text-foreground">Edit Profile</h3>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      {...register("firstName")}
                      className={cn(errors.firstName && "border-destructive")}
                    />
                    {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      {...register("lastName")}
                      className={cn(errors.lastName && "border-destructive")}
                    />
                    {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input value={user.email} disabled className="bg-muted/40" />
                  <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...register("phone")}
                    className={cn(errors.phone && "border-destructive")}
                  />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={saving} className="gap-2">
                    {saving
                      ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                      : <><Check className="h-4 w-4" /> Save Changes</>}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { reset(); setEditing(false); }} disabled={saving}>
                    Cancel
                  </Button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
