import Link from "next/link";

import { LEGAL_PAGES } from "@/lib/legal";

const LINKS = [
  { href: "/methodologie/", label: "Méthodologie" },
  { href: "/motifs/", label: "Ce que l'on peut signaler" },
  { href: "/", label: "Signalements" },
  { href: "/signaler/", label: "Signaler une offre" },
  { href: "/moderation/", label: "Espace modération (démo)" },
];

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-4 pt-6 pb-8 text-sm text-muted-foreground sm:px-6">
        <nav aria-label="Pied de page" className="flex flex-wrap gap-x-5">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-muted-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-5">
          {LEGAL_PAGES.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
