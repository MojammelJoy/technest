import { Suspense } from "react";
import { useSEO } from "@/hooks/useSEO";
import HeroSection from "@/features/home/components/HeroSection";
import FeaturedCategories from "@/features/home/components/FeaturedCategories";
import FlashSale from "@/features/home/components/FlashSale";
import FeaturedProducts from "@/features/home/components/FeaturedProducts";
import PromoBanner from "@/features/home/components/PromoBanner";
import BestSellers from "@/features/home/components/BestSellers";
import NewArrivals from "@/features/home/components/NewArrivals";
import TopBrands from "@/features/home/components/TopBrands";
import WhyChooseUs from "@/features/home/components/WhyChooseUs";
import CustomerTestimonials from "@/features/home/components/CustomerTestimonials";
import NewsletterSection from "@/components/shared/NewsletterSection";
import FooterCTA from "@/features/home/components/FooterCTA";
import { ProductGridSkeleton } from "@/components/shared/Skeleton";

/* ── Lightweight fallback used during lazy loads ── */
function SectionFallback() {
  return (
    <section className="py-14 lg:py-20">
      <div className="container mx-auto">
        <div className="mb-8 space-y-3">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-8 w-64 rounded" />
        </div>
        <ProductGridSkeleton count={4} />
      </div>
    </section>
  );
}

export default function HomePage() {
  useSEO();

  return (
    <main>
      {/* 1 — Hero (above the fold — not lazy) */}
      <HeroSection />

      {/* 2 — Featured Categories */}
      <Suspense fallback={<SectionFallback />}>
        <FeaturedCategories />
      </Suspense>

      {/* 3 — Flash Sale */}
      <Suspense fallback={<SectionFallback />}>
        <FlashSale />
      </Suspense>

      {/* 4 — Featured Products */}
      <Suspense fallback={<SectionFallback />}>
        <FeaturedProducts />
      </Suspense>

      {/* 5 — Promo Banners */}
      <Suspense fallback={<div className="py-14" />}>
        <PromoBanner />
      </Suspense>

      {/* 6 — Best Sellers */}
      <Suspense fallback={<SectionFallback />}>
        <BestSellers />
      </Suspense>

      {/* 7 — New Arrivals */}
      <Suspense fallback={<SectionFallback />}>
        <NewArrivals />
      </Suspense>

      {/* 8 — Top Brands */}
      <Suspense fallback={<SectionFallback />}>
        <TopBrands />
      </Suspense>

      {/* 9 — Why Choose Us */}
      <Suspense fallback={<SectionFallback />}>
        <WhyChooseUs />
      </Suspense>

      {/* 10 — Customer Testimonials */}
      <Suspense fallback={<SectionFallback />}>
        <CustomerTestimonials />
      </Suspense>

      {/* 11 — Newsletter */}
      <NewsletterSection variant="default" />

      {/* 12 — Footer CTA */}
      <FooterCTA />
    </main>
  );
}
