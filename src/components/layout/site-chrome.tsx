"use client";

import { useSitePath } from "@/lib/use-site-path";
import { AddedToast } from "@/components/cart/added-toast";
import { WhatsAppFab } from "@/components/cart/whatsapp-order-bar";
import { VisitTracker } from "@/components/analytics/visit-tracker";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { SiteHeader } from "@/components/layout/site-header";
import { SearchDialog } from "@/components/ui/search-dialog";
import { ADMIN_BASE, TEAM_BASE } from "@/config/admin-base";

/** En-tête, pied de page et éléments flottants du site public : absents de l'espace administrateur. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = useSitePath();
  if (path?.startsWith(ADMIN_BASE) || path?.startsWith(TEAM_BASE)) return <>{children}</>;
  // data-chrome : masqué par globals.css sur la page « bientôt disponible » (akuaservice.com avant l'ouverture)
  return (
    <>
      <div data-chrome className="contents">
        <a href="#contenu" className="sr-only z-[70] rounded-lg bg-akua-blue px-4 py-2 text-akua-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Aller au contenu
        </a>
        <SiteHeader />
      </div>
      {/* sans pied de page (toutes les pages sauf l'accueil) : marge du bas pour ne rien cacher sous la barre mobile */}
      <main id="contenu" className={path === "/" ? undefined : "pb-[calc(var(--mobile-dock)+env(safe-area-inset-bottom)+28px)] lg:pb-20"}>
        {children}
      </main>
      <div data-chrome className="contents">
        {/* pied de page uniquement sur l'accueil (demande de la boutique) : la page Contact regroupe toutes les infos */}
        {path === "/" && <Footer />}
        <MobileBottomNav />
        <MobileMenu />
        <WhatsAppFab />
        <AddedToast />
        <SearchDialog />
      </div>
      <VisitTracker />
    </>
  );
}
