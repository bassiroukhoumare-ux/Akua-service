import { Clock, Globe2, MapPin, MessageCircleMore, Navigation, ShieldCheck, Sparkle, Store, Truck, Users, Warehouse } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AudienceExplorer } from "@/components/about/audience-explorer";
import { MissionSection } from "@/components/about/mission-section";
import { OpenStatus } from "@/components/shop/open-status";
import { Reveal } from "@/components/ui/reveal";
import { SwapArrow } from "@/components/ui/swap-arrow";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { categoryImages } from "@/data/category-media";
import { btn } from "@/lib/btn";
import { getCategories, loadSettings } from "@/lib/catalog";
import { mapsDirectionsUrl, summarizeHours } from "@/lib/shop-settings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "AKUA.SERVICE, basée à Lomé au Togo : consoles de jeux vidéo, ordinateurs, tablettes éducatives et professionnelles, accessoires informatiques et électroniques. Bien plus qu'une boutique, votre partenaire technologique.",
};

const card = "rounded-[12px] border border-akua-gray-200 bg-akua-white";

/** Repères clés, sous la présentation (ce qui n'est pas repris plus bas dans la page). */
const FACTS = [
  { icon: Warehouse, t: "Gros et détail", d: "Des commandes à l'unité ou en volume." },
  { icon: MessageCircleMore, t: "Commande sur WhatsApp", d: "Simple, rapide et confirmée par notre équipe." },
  { icon: ShieldCheck, t: "Testés et garantis", d: "Chaque appareil est vérifié avant la vente." },
  { icon: Users, t: "Particuliers et pros", d: "Une offre adaptée à chaque besoin." },
];

/** Livraison et retrait (conditions reprises des conditions générales de vente). */
const DELIVERY = [
  { icon: Truck, t: "Partout au Togo", d: "Livraison à Lomé et dans les autres villes du pays." },
  { icon: Globe2, t: "Dans la sous-région", d: "Expédition vers les pays voisins, selon la destination." },
  { icon: MessageCircleMore, t: "Frais et délai confirmés", d: "Convenus avec vous sur WhatsApp, avant tout paiement." },
  { icon: Store, t: "Retrait en boutique", d: "À Lomé, sur rendez-vous, du lundi au samedi." },
];


/** Titre de section : grand titre (le nom de la partie), phrase d'accroche en bleu, puis explication. Centré sur téléphone. */
function SectionTitle({ id, title, sub, children, className }: { id: string; title: string; sub?: string; children?: React.ReactNode; className?: string }) {
  return (
    <Reveal className={cn("flex flex-col items-center text-center md:items-start md:text-left", className)}>
      <h2 id={id} className="text-[33px] leading-[1.04] font-extrabold tracking-[-0.04em] text-balance text-akua-ink md:text-[54px]">
        {title}
      </h2>
      {sub && <p className="mt-3 text-[18px] leading-snug font-bold tracking-[-0.01em] text-balance text-akua-blue md:text-[23px]">{sub}</p>}
      {children && <div className="mt-3 max-w-[720px] text-[15px] leading-relaxed text-akua-gray-500 md:text-[17px]">{children}</div>}
    </Reveal>
  );
}

