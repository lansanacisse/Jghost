import Image from "next/image";
import { Suspense } from "react";

import heroImage from "@/assets/hero-high-five.jpg";
import { Explorer } from "@/components/explorer";
import { SiteStats } from "@/components/site-stats";

const intro = (
  <>
    <h1 className="mb-6 text-[clamp(38px,5.6vw,68px)] leading-[1.08] font-black tracking-tight text-foreground">
      <span className="block">Ne postulez pas</span> <span className="block text-brand-bright">dans le vide.</span>
    </h1>
    <p className="mb-6 max-w-[520px] text-[17px] text-muted-foreground">
      Consultez les observations de candidats, repérez les annonces qui interrogent et contribuez à rendre le marché de
      l&apos;emploi plus transparent.
    </p>
  </>
);

/** Photo du haut de page, décalée sur un cadre vert comme sur la maquette. Masquée sur mobile et petite tablette. */
const media = (
  <div className="relative hidden w-full pt-6 pl-6 md:block lg:pt-8 lg:pl-8">
    <div aria-hidden="true" className="absolute top-0 right-8 bottom-16 left-0 rounded-[2.25rem] border-2 border-brand-bright/45 lg:right-12 lg:bottom-24 lg:rounded-[2.75rem]" />
    <Image
      src={heroImage}
      alt="Deux collègues se tapent dans la main devant un ordinateur portable"
      priority
      placeholder="blur"
      sizes="(min-width: 1280px) 600px, 50vw"
      className="relative aspect-[4/5] w-full rounded-[2rem] object-cover lg:aspect-[5/4] lg:rounded-[2.5rem]"
    />
  </div>
);

export default function HomePage() {
  return (
    <main id="contenu">
      {/* useSearchParams exige une frontière Suspense en export statique. */}
      <Suspense fallback={<p className="mx-auto max-w-[1240px] px-4 py-16 text-muted-foreground sm:px-6">Chargement des signalements…</p>}>
        <Explorer intro={intro} media={media} afterHero={<SiteStats />} />
      </Suspense>
    </main>
  );
}
