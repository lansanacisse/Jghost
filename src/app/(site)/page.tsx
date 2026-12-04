import Link from "next/link";
import { Suspense } from "react";

import { Explorer } from "@/components/explorer";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-6">
      <section className="max-w-[720px] pt-12 pb-10 sm:pt-16">
        <h1 className="mb-5 text-[clamp(32px,6vw,54px)] leading-[1.1]">
          Signalez les offres d&apos;emploi suspectes. Consultez ce que d&apos;autres candidats ont observé.
        </h1>
        <p className="mb-8 max-w-[620px] text-lg text-[#b5b5b5]">
          GhostJob recense les annonces restées en ligne pendant des mois, republiées à intervalles réguliers ou encore
          diffusées après la fin du recrutement. Chaque signalement est relu avant publication, et l&apos;entreprise
          concernée peut répondre.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/signaler/">Signaler une offre</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/methodologie/">Lire la méthodologie</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="h-signalements" className="border-t border-border pt-10">
        <h2 id="h-signalements" className="mb-2 text-[clamp(26px,4vw,32px)]">
          Signalements
        </h2>
        <p className="mb-7 text-[#b5b5b5]">Seuls les signalements relus par la modération apparaissent ici.</p>
        {/* useSearchParams exige une frontière Suspense en export statique. */}
        <Suspense fallback={<p className="text-muted-foreground">Chargement des signalements…</p>}>
          <Explorer />
        </Suspense>
      </section>
    </main>
  );
}