/** Une rangée de texte du bandeau défilant (répétée deux fois pour une boucle sans à-coup). */
function MarqueeRow({ items, className, reverse }: { items: string[]; className?: string; reverse?: boolean }) {
  return (
    <div className={cn("flex w-max animate-[akua-marquee_42s_linear_infinite] motion-reduce:animate-none", reverse && "[animation-direction:reverse]")}>
      {[0, 1].map((k) => (
        <ul key={k} aria-hidden={k === 1 || undefined} className={cn("flex shrink-0 items-center", className)}>
          {[...items, ...items].map((t, i) => (
            <li key={`${k}-${i}`} className="flex items-center whitespace-nowrap">
              <span>{t}</span>
              <Sparkle aria-hidden className="mx-6 size-4 shrink-0 fill-current opacity-70 md:mx-9 md:size-5" strokeWidth={0} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** Photo d'une catégorie : fichier du site (optimisé) ou image importée depuis l'admin. */
function Photo({ src, sizes, className }: { src: string; sizes: string; className?: string }) {
  if (src.startsWith("/") && !src.startsWith("/api/")) return <Image src={src} alt="" fill sizes={sizes} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" className={cn("absolute inset-0 size-full", className)} />;
}

const delay = (ms: number) => ({ ["--d" as string]: `${ms}ms` });

export default async function AboutPage() {
  const [all, s] = await Promise.all([getCategories(), loadSettings()]);
  const categories = all.filter((c) => c.slug !== "promos").map((c) => ({ ...c, image: c.image ?? categoryImages[c.id] }));
  const hours = summarizeHours(s.hours);
  const wa = `https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Bonjour AKUA.SERVICE, j'ai une question.")}`;
  // guidage Google Maps jusqu'aux coordonnées GPS réglées dans l'admin (Paramètres)
  const directions = mapsDirectionsUrl(s.lat, s.lng);
  const img = (id: string) => categories.find((c) => c.id === id)?.image;
  const audienceImages = { particuliers: img("cat-audio"), etudiants: img("cat-tablettes"), professionnels: img("cat-informatique"), gaming: img("cat-consoles") };

  return (
    <div className="pb-4">
      {/* ------------------------------------------------ Qui sommes-nous ? */}
      {/* fond blanc uni */}
      <section className="relative overflow-hidden">
        <div className="container-akua relative pt-5 md:pt-7">
          <nav aria-label="Fil d'Ariane" className="rise flex items-center gap-1.5 text-[12.5px] text-akua-gray-500">
            <Link href="/" className="hover:text-akua-ink">
              Accueil
            </Link>
            <span aria-hidden>›</span>
            <span className="font-medium text-akua-ink">À propos</span>
          </nav>

          {/* bannière fournie par AKUA.SERVICE (5121 × 1146) : même forme sur téléphone et ordinateur, jamais recadrée */}
          <h1 className="sr-only">Qui sommes-nous ? AKUA.SERVICE</h1>
          <div className="rise relative mt-4 aspect-[5121/1146] overflow-hidden rounded-[8px] border border-akua-gray-200 bg-akua-blue-100 sm:rounded-[12px] md:mt-5" style={delay(60)}>
            <Image src="/banners/qui-sommes-nous.webp" alt="Qui sommes-nous ? AKUA.SERVICE" fill priority sizes="(min-width:1320px) 1256px, 100vw" className="object-cover" />
          </div>

          {/* présentation à gauche, boutons à l'extrême droite */}
          <div className="mt-8 flex flex-col items-center gap-6 text-center md:mt-10 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:text-left">
            <p className="rise max-w-[760px] text-[16.5px] leading-relaxed text-akua-ink md:text-[20px] md:leading-[1.6]" style={delay(140)}>
              <strong className="font-extrabold">AKUA.SERVICE</strong> est une entreprise spécialisée dans la vente de consoles de jeux vidéo, d&apos;ordinateurs, de tablettes éducatives et
              professionnelles, ainsi que d&apos;accessoires informatiques et électroniques.
            </p>
            <div className="rise flex shrink-0 flex-wrap justify-center gap-2.5 lg:flex-col lg:items-stretch xl:flex-row" style={delay(220)}>
              <Link href="/boutique" className={btn({ variant: "dark", size: "lg", className: "group/go px-6 hover:!shadow-none max-[379px]:h-11 max-[379px]:px-4 max-[379px]:text-[14px]" })}>
                Découvrir la boutique <SwapArrow />
              </Link>
              {/* le seul bouton WhatsApp de la page (le pied de page en propose déjà un) */}
              <a href={wa} target="_blank" rel="noopener" className={btn({ variant: "outline", size: "lg", className: "px-6 hover:!shadow-none max-[379px]:h-11 max-[379px]:px-4 max-[379px]:text-[14px]" })}>
                <WhatsAppIcon size={18} variant="color" /> Nous écrire
              </a>
            </div>
          </div>

          {/* repères clés, tous sur une ligne (2 par ligne sur téléphone), séparés par de fins traits */}
          <ul className="rise mt-9 grid grid-cols-2 border-y border-akua-gray-200 md:mt-12 lg:grid-cols-4" style={delay(300)}>
            {FACTS.map((f, n) => (
              <li
                key={f.t}
                className={cn(
                  "group flex flex-col items-center gap-2.5 px-3 py-5 text-center md:flex-row md:items-start md:gap-3.5 md:px-6 md:py-7 md:text-left",
                  n % 2 === 1 && "border-l border-akua-gray-200",
                  n >= 2 && "border-t border-akua-gray-200 lg:border-t-0",
                  n === 2 && "lg:border-l",
                  n === 0 && "lg:pl-0",
                )}
              >
                <f.icon aria-hidden className="size-7 shrink-0 text-akua-blue transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1 group-hover:-rotate-6 md:size-8" strokeWidth={1.4} />
                <span className="min-w-0 leading-tight">
                  <span className="block text-[14px] font-extrabold text-akua-ink md:text-[16px]">{f.t}</span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-akua-gray-500 md:text-[14px]">{f.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* bandeaux inclinés qui défilent : le bleu devant, le clair derrière en sens inverse */}
        <div aria-label="Nos univers" className="relative mt-12 h-[150px] overflow-hidden md:mt-16 md:h-[210px]">
          <div className="absolute top-[36%] left-1/2 w-[130%] -translate-x-1/2 -translate-y-1/2 rotate-[3deg] bg-akua-blue-100 py-3 md:top-1/2 md:py-4">
            <MarqueeRow reverse items={["AKUA.SERVICE", "La technologie à votre service"]} className="text-[15px] font-bold tracking-[0.08em] text-akua-blue uppercase md:text-[19px]" />
          </div>
          <div className="absolute top-[62%] left-1/2 w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-[3deg] bg-akua-blue py-3.5 md:top-1/2 md:py-5">
            <MarqueeRow items={categories.map((c) => c.name)} className="text-[18px] font-extrabold tracking-[0.02em] text-akua-white uppercase md:text-[26px]" />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Notre mission */}
      <section id="mission" aria-labelledby="mission-titre" className="container-akua pt-12 md:pt-16">
        <MissionSection header={<SectionTitle id="mission-titre" title="Notre mission" sub="Nos engagements envers nos clients." />} />
      </section>

      {/* ------------------------------------------------ Ceux que nous accompagnons */}
      <section id="pour-qui" aria-labelledby="pour-qui-titre" className="container-akua pt-16 md:pt-24">
        <SectionTitle id="pour-qui-titre" title="Ceux que nous accompagnons" sub="Une solution pour chaque besoin.">
          Nous accompagnons les particuliers, les étudiants, les professionnels et les passionnés de gaming dans leurs besoins technologiques.
        </SectionTitle>
        <div className="mt-9 md:mt-12">
          <AudienceExplorer images={audienceImages} />
        </div>
      </section>

      {/* ------------------------------------------------ Ce que nous proposons : liste éditoriale des univers */}
      <section id="univers" aria-labelledby="univers-titre" className="container-akua pt-16 md:pt-24">
        <SectionTitle id="univers-titre" title="Ce que nous proposons" sub="Six univers high-tech, au détail comme en gros." />
        <ul className="mt-9 border-t border-akua-gray-200 md:mt-12">
          {categories.map((c, i) => (
            <li key={c.id}>
              <Reveal delay={Math.min(i, 3) * 0.05}>
                <Link
                  href={`/boutique/${c.slug}`}
                  className="group group/go relative isolate grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-akua-gray-200 py-4 md:grid-cols-[112px_minmax(0,1.05fr)_minmax(0,1fr)_auto] md:gap-8 md:py-6"
                >
                  {/* fond bleu très clair qui se déploie de gauche à droite au survol */}
                  <span aria-hidden className="absolute inset-y-0 -right-4 -left-4 -z-10 origin-left scale-x-0 rounded-[12px] bg-akua-blue-100/60 transition-transform duration-500 ease-akua group-hover:scale-x-100 md:-right-6 md:-left-6" />
                  <span className="relative block aspect-square overflow-hidden rounded-[12px] bg-akua-page ring-1 ring-akua-gray-200 transition-[box-shadow] duration-300 group-hover:ring-akua-blue/40">
                    {c.image && <Photo src={c.image} sizes="120px" className="object-contain p-[14%] transition-transform duration-700 ease-akua group-hover:scale-110 group-hover:-rotate-3" />}
                  </span>
                  <span className="min-w-0">
                    <h3 className="text-[17px] leading-tight font-extrabold tracking-[-0.02em] text-akua-ink transition-colors duration-300 group-hover:text-akua-blue md:text-[28px] md:tracking-[-0.03em]">{c.name}</h3>
                    {c.description && <p className="mt-1 text-[12.5px] leading-snug text-akua-gray-500 md:hidden">{c.description}</p>}
                  </span>
                  {c.description && <p className="hidden text-[15px] leading-relaxed text-akua-gray-500 md:block">{c.description}</p>}
                  {/* bouton « Visiter » : rond avec flèche sur téléphone, pastille avec texte sur ordinateur */}
                  <span className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-[10px] border border-akua-ink text-[14px] font-semibold text-akua-ink transition-[background-color,border-color,color] duration-300 group-hover:border-akua-blue group-hover:bg-akua-blue group-hover:text-akua-white md:h-11 md:px-5">
                    <span className="hidden md:inline">Visiter</span>
                    <SwapArrow />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------ Où nous trouver */}
      <section id="livraison" aria-labelledby="livraison-titre" className="container-akua pt-16 md:pt-24">
        <SectionTitle id="livraison-titre" title="Livraison et expédition" sub="Au Togo et dans la sous-région.">
          Où que vous soyez, nous vous faisons parvenir votre commande : à domicile au Togo, par expédition dans la sous-région, ou en retrait dans notre boutique de Lomé.
        </SectionTitle>
        <ul className="mt-9 grid grid-cols-2 border-y border-akua-gray-200 md:mt-12 lg:grid-cols-4">
          {DELIVERY.map((x, n) => (
            <li key={x.t}>
              <Reveal
                delay={n * 0.06}
                className={cn(
                  "group flex h-full flex-col items-center gap-2.5 px-3 py-6 text-center md:items-start md:gap-3 md:px-6 md:py-8 md:text-left",
                  n % 2 === 1 && "border-l border-akua-gray-200",
                  n >= 2 && "border-t border-akua-gray-200 lg:border-t-0",
                  n === 2 && "lg:border-l",
                  n === 0 && "lg:pl-0",
                )}
              >
                <x.icon aria-hidden className="size-8 shrink-0 text-akua-blue transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1 group-hover:-rotate-6 md:size-9" strokeWidth={1.4} />
                <span className="block text-[14.5px] leading-tight font-extrabold text-akua-ink md:text-[17px]">{x.t}</span>
                <span className="block text-[12.5px] leading-snug text-akua-gray-500 md:text-[14.5px]">{x.d}</span>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section id="nous-trouver" aria-labelledby="nous-trouver-titre" className="container-akua pt-16 md:pt-24">
        <Reveal className={cn(card, "grid overflow-hidden lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
          <div className="p-6 md:p-10">
            <SectionTitle id="nous-trouver-titre" title="Où nous trouver" sub="Basés à Lomé, au Togo.">
              Nous mettons notre expertise et notre engagement au service de nos clients.
            </SectionTitle>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5 md:justify-start">
              <a href={directions} target="_blank" rel="noopener" className={btn({ variant: "dark", size: "md", className: "group/go" })}>
                <Navigation aria-hidden className="size-4" /> Voir l&apos;itinéraire
              </a>
              <Link href="/contact" className={btn({ variant: "outline", size: "md", className: "group/go" })}>
                Nous contacter <SwapArrow />
              </Link>
            </div>
          </div>
          <div className="border-t border-akua-gray-200 p-6 md:p-10 lg:border-t-0 lg:border-l">
            <div className="flex items-start gap-3.5">
              <MapPin aria-hidden className="mt-0.5 size-6 shrink-0 text-akua-blue" strokeWidth={1.6} />
              <div className="min-w-0">
                <h3 className="text-[13px] font-bold tracking-[0.08em] text-akua-ink uppercase">Adresse</h3>
                <p className="mt-1 text-[15px] leading-snug text-akua-gray-500">{s.address}</p>
              </div>
            </div>
            <div className="mt-6 flex items-start gap-3.5 border-t border-akua-gray-200 pt-6">
              <Clock aria-hidden className="mt-0.5 size-6 shrink-0 text-akua-blue" strokeWidth={1.6} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <h3 className="text-[13px] font-bold tracking-[0.08em] text-akua-ink uppercase">Horaires</h3>
                  <OpenStatus />
                </div>
                {hours.map((h) => (
                  <p key={h.days} className="mt-1.5 text-[15px] leading-snug text-akua-gray-500">
                    <span className="font-semibold text-akua-ink">{h.days}</span> : {h.hours}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------ Notre promesse */}
      <section aria-label="Notre promesse" className="container-akua pt-16 md:pt-24">
        <Reveal className="relative overflow-hidden rounded-[12px] bg-akua-ink px-6 py-11 text-center md:px-12 md:py-16">
          <p className="relative text-[12px] font-bold tracking-[0.18em] text-akua-white/60 uppercase">AKUA.SERVICE</p>
          <p className="relative mx-auto mt-3 max-w-[820px] text-[25px] leading-[1.15] font-extrabold tracking-[-0.03em] text-akua-white text-balance md:text-[42px]" style={{ fontFamily: "var(--font-display)" }}>
            Bien plus qu&apos;une boutique, votre partenaire technologique.
          </p>
          <div className="relative mt-7 flex justify-center">
            <Link href="/boutique" className={btn({ variant: "light", size: "lg", className: "group/go" })}>
              Découvrir la boutique <SwapArrow />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
