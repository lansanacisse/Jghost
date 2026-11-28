import Link from "next/link";

import { LatestReports } from "@/components/latest-reports";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/data";

const STEPS = [
  {
    title: "Le candidat signale",
    text: "Il transmet l'URL, choisit un motif et décrit les faits. Les informations de l'annonce sont pré-remplies quand la plateforme le permet, puis vérifiées par l'auteur.",
  },
  {
    title: "Un modérateur relit",
    text: "Rien n'est publié sans examen. La fiche publique distingue les faits vérifiés, les déclarations des utilisateurs et les informations contestées.",
  },
  {
    title: "L'entreprise peut répondre",
    text: "Après vérification de son identité, son représentant peut apporter du contexte, indiquer que le poste est pourvu ou demander une rectification.",
  },
];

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
            <Link href="#methodologie">Lire la méthodologie</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="h-derniers" className="border-t border-border py-12">
        <LatestReports />
      </section>

      <section aria-labelledby="h-def" className="flex flex-wrap gap-x-14 gap-y-8 border-t border-border py-12">
        <div className="min-w-0 flex-[1_1_360px]">
          <h2 id="h-def" className="text-[clamp(26px,4vw,32px)]">
            Ce que l&apos;on peut signaler
          </h2>
          <p className="mt-4 max-w-[440px] text-[#b5b5b5]">
            On parle de « job fantôme » quand une offre ne semble pas correspondre à un recrutement actif. Les autres
            motifs couvrent les situations voisines. Le motif choisi décrit une observation ; il ne qualifie pas
            l&apos;intention de l&apos;employeur.
          </p>
        </div>
        <dl className="m-0 min-w-0 flex-[1_1_360px]">
          {CATEGORIES.map((c) => (
            <div key={c.code} className="border-b border-border py-3">
              <dt className="font-medium">{c.label}</dt>
              <dd className="m-0 text-[15px] text-[#b5b5b5]">{c.desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="methodologie" aria-labelledby="h-methodo" className="scroll-mt-4 border-t border-border pt-12 pb-20">
        <h2 id="h-methodo" className="text-[clamp(26px,4vw,32px)]">
          Méthodologie
        </h2>
        <ol className="mt-6 max-w-[760px]">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-5 border-t border-border py-4 last:border-b">
              <span className="w-7 flex-none font-mono text-subtle">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-[17px] font-semibold">{s.title}</h3>
                <p className="mt-1 text-[#b5b5b5]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[760px] text-[#b5b5b5]">
          <strong className="font-semibold text-foreground">Un signalement n&apos;est pas une preuve d&apos;irrégularité.</strong>{" "}
          GhostJob documente des observations ; il ne se prononce pas sur les intentions des employeurs.
        </p>
      </section>
    </main>
  );
}
