import Link from "next/link";

import { LEGAL, LEGAL_PAGES } from "@/lib/legal";
import { frDate } from "@/lib/reports";
import { cn } from "@/lib/utils";

/** Valeur d'identification : affichée telle quelle, ou signalée « à compléter » tant qu'elle manque. */
export function Value({ value, fallback = "à compléter" }: { value: string | null; fallback?: string }) {
  if (value) return <>{value}</>;
  return <span className="rounded-sm bg-contested/10 px-1.5 text-contested">{fallback}</span>;
}

/** Adresse de contact, en lien mailto quand elle est renseignée. */
export function ContactEmail() {
  return LEGAL.contactEmail ? (
    <a href={`mailto:${LEGAL.contactEmail}`} className="underline underline-offset-4">
      {LEGAL.contactEmail}
    </a>
  ) : (
    <Value value={null} fallback="adresse de contact à compléter" />
  );
}

export function LegalSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="scroll-mt-4 border-t border-border py-8">
      <h2 id={`h-${id}`} className="mb-4 text-[26px]">
        {title}
      </h2>
      <div className="space-y-4 text-zinc-200 [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-1.5 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export function LegalPage({
  title,
  intro,
  current,
  children,
}: {
  title: string;
  intro: React.ReactNode;
  current: (typeof LEGAL_PAGES)[number]["href"];
  children: React.ReactNode;
}) {
  return (
    <main id="contenu" className="mx-auto max-w-[1120px] px-4 pt-12 pb-20 sm:px-6">
      <div className="flex flex-wrap gap-x-14 gap-y-8">
        <div className="min-w-0 max-w-[760px] flex-[999_1_560px]">
          <h1 className="mb-3 text-[clamp(32px,5vw,42px)] leading-tight">{title}</h1>
          <p className="mb-2 text-sm text-muted-foreground">Dernière mise à jour : {frDate(LEGAL.updatedAt)}</p>
          <p className="mb-6 text-[17px] text-muted-foreground">{intro}</p>
          <p role="note" className="mb-2 rounded-md border border-contested/60 px-4 py-3 text-sm text-contested">
            Document provisoire, rédigé pour le prototype. Il doit être complété et validé par un juriste (droit de la
            presse, du numérique et des données personnelles) avant l&apos;ouverture publique du service.
          </p>
          {children}
        </div>

        <nav aria-label="Documents légaux" className="min-w-0 flex-[1_1_220px] text-[15px]">
          <h2 className="mb-2 font-sans text-sm font-medium text-muted-foreground">Documents légaux</h2>
          <ul>
            {LEGAL_PAGES.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  aria-current={p.href === current ? "page" : undefined}
                  className={cn("inline-flex min-h-11 items-center", p.href === current ? "text-brand" : "text-zinc-300")}
                >
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
