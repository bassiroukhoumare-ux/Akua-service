"use client";

import { useEffect, useState } from "react";

/** Compteur qui augmente à chaque produit ajouté aux favoris (le cœur de l'en-tête bat à son tour). */
export function useFavPulse() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const on = () => setN((x) => x + 1);
    window.addEventListener("akua:favori", on);
    return () => window.removeEventListener("akua:favori", on);
  }, []);
  return n;
}

/** Battement du cœur « Favoris » : léger retard pour suivre l'éclosion du cœur du produit. */
export const favPulse = {
  animate: { scale: [1, 1.35, 0.92, 1.2, 1] },
  transition: { duration: 0.9, delay: 0.25, times: [0, 0.25, 0.45, 0.65, 1], ease: "easeInOut" as const },
};
