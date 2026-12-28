"use client";

import { Heart } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/store/favorites";

// 8 éclats autour du cœur (angles réguliers, distances alternées)
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
  const d = i % 2 ? 17 : 24;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, big: i % 2 === 0 };
});

/**
 * Bouton « favori ». Au moment où l'on aime un produit : le cœur éclot en rouge, une onde rouge
 * se propage, des éclats jaillissent tout autour, puis le cœur bat deux fois (comme un battement).
 * Le cœur « Favoris » de l'en-tête bat aussi pour montrer où retrouver le produit.
 */
export function FavoriteButton({ productId, className }: { productId: string; className?: string }) {
  const hydrated = useHydrated();
  const active = useFavorites((s) => s.ids.includes(productId)) && hydrated;
  const toggle = useFavorites((s) => s.toggle);
  const reduce = useReducedMotion();
  // compteur d'animations : chaque nouveau « j'aime » rejoue l'effet
  const [burst, setBurst] = useState(0);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.82 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!active) {
          setBurst((n) => n + 1);
          window.dispatchEvent(new CustomEvent("akua:favori"));
        }
        toggle(productId);
      }}
      aria-pressed={active}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={cn("relative grid size-8 place-items-center rounded-[10px] bg-akua-white shadow-[0_2px_8px_-2px_rgb(11_16_32/0.15)] transition-colors", active && "shadow-[0_6px_16px_-6px_rgb(229_36_59/0.6)]", className)}
    >
      {/* onde rouge et éclats, rejoués à chaque « j'aime » */}
      <AnimatePresence>
        {burst > 0 && active && !reduce && (
          <motion.span key={burst} aria-hidden className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-akua-red"
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.1, opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.span
              className="absolute inset-0 rounded-full bg-akua-red/25"
              initial={{ scale: 0.4, opacity: 0.8 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            {SPARKS.map((p, i) => (
              <motion.span
                key={i}
                className={cn("absolute top-1/2 left-1/2 -mt-[2px] -ml-[2px] rounded-full", p.big ? "size-[5px] bg-akua-red" : "size-1 bg-[#ff8a9a]")}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                animate={{ x: p.x, y: p.y, scale: [0.4, 1.2, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.span
        key={`${active}-${burst}`}
        className="relative grid place-items-center"
        initial={active && burst > 0 && !reduce ? { scale: 0 } : { scale: 1 }}
        // éclosion puis deux battements
        animate={active && burst > 0 && !reduce ? { scale: [0, 1.4, 0.9, 1.22, 1, 1.12, 1] } : { scale: 1 }}
        transition={active && burst > 0 ? { duration: 1.05, times: [0, 0.22, 0.38, 0.55, 0.7, 0.85, 1], ease: "easeInOut" } : { duration: 0.2 }}
      >
        <Heart aria-hidden strokeWidth={2} className={cn("size-4 transition-colors duration-200", active ? "fill-akua-red text-akua-red" : "text-akua-gray-500")} />
      </motion.span>
    </motion.button>
  );
}
