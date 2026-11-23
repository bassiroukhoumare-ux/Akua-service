"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { RotatingHint } from "./rotating-hint";

/**
 * Barre de recherche de l'en-tête (ouvre la fenêtre de recherche) :
 * fond gris très clair, loupe à gauche, exemples qui défilent ; au survol ou au toucher,
 * le fond passe au blanc, le contour au bleu et la loupe pivote. Sans ombre portée.
 */
export function SearchTrigger({ onOpen, size }: { onOpen: () => void; size: "desktop" | "mobile" }) {
  const desktop = size === "desktop";
  return (
    <div
      className={cn(
        "group/search relative flex w-full min-w-0 items-stretch rounded-[12px] border border-akua-gray-200 bg-akua-page transition-[background-color,border-color,box-shadow] duration-300 ease-akua hover:border-akua-blue hover:bg-akua-white hover:shadow-[0_0_0_4px_rgb(31_91_255/0.1)] has-[button:active]:border-akua-blue has-[button:active]:bg-akua-white",
        desktop ? "h-12" : "h-11",
      )}
    >
      <button type="button" onClick={onOpen} aria-label="Rechercher un produit ou une marque" className="flex min-w-0 flex-1 items-center gap-2.5 pl-3.5 text-left text-[14px] text-akua-gray-500 md:pl-4">
        <Search
          aria-hidden
          className="size-[18px] shrink-0 text-akua-blue transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/search:-rotate-12 group-hover/search:scale-115 group-active/search:scale-90"
          strokeWidth={2.3}
        />
        <RotatingHint />
        {desktop && <kbd className="mr-2 ml-auto hidden shrink-0 rounded-md border border-akua-gray-200 bg-akua-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-akua-gray-500 xl:inline">⌘K</kbd>}
      </button>
      {desktop && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Rechercher"
          className="group/go relative isolate m-1 flex shrink-0 items-center gap-2 overflow-hidden rounded-[9px] bg-akua-blue px-3.5 text-[13.5px] font-semibold text-akua-white transition-colors duration-300 hover:bg-akua-ink lg:px-4"
        >
          {/* reflet qui traverse le bouton */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3 -translate-x-full -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.3),transparent)] transition-transform duration-[900ms] ease-akua group-hover/search:translate-x-[400%]" />
          <Search aria-hidden className="size-4 transition-transform duration-300 group-hover/go:scale-110" strokeWidth={2.4} />
          <span className="hidden lg:inline">Rechercher</span>
        </button>
      )}
    </div>
  );
}
