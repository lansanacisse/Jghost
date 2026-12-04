import { Suspense } from "react";

import { Explorer } from "@/components/explorer";

export default function HomePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-6">
      <section className="mx-auto max-w-[760px] pt-16 pb-10 text-center sm:pt-24">
        <h1 lang="en" className="mb-5 text-[clamp(40px,8vw,72px)] leading-[1.05] tracking-tighter">
          See beyond the job.
        </h1>
        <p className="mx-auto max-w-[620px] text-lg text-muted-foreground">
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
