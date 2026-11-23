"use client";

import { ArrowLeft, Check, Copy, KeyRound, MoreHorizontal, Pencil, Power, ShieldCheck, Trash2, UserPlus, UserRound, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { ADMIN_GROUPS, ADMIN_MODULES, type AdminModuleId, TEAM_BASE } from "@/config/admin";
import { allActions, modulesOf, PERMISSIONS, type Perms } from "@/config/permissions";
import { type MemberStatus, timeAgo } from "@/lib/admin/demo";
import type { PublicMember } from "@/lib/admin/team-store";
import { btn } from "@/lib/btn";
import { cn } from "@/lib/utils";
import { PageHeader, Panel } from "./ui";

type TeamMember = PublicMember & { owner?: boolean };
const OWNER_ROW: TeamMember = { id: "owner", name: "Propriétaire AKUA.SERVICE", identifier: "Connexion par mot de passe seul", owner: true, modules: [], perms: {}, status: "active", mustChange: false, createdAt: "" };

// le tableau de bord est ouvert à tous les équipiers ; l'équipe et l'activité restent réservées au propriétaire
const RIGHTS = ADMIN_GROUPS.map((g) => ({ ...g, modules: g.modules.filter((m) => m.id !== "dashboard" && !m.ownerOnly && PERMISSIONS[m.id]) })).filter((g) => g.modules.length);
const ALL: AdminModuleId[] = RIGHTS.flatMap((g) => g.modules.map((m) => m.id));
const full = (ms: AdminModuleId[]): Perms => Object.fromEntries(ms.map((m) => [m, allActions(m)]));

const PRESETS: { label: string; perms: Perms }[] = [
  { label: "Catalogue", perms: full(["products", "categories"]) },
  { label: "Vitrine et promos", perms: full(["home", "deals", "promos"]) },
  { label: "Service client", perms: full(["reviews", "favorites", "carts"]) },
  { label: "Lecture seule", perms: Object.fromEntries(ALL.map((m) => [m, ["view"]])) },
  { label: "Accès complet", perms: full(ALL) },
];

const samePerms = (a: Perms, b: Perms) => {
  const ka = modulesOf(a);
  return ka.length === modulesOf(b).length && ka.every((m) => (a[m] ?? []).length === (b[m] ?? []).length && (a[m] ?? []).every((x) => b[m]?.includes(x)));
};

/** Résumé lisible des droits d'un module : « Tout », « Lecture seule » ou la liste. */
function rightsSummary(m: AdminModuleId, list: string[]) {
  const defs = PERMISSIONS[m] ?? [];
  if (list.length === defs.length && defs.length > 1) return "tout";
  if (list.length === 1 && list[0] === "view") return defs.length > 1 ? "lecture seule" : "";
  return defs
    .filter((d) => d.id !== "view" && list.includes(d.id))
    .map((d) => d.label.split(" ")[0].toLowerCase())
    .join(", ");
}

/** Un module et ses droits : accès (voir) puis actions permises. */
function ModuleRights({ m, value, onChange }: { m: (typeof ADMIN_MODULES)[number]; value?: string[]; onChange: (v: string[] | undefined) => void }) {
  const defs = PERMISSIONS[m.id] ?? [];
  const on = !!value;
  const actions = defs.filter((d) => d.id !== "view");
  const toggleAction = (id: string) => {
    const cur = value ?? ["view"];
    onChange(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  };
  return (
    <div className={cn("rounded-[12px] border transition-colors", on ? "border-akua-blue/50 bg-akua-blue-100/30" : "border-akua-gray-200")}>
      <label className="flex cursor-pointer items-start gap-3 p-3.5">
        <input type="checkbox" checked={on} onChange={() => onChange(on ? undefined : ["view"])} className="peer sr-only" />
        <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-akua-blue/20", on ? "border-akua-blue bg-akua-blue text-akua-white" : "border-akua-gray-200 bg-akua-white")}>
          {on && <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[14px] font-semibold">
            <m.icon aria-hidden className="size-4 text-akua-gray-500" strokeWidth={1.8} /> {m.label}
          </span>
          <span className="mt-0.5 block text-[12.5px] leading-snug text-akua-gray-500">{on ? defs[0]?.label : m.description}</span>
        </span>
        {on && actions.length > 0 && (
          <span className="flex shrink-0 gap-1">
            <button type="button" onClick={(e) => (e.preventDefault(), onChange(allActions(m.id)))} className="h-7 rounded-full bg-akua-white px-2.5 text-[11.5px] font-semibold ring-1 ring-akua-gray-200 hover:ring-akua-ink">
              Tout
            </button>
            <button type="button" onClick={(e) => (e.preventDefault(), onChange(["view"]))} className="h-7 rounded-full bg-akua-white px-2.5 text-[11.5px] font-semibold ring-1 ring-akua-gray-200 hover:ring-akua-ink">
              Voir seulement
            </button>
          </span>
        )}
      </label>
      {on && actions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-akua-blue/15 px-3.5 py-3">
          {actions.map((a) => {
            const yes = value.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                role="switch"
                aria-checked={yes}
                onClick={() => toggleAction(a.id)}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-left text-[12.5px] font-semibold transition-colors",
                  yes ? "bg-akua-ink text-akua-white" : "bg-akua-white text-akua-gray-500 ring-1 ring-akua-gray-200 hover:text-akua-ink hover:ring-akua-ink/40",
                )}
              >
                {yes ? <Check aria-hidden className="size-3.5 shrink-0" strokeWidth={3} /> : <X aria-hidden className="size-3.5 shrink-0" strokeWidth={2.4} />}
                {a.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const STATUS: Record<MemberStatus, { label: string; tone: string }> = {
  active: { label: "Actif", tone: "bg-akua-whatsapp/12 text-[#128c4a]" },
  pending: { label: "Première connexion en attente", tone: "bg-akua-blue-100 text-akua-blue" },
  disabled: { label: "Désactivé", tone: "bg-akua-page text-akua-gray-500" },
};

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const API = "/spaceakua/api/equipe";

const moduleLabel = (id: AdminModuleId) => ADMIN_MODULES.find((m) => m.id === id)?.label ?? id;

/* ------------------------------------------------------------ formulaire */

type Draft = { name: string; identifier: string; perms: Perms };
type FormErrors = Partial<Record<"name" | "identifier" | "modules", string>>;

const STEPS = [
  { t: "Créez l'accès", d: "Nom, numéro WhatsApp et modules qu'il pourra gérer." },
  { t: "Envoyez-le sur WhatsApp", d: "Un mot de passe provisoire est créé, à lui transmettre en un clic." },
  { t: "Il choisit son mot de passe", d: "À sa première connexion, il remplace le mot de passe provisoire." },
];

/** Ajout ou modification d'un équipier, en page entière (identité à gauche, droits à droite, actions en bas). */
function MemberPage({ initial, onCancel, onSave }: { initial?: TeamMember; onCancel: () => void; onSave: (d: Draft) => Promise<string | null> }) {
  const [busy, setBusy] = useState(false);
  const [d, setD] = useState<Draft>(() => (initial ? { name: initial.name, identifier: initial.identifier, perms: initial.perms } : { name: "", identifier: "", perms: {} }));
  const [errors, setErrors] = useState<FormErrors>({});
  useEffect(() => void window.scrollTo({ top: 0 }), []);

  const setModule = (id: AdminModuleId, v: string[] | undefined) => {
    setD((x) => {
      const perms = { ...x.perms };
      if (v) perms[id] = v.includes("view") ? v : ["view", ...v];
      else delete perms[id];
      return { ...x, perms };
    });
    setErrors((e) => ({ ...e, modules: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: FormErrors = {};
    if (d.name.trim().length < 2) er.name = "Indiquez le nom de l'équipier.";
    if (d.identifier.trim().length < 3) er.identifier = "Indiquez un identifiant (numéro WhatsApp conseillé).";
    if (!modulesOf(d.perms).length) er.modules = "Choisissez au moins un module.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const err = await onSave({ ...d, name: d.name.trim(), identifier: d.identifier.trim() });
    setBusy(false);
    if (err) setErrors({ identifier: err.includes("numéro") ? err : undefined, modules: err.includes("numéro") ? undefined : err });
  }

  const field = (err?: string) =>
    cn(
      "h-12 w-full rounded-[10px] border bg-akua-white px-4 text-[16px] outline-none transition-colors placeholder:text-akua-gray-500 focus:border-akua-blue focus:ring-4 focus:ring-akua-blue/10 sm:text-[15px]",
      err ? "border-akua-red" : "border-akua-gray-200",
    );
  const chosen = modulesOf(d.perms).length;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 pb-28 md:gap-6">
      <div>
        <button type="button" onClick={onCancel} className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-akua-gray-500 hover:text-akua-ink">
          <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" /> Équipe
        </button>
        <PageHeader
          title={initial ? `Modifier ${initial.name}` : "Ajouter un équipier"}
          description={initial ? "Modifiez son nom, son identifiant ou ce qu'il peut gérer." : "Renseignez son identité, puis choisissez ce qu'il pourra gérer. Un mot de passe provisoire sera créé à la fin."}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:items-start md:gap-6">
        {/* identité */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-24">
          <section className="rounded-[12px] border border-akua-gray-200 bg-akua-white p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-[16.5px] font-bold">
              <UserRound aria-hidden className="size-5 text-akua-blue" strokeWidth={1.8} /> Identité
            </h2>
            <div className="mt-5 grid gap-4">
              <div>
                <label htmlFor="tm-name" className="mb-1.5 block text-[13.5px] font-medium">
                  Nom complet
                </label>
                <input id="tm-name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Ex. Afi Lawson" autoComplete="off" autoFocus={!initial} className={field(errors.name)} />
                {errors.name && <p className="mt-1 text-[12.5px] font-medium text-akua-red">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="tm-id" className="mb-1.5 block text-[13.5px] font-medium">
                  Identifiant de connexion
                </label>
                <input id="tm-id" value={d.identifier} onChange={(e) => setD({ ...d, identifier: e.target.value })} placeholder="+228 90 00 00 00" inputMode="tel" autoComplete="off" className={field(errors.identifier)} />
                {errors.identifier ? <p className="mt-1 text-[12.5px] font-medium text-akua-red">{errors.identifier}</p> : <p className="mt-1 text-[12px] text-akua-gray-500">Son numéro WhatsApp, avec l&apos;indicatif. Il s&apos;en servira pour se connecter.</p>}
              </div>
            </div>
          </section>
          {!initial && (
            <section className="rounded-[12px] border border-akua-gray-200 bg-akua-white p-5 md:p-6">
              <h2 className="text-[14.5px] font-bold">Comment ça marche</h2>
              <ol className="mt-4 flex flex-col gap-3.5">
                {STEPS.map((x, n) => (
                  <li key={x.t} className="flex gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-akua-ink text-[12px] font-bold text-akua-white">{n + 1}</span>
                    <span>
                      <span className="block text-[13.5px] font-semibold">{x.t}</span>
                      <span className="block text-[12.5px] text-akua-gray-500">{x.d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* rôle et droits */}
        <section className="rounded-[12px] border border-akua-gray-200 bg-akua-white p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-[16.5px] font-bold">
                <ShieldCheck aria-hidden className="size-5 text-akua-blue" strokeWidth={1.8} /> Rôle et droits
                <span className="rounded-full bg-akua-page px-2 py-0.5 text-[12px] font-semibold text-akua-gray-500 tabular-nums">
                  {chosen} module{chosen > 1 ? "s" : ""}
                </span>
              </h2>
              <p className="mt-0.5 text-[12.5px] text-akua-gray-500">Cochez un module pour qu&apos;il le voie, puis choisissez ce qu&apos;il peut y faire. L&apos;équipe et l&apos;activité restent réservées au propriétaire.</p>
            </div>
          </div>
          <p className="mt-4 text-[11px] font-bold tracking-[0.12em] text-akua-gray-500 uppercase">Modèles rapides</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setD((x) => ({ ...x, perms: p.perms }));
                  setErrors((e) => ({ ...e, modules: undefined }));
                }}
                className={cn(
                  "h-9 rounded-[10px] px-3.5 text-[13px] font-semibold transition-colors",
                  samePerms(d.perms, p.perms) ? "bg-akua-ink text-akua-white" : "bg-akua-page text-akua-ink hover:bg-akua-gray-200/70",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-5">
            {RIGHTS.map((g) => (
              <fieldset key={g.label}>
                <legend className="mb-2 text-[11px] font-bold tracking-[0.12em] text-akua-gray-500 uppercase">{g.label}</legend>
                <div className="grid gap-2 xl:grid-cols-2">
                  {g.modules.map((m) => (
                    <ModuleRights key={m.id} m={m} value={d.perms[m.id]} onChange={(v) => setModule(m.id, v)} />
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          {errors.modules && <p className="mt-3 text-[12.5px] font-medium text-akua-red">{errors.modules}</p>}
        </section>
      </div>

      {/* barre d'actions, toujours visible */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-akua-gray-200 bg-akua-white/95 backdrop-blur lg:bottom-0 lg:left-[272px]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-3 md:px-8">
          <button type="button" onClick={onCancel} className={btn({ variant: "outline", size: "md" })}>
            Annuler
          </button>
          <button type="submit" disabled={busy} className={btn({ variant: "primary", size: "md" })}>
            {busy ? "Enregistrement…" : initial ? "Enregistrer les modifications" : "Créer l'accès"}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ------------------------------------------------- identifiants provisoires */

function CredentialsDialog({ member, password, onClose }: { member: TeamMember | null; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  if (!member) return null;
  const first = member.name.split(" ")[0];
  const url = `${origin}${TEAM_BASE}`;
  const message = [
    `Bonjour ${first},`,
    "",
    "Vous avez désormais accès à l'espace équipe d'AKUA.SERVICE.",
    "",
    `Adresse : ${url}`,
    `Numéro de connexion : ${member.identifier}`,
    `Mot de passe provisoire : ${password}`,
    "",
    "À votre première connexion, vous choisirez votre propre mot de passe.",
    "",
    "Important : cette adresse et vos identifiants sont strictement privés et réservés à vous seul. Il est interdit de les partager avec quiconque, y compris avec d'autres membres de l'équipe.",
    "",
    "Pour vous connecter à votre espace, rendez-vous à chaque fois sur cette adresse, puis saisissez votre numéro et votre mot de passe.",
    "",
    "Pensez à enregistrer ce message ou l'adresse dans vos favoris pour la retrouver facilement.",
  ].join("\n");
  const digits = member.identifier.replace(/\D/g, "");
  const wa = digits.length >= 8 ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/?text=${encodeURIComponent(message)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-akua-ink/35 backdrop-blur-[6px] supports-backdrop-filter:backdrop-blur-[6px]"
        className="w-[calc(100%-24px)] max-w-[460px] gap-0 overflow-hidden rounded-[12px] border border-akua-gray-200 bg-akua-white p-0 text-akua-ink shadow-[0_40px_80px_-30px_rgb(11_16_32/0.45)] ring-0 sm:max-w-[460px]"
      >
        <div className="px-6 pt-7 pb-6 text-center sm:px-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-akua-blue-100">
            <KeyRound aria-hidden className="size-6 text-akua-blue" strokeWidth={1.8} />
          </span>
          <DialogTitle className="mt-4 text-[20px] font-extrabold tracking-[-0.02em]">Accès prêt pour {first}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13.5px] text-akua-gray-500">
            Envoyez-lui ces informations. Le mot de passe provisoire ne sera plus affiché ensuite.
          </DialogDescription>

          <dl className="mt-5 divide-y divide-akua-gray-200 rounded-[18px] bg-akua-page text-left">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-[12.5px] text-akua-gray-500">Identifiant</dt>
              <dd className="truncate text-[14px] font-semibold">{member.identifier}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-[12.5px] text-akua-gray-500">Mot de passe provisoire</dt>
              <dd className="font-mono text-[16px] font-bold tracking-[0.06em]">{password}</dd>
            </div>
          </dl>

          <div className="mt-5 grid gap-2.5">
            <a href={wa} target="_blank" rel="noopener" className={btn({ variant: "whatsapp", size: "md" })}>
              <WhatsAppIcon size={18} /> Envoyer par WhatsApp
            </a>
            <button type="button" onClick={copy} className={btn({ variant: "outline", size: "md" })}>
              {copied ? <Check aria-hidden className="size-4 text-[#128c4a]" /> : <Copy aria-hidden className="size-4" />} {copied ? "Message copié" : "Copier le message"}
            </button>
          </div>
        </div>
        <button type="button" onClick={onClose} className="h-12 w-full border-t border-akua-gray-200 text-[14px] font-semibold text-akua-gray-500 transition-colors hover:bg-akua-page hover:text-akua-ink">
          Terminé
        </button>
      </DialogContent>
    </Dialog>
  );
}

/* ----------------------------------------------------------- menu actions */

function RowMenu({ member, onEdit, onReset, onToggle, onDelete }: { member: TeamMember; onEdit: () => void; onReset: () => void; onToggle: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-medium hover:bg-akua-page";
  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={`Actions pour ${member.name}`} aria-expanded={open} className="grid size-9 place-items-center rounded-full text-akua-gray-500 transition-colors hover:bg-akua-page hover:text-akua-ink">
        <MoreHorizontal aria-hidden className="size-5" />
      </button>
      {open && (
        <>
          <button type="button" aria-label="Fermer" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute top-full right-0 z-40 mt-1 w-60 rounded-[18px] border border-akua-gray-200 bg-akua-white p-1.5 shadow-[0_24px_60px_-24px_rgb(11_16_32/0.35)]">
            <button role="menuitem" type="button" onClick={run(onEdit)} className={item}>
              <Pencil aria-hidden className="size-4 text-akua-gray-500" /> Modifier les droits
            </button>
            <button role="menuitem" type="button" onClick={run(onReset)} className={item}>
              <KeyRound aria-hidden className="size-4 text-akua-gray-500" /> Nouveau mot de passe provisoire
            </button>
            <button role="menuitem" type="button" onClick={run(onToggle)} className={item}>
              <Power aria-hidden className="size-4 text-akua-gray-500" /> {member.status === "disabled" ? "Réactiver l'accès" : "Désactiver l'accès"}
            </button>
            <div className="my-1 h-px bg-akua-gray-200" />
            <button role="menuitem" type="button" onClick={run(onDelete)} className={cn(item, "text-akua-red hover:bg-akua-red/5")}>
              <Trash2 aria-hidden className="size-4" /> Supprimer l&apos;équipier
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Adresse du portail équipe, à donner aux équipiers (elle figure aussi dans le message WhatsApp). */
function PortalLink() {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}${TEAM_BASE}`;
  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-akua-gray-200 bg-akua-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-akua-gray-500">Portail de connexion des équipiers</p>
        <p className="truncate text-[15px] font-bold">{url.replace(/^https?:\/\//, "")}</p>
        <p className="mt-0.5 text-[12.5px] text-akua-gray-500">Distinct de votre accès : vos équipiers ne voient jamais l&apos;adresse du propriétaire.</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {}
        }}
        className={btn({ variant: "outline", size: "sm", className: "self-start sm:self-auto" })}
      >
        {copied ? <Check aria-hidden className="size-4 text-[#128c4a]" /> : <Copy aria-hidden className="size-4" />} {copied ? "Copiée" : "Copier l'adresse"}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export function TeamView() {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState<TeamMember | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [creds, setCreds] = useState<{ member: TeamMember; password: string } | null>(null);
  const [toDelete, setToDelete] = useState<TeamMember | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`${API}`, { cache: "no-store" }).catch(() => null);
    if (!res?.ok) return setLoadError("La liste des équipiers n'a pas pu être chargée.");
    setLoadError("");
    setMembers(await res.json());
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const team = useMemo(() => [OWNER_ROW, ...(members ?? [])], [members]);
  const counts = useMemo(() => ({ total: team.length, active: team.filter((m) => m.status === "active").length, pending: team.filter((m) => m.status === "pending").length }), [team]);

  async function call(method: string, body?: object, query = "") {
    const res = await fetch(`${API}${query}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { error?: string; member?: TeamMember; password?: string } | null;
    if (!res?.ok) return { error: data?.error ?? "Action impossible. Vérifiez votre connexion internet." };
    await load();
    return data ?? {};
  }

  // la page d'ajout ou de modification s'ouvre à la place de la liste ; le bouton retour du navigateur la referme
  const openForm = (m?: TeamMember) => {
    setEditing(m);
    setFormOpen(true);
    window.history.pushState({ teamForm: true }, "", m ? `?modifier=${encodeURIComponent(m.id)}` : "?ajout=1");
  };
  const closeForm = () => {
    if (window.history.state?.teamForm) window.history.back();
    else setFormOpen(false);
  };
  useEffect(() => {
    const onPop = () => setFormOpen(false);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  async function save(d: Draft): Promise<string | null> {
    const r = editing ? await call("PATCH", { id: editing.id, ...d }) : await call("POST", d);
    if ("error" in r && r.error) return r.error;
    closeForm();
    if (!editing && r.member && r.password) setCreds({ member: r.member, password: r.password });
    return null;
  }

  if (formOpen) return <MemberPage key={editing?.id ?? "nouveau"} initial={editing} onCancel={closeForm} onSave={save} />;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        title="Équipe"
        description="Ajoutez des équipiers et choisissez ce que chacun peut gérer. Aucun e-mail : vous leur envoyez vous-même leur accès sur WhatsApp."
        actions={
          <button
            type="button"
            onClick={() => openForm()}
            className={btn({ variant: "primary", size: "md" })}
          >
            <UserPlus aria-hidden className="size-[18px]" /> Ajouter un équipier
          </button>
        }
      />

      {loadError && (
        <p role="alert" className="rounded-[18px] border border-akua-red/25 bg-akua-red/5 px-4 py-3 text-[13.5px] font-medium text-akua-red">
          {loadError}
        </p>
      )}

      {/* fonctionnement */}
      <ol className="grid gap-3 md:grid-cols-3">
        {[
          { t: "Créez l'accès", d: "Nom, numéro WhatsApp et modules qu'il pourra gérer." },
          { t: "Envoyez-le sur WhatsApp", d: "Un mot de passe provisoire est créé, à lui transmettre en un clic." },
          { t: "Il choisit son mot de passe", d: "À sa première connexion, il remplace le mot de passe provisoire." },
        ].map((s, i) => (
          <li key={s.t} className="flex gap-3.5 rounded-[12px] border border-akua-gray-200 bg-akua-white p-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-akua-ink text-[13px] font-bold text-akua-white">{i + 1}</span>
            <div>
              <p className="text-[14.5px] font-bold">{s.t}</p>
              <p className="mt-0.5 text-[13px] text-akua-gray-500">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>

      <PortalLink />

      <Panel
        title={`${counts.total} membre${counts.total > 1 ? "s" : ""}`}
        description={`${counts.active} actif${counts.active > 1 ? "s" : ""}${counts.pending ? ` · ${counts.pending} en attente de première connexion` : ""}`}
        bodyClassName="p-0 pt-4"
      >
        <ul className="divide-y divide-akua-gray-200 border-t border-akua-gray-200">
          {team.map((m) => (
            <li key={m.id} className={cn("flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:gap-5 md:px-6", m.status === "disabled" && "opacity-60")}>
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-full text-[14px] font-bold", m.owner ? "bg-akua-ink text-akua-white" : "bg-akua-blue-100 text-akua-blue")}>{initials(m.name)}</span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                    <span className="truncate">{m.name}</span>
                    {m.owner && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-akua-ink px-2 py-0.5 text-[11px] font-semibold text-akua-white">
                        <ShieldCheck aria-hidden className="size-3" /> Propriétaire
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[13px] text-akua-gray-500 tabular-nums">
                    {m.identifier}
                    {m.lastSeen ? ` · vu ${timeAgo(new Date(m.lastSeen))}` : m.owner ? "" : " · jamais connecté"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 flex-wrap gap-1.5 md:w-[38%] md:justify-start">
                {m.owner ? (
                  <span className="rounded-full bg-akua-page px-2.5 py-1 text-[12px] font-semibold">Accès complet</span>
                ) : samePerms(m.perms, full(ALL)) ? (
                  <span className="rounded-full bg-akua-page px-2.5 py-1 text-[12px] font-semibold">Accès complet</span>
                ) : (
                  <>
                    {modulesOf(m.perms)
                      .slice(0, 4)
                      .map((id) => {
                        const sum = rightsSummary(id, m.perms[id] ?? []);
                        return (
                          <span key={id} className="rounded-full bg-akua-page px-2.5 py-1 text-[12px] font-medium">
                            {moduleLabel(id)}
                            {sum && <span className="text-akua-gray-500"> · {sum}</span>}
                          </span>
                        );
                      })}
                    {modulesOf(m.perms).length > 4 && <span className="rounded-full bg-akua-page px-2.5 py-1 text-[12px] font-semibold text-akua-gray-500">+{modulesOf(m.perms).length - 4}</span>}
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 md:w-[230px] md:justify-end">
                <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap", STATUS[m.status].tone)}>{STATUS[m.status].label}</span>
                {m.owner ? (
                  <span className="size-9" />
                ) : (
                  <RowMenu
                    member={m}
                    onEdit={() => openForm(m)}
                    onReset={async () => {
                      const r = await call("PATCH", { id: m.id, reset: true });
                      if ("password" in r && r.password) setCreds({ member: m, password: r.password });
                    }}
                    onToggle={() => void call("PATCH", { id: m.id, status: m.status === "disabled" ? "active" : "disabled" })}
                    onDelete={() => setToDelete(m)}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <CredentialsDialog member={creds?.member ?? null} password={creds?.password ?? ""} onClose={() => setCreds(null)} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Supprimer ${toDelete?.name ?? "cet équipier"} ?`}
        description="Il ne pourra plus se connecter à l'espace administrateur. Cette action est définitive."
        onConfirm={async () => {
          if (toDelete) await call("DELETE", undefined, `?id=${encodeURIComponent(toDelete.id)}`);
          setToDelete(null);
        }}
      />
    </div>
  );
}
