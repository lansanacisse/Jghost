import Link from "next/link";

import { STATUS, catLabel, type Report, type Tone } from "@/lib/data";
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
    <li className="relative rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:border-zinc-700 hover:bg-zinc-900">
      <h3 className="text-lg font-semibold leading-snug tracking-tight">
        <Link
          href={`/signalements/${r.id}/`}
          className="after:absolute after:inset-0 after:rounded-xl hover:text-foreground"
        >
          {r.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {[r.company, r.city, r.contractType, r.platform].join(", ")}, signalé le {frDate(r.date)}
      </p>
      {excerpt && <p className="mt-3 line-clamp-2 text-[15px] text-muted-foreground">{excerpt}</p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span className="text-zinc-300">{catLabel(r.cat)}</span>
        <span className="text-muted-foreground">{r.obs} observations</span>
        <StatusText status={r.status} />
      </p>
    </li>
  );
}
