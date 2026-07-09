import { useState, useEffect, useRef } from "react";

interface ScrollDirectionResult {
  scrollY: number;
  scrollDirection: "up" | "down" | null;
  isHidden: boolean;
}

const THRESHOLD = 60;    // px scrolled before hiding
const MIN_SCROLL = 10;   // minimum scroll to detect direction

export function useScrollDirection(): ScrollDirectionResult {
  const [scrollY, setScrollY] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down" | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;

      ticking.current = true;
      requestAnimationFrame(() => {
        const current = window.scrollY;
        const diff = current - lastScrollY.current;

        if (Math.abs(diff) >= MIN_SCROLL) {
          const direction = diff > 0 ? "down" : "up";
          setScrollDirection(direction);
          setIsHidden(direction === "down" && current > THRESHOLD);
          lastScrollY.current = current;
        }

        setScrollY(current);
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { scrollY, scrollDirection, isHidden };
}
