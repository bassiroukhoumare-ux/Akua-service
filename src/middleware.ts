import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_BASE, type PortalKind, TEAM_BASE } from "@/config/admin-base";
import { readSession, SESSION } from "@/lib/admin/session";

/*
 * Page « bientôt disponible » : sur le nom de domaine, tant que le site n'est pas ouvert, toute page publique
 * affiche /bientot (l'adresse dans le navigateur ne change pas). L'adresse Vercel garde le site complet.
 * Ouverture du site : variable d'environnement SITE_OPEN=1 sur Vercel, puis redéploiement.
 * « akuaservice.localhost » sert à tester la règle en local (http://akuaservice.localhost:3000).
 */
const COMING_SOON_HOSTS = ["akuaservice.com", "www.akuaservice.com", "akuaservice.localhost"];
const COMING_SOON_PATH = "/bientot";

function isPortal(pathname: string) {
  return [ADMIN_BASE, TEAM_BASE].some((b) => pathname === b || pathname.startsWith(`${b}/`));
}

function comingSoon(req: NextRequest): NextResponse | null {
  if (process.env.SITE_OPEN === "1") return null;
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (!COMING_SOON_HOSTS.includes(host)) return null;
  const { pathname } = req.nextUrl;
  // restent accessibles : la page d'attente, les espaces admin et équipe, les API et les fichiers (images, icônes…)
  if (pathname === COMING_SOON_PATH || isPortal(pathname) || pathname.startsWith("/api/") || /\.[a-z0-9]+$/i.test(pathname)) return null;
  const url = req.nextUrl.clone();
  url.pathname = COMING_SOON_PATH;
  url.search = "";
  return NextResponse.rewrite(url);
}

// Deux portails verrouillés et indépendants : propriétaire (/spaceakua) et équipiers (/equipe-akua).
// Sans session valide pour CE portail, retour à sa propre page de connexion.
async function portal(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const kind: PortalKind = pathname === TEAM_BASE || pathname.startsWith(`${TEAM_BASE}/`) ? "team" : "owner";
  const base = kind === "team" ? TEAM_BASE : ADMIN_BASE;
  if (pathname.startsWith(`${base}/connexion`) || pathname.startsWith(`${base}/api/session`)) return NextResponse.next();
  const user = await readSession(kind, req.cookies.get(SESSION[kind].cookie)?.value);
  if (user) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = `${base}/connexion`;
  url.search = pathname === base ? "" : `?suite=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export async function middleware(req: NextRequest) {
  if (isPortal(req.nextUrl.pathname)) return portal(req);
  return comingSoon(req) ?? NextResponse.next();
}

// tout sauf les fichiers internes de Next.js
export const config = { matcher: ["/((?!_next/static|_next/image|_next/data).*)"] };
