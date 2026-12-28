import { ArrowUpRight, Clock, ExternalLink, MapPin, MessageCircleMore, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqSection } from "@/components/home/sections";
import { OpenStatus } from "@/components/shop/open-status";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { SocialBrandBadge } from "@/components/ui/social-brand";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { loadSettings } from "@/lib/catalog";
import { contactLink } from "@/lib/whatsapp";
import { mapsDirectionsUrl, mapsEmbedUrl, summarizeHours, telHref } from "@/lib/shop-settings";
import { btn } from "@/lib/btn";

export const metadata: Metadata = { title: "Contact", description: "Contactez AKUA.SERVICE sur WhatsApp ou par téléphone : notre équipe vous répond rapidement." };

const card = "rounded-[12px] border border-akua-gray-200 bg-akua-white";

export default async function ContactPage() {
  const s = await loadSettings();
  const MAPS_EMBED_URL = mapsEmbedUrl(s.lat, s.lng);
  const MAPS_DIRECTIONS_URL = mapsDirectionsUrl(s.lat, s.lng);
  const OPENING_SCHEDULE = summarizeHours(s.hours);
  const phone = s.whatsapp.trim();
  const socials = s.socials.filter((x) => /^https?:\/\//.test(x.url));
  const org = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE_NAME,
    url: SITE_URL,
    sameAs: s.socials.filter((x) => x.url).map((x) => x.url),
    openingHours: s.hours.filter((h) => h.open).map((h) => `${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][h.day]} ${h.from}-${h.to}`),
    telephone: telHref(phone).slice(4),
    address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Lomé", addressCountry: "TG" },
    hasMap: s.mapsLink,
    geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng },
  };

  return (
    <div className="pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />

      {/* 1. Écrivez-nous */}
      <section className="container-akua pt-5 md:pt-8">
        {/* directement sur le fond blanc, sans bloc coloré */}
        <div className="relative border-b border-akua-gray-200 pt-2 pb-9 md:pb-12">
          <div className="relative grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
            <div>
              <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-[12.5px] text-akua-gray-500">
                <Link href="/" className="hover:text-akua-ink">
                  Accueil
                </Link>
                <span aria-hidden>›</span>
                <span className="font-medium text-akua-ink">Contact</span>
              </nav>
              <MessageCircleMore aria-hidden className="mt-6 size-10 text-akua-ink transition-[color,transform] duration-500 ease-akua hover:-translate-y-0.5 hover:text-akua-blue md:size-11" strokeWidth={1.4} />
              <h1 className="mt-4 max-w-2xl text-[32px] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance md:text-[48px]">
                Une question&nbsp;? Notre équipe vous répond <span className="text-akua-blue">sur WhatsApp et par appel.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-akua-gray-500">Un conseil pour choisir un ordinateur, une tablette ou une console, une disponibilité, une commande : écrivez-nous sur WhatsApp ou appelez-nous, nous vous répondons rapidement.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              {/* WhatsApp direct, puis l'appel au même numéro */}
              <a href={contactLink(phone)} target="_blank" rel="noopener" aria-label={`Écrire sur WhatsApp au ${phone}`} className={btn({ variant: "whatsapp", size: "lg", className: "h-14 w-full px-7 text-[15.5px] sm:w-auto lg:w-full" })}>
                <WhatsAppIcon size={20} /> Écrire sur WhatsApp
              </a>
              <a href={telHref(phone)} aria-label={`Appeler le ${phone}`} className={btn({ variant: "outline", size: "lg", className: "h-14 w-full bg-akua-white px-7 font-num text-[16.5px] font-extrabold tabular-nums sm:w-auto lg:w-full" })}>
                <Phone aria-hidden className="size-[18px] text-akua-blue" /> {phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Horaires */}
      <section aria-labelledby="horaires" className="container-akua pt-8 md:pt-10">
        <div className={`${card} grid gap-6 p-6 md:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-12`}>
          <div>
            <div className="flex items-center justify-between gap-3 lg:justify-start">
              <Clock aria-hidden className="size-9 text-akua-ink" strokeWidth={1.4} />
              <OpenStatus />
            </div>
            <h2 id="horaires" className="mt-5 text-[24px] leading-tight font-extrabold tracking-[-0.03em] md:text-[30px]">
              Horaires d&apos;ouverture
            </h2>
            <p className="mt-2 text-[14px] text-akua-gray-500">Sur WhatsApp, écrivez-nous à tout moment : nous vous répondons dans les meilleurs délais.</p>
          </div>
          <ul className="grid content-start gap-x-8 sm:grid-cols-2">
            {OPENING_SCHEDULE.map((o) => (
              <li key={o.days} className="flex items-center justify-between gap-4 border-b border-akua-gray-200 py-3.5">
                <span className="text-[15px] font-semibold">{o.days}</span>
                <span className={o.hours === "Fermé" ? "text-[15px] font-semibold text-akua-red" : "text-[15px] font-bold text-akua-blue tabular-nums"}>{o.hours}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 bis. Réseaux sociaux (TikTok, Facebook, Instagram…) réglés dans l'admin */}
      {socials.length > 0 && (
        <section aria-labelledby="reseaux" className="container-akua pt-4 md:pt-5">
          <div className={`${card} flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-8`}>
            <div>
              <h2 id="reseaux" className="text-[24px] leading-tight font-extrabold tracking-[-0.03em] md:text-[30px]">
                Suivez-nous <span className="text-akua-blue">sur les réseaux</span>
              </h2>
              <p className="mt-2 text-[14px] text-akua-gray-500">Arrivages, promotions et vidéos des produits, en avant-première.</p>
            </div>
            <ul className="flex flex-wrap gap-2.5">
              {socials.map((x) => (
                <li key={x.id}>
                  <a href={x.url} target="_blank" rel="noopener" className="group flex h-14 items-center gap-3 rounded-full border border-akua-gray-200 bg-akua-white py-1.5 pr-5 pl-1.5 text-[15px] font-bold transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-akua-blue">
                    <SocialBrandBadge network={x.network} className="size-11" />
                    {x.label}
                    <ArrowUpRight aria-hidden className="size-4 text-akua-gray-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-akua-blue" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 3. Carte */}
      <section aria-labelledby="carte-titre" id="carte" className="container-akua scroll-mt-28 md:scroll-mt-36 pt-4 md:pt-5">
        <div className={`${card} overflow-hidden`}>
          <iframe
            src={MAPS_EMBED_URL}
            title="Carte de la boutique AKUA.SERVICE à Lomé"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="block h-[300px] w-full border-0 bg-akua-page sm:h-[380px] lg:h-[440px]"
          />
          <div className="flex flex-col gap-4 border-t border-akua-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
            <div className="flex min-w-0 items-center gap-3.5">
              <MapPin aria-hidden className="size-8 shrink-0 fill-akua-map/10 text-akua-map" strokeWidth={1.7} />
              <div className="min-w-0">
                <h2 id="carte-titre" className="text-[16px] font-bold">
                  {SITE_NAME}
                </h2>
                <p className="text-[13.5px] text-akua-gray-500">{s.address} · retrait des commandes sur rendez-vous</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener" className={btn({ variant: "map", size: "md", className: "flex-1 sm:flex-none" })}>
                <MapPin aria-hidden className="size-[18px]" /> Suivre l&apos;itinéraire
              </a>
              <a href={s.mapsLink} target="_blank" rel="noopener" aria-label="Ouvrir dans Google Maps" title="Ouvrir dans Google Maps" className={btn({ variant: "outline", size: "icon" })}>
                <ExternalLink aria-hidden className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Questions fréquentes */}
      <FaqSection />

      {/* 6. Pages utiles (le pied de page n'est plus affiché que sur l'accueil) */}
      <nav aria-label="Informations" className="container-akua pt-10 md:pt-14">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 border-t border-akua-gray-200 pt-6 text-[13.5px] font-medium text-akua-gray-500">
          {[
            ["À propos", "/a-propos"],
            ["Livraison", "/livraison"],
            ["Conditions générales de vente", "/conditions-generales-de-vente"],
            ["Politique de confidentialité", "/politique-de-confidentialite"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="transition-colors hover:text-akua-blue">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
