"use client";

import { useSitePath } from "@/lib/use-site-path";
import { BadgePercent, ChevronRight, Clock, MapPin, MessageCircleMore, Phone, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { OpenStatus } from "@/components/shop/open-status";
import { CurrencySwitch } from "@/components/currency";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/ui/logo";
import { useShopSettings } from "@/components/shop-settings-provider";
import { SocialBrandBadge } from "@/components/ui/social-brand";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { mapsDirectionsUrl, summarizeHours, telHref } from "@/lib/shop-settings";
import { contactLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { useUI } from "@/store/ui";

// demande de la boutique : le menu ne garde que « Promotions » et « Contact »
const LINKS = [
  { label: "Promotions", href: "/boutique/promos", icon: BadgePercent },
  { label: "Contact", href: "/contact", icon: MessageCircleMore },
];

const heading = "text-[11.5px] font-bold tracking-[0.12em] text-akua-gray-500 uppercase";

/**
 * Menu latéral mobile (onglet « Menu » de la barre du bas) :
 * devise des prix, Promotions, Contact, puis la rubrique Contact elle-même
 * (adresse et itinéraire, téléphone et WhatsApp, horaires, réseaux sociaux).
 */
export function MobileMenu() {
  const s = useShopSettings();
  const hours = summarizeHours(s.hours);
  const phone = s.whatsapp.trim();
  const socials = s.socials.filter((x) => /^https?:\/\//.test(x.url));
  const open = useUI((st) => st.menuOpen);
  const setOpen = useUI((st) => st.setMenuOpen);
  const path = useSitePath();
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [path, setOpen]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-[88vw] max-w-[380px] gap-0 border-0 bg-akua-white p-0 [&>button]:hidden">
        <SheetTitle className="sr-only">Menu</SheetTitle>

        <div className="flex items-center justify-between border-b border-akua-gray-200 px-5 py-3">
          <Logo className="h-10" />
          <button type="button" onClick={close} aria-label="Fermer le menu" className="grid size-10 place-items-center rounded-full border border-akua-gray-200 transition-colors active:bg-akua-page">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-8">
          {/* les deux rubriques du menu */}
          <nav aria-label="Menu">
            {LINKS.map(({ label, href, icon: Icon }) => {
              const on = path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  aria-current={on ? "page" : undefined}
                  className={cn("group flex items-center gap-3.5 border-b border-akua-gray-200 py-4 text-[17px] font-bold tracking-[-0.01em] transition-colors", on ? "text-akua-blue" : "text-akua-ink active:text-akua-blue")}
                >
                  <Icon aria-hidden className="size-6 shrink-0 text-akua-blue transition-transform duration-300 group-active:-translate-y-0.5" strokeWidth={1.6} />
                  {label}
                  <ChevronRight aria-hidden className="ml-auto size-5 text-akua-gray-500 transition-transform group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </nav>

          {/* convertisseur : devise d'affichage des prix */}
          <div className="mt-7">
            <p className={heading}>Afficher les prix en</p>
            <CurrencySwitch full className="mt-3" />
            <p className="mt-2 text-[11.5px] leading-snug text-akua-gray-500">Euro et dollar à titre indicatif : le paiement se fait en F CFA.</p>
          </div>

          {/* rubrique Contact : infos de la boutique, horaires, réseaux */}
          <div className="mt-8">
            <p className={heading}>Nous joindre</p>

            {phone && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href={contactLink(phone)} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full bg-akua-whatsapp text-[14px] font-bold text-akua-white">
                  <WhatsAppIcon size={19} /> WhatsApp
                </a>
                <a href={telHref(phone)} className="flex h-12 items-center justify-center gap-2 rounded-full border border-akua-gray-200 text-[14px] font-bold text-akua-ink active:border-akua-blue">
                  <Phone aria-hidden className="size-[18px] text-akua-blue" strokeWidth={2} /> Appeler
                </a>
              </div>
            )}
            {phone && <p className="font-num mt-2.5 text-center text-[17px] font-extrabold tabular-nums">{phone}</p>}

            <div className="mt-6 flex items-start gap-3">
              <MapPin aria-hidden className="mt-0.5 size-6 shrink-0 fill-akua-map/10 text-akua-map" strokeWidth={1.8} />
              <div className="min-w-0">
                <p className="text-[15px] leading-snug font-bold">{s.address}</p>
                <p className="mt-0.5 text-[12.5px] text-akua-gray-500">Retrait des commandes sur rendez-vous.</p>
                <a href={mapsDirectionsUrl(s.lat, s.lng)} target="_blank" rel="noopener" className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-akua-map px-4 text-[13.5px] font-bold text-akua-white">
                  <MapPin aria-hidden className="size-4" strokeWidth={2} /> Voir l&apos;itinéraire
                </a>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <Clock aria-hidden className="mt-0.5 size-6 shrink-0 text-akua-blue" strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                  <p className="text-[15px] font-bold whitespace-nowrap">Horaires d&apos;ouverture</p>
                  <OpenStatus />
                </div>
                {hours.map((h) => (
                  <p key={h.days} className="mt-1.5 flex justify-between gap-3 text-[13.5px]">
                    <span className="text-akua-gray-500">{h.days}</span>
                    <span className={cn("font-semibold tabular-nums", /ferm/i.test(h.hours) && "text-akua-red")}>{h.hours}</span>
                  </p>
                ))}
              </div>
            </div>

            {socials.length > 0 && (
              <div className="mt-7 border-t border-akua-gray-200 pt-5">
                <p className={heading}>Suivez-nous</p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {socials.map((x) => (
                    <a key={x.id} href={x.url} target="_blank" rel="noopener" aria-label={x.label} title={x.label} className="block rounded-full transition-transform active:scale-95">
                      <SocialBrandBadge network={x.network} className="size-11" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <Link href="/contact" onClick={close} className="mt-7 flex h-12 items-center justify-center gap-2 rounded-full bg-akua-ink text-[14.5px] font-semibold text-akua-white active:bg-akua-blue">
              Toutes nos coordonnées <ChevronRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
