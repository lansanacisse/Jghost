import type { Metadata } from "next";

import { ReportForm } from "@/components/report-form";

export const metadata: Metadata = {
  title: "Signaler une offre d'emploi",
  description: "Signaler une offre d'emploi suspecte à partir de son URL. Chaque signalement est relu avant publication.",
};

export default function ReportPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[720px] px-4 pt-12 pb-20 sm:px-6">
      <h1 className="mb-2 text-[clamp(32px,5vw,42px)] leading-tight">Signaler une offre</h1>
      <p className="mb-7 text-muted-foreground">
        Votre signalement sera relu avant toute publication. Vos coordonnées et votre expérience de candidature ne sont
        jamais publiées.
      </p>
      <ReportForm />
      <p className="mt-8 text-[13px] text-subtle">Prototype : aucune donnée n&apos;est envoyée ni enregistrée.</p>
    </main>
  );
}
