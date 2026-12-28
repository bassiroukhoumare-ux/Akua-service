"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Store } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { btn } from "@/lib/btn";
import { mixByCategory } from "@/lib/mix";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/catalog";

// ordinateur : 4 lignes de 4 ; téléphone : les 8 premiers (4 lignes de 2)
const COUNT = 16;
const MOBILE = 8;

/**
 * Aperçu de la boutique sous la promotion exclusive : un onglet par univers (« Tout » mélange les univers),
 * 8 produits (2 par ligne sur téléphone, 4 sur ordinateur), puis « Voir tous les produits ».
 * Les produits déjà montrés dans la promotion exclusive ne sont pas répétés.
 */
export function ShopShowcase({ categories, products, exclude = [] }: { categories: Category[]; products: Product[]; exclude?: string[] }) {
  const cats = useMemo(() => {
    const visible = products.filter((p) => p.published !== false);
    return categories.filter((c) => c.slug !== "promos" && visible.some((p) => p.categoryId === c.id));
  }, [categories, products]);
  const [tab, setTab] = useState<string>("tout");

  const list = useMemo(() => {
    const pool = products.filter((p) => p.published !== false && !exclude.includes(p.id));
    // disponibles d'abord, les produits en rupture à la fin
    const ordered = [...pool].sort((a, b) => Number(a.stockStatus === "rupture") - Number(b.stockStatus === "rupture"));
    if (tab === "tout") return mixByCategory(ordered, cats.map((c) => c.id)).slice(0, COUNT);
    return ordered.filter((p) => p.categoryId === tab).slice(0, COUNT);
  }, [products, exclude, tab, cats]);

  const current = cats.find((c) => c.id === tab);
  if (!list.length && tab === "tout") return null;

  return (
    <section aria-labelledby="boutique-titre" className="container-akua pt-16 md:pt-24">
      <Reveal>
        <div className="mx-auto max-w-[820px] text-center">
          <p className="group inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.16em] text-akua-blue uppercase md:text-[13px]">
            <Store aria-hidden className="size-[18px] transition-transform duration-500 ease-akua group-hover:-translate-y-0.5" strokeWidth={2} /> La boutique
          </p>
          <h2 id="boutique-titre" className="mt-3 text-[30px] leading-[1.05] font-extrabold tracking-[-0.04em] text-balance text-akua-ink md:text-[48px]">
            Nos <span className="text-akua-blue">produits</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[600px] text-[15px] leading-relaxed text-akua-gray-500 md:text-[16.5px]">Une sélection de chaque rayon, testée et garantie. Choisissez un univers pour voir ses produits.</p>
        </div>

        {/* onglets des univers : glissent au doigt sur téléphone, centrés sur ordinateur */}
        <div role="tablist" aria-label="Univers" className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mt-9 md:flex-wrap md:justify-center md:px-0">
          {[{ id: "tout", name: "Tout" }, ...cats].map((c) => {
            const on = tab === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(c.id)}
                className={cn(
                  "relative h-11 shrink-0 rounded-full px-5 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300",
                  on ? "text-akua-white" : "border border-akua-gray-200 bg-akua-white text-akua-ink hover:border-akua-blue hover:text-akua-blue",
                )}
              >
                {on && <motion.span layoutId="univers-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-akua-ink" />}
                <span className="relative">{c.name}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="focus-grid mt-7 grid grid-cols-2 gap-3 md:mt-9 md:gap-5 lg:grid-cols-4"
        >
          {list.map((p, i) => (
            <div key={p.id} className={cn("min-w-0", i >= MOBILE && "max-lg:hidden")}>
              <ProductCard product={p} />
            </div>
          ))}
          {/* nombre impair : une case « voir la suite » complète la ligne au lieu de laisser un trou */}
          {(Math.min(list.length, MOBILE) % 2 === 1 || list.length % 4 !== 0) && (
            <Link
              href={current ? `/boutique/${current.slug}` : "/boutique"}
              className={cn(Math.min(list.length, MOBILE) % 2 === 0 && "max-lg:hidden", list.length % 4 === 0 && "lg:hidden", "group flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-[12px] border border-dashed border-akua-gray-200 p-5 text-center transition-colors duration-300 hover:border-akua-blue hover:bg-akua-blue-100/40")}
            >
              <ArrowUpRight aria-hidden className="size-9 text-akua-blue transition-transform duration-500 ease-akua group-hover:translate-x-1 group-hover:-translate-y-1" strokeWidth={1.6} />
              <span className="text-[15px] leading-snug font-bold text-akua-ink md:text-[17px]">{current ? <>Tout l&apos;univers {current.name}</> : "Toute la boutique"}</span>
              <span className="text-[13px] text-akua-gray-500">Voir tous les produits</span>
            </Link>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex flex-col items-center gap-4 md:mt-10">
        {current && (
          <Link href={`/boutique/${current.slug}`} className="group inline-flex items-center gap-1.5 text-[14.5px] font-bold text-akua-blue">
            Tout l&apos;univers {current.name}
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
        <Link href="/boutique" className={btn({ variant: "primary", size: "lg", className: "group/go h-14 px-9 text-[16px]" })}>
          Voir tous les produits <ArrowRight aria-hidden className="size-[18px] transition-transform duration-300 group-hover/go:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
