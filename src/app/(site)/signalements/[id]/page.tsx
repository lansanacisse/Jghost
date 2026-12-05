import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ReportView } from "@/components/report-detail";
import { REPORTS, catLabel, findReport } from "@/lib/data";

type Params = { params: Promise<{ id: string }> };

// Une page statique par signalement publié ; tout autre identifiant mène à la page 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return REPORTS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = findReport((await params).id);
  if (!r) return { title: "Signalement introuvable" };
  return {
    title: `${r.title}, ${r.company}`,
    description: `${catLabel(r.cat)} : ${r.title} chez ${r.company}, ${r.city}. Observations des candidats et historique de l'annonce.`,
  };
}

export default async function ReportPage({ params }: Params) {
  const r = findReport((await params).id);
  if (!r) notFound();
  return <ReportView id={r.id} initial={r} />;
}
