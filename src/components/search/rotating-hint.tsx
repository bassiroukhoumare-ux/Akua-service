"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Exemples proposés dans la barre de recherche, qui défilent l'un après l'autre. */
const HINTS = ["PS5", "MacBook", "iPad", "Casque", "Manette", "Routeur"];

/** « Rechercher « PS5 » » : l'exemple change toutes les 2,6 s en glissant vers le haut. */
export function RotatingHint({ prefix = "Rechercher" }: { prefix?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % HINTS.length), 2600);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <span className="flex min-w-0 items-center gap-1 overflow-hidden whitespace-nowrap">
      <span className="shrink-0">{prefix}</span>
      <span className="relative inline-flex h-[1.4em] min-w-0 items-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={HINTS[i]}
            className="truncate font-semibold text-akua-ink"
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-110%", opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            « {HINTS[i]} »
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
