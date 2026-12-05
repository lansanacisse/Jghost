import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CompanyResponse, ReportActions, ReportConfirmations } from "@/components/report-actions";
import { toneText } from "@/components/report-row";
import { OBS_KIND, REPORTS, catLabel, findReport, shownContract } from "@/lib/data";
import { frDate } from "@/lib/reports";
import { cn } from "@/lib/utils";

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

  const facts: [string, React.ReactNode][] = [
    ["Motif", catLabel(r.cat)],
    ["Observations", r.obs],
    ["Première observation", frDate(r.history[0]?.date ?? r.date)],
    ["Secteur", r.sector],
    ["Taille", r.size],
    ["Diffusée sur", r.platforms],
  ];

  return (
    <main id="contenu" className="mx-auto max-w-[760px] px-4 pb-20 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="pt-6 text-sm">
        <Link href="/" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">
          Signalements
        </Link>
      </nav>

      <article>
        <header className="mt-2 border-b border-border pb-8">
          <h1 className="mb-2 text-[clamp(30px,5vw,40px)] leading-tight">{r.title}</h1>
          <p className="mb-6 text-lg text-muted-foreground">{[r.company, r.city, shownContract(r.contractType)].filter(Boolean).join(", ")}</p>
          <dl className="m-0 mb-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-[13px] text-muted-foreground">{term}</dt>
                <dd className="m-0 text-[15px]">{value}</dd>
              </div>
            ))}
          </dl>
          <ReportActions />
        </header>

        <section aria-labelledby="h-obs" className="py-10">
          <h2 id="h-obs" className="mb-2 text-xl">
            Observations
          </h2>
          <ul>
            {r.observations.map((o) => (
              <li key={o.text} className="border-b border-border py-4 last:border-b-0">
                <p className={cn("mb-1 text-[13px] font-medium", toneText[OBS_KIND[o.kind].tone])}>{OBS_KIND[o.kind].label}</p>
                <p className="text-zinc-200">{o.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="h-hist" className="border-t border-border py-10">
          <h2 id="h-hist" className="mb-4 text-xl">
            Historique
          </h2>
          <ol>
            {r.history.map((h) => (
              <li key={h.date + h.event} className="flex flex-col py-1.5 sm:flex-row sm:gap-x-6">
                <time dateTime={h.date} className="shrink-0 font-mono text-sm text-muted-foreground sm:w-[100px]">
                  {frDate(h.date)}
                </time>
                <span>{h.event}</span>
              </li>
            ))}
          </ol>
        </section>

        {r.reply && (
          <section aria-labelledby="h-rep" className="border-t border-border py-10">
            <h2 id="h-rep" className="mb-1 text-xl">
              Réponse de l&apos;entreprise
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">Le {frDate(r.reply.date)}, identité vérifiée</p>
            <blockquote className="m-0 rounded-lg bg-card px-5 py-4 text-zinc-200">{r.reply.text}</blockquote>
          </section>
        )}

        <div className="border-t border-border py-10">
          <ReportConfirmations obs={r.obs} repub={r.repub} />
        </div>

        <footer className="border-t border-border pt-6">
          <CompanyResponse />
          <p className="mt-4 text-[13px] text-subtle">Un signalement n&apos;est pas une preuve d&apos;irrégularité.</p>
        </footer>
      </article>
    </main>
  );
}
