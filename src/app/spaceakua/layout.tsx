import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Espace administrateur", template: "%s | Admin AKUA.SERVICE" },
  robots: { index: false, follow: false },
  // application installable (écran d'accueil) avec notifications
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "AKUA Admin", statusBarStyle: "default" },
  icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }, { url: "/icon-48.png", type: "image/png", sizes: "48x48" }], apple: "/icons/apple-touch-icon.png" },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
