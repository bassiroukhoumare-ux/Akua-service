"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEW = { once: true, margin: "-80px" } as const;

/** Mot-clé souligné en bleu : le trait se dessine quand la phrase arrive à l'écran. */
function Mark({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className="bg-[linear-gradient(var(--akua-blue),var(--akua-blue))] bg-[position:0_100%] bg-no-repeat pb-0.5 font-semibold text-akua-ink"
      initial={{ backgroundSize: reduce ? "100% 2px" : "0% 2px" }}
      whileInView={{ backgroundSize: "100% 2px" }}
      viewport={VIEW}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.span>
  );
}

/** « Notre mission » : le titre, puis la phrase de mission en grand, ses trois mots-clés soulignés au défilement. */
export function MissionSection({ header }: { header: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div>
      {header}
      <motion.p
        className="mx-auto mt-6 max-w-[980px] text-center text-[19px] leading-[1.6] font-medium tracking-[-0.01em] text-akua-gray-500 md:mx-0 md:mt-8 md:text-left md:text-[28px] md:leading-[1.5]"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEW}
        transition={{ duration: 0.6, ease: EASE }}
      >
        Notre mission est de rendre la technologie <span className="text-akua-ink">accessible à tous</span> en proposant des <Mark delay={0.35}>produits de qualité</Mark>, des{" "}
        <Mark delay={0.6}>prix compétitifs</Mark> et un <Mark delay={0.85}>service client attentif</Mark>.
      </motion.p>
    </div>
  );
}
