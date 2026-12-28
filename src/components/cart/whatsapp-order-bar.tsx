"use client";

import { useEffect } from "react";
import { useShopSettings } from "@/components/shop-settings-provider";
import { useSitePath } from "@/lib/use-site-path";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { contactLink } from "@/lib/whatsapp";

/**
 * Logo WhatsApp officiel, fixe et toujours visible sur toutes les pages (téléphone et ordinateur) :
 * il ouvre directement la discussion avec la boutique, message prédéfini déjà écrit.
 * Sur téléphone, il se place juste au-dessus de la barre de navigation du bas.
 */
export function WhatsAppFab() {
  const s = useShopSettings();
  const path = useSitePath();
  // hauteur de la barre d'achat éventuelle (fiche produit, panier) : le bouton se place juste au-dessus
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>("[data-dock-bar]");
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty("--dock-bar-h", `${bar.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [path]);
  return (
    <a
      href={contactLink(s.whatsapp.trim())}
      target="_blank"
      rel="noopener"
      aria-label="Écrire sur WhatsApp"
      title="Écrire sur WhatsApp"
      className="wa-fab fixed right-4 bottom-[calc(66px+env(safe-area-inset-bottom)+14px)] z-40 block size-[56px] rounded-full shadow-[0_16px_32px_-12px_rgb(37_211_102/0.8)] transition-transform duration-300 hover:scale-110 active:scale-95 lg:right-6 lg:bottom-6 lg:size-[60px]"
    >
      <WhatsAppIcon size={60} variant="color" className="size-full" />
    </a>
  );
}
