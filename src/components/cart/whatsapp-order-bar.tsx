"use client";

import { useSitePath } from "@/lib/use-site-path";
import { useMoney } from "@/components/currency";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { WhatsAppContactButton } from "@/components/shop/whatsapp-contact-dialog";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { pluralize } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { selectCount, selectTotal, useCart } from "@/store/cart";
import { useUI } from "@/store/ui";

/**
 * Mobile : barre « Voir mon panier » au-dessus de la navigation basse.
 * - la page lui réserve sa place en bas (rien n'est caché en fin de page) ;
 * - elle s'efface quand on fait défiler vers le bas pour lire, et revient dès qu'on remonte ou qu'on s'arrête en bas.
 */
export function CartBar() {
  const money = useMoney();
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const total = useCart(selectTotal);
  const path = useSitePath();
  const toast = useUI((s) => s.toast);
  const hidden = path.startsWith("/produit/") || path === "/panier" || !!toast;
  const shown = hydrated && count > 0 && !hidden;
  const [reading, setReading] = useState(false);

  // place réservée en bas de page tant que la barre existe
  useEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.cartbar = "";
    else delete root.dataset.cartbar;
    return () => {
      delete root.dataset.cartbar;
    };
  }, [shown]);

  // vers le bas : la barre s'efface ; vers le haut, ou arrivé en bas de page : elle revient
  useEffect(() => {
    if (!shown) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      if (atEnd || y < 120) setReading(false);
      else if (Math.abs(y - last) > 6) setReading(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [shown]);

  useEffect(() => setReading(false), [path]);

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={reading ? { y: 90, opacity: 0 } : { y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className={cn("fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 lg:hidden", reading && "pointer-events-none")}
        >
          <Link href="/panier" className="mx-auto flex h-[50px] max-w-[520px] items-center gap-2.5 rounded-[12px] bg-akua-blue pr-1.5 pl-4 text-akua-white shadow-[0_14px_30px_-14px_rgb(31_91_255/0.75)]">
            <ShoppingBag aria-hidden className="size-[18px] shrink-0" strokeWidth={2} />
            <span className="text-[14px] font-semibold whitespace-nowrap">Voir mon panier</span>
            <span className="rounded-full bg-akua-white/20 px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap">{pluralize(count, "article")}</span>
            <span className="price ml-auto text-[15px] whitespace-nowrap">{money(total)}</span>
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-akua-white text-akua-blue">
              <ArrowRight aria-hidden className="size-[18px]" />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Desktop : logo WhatsApp officiel flottant, qui ouvre la fenêtre de contact. */
export function WhatsAppFab() {
  return (
    <WhatsAppContactButton
      aria-label="Écrire sur WhatsApp"
      className="fixed right-6 bottom-6 z-40 hidden size-14 rounded-full shadow-[0_16px_32px_-12px_rgb(37_211_102/0.8)] transition-transform duration-300 hover:scale-110 lg:block"
    >
      <WhatsAppIcon size={56} variant="color" />
    </WhatsAppContactButton>
  );
}
