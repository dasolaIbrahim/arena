import { useEffect, useState } from "react";
import { motion } from "@arena/tokens";

/**
 * Keeps a view mounted for its exit: `mounted` stays true for `ms` after `open` goes false, `closing` is true in between
 * (put a fadeOut class on it). Nothing leaves in one frame (docs/05). The global reduce-motion rule makes the fade instant.
 */
export function useExit(open: boolean, ms: number = motion.duration.feedback) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) { setMounted(true); return; }
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return { mounted: open || mounted, closing: !open && mounted };
}
