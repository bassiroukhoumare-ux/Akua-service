import { Clock, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Logo } from "@/components/ui/logo";
import { SocialBrandBadge } from "@/components/ui/social-brand";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { SITE_NAME } from "@/config/site";
import { loadSettings } from "@/lib/catalog";
import { mapsDirectionsUrl, summarizeHours, telHref } from "@/lib/shop-settings";
import { contactLink } from "@/lib/whatsapp";

// Page d'attente affichée sur akuaservice.com tant que le site n'est pas ouvert (voir src/middleware.ts).
// L'adresse Vercel garde le site complet.
export const metadata: Metadata = {
  title: "Bientôt disponible",
  description: "La boutique en ligne AKUA.SERVICE arrive très bientôt. En attendant, notre équipe vous répond sur WhatsApp et par téléphone.",
};

export const revalidate = 60;

export default async function ComingSoonPage() {
  const s = await loadSettings();
  const phone = s.whatsapp.trim();
  const hours = summarizeHours(s.hours);
  const socials = s.socials.filter((x) => /^https?:\/\//.test(x.url));

  return (
    // data-coming-soon : masque l'en-tête, le pied de page et les éléments flottants du site (voir globals.css)
    <div data-coming-soon className="flex min-h-dvh flex-col bg-akua-white">
      <div className="container-akua flex flex-1 flex-col items-center justify-center py-12 text-center md:py-16">
        <div className="rise">
          <Logo priority className="h-14 md:h-16" />
        </div>

        <h1 className="rise mt-10 max-w-3xl text-[38px] leading-[1.02] font-extrabold tracking-[-0.04em] text-balance text-akua-ink [animation-delay:80ms] md:mt-12 md:text-[64px]">
          Notre site arrive <span className="text-akua-blue">très bientôt.</span>
        </h1>
        <p className="rise mt-5 max-w-xl text-[15.5px] leading-relaxed text-akua-gray-500 [animation-delay:160ms] md:text-[17px]">
          <span className="font-semibold text-akua-ink">{SITE_NAME}</span> prépare sa boutique en ligne : consoles, ordinateurs, tablettes, accessoires et
          équipements électroniques. En attendant, notre équipe vous répond directement, du choix du produit jusqu&apos;à la livraison.
        </p>

        {/* WhatsApp direct, puis l'appel au même numéro */}
        {phone && (
          <div className="rise mt-9 flex w-full max-w-[420px] flex-col gap-3 [animation-delay:240ms] sm:max-w-none sm:flex-row sm:justify-center">
            <a
              href={contactLink(phone)}
              target="_blank"
              rel="noopener"
              aria-label={`Écrire sur WhatsApp au ${phone}`}
              className="group/wa inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-akua-whatsapp px-8 text-[16px] font-bold text-akua-white shadow-[0_16px_32px_-14px_rgb(37_211_102/0.85)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_38px_-14px_rgb(37_211_102/0.95)]"
            >
              <WhatsAppIcon size={22} className="transition-transform duration-300 group-hover/wa:-rotate-12" /> Écrire sur WhatsApp
            </a>
            <a
              href={telHref(phone)}
              aria-label={`Appeler le ${phone}`}
              className="group/tel inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-akua-gray-200 bg-akua-white px-8 text-akua-ink transition-[border-color,color] duration-300 hover:border-akua-blue hover:text-akua-blue"
            >
              <Phone aria-hidden className="phone-ring size-5 text-akua-blue" strokeWidth={2} />
              <span className="font-num text-[17px] font-extrabold tracking-[0.01em] whitespace-nowrap tabular-nums">{phone}</span>
            </a>
          </div>
        )}

        {/* infos pratiques, posées sur la page avec des filets fins */}
        <div className="rise mt-14 grid w-full max-w-3xl divide-y divide-akua-gray-200 border-y border-akua-gray-200 text-left [animation-delay:320ms] md:mt-16 md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex items-start gap-3.5 py-6 md:pr-8">
            <MapPin aria-hidden className="mt-0.5 size-7 shrink-0 text-akua-blue" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold tracking-[0.12em] text-akua-gray-500 uppercase">Notre boutique</p>
              <p className="mt-1.5 text-[16px] leading-snug font-bold text-akua-ink">{s.address}</p>
              <a href={mapsDirectionsUrl(s.lat, s.lng)} target="_blank" rel="noopener" className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-akua-map px-4 text-[14px] font-semibold text-akua-white transition-colors hover:bg-akua-map-dark">
                <MapPin aria-hidden className="size-4" strokeWidth={2} />
                Voir l&apos;itinéraire
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3.5 py-6 md:pl-8">
            <Clock aria-hidden className="mt-0.5 size-7 shrink-0 text-akua-blue" strokeWidth={1.8} />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold tracking-[0.12em] text-akua-gray-500 uppercase">Horaires d&apos;ouverture</p>
              <ul className="mt-1.5 space-y-1">
                {hours.map((h) => (
                  <li key={h.days} className="flex items-baseline justify-between gap-3 text-[15.5px]">
                    <span className="font-bold text-akua-ink">{h.days}</span>
                    <span className={h.hours === "Fermé" ? "font-bold text-akua-red" : "font-num font-bold text-akua-ink tabular-nums"}>{h.hours}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {socials.length > 0 && (
          <ul className="rise mt-8 flex flex-wrap justify-center gap-2.5 [animation-delay:400ms]" aria-label="Réseaux sociaux">
            {socials.map(({ id, label, url, network }) => (
              <li key={id}>
                <a href={url} target="_blank" rel="noopener" aria-label={`${label} : ${SITE_NAME}`} title={label} className="block rounded-full transition-transform duration-300 hover:-translate-y-0.5">
                  <SocialBrandBadge network={network} className="size-10" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="px-4 pb-6 text-center text-[12.5px] leading-relaxed text-akua-gray-500">
        © {new Date().getFullYear()} {SITE_NAME}. Lomé&nbsp;–&nbsp;Togo.
      </p>
    </div>
  );
}
