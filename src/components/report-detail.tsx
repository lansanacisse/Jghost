"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CompanyResponse, ReportActions, ReportConfirmations } from "@/components/report-actions";
import { toneText } from "@/components/report-row";
import { OBS_KIND, catLabel, shownContract, sizeLabel, type Report } from "@/lib/data";
import { frDate } from "@/lib/reports";
import { getStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * Fiche publique d'un signalement. `initial` vient de l'export statique (signalements de démonstration) ;
 * la version à jour est ensuite lue dans la couche de données (réponse d'entreprise, contestation…).
 */
export function ReportView({ id, initial }: { id: string; initial: Report | null }) {
  const [r, setR] = useState<Report | null>(initial);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">(initial ? "ready" : "loading");

  useEffect(() => {
    let alive = true;
    getStore()
      .getPublished(id)
      .then((found) => {
        if (!alive) return;
        if (found) {
          setR(found);
          setState("ready");
          if (!initial) document.title = `${found.title}, ${found.company} | LensUp Work`;
        } else if (!initial) setState("missing");
      })
      .catch(() => alive && !initial && setState("error"));
    return () => {
      alive = false;
    };
  }, [id, initial]);

  return (
    <main id="contenu" className="mx-auto max-w-[760px] px-4 pb-20 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="pt-6 text-sm">
        <Link href="/" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">
          Signalements
        </Link>
      </nav>
      {state === "loading" && <p className="mt-6 text-muted-foreground">Chargement du signalement…</p>}
      {(state === "missing" || state === "error") && (
        <div className="mt-6">
          <h1 className="mb-3 text-[clamp(30px,5vw,40px)] leading-tight">Signalement introuvable</h1>
          <p className="text-muted-foreground">
            {state === "error"
              ? "Le signalement n'a pas pu être chargé. Réessayez dans quelques instants."
              : "Ce signalement n'existe pas ou n'est pas publié."}
          </p>
        </div>
      )}
      {state === "ready" && r && <ReportArticle r={r} />}
    </main>
  );
}

function ReportArticle({ r }: { r: Report }) {
  const facts: [string, React.ReactNode][] = [
    ["Motif", catLabel(r.cat)],
    ["Observations", r.obs],
    ["Première observation", frDate(r.history[0]?.date ?? r.date)],
    ["Secteur", r.sector || "Non renseigné"],
    ["Taille", r.size ? <abbr title={sizeLabel(r.size)}>{r.size}</abbr> : "Non renseignée"],
    ["Diffusée sur", r.platforms || "Non renseigné"],
  ];

  return (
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
        <CompanyResponse reportId={r.id} />
        <p className="mt-4 text-[13px] text-subtle">Un signalement n&apos;est pas une preuve d&apos;irrégularité.</p>
      </footer>
    </article>
  );
}
