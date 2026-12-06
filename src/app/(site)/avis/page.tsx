import type { Metadata } from "next";
import Link from "next/link";

import { ReviewsList } from "@/components/reviews-list";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Avis sur les recrutements",
  description: "Avis de candidats sur les processus de recrutement : étapes, délais, réponse reçue et salaire proposé.",
};

export default function ReviewsPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pt-12 pb-20 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[640px]">
          <h1 className="mb-2 text-[clamp(32px,5vw,42px)] leading-tight">Avis sur les recrutements</h1>
          <p className="text-muted-foreground">
            Étapes, délais, réponse reçue et salaire réellement proposé : des candidats racontent comment leur candidature
            s&apos;est passée. Chaque avis est relu avant publication et reste anonyme.
          </p>
        </div>
        <Button asChild>
          <Link href="/laisser-un-avis/">Laisser un avis</Link>
        </Button>
      </div>
      <ReviewsList />
    </main>
  );
}
