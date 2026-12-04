import { Suspense } from "react";

import { Explorer } from "@/components/explorer";

export default function HomePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-6">
      <section className="max-w-[760px] pt-12 pb-8 sm:pt-16">
        <h1 lang="en" className="mb-5 text-[clamp(32px,6vw,54px)] leading-[1.1]">
          See beyond the job.
        </h1>
        <p className="max-w-[620px] text-lg text-[#b5b5b5]">
          Toutes les offres ne disent pas tout. Consultez les signalements, découvrez les observations d&apos;autres
          candidats et identifiez les annonces qui méritent une attention particulière.
        </p>
      </section>
      {/* useSearchParams exige une frontière Suspense en export statique. */}
      <Suspense fallback={<p className="text-muted-foreground">Chargement des signalements…</p>}>
        <Explorer />
      </Suspense>
    </main>
  );
}
