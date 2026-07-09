import { useCartStore } from "@/store/cartStore";
import { useSEO } from "@/hooks/useSEO";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import SavedForLater from "@/features/cart/components/SavedForLater";
import EmptyState from "@/components/shared/EmptyState";

export default function SavedItemsPage() {
  useSEO({ title: "Saved Items", noIndex: true });
  const savedItems = useCartStore((s) => s.savedItems);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Saved Items"
        subtitle={`${savedItems.length} item${savedItems.length !== 1 ? "s" : ""} saved for later from your cart`}
      />

      {savedItems.length === 0 ? (
        <EmptyState
          preset="cart"
          title="No saved items"
          description="Items you save for later from your cart will show up here."
        />
      ) : (
        <SavedForLater />
      )}
    </div>
  );
}
