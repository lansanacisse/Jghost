import Link from "next/link";

import { STATUS, catLabel, reportHref, shownContract, type Report, type Tone } from "@/lib/data";
import { frDate } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const toneText: Record<Tone, string> = {
  published: "text-published",
  contested: "text-contested",
  info: "text-info",
  pending: "text-pending",
};

export function StatusText({ status, className }: { status: Report["status"]; className?: string }) {
  const st = STATUS[status];
  return <span className={cn(toneText[st.tone], className)}>{st.label}</span>;
}

/** Carte de résultat : intitulé, informations clés et premier constat. */
export function ReportCard({ report: r }: { report: Report }) {
  const excerpt = (r.observations.find((o) => o.kind === "verified") ?? r.observations[0])?.text;
  return (
    <li className="relative rounded-2xl bg-card px-6 py-5 shadow-[0_4px_20px_-8px_rgba(58,61,59,0.18)] ring-1 ring-border transition-shadow hover:shadow-[0_10px_30px_-10px_rgba(70,122,34,0.35)]">
      <h3 className="text-lg font-semibold leading-snug tracking-tight">
        <Link
          href={reportHref(r.id)}
          className="after:absolute after:inset-0 after:rounded-2xl hover:text-brand focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
        >
          {r.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {[r.company, r.city, shownContract(r.contractType), r.platform].filter(Boolean).join(", ")}, signalé le {frDate(r.date)}
      </p>
      {excerpt && <p className="mt-3 line-clamp-2 text-[15px] text-muted-foreground">{excerpt}</p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span className="text-zinc-300">{catLabel(r.cat)}</span>
        <span className="text-muted-foreground">{r.obs} observations</span>
      </p>
    </li>
  );
}
