import Link from "next/link";

import { LatestReports } from "@/components/latest-reports";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 sm:px-6">
      <section className="max-w-[720px] pt-12 pb-10 sm:pt-20 sm:pb-14">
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

      <section aria-labelledby="h-derniers" className="border-t border-border pt-12 pb-20">
        <LatestReports />
      </section>
    </main>
  );
}
