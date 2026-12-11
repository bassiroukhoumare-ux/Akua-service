"use client";

import { ArrowUpRight, Clock, Globe2, MapPin, MessagesSquare, Phone, Warehouse } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/ui/logo";
import { useCatalog } from "@/components/catalog-provider";
import { useShopSettings } from "@/components/shop-settings-provider";
import { SocialBrandBadge } from "@/components/ui/social-brand";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { contactLink } from "@/lib/whatsapp";
import { mapsDirectionsUrl, shopNumbers, summarizeHours, telHref } from "@/lib/shop-settings";

const ORDER = [
  { label: "Toute la boutique", href: "/boutique" },
  { label: "Promotions", href: "/boutique/promos" },
  { label: "Packs prêts à l'emploi", href: "/packs" },
  { label: "Mon panier", href: "/panier" },
  { label: "Mes favoris", href: "/favoris" },
];

const PRO = [
  { label: "Vente en gros", href: "/vente-en-gros" },
  { label: "Demander un devis", href: "/vente-en-gros" },
  { label: "À propos", href: "/a-propos" },
  { label: "Contact", href: "/contact" },
  { label: "Livraison", href: "/livraison" },
];

const LEGAL = [
  { label: "Conditions générales de vente", href: "/conditions-generales-de-vente" },
  { label: "Politique de confidentialité", href: "/politique-de-confidentialite" },
];

const cardCls = "glow-card flex min-w-0 flex-col rounded-[12px] border border-akua-gray-200 bg-akua-white p-5 md:p-6";
const cardTitle = "flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-akua-gray-500 uppercase";

function LinkCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] font-extrabold tracking-[0.08em] text-akua-ink uppercase">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="group inline-flex items-center gap-1 text-[14px] text-akua-gray-500 transition-colors hover:text-akua-ink">
              {l.label}
              <ArrowUpRight aria-hidden className="size-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const s = useShopSettings();
  const { categories } = useCatalog();
  const hours = summarizeHours(s.hours);
  const numbers = shopNumbers(s);
  const waDigits = s.whatsapp.replace(/\D/g, "");
  // bande « Une question avant de commander ? » : les numéros et WhatsApp vibrent à l'arrivée sur la bande, puis toutes les 6 s tant qu'elle reste visible
  const bandRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bandRef.current;
    if (!el) return;
    let timer: number | undefined;
    const ring = () => {
      el.dataset.ring = "off";
      void el.offsetWidth; // relance l'animation
      el.dataset.ring = "on";
    };
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearInterval(timer);
        if (e.isIntersecting) {
          ring();
          timer = window.setInterval(ring, 6000);
        } else el.dataset.ring = "off";
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);
  const socials = s.socials.filter((x) => /^https?:\/\//.test(x.url));
  const universes = categories.filter((c) => c.slug !== "promos").map((c) => ({ label: c.name, href: `/boutique/${c.slug}` }));

  return (
    <footer className="mt-12 bg-akua-white pb-[calc(var(--mobile-dock)+env(safe-area-inset-bottom))] md:mt-16 lg:pb-0">
      {/* 0. Bande bleue : une question, nos numéros (appel direct) et WhatsApp */}
      <div ref={bandRef} className="bg-akua-blue">
        <div className="container-akua flex flex-col items-stretch gap-5 py-6 lg:flex-row lg:items-center lg:justify-between md:py-7">
          <div className="flex items-center gap-4 text-akua-white">
            <MessagesSquare aria-hidden className="hidden size-10 shrink-0 sm:block" strokeWidth={1.4} />
            <div>
              <p className="font-num text-[17px] leading-tight font-extrabold tracking-[-0.01em] uppercase md:text-[20px]">Une question avant de commander&nbsp;?</p>
              <p className="mt-1 text-[13.5px] text-akua-white/85">Appelez-nous ou écrivez-nous sur WhatsApp : on vous répond vite.</p>
            </div>
          </div>
          {/* les numéros de la boutique (appel direct), puis WhatsApp sur la hauteur des deux numéros sur mobile */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 sm:flex sm:flex-wrap lg:justify-end">
            <ul className="flex flex-col gap-2.5 sm:flex-row" aria-label="Nos numéros">
              {numbers.map((n, i) => (
                <li key={n}>
                  <a
                    href={telHref(n)}
                    aria-label={`Appeler le ${n}`}
                    style={{ "--d": `${i * 140}ms` } as React.CSSProperties}
                    className="buzz group/tel inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-akua-white px-5 text-akua-ink transition-shadow hover:shadow-[0_0_0_4px_rgb(255_255_255/0.25),0_14px_30px_-12px_rgb(7_8_12/0.6)]"
                  >
                    <Phone aria-hidden className="buzz-icon size-[18px] text-akua-blue transition-transform duration-300 group-hover/tel:-rotate-12" strokeWidth={2} />
                    <span className="font-num text-[17px] font-extrabold tracking-[0.01em] whitespace-nowrap tabular-nums">{n}</span>
                  </a>
                </li>
              ))}
            </ul>
            {waDigits.length >= 8 && (
              <a
                href={contactLink(s.whatsapp)}
                target="_blank"
                rel="noopener"
                aria-label={`Écrire sur WhatsApp au ${s.whatsapp}`}
                title="Écrire sur WhatsApp"
                style={{ "--d": `${numbers.length * 140}ms` } as React.CSSProperties}
                className="buzz grid w-14 place-items-center rounded-full bg-akua-white transition-transform duration-300 hover:-translate-y-0.5 sm:size-12"
              >
                <span className="buzz-icon grid">
                  <WhatsAppIcon size={24} variant="color" />
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 1. Infos pratiques : adresse bien visible + itinéraire, horaires d'ouverture lisibles */}
      <div className="container-akua grid gap-3 pt-8 md:grid-cols-2 md:pt-12">
        <div className={cardCls}>
          <p className={cardTitle}>Notre entreprise</p>
          <div className="mt-4 flex items-start gap-3">
            <MapPin aria-hidden className="mt-0.5 size-9 shrink-0 fill-akua-blue/10 text-akua-blue md:size-10" strokeWidth={1.9} />
            <div className="min-w-0">
              <p className="text-[18px] leading-snug font-extrabold tracking-[-0.01em] text-akua-ink md:text-[20px]">{s.address}</p>
              <p className="mt-1 text-[13.5px] text-akua-gray-500">Retrait des commandes sur rendez-vous.</p>
            </div>
          </div>
          {/* guidage Google Maps jusqu'aux coordonnées GPS réglées dans l'admin (Paramètres) */}
          <a
            href={mapsDirectionsUrl(s.lat, s.lng)}
            target="_blank"
            rel="noopener"
            className="group/go mt-6 inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-akua-blue px-6 text-[16px] font-bold text-akua-white shadow-[0_14px_30px_-14px_rgb(31_91_255/0.75)] transition-colors duration-300 hover:bg-akua-ink"
          >
            <MapPin aria-hidden className="size-[22px] fill-akua-white/25 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/go:-translate-y-1" strokeWidth={2} />
            Voir l&apos;itinéraire
          </a>
        </div>

        <div className={cardCls}>
          <p className={cardTitle}>
            <Clock aria-hidden className="size-4 text-akua-blue" strokeWidth={2} /> Horaires d&apos;ouverture
          </p>
          <ul className="mt-2 divide-y divide-akua-gray-200">
            {hours.map((h) => (
              <li key={h.days} className="flex items-baseline justify-between gap-3 py-3.5 last:pb-0">
                <span className="text-[16.5px] font-bold text-akua-ink md:text-[17.5px]">{h.days}</span>
                <span className={h.hours === "Fermé" ? "text-[16.5px] font-extrabold text-akua-red md:text-[17.5px]" : "font-num text-[17px] font-extrabold text-akua-ink tabular-nums md:text-[18.5px]"}>
                  {h.hours}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 2. Marque et liens */}
      <div className="container-akua grid gap-10 pt-8 pb-10 md:pt-14 lg:grid-cols-[1.3fr_2fr] lg:gap-16">
        <div>
          <Logo className="h-14" />
          {/* présentation fournie par AKUA.SERVICE : slogan en évidence, description, puis l'offre gros / détail */}
          <p className="mt-5 text-[19px] leading-tight font-extrabold tracking-[-0.02em] text-akua-ink md:text-[21px]">{s.tagline}.</p>
          <p className="mt-3 max-w-md text-[14.5px] leading-[1.7] text-akua-gray-500">
            <span className="font-semibold text-akua-ink">AKUA.SERVICE</span> vous propose une large gamme de consoles de jeux vidéo, d&apos;ordinateurs, de tablettes, d&apos;accessoires
            informatiques et d&apos;équipements électroniques, répondant aux besoins des particuliers et des professionnels.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-[15.5px] font-bold text-akua-blue md:text-[16.5px]">
            <Warehouse aria-hidden className="size-[18px] shrink-0" strokeWidth={1.8} /> Vente en gros et au détail.
          </p>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Réseaux sociaux">
              {socials.map(({ id, label, url, network }) => (
                <li key={id}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${label} : AKUA.SERVICE`}
                    title={label}
                    className="block rounded-full transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <SocialBrandBadge network={network} className="size-10" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <LinkCol title="Nos univers" links={universes} />
          </div>
          <LinkCol title="Commander" links={ORDER} />
          <LinkCol title="Professionnels" links={PRO} />
        </div>
      </div>

      {/* 3. Livraison */}
      <div className="border-t border-akua-gray-200">
        <div className="container-akua flex flex-col gap-1.5 py-5 sm:flex-row sm:items-center sm:gap-3">
          <p className="flex items-center gap-2 text-[13.5px] font-semibold text-akua-ink">
            <Globe2 aria-hidden className="size-[18px] text-akua-blue" strokeWidth={1.8} /> Livraison et expédition possibles
          </p>
          <p className="text-[13px] text-akua-gray-500">Indiquez-nous votre pays : nous confirmons l&apos;envoi, les frais et le délai sur WhatsApp.</p>
        </div>
      </div>

      {/* 4. Mentions */}
      <div className="border-t border-akua-gray-200">
        <div className="container-akua flex flex-col items-center justify-between gap-2 py-5 text-center text-[12.5px] text-akua-gray-500 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} AKUA.SERVICE. Tous droits réservés.</p>
          <nav aria-label="Informations légales">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-akua-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
