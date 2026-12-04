import { Suspense } from "react";

import { Explorer } from "@/components/explorer";

export default function HomePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-6">
      <section className="max-w-[760px] pt-12 pb-8 sm:pt-16">
        <h1 className="mb-5 text-[clamp(32px,6vw,54px)] leading-[1.1]">
          Signalez les offres d&apos;emploi suspectes. Consultez ce que d&apos;autres candidats ont observé.
        </h1>
        <p className="max-w-[620px] text-lg text-[#b5b5b5]">
          GhostJob recense les annonces restées en ligne pendant des mois, republiées à intervalles réguliers ou encore
          diffusées après la fin du recrutement. Chaque signalement est relu avant publication, et l&apos;entreprise
          concernée peut répondre.
        </p>
      </section>
      {/* useSearchParams exige une frontière Suspense en export statique. */}
      <Suspense fallback={<p className="text-muted-foreground">Chargement des signalements…</p>}>
        <Explorer />
      </Suspense>
    </main>
  );
}
