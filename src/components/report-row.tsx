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

/** Ligne de liste : numérotée sur l'accueil, datée dans l'explorateur. */
export function ReportRow({ report: r, index }: { report: Report; index?: number }) {
  return (
    <li className="border-b border-border">
      <Link
        href={`/signalements/${r.id}/`}
        className="group flex flex-wrap items-center gap-x-5 gap-y-1 px-2 py-4 hover:bg-card hover:text-foreground"
      >
        {index !== undefined && (
          <span className="hidden w-7 font-mono text-sm text-subtle sm:inline">{String(index).padStart(2, "0")}</span>
        )}
        <span className="min-w-0 flex-[1_1_340px]">
          <span className="block font-serif text-xl">{r.title}</span>
          <span className="block text-sm text-muted-foreground">
            {[r.company, r.city, r.contractType, r.platform].join(", ")}
            {index === undefined && `, signalé le ${frDate(r.date)}`}
          </span>
        </span>
        <span className="text-sm text-[#c8c8c8] sm:w-[190px]">{catLabel(r.cat)}</span>
        <span className="text-sm text-muted-foreground sm:w-[120px]">{r.obs} observations</span>
        <StatusText status={r.status} className="text-sm sm:w-[100px]" />
      </Link>
    </li>
  );
}
