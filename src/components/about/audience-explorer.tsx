"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Briefcase, Check, Gamepad2, GraduationCap, House, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SwapArrow } from "@/components/ui/swap-arrow";
import { cn } from "@/lib/utils";

export interface AudienceImages {
  particuliers?: string;
  etudiants?: string;
  professionnels?: string;
  gaming?: string;
}

type Key = keyof AudienceImages;

/** Les publics accompagnés, avec les rayons du site qui les concernent. */
const AUDIENCES: { key: Key; icon: LucideIcon; t: string; d: string; items: string[]; href: string; cta: string }[] = [
  {
    key: "particuliers",
    icon: House,
    t: "Les particuliers",
    d: "Ordinateurs, tablettes, audio et objets connectés pour la maison.",
    items: ["Ordinateurs portables", "Tablettes", "Casques, enceintes et montres"],
    href: "/boutique",
    cta: "Voir la boutique",
  },
  {
    key: "etudiants",
    icon: GraduationCap,
    t: "Les étudiants",
    d: "Tablettes éducatives et ordinateurs pour étudier sereinement.",
    items: ["Tablettes éducatives", "Ordinateurs portables", "Claviers, souris et supports"],
    href: "/boutique/tablettes",
    cta: "Voir les tablettes",
  },
  {
    key: "professionnels",
    icon: Briefcase,
    t: "Les professionnels",
    d: "Tablettes professionnelles et équipements informatiques pour votre activité.",
    items: ["Tablettes professionnelles", "Équipements informatiques", "Accessoires informatiques"],
    href: "/boutique/ordinateurs-informatique",
    cta: "Voir l'informatique",
  },
  {
    key: "gaming",
    icon: Gamepad2,
    t: "Les passionnés de gaming",
    d: "Consoles, jeux vidéo, manettes et accessoires.",
    items: ["Consoles", "Jeux vidéo", "Manettes et volants"],
    href: "/boutique/consoles-jeux-video",
    cta: "Voir l'univers gaming",
  },
];

const AUTO = 5000;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * « Ceux que nous accompagnons » : à gauche (en haut sur téléphone) la liste des publics,
 * à droite un grand panneau qui présente le public choisi. Le panneau avance tout seul
 * tant qu'on n'a touché à rien ; un trait bleu montre le temps restant.
 */
export function AudienceExplorer({ images }: { images: AudienceImages }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const a = AUDIENCES[i];

  useEffect(() => {
    if (!auto || reduce) return;
    const id = window.setTimeout(() => setI((n) => (n + 1) % AUDIENCES.length), AUTO);
    return () => window.clearTimeout(id);
  }, [i, auto, reduce]);

  // téléphone : l'onglet actif glisse dans la vue (sans faire défiler la page)
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const tab = box?.children[i] as HTMLElement | undefined;
    if (!box || !tab || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [i, reduce]);

  const pick = (n: number) => {
    setAuto(false);
    setI(n);
  };

  return (
    <div className="grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch lg:gap-10">
      {/* liste des publics */}
      <div ref={list} role="tablist" aria-label="Ceux que nous accompagnons" className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-akua-gray-200 lg:px-0">
        {AUDIENCES.map((x, n) => {
          const on = n === i;
          return (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="public-panel"
              onClick={() => pick(n)}
              onMouseEnter={() => window.matchMedia("(hover: hover)").matches && pick(n)}
              className={cn(
                "group relative flex shrink-0 items-center gap-2.5 overflow-hidden rounded-[10px] border px-3.5 py-2.5 text-left transition-colors duration-300 lg:gap-4 lg:rounded-none lg:border-0 lg:px-1 lg:py-6",
                on ? "border-akua-ink bg-akua-ink text-akua-white lg:bg-transparent lg:text-akua-ink" : "border-akua-gray-200 bg-akua-white text-akua-ink lg:bg-transparent",
              )}
            >
              <x.icon
                aria-hidden
                className={cn("size-5 shrink-0 transition-[color,transform] duration-500 ease-akua lg:size-8", on ? "lg:scale-110 lg:text-akua-blue" : "lg:text-akua-gray-500 lg:group-hover:text-akua-ink")}
                strokeWidth={1.5}
              />
              <span className={cn("text-[13.5px] font-semibold whitespace-nowrap lg:text-[24px] lg:font-extrabold lg:tracking-[-0.03em] lg:whitespace-normal", on ? "" : "lg:text-akua-gray-500 lg:group-hover:text-akua-ink")}>{x.t}</span>
              {/* trait bleu sous l'élément actif : il se remplit pendant le défilement automatique */}
              <span aria-hidden className="absolute inset-x-0 bottom-0 hidden h-[2px] bg-akua-gray-200 lg:block" />
              {on && (
                <motion.span
                  key={`${i}-${auto}`}
                  aria-hidden
                  className="absolute bottom-0 left-0 hidden h-[2px] origin-left bg-akua-blue lg:block"
                  initial={{ width: auto && !reduce ? "0%" : "100%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: auto && !reduce ? AUTO / 1000 : 0.4, ease: auto ? "linear" : EASE }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* panneau du public choisi */}
      <div id="public-panel" role="tabpanel" aria-live="polite" className="relative min-h-[360px] overflow-hidden rounded-[12px] border border-akua-gray-200 bg-akua-page sm:min-h-[300px] lg:min-h-[420px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={a.key}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="grid h-full gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center md:p-8 lg:grid-cols-[minmax(0,1fr)_220px] lg:p-10"
          >
            <div className="order-2 sm:order-1">
              <h3 className="text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-akua-ink md:text-[32px]">{a.t}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-akua-gray-500 md:text-[16.5px]">{a.d}</p>
              <ul className="mt-5 grid gap-2.5">
                {a.items.map((it, n) => (
                  <motion.li
                    key={it}
                    className="flex items-center gap-2.5 text-[14.5px] font-semibold text-akua-ink md:text-[15.5px]"
                    initial={reduce ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.12 + n * 0.08 }}
                  >
                    <Check aria-hidden className="size-4 shrink-0 text-akua-blue" strokeWidth={2.6} />
                    {it}
                  </motion.li>
                ))}
              </ul>
              <Link
                href={a.href}
                className="group/go mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-akua-ink px-5 text-[14px] font-semibold text-akua-white transition-[background-color,transform] duration-300 ease-akua hover:-translate-y-0.5 hover:bg-akua-blue active:scale-[0.98]"
              >
                {a.cta} <SwapArrow />
              </Link>
            </div>
            {images[a.key] && (
              <motion.div
                className="relative order-1 mx-auto aspect-square w-[150px] sm:order-2 sm:w-full"
                initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 18 }}
              >
                <span aria-hidden className="absolute inset-[8%] rounded-full bg-akua-white ring-1 ring-akua-gray-200" />
                <Image src={images[a.key]!} alt="" fill sizes="240px" className="object-contain p-[18%]" />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
