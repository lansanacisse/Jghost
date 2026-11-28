import type { Metadata } from "next";
import { Suspense } from "react";

import { Explorer } from "@/components/explorer";

export const metadata: Metadata = {
  title: "Explorer les signalements",
  description: "Rechercher un signalement d'offre d'emploi par entreprise, poste, ville, plateforme ou motif.",
};

export default function ExplorerPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pt-12 pb-20 sm:px-6">
      <h1 className="mb-2 text-[clamp(32px,5vw,42px)] leading-tight">Explorer les signalements</h1>
      <p className="mb-7 text-[#b5b5b5]">Seuls les signalements relus par la modération apparaissent ici.</p>
      {/* useSearchParams exige une frontière Suspense en export statique. */}
      <Suspense fallback={<p className="text-muted-foreground">Chargement des signalements…</p>}>
        <Explorer />
      </Suspense>
    </main>
  );
}
