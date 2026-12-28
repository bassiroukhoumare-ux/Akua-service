import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CatalogProvider } from "@/components/catalog-provider";
import { SiteChrome } from "@/components/layout/site-chrome";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/config/site";
import { ShopSettingsProvider } from "@/components/shop-settings-provider";
import { loadCatalog, loadSettings } from "@/lib/catalog";
import { setWhatsAppNumber } from "@/lib/whatsapp";
import { RatesProvider } from "@/components/currency";
import { getRates } from "@/lib/rates";
import { GlowTracker } from "@/components/ui/glow-tracker";
import "./globals.css";

// Montserrat auto-hébergée (variable 400–800) : une seule police pour tout le site (textes, titres, prix).
const montserrat = localFont({
  variable: "--font-montserrat",
  display: "swap",
  weight: "400 800",
  src: [{ path: "./fonts/montserrat-latin-var.woff2", style: "normal" }],
});

// Les pages publiques se régénèrent toutes seules au plus tard une minute après un changement de contenu
// (bannières, catalogue, promos, réglages), même si le signal de rafraîchissement n'est pas parti.
export const revalidate = 60;

/** Texte d'aperçu quand on partage un lien du site (WhatsApp, Facebook…), fourni par AKUA.SERVICE. */
const SHARE_TITLE = "AKUA.SERVICE — La technologie à votre service.";
const SHARE_TEXT =
  "Consoles et jeux vidéo, ordinateurs, tablettes, accessoires informatiques et équipements électroniques. Des produits de qualité, testés et garantis, avec un service professionnel adapté à vos besoins.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SHARE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SHARE_TEXT,
  // image et texte affichés quand on partage un lien du site (WhatsApp, Facebook…) : image 1200 × 630 px
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    url: "/",
    title: SHARE_TITLE,
    description: SHARE_TEXT,
    images: [{ url: "/og-akua-service.jpg", width: 1200, height: 630, alt: `${SITE_NAME} · ${SITE_TAGLINE}`, type: "image/jpeg" }],
  },
  twitter: { card: "summary_large_image", title: SHARE_TITLE, description: SHARE_TEXT, images: ["/og-akua-service.jpg"] },
  // favicon fourni par AKUA.SERVICE (logo, 48 × 48) : onglet du navigateur et favoris
  icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }, { url: "/icon-48.png", type: "image/png", sizes: "48x48" }] },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [{ products, categories }, settings, rates] = await Promise.all([loadCatalog(), loadSettings(), getRates()]);
  setWhatsAppNumber(settings.whatsapp);
  return (
    <html lang="fr" className={montserrat.variable}>
      <body>
        <GlowTracker />
        <TooltipProvider>
          <CatalogProvider value={{ products, categories: [...categories].sort((a, b) => a.order - b.order) }}>
            <ShopSettingsProvider value={settings}>
              <RatesProvider value={rates}>
                <SiteChrome>{children}</SiteChrome>
              </RatesProvider>
            </ShopSettingsProvider>
          </CatalogProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
