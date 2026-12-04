import type { Metadata } from "next";
import Link from "next/link";

import { CATEGORIES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Ce que l'on peut signaler",
  description: "Les motifs de signalement sur LensUp Work : job fantôme, republication, annonce trompeuse et arnaque.",
};

export default function MotifsPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[720px] px-4 pt-12 pb-20 sm:px-6">
      <h1 className="mb-4 text-[clamp(32px,5vw,42px)] leading-tight">Ce que l&apos;on peut signaler</h1>
      <p className="text-muted-foreground">
        On parle de « job fantôme » quand une offre ne semble pas correspondre à un recrutement actif. Les autres motifs
        couvrent les situations voisines. Le motif choisi décrit une observation, il ne qualifie pas l&apos;intention de
        l&apos;employeur.
      </p>
      <dl className="mt-8 border-t border-border">
        {CATEGORIES.map((c) => (
          <div key={c.code} className="border-b border-border py-4">
            <dt className="font-medium">{c.label}</dt>
            <dd className="m-0 mt-1 text-[15px] text-muted-foreground">{c.desc}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-muted-foreground">
        Pour savoir comment un signalement est relu puis publié, consultez la{" "}
        <Link href="/methodologie/" className="text-brand underline-offset-4 hover:underline">
          méthodologie
        </Link>
        .
      </p>
    </main>
  );
}
