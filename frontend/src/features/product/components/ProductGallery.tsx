import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, ZoomIn, X,
  Maximize2, Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

/* ── Fullscreen lightbox ── */
function FullscreenViewer({
  images,
  startIndex,
  onClose,
  productName,
}: {
  images: ProductImage[];
  startIndex: number;
  onClose: () => void;
  productName: string;
}) {
  const [current, setCurrent] = useState(startIndex);

  const prev = useCallback(
    () => setCurrent((i) => (i - 1 + images.length) % images.length),
    [images.length]
  );
  const next = useCallback(
    () => setCurrent((i) => (i + 1) % images.length),
    [images.length]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, prev, next]);

  /* Prevent body scroll while the lightbox is open */
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-modal flex items-center justify-center bg-black/95"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
        aria-label="Close fullscreen"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Counter */}
      <div className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
        {current + 1} / {images.length}
      </div>

      {/* Main image */}
      <motion.div
        key={current}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative flex h-full w-full items-center justify-center px-16"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[current]?.url}
          alt={images[current]?.alt ?? productName}
          className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          draggable={false}
        />
      </motion.div>

      {/* Nav arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/25 transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/25 transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={cn(
                "h-12 w-12 overflow-hidden rounded-xl border-2 bg-white/10 transition-all",
                i === current ? "border-white scale-105" : "border-white/30 hover:border-white/60"
              )}
            >
              <img src={img.url} alt={img.alt} className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

/* ── Zoom lens component ── */
function ZoomLens({ src, alt }: { src: string; alt: string }) {
  const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
  const [showLens, setShowLens] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLensPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-zoom-in"
      onMouseEnter={() => setShowLens(true)}
      onMouseLeave={() => setShowLens(false)}
      onMouseMove={handleMouseMove}
    >
      {/* Base image */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain p-6 transition-transform duration-300 select-none"
        draggable={false}
        loading="eager"
      />

      {/* Zoom overlay */}
      <AnimatePresence>
        {showLens && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          >
            <div
              className="absolute inset-0 rounded-2xl"
              style={{
                backgroundImage: `url(${src})`,
                backgroundSize: "350%",
                backgroundPosition: `${lensPos.x}% ${lensPos.y}%`,
                backgroundRepeat: "no-repeat",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const thumbnailsRef = useRef<HTMLDivElement>(null);

  const currentImage = images[selectedIndex];
  const hasManyImages = images.length > 1;

  const handlePrev = useCallback(() => {
    setSelectedIndex((i) => (i - 1 + images.length) % images.length);
    setImgLoaded(false);
  }, [images.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((i) => (i + 1) % images.length);
    setImgLoaded(false);
  }, [images.length]);

  const handleThumbClick = (i: number) => {
    setSelectedIndex(i);
    setImgLoaded(false);
    // Scroll thumbnail into view
    const container = thumbnailsRef.current;
    const thumb = container?.children[i] as HTMLElement;
    if (thumb && container) {
      const offset = thumb.offsetLeft - container.offsetWidth / 2 + thumb.offsetWidth / 2;
      container.scrollTo({ left: offset, behavior: "smooth" });
    }
  };

  /* Keyboard navigation */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (fullscreenOpen) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handlePrev, handleNext, fullscreenOpen]);

  if (!currentImage) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-3xl bg-muted">
        <ImageIcon className="h-12 w-12 text-muted-foreground/40" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* ── Main image ── */}
      <div
        className={cn(
          "group relative aspect-square w-full overflow-hidden rounded-3xl border border-border bg-secondary/30 shadow-card",
          isZooming ? "cursor-zoom-in" : "cursor-default"
        )}
      >
        {/* Skeleton */}
        {!imgLoaded && <div className="absolute inset-0 skeleton rounded-3xl" />}

        {/* Zoom lens (desktop) */}
        <div
          className="hidden h-full w-full lg:block"
          onMouseEnter={() => setIsZooming(true)}
          onMouseLeave={() => setIsZooming(false)}
        >
          <ZoomLens src={currentImage.url} alt={currentImage.alt || productName} />
        </div>

        {/* Mobile image (no zoom) */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={currentImage.id}
            src={currentImage.url}
            alt={currentImage.alt || productName}
            onLoad={() => setImgLoaded(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: imgLoaded ? 1 : 0 }}
            className="absolute inset-0 h-full w-full object-contain p-6 lg:hidden"
            loading="eager"
            draggable={false}
          />
        </AnimatePresence>

        {/* Top-right controls */}
        <div className="absolute right-3 top-3 z-10 flex gap-1.5">
          <button
            onClick={() => setFullscreenOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-all hover:bg-background hover:text-foreground"
            aria-label="View fullscreen"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* Image counter badge */}
        {hasManyImages && (
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm shadow-sm">
            <ZoomIn className="h-3 w-3" />
            {selectedIndex + 1} / {images.length}
          </div>
        )}

        {/* Prev / Next (show on hover) */}
        {hasManyImages && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm opacity-0 transition-all group-hover:opacity-100 hover:bg-background hover:text-foreground"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm opacity-0 transition-all group-hover:opacity-100 hover:bg-background hover:text-foreground"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* ── Thumbnails ── */}
      {hasManyImages && (
        <div
          ref={thumbnailsRef}
          className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5"
          role="listbox"
          aria-label="Product images"
        >
          {images.map((img, i) => (
            <motion.button
              key={img.id}
              role="option"
              aria-selected={i === selectedIndex}
              onClick={() => handleThumbClick(i)}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-secondary/30 transition-all duration-200",
                i === selectedIndex
                  ? "border-primary shadow-glow-sm scale-105"
                  : "border-transparent hover:border-primary/40"
              )}
            >
              <img
                src={img.url}
                alt={img.alt}
                className="h-full w-full object-contain p-1.5"
                loading="lazy"
              />
              {i === selectedIndex && (
                <div className="absolute inset-0 rounded-[10px] ring-1 ring-primary/50" />
              )}
            </motion.button>
          ))}
        </div>
      )}

      {/* ── Fullscreen ── */}
      <AnimatePresence>
        {fullscreenOpen && (
          <FullscreenViewer
            images={images}
            startIndex={selectedIndex}
            onClose={() => setFullscreenOpen(false)}
            productName={productName}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
