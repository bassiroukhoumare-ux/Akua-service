"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CURRENCIES, type Currency, FALLBACK_XOF_PER_USD, formatMoney, type Rates } from "@/lib/currency";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

/** Devise choisie par le visiteur (gardée sur son appareil). */
export const useCurrency = create<{ currency: Currency; setCurrency: (c: Currency) => void }>()(
  persist((set) => ({ currency: "XOF", setCurrency: (currency) => set({ currency }) }), { name: "akua-devise" }),
);

const RatesCtx = createContext<Rates>({ xofPerUsd: FALLBACK_XOF_PER_USD, date: "", fallback: true });

export function RatesProvider({ value, children }: { value: Rates; children: React.ReactNode }) {
  return <RatesCtx.Provider value={value}>{children}</RatesCtx.Provider>;
}

export const useRates = () => useContext(RatesCtx);

/**
 * Formateur de prix dans la devise choisie. Avant le chargement complet de la page, on affiche
 * toujours les F CFA (même rendu côté serveur et navigateur).
 */
export function useMoney() {
  const hydrated = useHydrated();
  const currency = useCurrency((s) => s.currency);
  const rates = useRates();
  const cur: Currency = hydrated ? currency : "XOF";
  return (amountXof: number) => formatMoney(amountXof, cur, rates);
}

/** Prix affiché (utilisable dans les pages rendues par le serveur). */
export function Money({ amount, className }: { amount: number; className?: string }) {
  const money = useMoney();
  const hydrated = useHydrated();
  const currency = useCurrency((s) => s.currency);
  // changement de devise : le montant se remplace avec un léger fondu montant
  return (
    <span key={hydrated ? currency : "XOF"} className={cn("money-swap", className)}>
      {money(amount)}
    </span>
  );
}

const SYMBOL: Record<Currency, string> = { XOF: "F", EUR: "€", USD: "$" };

/**
 * Sélecteur de devise en liste déroulante (même composant sur ordinateur et téléphone) :
 * un bouton arrondi montre la devise choisie ; au clic, la liste s'ouvre et une pastille bleue
 * glisse d'une devise à l'autre. Le choix convertit aussitôt tous les prix du site.
 */
export function CurrencySwitch({ className, size = "md", full, align = "right" }: { className?: string; size?: "sm" | "md"; full?: boolean; align?: "left" | "right" }) {
  const hydrated = useHydrated();
  const { currency, setCurrency } = useCurrency();
  const cur = hydrated ? currency : "XOF";
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<Currency | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = CURRENCIES.find((c) => c.id === cur)!;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (c: Currency) => {
    setCurrency(c);
    // petite pause : on voit la pastille arriver sur la devise choisie avant la fermeture
    window.setTimeout(() => setOpen(false), 260);
  };
  const lit = hover ?? cur;

  return (
    <div ref={root} className={cn("relative", full ? "w-full" : "inline-block", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Devise des prix : ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "group flex items-center gap-2 rounded-full border bg-akua-white font-bold text-akua-ink transition-[border-color,box-shadow] duration-300",
          open ? "border-akua-blue shadow-[0_0_0_4px_rgb(31_91_255/0.12)]" : "border-akua-gray-200 hover:border-akua-blue",
          size === "sm" ? "h-9 pr-2.5 pl-1.5 text-[13px]" : "h-12 pr-4 pl-2 text-[14.5px]",
          full && "w-full",
        )}
      >
        <span className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-akua-blue text-akua-white", size === "sm" ? "size-6 text-[12px]" : "size-8 text-[15px]")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={cur} initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
              {SYMBOL[cur]}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className={cn("relative overflow-hidden", size === "sm" && !full && "max-[359px]:hidden")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={cur} className="block whitespace-nowrap" initial={{ y: "110%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-110%", opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}>
              {full ? current.label : current.id === "XOF" ? "FCFA" : current.id}
            </motion.span>
          </AnimatePresence>
        </span>
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-akua-gray-500 transition-transform duration-300", open && "rotate-180 text-akua-blue", full && "ml-auto")} strokeWidth={2.2} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={id}
            role="listbox"
            aria-label="Devise d'affichage des prix"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseLeave={() => setHover(null)}
            className={cn(
              "absolute top-[calc(100%+8px)] z-[70] grid gap-1 rounded-[20px] border border-akua-gray-200 bg-akua-white p-1.5 shadow-[0_24px_50px_-22px_rgb(11_16_32/0.45)]",
              full ? "inset-x-0" : "w-[220px]",
              !full && (align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"),
            )}
          >
            {CURRENCIES.map((c) => {
              const on = cur === c.id;
              return (
                <li key={c.id} role="option" aria-selected={on}>
                  <button
                    type="button"
                    onClick={() => choose(c.id)}
                    onMouseEnter={() => setHover(c.id)}
                    className={cn("relative flex h-12 w-full items-center gap-3 rounded-full pr-4 pl-1.5 text-left transition-colors duration-200", lit === c.id ? "text-akua-white" : "text-akua-ink")}
                  >
                    {/* pastille qui glisse d'une devise à l'autre (survol puis choix) */}
                    {lit === c.id && <motion.span layoutId={`${id}-pill`} transition={{ type: "spring", stiffness: 480, damping: 36 }} className="absolute inset-0 rounded-full bg-akua-blue" />}
                    <span className={cn("relative grid size-9 shrink-0 place-items-center rounded-full text-[15px] font-extrabold transition-colors", lit === c.id ? "bg-akua-white/20" : "bg-akua-blue-100 text-akua-blue")}>{SYMBOL[c.id]}</span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block text-[14.5px] leading-tight font-bold">{c.label}</span>
                      <span className={cn("block text-[11.5px] font-medium transition-colors", lit === c.id ? "text-akua-white/75" : "text-akua-gray-500")}>{c.id === "XOF" ? "FCFA · paiement" : "à titre indicatif"}</span>
                    </span>
                    {on && <Check aria-hidden className="relative size-4 shrink-0" strokeWidth={3} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
