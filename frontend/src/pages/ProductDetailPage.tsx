import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ChevronRight, AlertTriangle } from "lucide-react";
import { useProduct } from "@/hooks/useProducts";
import { useRecentlyViewedStore } from "@/hooks/useRecentlyViewed";
import { useSEO } from "@/hooks/useSEO";
import ProductGallery   from "@/features/product/components/ProductGallery";
import ProductInfo      from "@/features/product/components/ProductInfo";
import ProductActions   from "@/features/product/components/ProductActions";
import ProductTabs, { type TabId } from "@/features/product/components/ProductTabs";
import RelatedProducts  from "@/features/product/components/RelatedProducts";
import RecentlyViewed   from "@/features/product/components/RecentlyViewed";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import type { Product } from "@/types";

/* ── Skeleton while loading ── */
function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <div className="mb-6 h-4 w-64 animate-pulse rounded bg-muted" />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-3">
          <div className="aspect-square w-full animate-pulse rounded-3xl bg-muted" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-16 w-16 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-8 w-full animate-pulse rounded bg-muted" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="h-10 w-36 animate-pulse rounded bg-muted" />
          <div className="h-px bg-border" />
          <div className="space-y-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-4 w-full animate-pulse rounded bg-muted" />
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-32 animate-pulse rounded-xl bg-muted" />
            <div className="h-12 flex-1 animate-pulse rounded-2xl bg-muted" />
          </div>
          <div className="h-12 w-full animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

/* ── Error state ── */
function ProductNotFound({ slug }: { slug: string }) {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-destructive/10">
        <AlertTriangle className="h-10 w-10 text-destructive" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-foreground">Product Not Found</h2>
        <p className="mt-2 text-muted-foreground">
          We couldn't find a product matching "<strong>{slug}</strong>".
          It may have been removed or the URL may be incorrect.
        </p>
      </div>
      <div className="flex gap-3">
        <Button onClick={() => navigate(-1)} variant="outline">Go Back</Button>
        <Button asChild>
          <Link to={ROUTES.PRODUCTS}>Browse Products</Link>
        </Button>
      </div>
    </div>
  );
}

/* ── Breadcrumb ── */
function ProductBreadcrumb({ product }: { product: Product }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground"
    >
      <Link
        to={ROUTES.HOME}
        className="flex items-center gap-1 hover:text-foreground transition-colors"
      >
        <Home className="h-3 w-3" /> Home
      </Link>
      <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
      <Link
        to={ROUTES.PRODUCTS}
        className="hover:text-foreground transition-colors"
      >
        Products
      </Link>
      <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
      <Link
        to={ROUTES.CATEGORY_DETAIL(product.category.slug)}
        className="hover:text-foreground transition-colors"
      >
        {product.category.name}
      </Link>
      <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
      <span className="max-w-[200px] truncate font-medium text-foreground">
        {product.name}
      </span>
    </nav>
  );
}

/* ══════════════════════════════════════════
   ProductDetailPage — main component
══════════════════════════════════════════ */
export default function ProductDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>("description");

  const { data: product, isLoading, error } = useProduct(slug);
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.addProduct);

  useSEO({
    title: product?.name,
    description: product?.shortDescription,
    image: product?.thumbnailUrl,
    type: "product",
  });

  /* Auto-set default variant on load */
  useEffect(() => {
    if (!product) return;
    const defaultIdx = product.variants.findIndex((v) => v.isDefault);
    setSelectedVariantIndex(defaultIdx >= 0 ? defaultIdx : 0);
  }, [product]);

  /* Track recently viewed */
  useEffect(() => {
    if (!product) return;
    // Cast to ProductSummary shape (subset of Product)
    addRecentlyViewed({
      id:             product.id,
      name:           product.name,
      slug:           product.slug,
      sku:            product.sku,
      categoryId:     product.categoryId,
      brandId:        product.brandId,
      price:          product.price,
      compareAtPrice: product.compareAtPrice,
      discountPercent: product.discountPercent,
      thumbnailUrl:   product.thumbnailUrl,
      images:         product.images,
      category:       product.category,
      brand:          product.brand,
      stock:          product.stock,
      isLowStock:     product.isLowStock,
      status:         product.status,
      isNew:          product.isNew,
      isFeatured:     product.isFeatured,
      isBestseller:   product.isBestseller,
      isOnSale:       product.isOnSale,
      rating:         product.rating,
      reviewCount:    product.reviewCount,
    });
  }, [product, addRecentlyViewed]);

  /* Loading */
  if (isLoading) return <ProductDetailSkeleton />;

  /* Error */
  if (error || !product) return <ProductNotFound slug={slug} />;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <ProductBreadcrumb product={product} />

        {/* ── Main product grid ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="grid gap-8 lg:grid-cols-2 lg:gap-12"
        >
          {/* Left — Gallery */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <ProductGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          {/* Right — Info + Actions */}
          <div className="flex flex-col gap-6">
            <ProductInfo
              product={product}
              selectedVariantIndex={selectedVariantIndex}
              onViewReviews={() => setActiveTab("reviews")}
            />
            <div className="h-px bg-border" />
            <ProductActions
              product={product}
              selectedVariantIndex={selectedVariantIndex}
              onVariantChange={setSelectedVariantIndex}
            />
          </div>
        </motion.div>

        {/* ── Tabbed content ── */}
        <ProductTabs
          product={product}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* ── Related Products ── */}
        <RelatedProducts
          productId={product.id}
          categoryName={product.category.name}
        />

        {/* ── Recently Viewed ── */}
        <RecentlyViewed currentProductId={product.id} />
      </div>
    </div>
  );
}
