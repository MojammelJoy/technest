import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Star, ThumbsUp, ShieldCheck, Filter } from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import StarRating from "@/components/shared/StarRating";
import { useProductReviews } from "@/hooks/useProducts";
import type { Review } from "@/types";

interface ReviewSectionProps {
  productId: string;
  rating: number;
  reviewCount: number;
}

const REVIEWS_PER_PAGE = 4;

export default function ReviewSection({ productId, rating, reviewCount }: ReviewSectionProps) {
  const [sort, setSort] = useState<"newest" | "oldest" | "highest" | "lowest" | "helpful">("helpful");
  const [filterStar, setFilterStar] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: reviews = [], isLoading } = useProductReviews(productId);

  /* Rating breakdown */
  const breakdown = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => Math.round(r.rating) === star).length;
      const total = reviews.length;
      return { star, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 };
    });
  }, [reviews]);

  /* Filtered + sorted reviews */
  const filteredReviews = useMemo(() => {
    let result = [...reviews];
    if (filterStar !== null) result = result.filter((r) => Math.round(r.rating) === filterStar);
    result.sort((a, b) => {
      switch (sort) {
        case "newest":  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "highest": return b.rating - a.rating;
        case "lowest":  return a.rating - b.rating;
        case "helpful": return (b.helpfulCount ?? 0) - (a.helpfulCount ?? 0);
        default: return 0;
      }
    });
    return result;
  }, [reviews, filterStar, sort]);

  const visibleReviews = filteredReviews.slice(0, page * REVIEWS_PER_PAGE);
  const hasMore = visibleReviews.length < filteredReviews.length;

  return (
    <section id="reviews" className="scroll-mt-20">
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* ── Rating summary ── */}
        <div className="flex flex-col gap-5">
          {/* Overall score */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-secondary/20 p-6 text-center">
            <span className="text-6xl font-black text-foreground">{rating.toFixed(1)}</span>
            <StarRating rating={rating} size="lg" />
            <p className="text-sm text-muted-foreground">
              Based on {reviewCount.toLocaleString()} reviews
            </p>
          </div>

          {/* Star breakdown */}
          <div className="space-y-2.5">
            {breakdown.map(({ star, count, percent }) => (
              <button
                key={star}
                onClick={() => setFilterStar(filterStar === star ? null : star)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-accent",
                  filterStar === star && "bg-primary/10"
                )}
              >
                <div className="flex w-6 shrink-0 items-center justify-center">
                  <span className="text-xs font-semibold text-muted-foreground">{star}</span>
                </div>
                <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" />
                <Progress
                  value={percent}
                  className="h-2 flex-1"
                  indicatorClassName={filterStar === star ? "bg-primary" : "bg-amber-400"}
                />
                <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                  {count}
                </span>
              </button>
            ))}
          </div>

          {filterStar !== null && (
            <button
              onClick={() => setFilterStar(null)}
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Show all reviews
            </button>
          )}
        </div>

        {/* ── Reviews list ── */}
        <div className="flex flex-col gap-4">
          {/* Controls */}
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {filteredReviews.length} {filterStar ? `${filterStar}-star ` : ""}review{filteredReviews.length !== 1 ? "s" : ""}
            </p>
            <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <Filter className="mr-1.5 h-3.5 w-3.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="helpful">Most Helpful</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="highest">Highest Rated</SelectItem>
                <SelectItem value="lowest">Lowest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="space-y-4">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-border p-5 space-y-3">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-xl bg-muted" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-muted" />
                      <div className="h-3 w-16 rounded bg-muted" />
                    </div>
                  </div>
                  <div className="h-4 w-48 rounded bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-full rounded bg-muted" />
                    <div className="h-3 w-3/4 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No reviews */}
          {!isLoading && filteredReviews.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/20 py-12 text-center">
              <Star className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-medium text-foreground">No reviews yet</p>
              <p className="text-xs text-muted-foreground">Be the first to review this product</p>
            </div>
          )}

          {/* Review cards */}
          <div className="space-y-4">
            {visibleReviews.map((review, i) => (
              <ReviewCard key={review.id} review={review} index={i} />
            ))}
          </div>

          {/* Load more */}
          {hasMore && (
            <Button
              variant="outline"
              onClick={() => setPage((p) => p + 1)}
              className="w-full"
            >
              Show more reviews ({filteredReviews.length - visibleReviews.length} remaining)
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewCard({ review, index }: { review: Review; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [markedHelpful, setMarkedHelpful] = useState(false);
  const isLong = review.body.length > 300;
  const displayBody = isLong && !expanded ? `${review.body.slice(0, 280)}…` : review.body;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), type: "spring", stiffness: 260, damping: 24 }}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {review.user.avatar ? (
            <img
              src={review.user.avatar}
              alt={review.user.displayName}
              className="h-10 w-10 rounded-xl object-cover bg-muted"
              loading="lazy"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
              {review.user.displayName[0]}
            </div>
          )}
          <div>
            <p className="font-semibold text-foreground">{review.user.displayName}</p>
            <p className="text-xs text-muted-foreground">
              {formatRelativeTime(review.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <StarRating rating={review.rating} size="sm" />
          {review.isVerifiedPurchase && (
            <span className="flex items-center gap-1 text-[10px] font-semibold text-success">
              <ShieldCheck className="h-3 w-3" /> Verified Purchase
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      {review.title && (
        <h4 className="font-semibold text-foreground">{review.title}</h4>
      )}

      {/* Body */}
      <p className="text-sm leading-relaxed text-muted-foreground">
        {displayBody}
      </p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {/* Helpful */}
      <div className="flex items-center gap-2 border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">Helpful?</span>
        <button
          onClick={() => setMarkedHelpful((v) => !v)}
          aria-pressed={markedHelpful}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
            markedHelpful
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
          )}
        >
          <ThumbsUp className={cn("h-3 w-3", markedHelpful && "fill-current")} />
          Yes ({review.helpfulCount + (markedHelpful ? 1 : 0)})
        </button>
      </div>
    </motion.article>
  );
}
