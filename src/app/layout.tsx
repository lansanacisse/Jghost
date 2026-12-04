import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { DemoBanner } from "@/components/demo-banner";

import "./globals.css";

// Polices auto-hébergées par Next.js au moment du build : aucun appel à Google à l'exécution.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "LensUp Work : voyez au-delà des offres d'emploi", template: "%s | LensUp Work" },
  description:
    "Plateforme collaborative pour signaler, documenter et consulter les offres d'emploi suspectes : jobs fantômes, annonces republiées, offres trompeuses ou frauduleuses.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <a
          href="#contenu"
          className="absolute -top-16 left-4 z-10 rounded-md bg-foreground px-3.5 py-2.5 text-background focus:top-3 focus:text-background"
        >
          Aller au contenu
        </a>
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
