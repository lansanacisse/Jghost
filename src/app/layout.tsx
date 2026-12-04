import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";

import { DemoBanner } from "@/components/demo-banner";

import "./globals.css";

// Polices auto-hébergées par Next.js au moment du build : aucun appel à Google à l'exécution.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-source-serif", display: "swap" });

export const metadata: Metadata = {
  title: { default: "LensUp Work : voyez au-delà des offres d'emploi", template: "%s | LensUp Work" },
  description:
    "Plateforme collaborative pour signaler, documenter et consulter les offres d'emploi suspectes : jobs fantômes, annonces republiées, offres trompeuses ou frauduleuses.",
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${inter.variable} ${sourceSerif.variable}`}>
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
