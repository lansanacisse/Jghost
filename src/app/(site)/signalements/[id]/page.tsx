import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReportConfirmations, ReportPanel } from "@/components/report-actions";
import { StatusText, toneText } from "@/components/report-row";
import { OBS_KIND, REPORTS, catLabel, findReport, sizeLabel } from "@/lib/data";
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
    description: `Signalement modéré (${catLabel(r.cat).toLowerCase()}) : ${r.title} chez ${r.company}, ${r.region}. Observations, historique et réponse de l'entreprise.`,
  };
}

function Fact({ term, children, className }: { term: string; children: React.ReactNode; className?: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className={cn("m-0", className)}>{children}</dd>
    </>
  );
}

export default async function ReportPage({ params }: Params) {
  const r = findReport((await params).id);
  if (!r) notFound();

  const first = r.history[0]?.date ?? r.date;
  const last = r.history.at(-1)?.date ?? r.date;

  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="pt-6 text-sm text-muted-foreground">
        <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          Signalements
        </Link>{" "}
        / {r.company}
      </nav>

      <article>
        <p className="mt-4 mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{catLabel(r.cat)}</span>
          {r.status === "PUBLISHED" ? <span className="text-published">Publié après modération</span> : <StatusText status={r.status} />}
          <span className="font-mono text-subtle">{r.id}</span>
        </p>
        <h1 className="mb-2 text-[clamp(32px,5vw,44px)] leading-tight">{r.title}</h1>
        <p className="mb-10 text-[17px] text-muted-foreground">
          {[r.company, r.region, r.contract, `diffusée sur ${r.platforms}`].join(", ")}
        </p>

        <div className="flex flex-wrap gap-x-14 gap-y-10">
          <div className="min-w-0 flex-[999_1_560px]">
            <section aria-labelledby="h-obs" className="mb-12">
              <h2 id="h-obs" className="mb-2 text-[28px]">
                Ce qui a été observé
              </h2>
              <dl className="m-0">
                {r.observations.map((o) => (
                  <div key={o.text} className="border-b border-border py-4">
                    <dt className={cn("text-[13px] font-semibold", toneText[OBS_KIND[o.kind].tone])}>{OBS_KIND[o.kind].label}</dt>
                    <dd className="m-0 mt-1 text-zinc-200">{o.text}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="h-hist" className="mb-12">
              <h2 id="h-hist" className="mb-4 text-[28px]">
                Historique de l&apos;annonce
              </h2>
              <ol>
                {r.history.map((h) => (
                  <li key={h.date + h.event} className="flex flex-wrap gap-x-6 border-b border-border py-2.5">
                    <time dateTime={h.date} className="font-mono text-sm text-muted-foreground sm:w-[110px]">
                      {frDate(h.date)}
                    </time>
                    <span>{h.event}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="h-rep" className="mb-12">
              <h2 id="h-rep" className="mb-3 text-[28px]">
                Réponse de l&apos;entreprise
              </h2>
              {r.reply ? (
                <>
                  <p className="mb-3 text-sm text-muted-foreground">
                    Publiée le {frDate(r.reply.date)} par un représentant dont l&apos;identité a été vérifiée.
                  </p>
                  <blockquote className="m-0 rounded-lg bg-card px-5 py-4 text-zinc-200">{r.reply.text}</blockquote>
                </>
              ) : (
                <p className="text-muted-foreground">
                  L&apos;entreprise n&apos;a pas encore répondu. Elle peut le faire à tout moment après vérification de son identité.
                </p>
              )}
            </section>

            <ReportConfirmations obs={r.obs} repub={r.repub} />
          </div>

          <aside aria-label="Synthèse et actions" className="flex min-w-0 flex-[1_1_280px] flex-col gap-3">
            <dl className="m-0 mb-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <Fact term="Secteur">{r.sector}</Fact>
              <Fact term="Taille">
                {r.size} ({sizeLabel(r.size).toLowerCase()})
              </Fact>
              <Fact term="Contrat">{r.contractType}</Fact>
              <Fact term="Signalements">{r.reports}</Fact>
              <Fact term="Observations">{r.obs}</Fact>
              <Fact term="1re observation">{frDate(first)}</Fact>
              <Fact term="Dernier événement">{frDate(last)}</Fact>
              <Fact term="Justificatifs">{r.evidence}</Fact>
              <Fact term="Source" className="font-mono text-[13px] break-all">
                {r.source}
              </Fact>
            </dl>
            <ReportPanel />
          </aside>
        </div>
        <p className="mt-14 text-[13px] text-subtle">
          Un signalement n&apos;est pas une preuve d&apos;irrégularité. Prototype : entreprise fictive.
        </p>
      </article>
    </main>
  );
}
