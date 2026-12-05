import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import teamImage from "@/assets/team-collaboration.jpg";

export const metadata: Metadata = {
  title: "Méthodologie",
  description: "Comment un signalement est transmis, relu par un modérateur puis publié, et comment l'entreprise peut répondre.",
};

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

export default function MethodologiePage() {
  return (
    <main id="contenu" className="mx-auto max-w-[720px] px-4 pt-12 pb-20 sm:px-6">
      <h1 className="mb-4 text-[clamp(32px,5vw,42px)] leading-tight">Méthodologie</h1>
      <p className="text-muted-foreground">Un signalement passe par trois étapes avant et après sa publication.</p>
      <div className="relative mt-8 sm:pt-6 sm:pl-6">
        <div aria-hidden="true" className="absolute top-0 right-10 bottom-10 left-0 hidden rounded-[2.25rem] border-2 border-brand-bright/45 sm:block" />
        <Image
          src={teamImage}
          alt="Deux femmes travaillent ensemble devant un ordinateur portable"
          placeholder="blur"
          sizes="(min-width: 768px) 700px, 100vw"
          className="relative aspect-[16/9] w-full rounded-[2rem] object-cover"
        />
      </div>
      <ol className="mt-8 border-t border-border">
        {STEPS.map((s) => (
          <li key={s.title} className="border-b border-border py-4">
            <h2 className="font-sans text-[17px] font-semibold">{s.title}</h2>
            <p className="mt-1 text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-muted-foreground">
        <strong className="font-semibold text-foreground">Un signalement n&apos;est pas une preuve d&apos;irrégularité.</strong>{" "}
        LensUp Work documente des observations, il ne se prononce pas sur les intentions des employeurs.
      </p>
      <p className="mt-4 text-muted-foreground">
        Les motifs possibles sont décrits dans{" "}
        <Link href="/motifs/" className="text-brand underline-offset-4 hover:underline">
          ce que l&apos;on peut signaler
        </Link>
        .
      </p>
    </main>
  );
}
