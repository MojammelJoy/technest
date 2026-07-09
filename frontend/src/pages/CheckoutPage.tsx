import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Zap, MapPin, CreditCard, ShoppingBag,
  ChevronRight, Loader2, Lock, User, Mail, Phone,
  Globe, Building, Home, Hash, FileText,
} from "lucide-react";
import { checkoutSchema, type CheckoutInput } from "@/lib/validators";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { useCreateOrder } from "@/hooks/useOrders";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES, SHIPPING_OPTIONS, FREE_SHIPPING_THRESHOLD, TAX_RATE, COD_SURCHARGE, COD_SURCHARGE_THRESHOLD } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Breadcrumb from "@/components/shared/Breadcrumb";
import CheckoutSummary from "@/features/checkout/components/CheckoutSummary";
import PaymentSelector, { type PaymentMethod } from "@/features/checkout/components/PaymentSelector";

/* ── Step indicator ── */
const STEPS = ["Shipping", "Payment", "Review"] as const;

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2">
      {STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-2">
          <div className={cn(
            "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all",
            i < current  ? "bg-primary/20 text-primary" :
            i === current ? "bg-primary text-white shadow-glow-sm" :
            "bg-secondary text-muted-foreground"
          )}>
            {i < current ? "✓" : i + 1}
          </div>
          <span className={cn(
            "hidden text-sm font-medium sm:inline",
            i === current ? "text-foreground" : "text-muted-foreground"
          )}>
            {step}
          </span>
          {i < STEPS.length - 1 && (
            <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Field wrapper ── */
function Field({
  label, htmlFor, error, children, className,
}: { label: string; htmlFor: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

function FieldIcon({ icon: Icon }: { icon: React.FC<{ className?: string }> }) {
  return <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />;
}

/* ── Section card ── */
function Section({
  icon: Icon, title, children, className,
}: { icon: React.FC<{ className?: string }>; title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6", className)}>
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="h-4.5 w-4.5 text-primary" />
        </div>
        <h2 className="text-base font-bold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function CheckoutPage() {
  useSEO({ title: "Checkout", noIndex: true });
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");

  const items          = useCartStore((s) => s.items);
  const clearCart      = useCartStore((s) => s.clearCart);
  const selectedShip   = useCartStore((s) => s.selectedShipping);
  const couponCode     = useCartStore((s) => s.couponCode);
  const couponDiscount = useCartStore((s) => s.couponDiscount);
  const productDiscount = useCartStore((s) => s.discount);
  const user           = useAuthStore((s) => s.user);
  const createOrder    = useCreateOrder();

  const shippingCost =
    items.reduce((s, i) => s + i.totalPrice, 0) >= FREE_SHIPPING_THRESHOLD
      ? 0
      : (selectedShip?.price ?? SHIPPING_OPTIONS[0].price);

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName:     user?.firstName ?? "",
      lastName:      user?.lastName  ?? "",
      email:         user?.email     ?? "",
      phone:         user?.phone     ?? "",
      country:       "United States",
      city:          "",
      area:          "",
      postalCode:    "",
      address:       "",
      notes:         "",
      paymentMethod: "cod",
      sameAsBilling: true,
    },
  });

  const SHIPPING_FIELDS: (keyof CheckoutInput)[] = [
    "firstName", "lastName", "email", "phone",
    "country", "city", "area", "postalCode", "address",
  ];

  const handleNextStep = async () => {
    if (currentStep === 0) {
      const valid = await trigger(SHIPPING_FIELDS);
      if (valid) setCurrentStep(1);
    } else if (currentStep === 1) {
      setCurrentStep(2);
    }
  };

  const onSubmit = useCallback(async (data: CheckoutInput) => {
    if (!user) return;
    setPlacingOrder(true);
    try {
      const subtotal = items.reduce((s, i) => s + i.totalPrice, 0);
      const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
      const tax = Math.round(discountedSubtotal * TAX_RATE * 100) / 100;
      const codSurcharge =
        data.paymentMethod === "cod" && discountedSubtotal < COD_SURCHARGE_THRESHOLD
          ? COD_SURCHARGE
          : 0;
      const total = discountedSubtotal + shippingCost + tax + codSurcharge;

      const order = await createOrder.mutateAsync({
        formData: data,
        shippingMethod: selectedShip?.id ?? SHIPPING_OPTIONS[0].id,
        items,
        totals: {
          subtotal,
          discount: productDiscount,
          couponCode: couponCode || undefined,
          couponDiscount,
          shippingCost,
          tax,
          total,
        },
        userId: user.id,
        customer: { id: user.id, displayName: user.displayName, email: user.email },
      });

      const estimatedDelivery = new Date(
        Date.now() + (selectedShip?.estimatedDays ?? 7) * 86400000
      ).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

      clearCart();
      navigate(ROUTES.ORDER_SUCCESS, {
        state: {
          orderId: order.orderNumber,
          estimatedDelivery,
          customer: {
            name:    `${data.firstName} ${data.lastName}`,
            email:   data.email,
            address: `${data.address}, ${data.city}, ${data.area} ${data.postalCode}, ${data.country}`,
          },
          paymentMethod: data.paymentMethod,
          items: items.map((i) => ({
            name:  i.product.name,
            image: i.product.thumbnailUrl,
            qty:   i.quantity,
            price: i.totalPrice,
          })),
          total,
        },
        replace: true,
      });
    } catch (error) {
      toast.error("Failed to place order", {
        description: error instanceof Error ? error.message : "Something went wrong while processing your order. Please try again.",
      });
    } finally {
      setPlacingOrder(false);
    }
  }, [clearCart, navigate, items, selectedShip, shippingCost, couponCode, couponDiscount, productDiscount, user, createOrder]);

  /* Redirect if cart is empty — checked after all hooks run (Rules of Hooks) */
  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground/40" />
        <h2 className="text-xl font-bold text-foreground">Your cart is empty</h2>
        <Button asChild><Link to={ROUTES.PRODUCTS}>Browse Products</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6">
        {/* Breadcrumb + logo */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Breadcrumb
            items={[{ label: "Cart", href: ROUTES.CART }, { label: "Checkout" }]}
          />
          <Link to={ROUTES.HOME} className="hidden items-center gap-2 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary shadow-glow">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-foreground">
              Tech<span className="text-primary">Nest</span>
            </span>
          </Link>
        </div>

        {/* Step indicator */}
        <div className="mb-8">
          <StepIndicator current={currentStep} />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">

            {/* ── Left — Form sections ── */}
            <div className="space-y-5">
              {/* ── Step 0: Shipping ── */}
              <motion.div
                animate={{ opacity: currentStep >= 0 ? 1 : 0.5 }}
                transition={{ duration: 0.2 }}
              >
                <Section icon={MapPin} title="Shipping Information">
                  <div className="grid gap-4">
                    {/* Name */}
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="First Name" htmlFor="firstName" error={errors.firstName?.message}>
                        <div className="relative">
                          <FieldIcon icon={User} />
                          <Input
                            id="firstName"
                            {...register("firstName")}
                            placeholder="Alex"
                            autoComplete="given-name"
                            disabled={currentStep > 0}
                            className={cn("pl-10", errors.firstName && "border-destructive")}
                          />
                        </div>
                      </Field>
                      <Field label="Last Name" htmlFor="lastName" error={errors.lastName?.message}>
                        <Input
                          id="lastName"
                          {...register("lastName")}
                          placeholder="Johnson"
                          autoComplete="family-name"
                          disabled={currentStep > 0}
                          className={errors.lastName ? "border-destructive" : ""}
                        />
                      </Field>
                    </div>

                    {/* Email + Phone */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Email" htmlFor="email" error={errors.email?.message}>
                        <div className="relative">
                          <FieldIcon icon={Mail} />
                          <Input
                            id="email"
                            {...register("email")}
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            disabled={currentStep > 0}
                            className={cn("pl-10", errors.email && "border-destructive")}
                          />
                        </div>
                      </Field>
                      <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
                        <div className="relative">
                          <FieldIcon icon={Phone} />
                          <Input
                            id="phone"
                            {...register("phone")}
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            autoComplete="tel"
                            disabled={currentStep > 0}
                            className={cn("pl-10", errors.phone && "border-destructive")}
                          />
                        </div>
                      </Field>
                    </div>

                    {/* Country */}
                    <Field label="Country" htmlFor="country" error={errors.country?.message}>
                      <div className="relative">
                        <FieldIcon icon={Globe} />
                        <Input
                          id="country"
                          {...register("country")}
                          placeholder="United States"
                          autoComplete="country-name"
                          disabled={currentStep > 0}
                          className={cn("pl-10", errors.country && "border-destructive")}
                        />
                      </div>
                    </Field>

                    {/* City + Area + Postal */}
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="City" htmlFor="city" error={errors.city?.message}>
                        <div className="relative">
                          <FieldIcon icon={Building} />
                          <Input
                            id="city"
                            {...register("city")}
                            placeholder="San Francisco"
                            autoComplete="address-level2"
                            disabled={currentStep > 0}
                            className={cn("pl-10", errors.city && "border-destructive")}
                          />
                        </div>
                      </Field>
                      <Field label="Area / State" htmlFor="area" error={errors.area?.message}>
                        <Input
                          id="area"
                          {...register("area")}
                          placeholder="CA"
                          autoComplete="address-level1"
                          disabled={currentStep > 0}
                          className={errors.area ? "border-destructive" : ""}
                        />
                      </Field>
                      <Field label="Postal Code" htmlFor="postalCode" error={errors.postalCode?.message}>
                        <div className="relative">
                          <FieldIcon icon={Hash} />
                          <Input
                            id="postalCode"
                            {...register("postalCode")}
                            placeholder="94102"
                            autoComplete="postal-code"
                            disabled={currentStep > 0}
                            className={cn("pl-10", errors.postalCode && "border-destructive")}
                          />
                        </div>
                      </Field>
                    </div>

                    {/* Full address */}
                    <Field label="Full Address" htmlFor="address" error={errors.address?.message}>
                      <div className="relative">
                        <FieldIcon icon={Home} />
                        <Input
                          id="address"
                          {...register("address")}
                          placeholder="123 Main Street, Apt 4B"
                          autoComplete="street-address"
                          disabled={currentStep > 0}
                          className={cn("pl-10", errors.address && "border-destructive")}
                        />
                      </div>
                    </Field>

                    {/* Notes */}
                    <Field label="Order Notes (optional)" htmlFor="notes" error={errors.notes?.message}>
                      <div className="relative">
                        <FileText className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                        <textarea
                          id="notes"
                          {...register("notes")}
                          placeholder="Special delivery instructions, gate code, etc."
                          rows={2}
                          disabled={currentStep > 0}
                          className="flex min-h-[72px] w-full resize-none rounded-xl border border-input bg-background px-3 py-2 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>
                    </Field>
                  </div>

                  {currentStep === 0 && (
                    <div className="mt-5">
                      <Button type="button" size="lg" className="w-full sm:w-auto" onClick={handleNextStep}>
                        Continue to Payment <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </Section>
              </motion.div>

              {/* ── Step 1: Payment ── */}
              {currentStep >= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <Section icon={CreditCard} title="Payment Method">
                    <PaymentSelector
                      value={paymentMethod}
                      onChange={(m) => {
                        setPaymentMethod(m);
                        setValue("paymentMethod", m);
                      }}
                    />

                    {currentStep === 1 && (
                      <div className="mt-5 flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCurrentStep(0)}
                        >
                          ← Back
                        </Button>
                        <Button
                          type="button"
                          size="lg"
                          className="flex-1 sm:flex-none"
                          onClick={handleNextStep}
                        >
                          Review Order <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </Section>
                </motion.div>
              )}

              {/* ── Step 2: Review + Place Order ── */}
              {currentStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <Section icon={ShoppingBag} title="Review & Place Order">
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Please review your order before confirming. By clicking{" "}
                        <strong className="text-foreground">"Place Order"</strong>, you agree to our{" "}
                        <Link to="#" className="text-primary hover:underline">Terms</Link>{" "}
                        and confirm all details are correct.
                      </p>

                      {/* Security */}
                      <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
                        <Lock className="h-4 w-4 shrink-0 text-primary" />
                        Your order is secured with 256-bit SSL encryption. Payment details are never stored.
                      </div>

                      <div className="flex gap-3 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCurrentStep(1)}
                          disabled={placingOrder}
                        >
                          ← Back
                        </Button>
                        <Button
                          type="submit"
                          size="lg"
                          disabled={placingOrder}
                          className="flex-1 gap-2"
                        >
                          {placingOrder ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Placing Order…</>
                          ) : (
                            <><Lock className="h-4 w-4" /> Place Order</>
                          )}
                        </Button>
                      </div>
                    </div>
                  </Section>
                </motion.div>
              )}
            </div>

            {/* ── Right — Sticky summary ── */}
            <div className="lg:sticky lg:top-20 lg:self-start">
              <CheckoutSummary shippingCost={shippingCost} paymentMethod={paymentMethod} />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
