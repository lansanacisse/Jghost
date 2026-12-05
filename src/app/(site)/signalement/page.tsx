"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { ReportView } from "@/components/report-detail";

/** Fiche d'un signalement publié après l'export du site : /signalement/?id=GJ-02001. */
function DynamicReport() {
  const id = useSearchParams().get("id") ?? "";
  return <ReportView key={id} id={id} initial={null} />;
}

export default function DynamicReportPage() {
  return (
    <Suspense fallback={<main id="contenu" className="mx-auto max-w-[760px] px-4 pt-6 pb-20 text-muted-foreground sm:px-6">Chargement du signalement…</main>}>
      <DynamicReport />
    </Suspense>
  );
}
