import type { Metadata, Viewport } from "next";
// Police Lato auto-hébergée (paquet @fontsource) : aucun appel à un service tiers, ni au build ni à l'exécution.
import "@fontsource/lato/latin-400.css";
import "@fontsource/lato/latin-700.css";
import "@fontsource/lato/latin-900.css";

import { DemoBanner } from "@/components/demo-banner";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "LensUp Work : voyez au-delà des offres d'emploi", template: "%s | LensUp Work" },
  description:
    "Plateforme collaborative pour signaler, documenter et consulter les offres d'emploi suspectes : jobs fantômes, annonces republiées, offres trompeuses ou frauduleuses.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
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
