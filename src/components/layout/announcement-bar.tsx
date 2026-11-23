"use client";

import { ArrowRight, Check, Copy, TicketPercent, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PromoCode } from "@/data/promo-codes";
import { isPromoValid } from "@/lib/promo";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { type Announcement, fillMessage, useAdminPromos } from "@/store/admin-promos";

/** Trois ambiances réglables dans l'admin (jamais de bleu sur fond noir). */
const THEME = {
  blue: {
    bar: "bg-akua-blue text-akua-white",
    ticket: "bg-akua-white text-akua-blue border-akua-white/0 outline-akua-white/60",
    box: "bg-akua-white/15",
    cta: "bg-akua-white text-akua-ink hover:bg-akua-ink hover:text-akua-white",
    muted: "text-akua-white/75",
  },
  dark: {
    bar: "bg-akua-ink text-akua-white",
    ticket: "bg-akua-white text-akua-ink outline-akua-white/50",
    box: "bg-akua-white/12",
    cta: "bg-akua-white text-akua-ink hover:bg-akua-white/85",
    muted: "text-akua-white/65",
  },
  gold: {
    bar: "bg-[linear-gradient(90deg,var(--akua-gold-light),var(--akua-gold))] text-akua-ink",
    ticket: "bg-akua-ink text-akua-white outline-akua-ink/40",
    box: "bg-akua-ink/10",
    cta: "bg-akua-ink text-akua-white hover:bg-akua-ink/85",
    muted: "text-akua-ink/70",
  },
} as const;

const pad = (n: number) => String(n).padStart(2, "0");

/** Temps restant en petites cases chiffrées : « 2j 04 : 12 : 33 ». */
function Remaining({ end, box, muted }: { end: string; box: string; muted: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((new Date(end).getTime() - now) / 1000));
  const d = Math.floor(s / 86400);
  const parts = [...(d > 0 ? [`${d}j`] : []), pad(Math.floor((s % 86400) / 3600)), pad(Math.floor((s % 3600) / 60)), pad(s % 60)];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5" role="timer" aria-label={`Fin dans ${parts.join(" ")}`}>
      <span className={cn("text-[11.5px] font-medium", muted)}>Fin dans</span>
      <span className="inline-flex items-center gap-0.5 font-bold tabular-nums">
        {parts.map((x, i) => (
          <span key={i} className="inline-flex items-center gap-0.5">
            {i > 0 && i >= parts.length - 3 && <span className={cn("text-[11px]", muted)}>:</span>}
            <span className={cn("min-w-[22px] rounded-[5px] px-1 py-0.5 text-center text-[12px] leading-none", box)}>{x}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** Rendu de la bannière (site public et aperçu dans l'espace administrateur). */
export function AnnouncementView({ a, code, onClose, preview }: { a: Announcement; code: PromoCode | null; onClose?: () => void; preview?: boolean }) {
  const [copied, setCopied] = useState(false);
  const t = THEME[a.theme];
  const text = fillMessage(a.message, code);
  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  const showTimer = a.countdown && code?.endsAt;
  return (
    <div role="region" aria-label="Annonce" className={cn("relative overflow-hidden", t.bar)}>
      {/* reflet qui traverse la bande de temps en temps, pour attirer l'œil */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 animate-[akua-sweep_6s_ease-in-out_infinite] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.22),transparent)] motion-reduce:hidden" />
      <div className="relative mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-3 gap-y-1.5 py-2 pr-11 pl-4 text-center md:min-h-11 md:pl-11">
        <span className="flex min-w-0 items-center gap-2 text-[12.5px] font-semibold sm:text-[13.5px]">
          <TicketPercent aria-hidden className="hidden size-[18px] shrink-0 sm:block" strokeWidth={1.8} />
          <span className="text-balance">{text}</span>
        </span>
        <span className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          {code && (
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Code copié" : `Copier le code ${code.code}`}
              className={cn(
                "group/ticket inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-extrabold tracking-[0.08em] outline-1 outline-offset-2 outline-dashed transition-transform duration-300 active:scale-95",
                t.ticket,
              )}
            >
              {code.code}
              <span className="h-3.5 w-px bg-current opacity-25" />
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-normal">
                {copied ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : <Copy aria-hidden className="size-3.5 transition-transform group-hover/ticket:-rotate-12" />}
                {copied ? "Copié !" : "Copier"}
              </span>
            </button>
          )}
          {showTimer && <Remaining end={code!.endsAt!} box={t.box} muted={t.muted} />}
          {a.link && !preview && (
            <Link href={a.link} className={cn("group/cta inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] px-2.5 text-[12px] font-bold transition-colors", t.cta)}>
              J&apos;en profite <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover/cta:translate-x-0.5" />
            </Link>
          )}
          {a.link && preview && (
            <span className={cn("inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] px-2.5 text-[12px] font-bold", t.cta)}>
              J&apos;en profite <ArrowRight aria-hidden className="size-3.5" />
            </span>
          )}
        </span>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Fermer l'annonce" className="absolute top-2 right-2 grid size-8 place-items-center rounded-full opacity-80 transition-opacity hover:opacity-100 md:top-1/2 md:-translate-y-1/2">
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

/** Bannière d'annonce en haut du site, réglée depuis l'espace administrateur. */
export function AnnouncementBar() {
  const hydrated = useHydrated();
  const a = useAdminPromos((s) => s.announcement);
  const codes = useAdminPromos((s) => s.codes);
  const code = a.codeId ? (codes.find((c) => c.id === a.codeId) ?? null) : null;
  const key = `akua-annonce-${a.codeId ?? ""}-${a.message}`;
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    try {
      setClosed(sessionStorage.getItem(key) === "1");
    } catch {}
  }, [key]);

  if (!hydrated || !a.enabled || closed) return null;
  if (a.codeId && (!code || !isPromoValid(code))) return null; // code expiré ou désactivé : la bannière disparaît
  return (
    <AnnouncementView
      a={a}
      code={code}
      onClose={() => {
        setClosed(true);
        try {
          sessionStorage.setItem(key, "1");
        } catch {}
      }}
    />
  );
}
