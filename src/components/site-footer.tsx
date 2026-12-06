import Link from "next/link";

import { LEGAL_PAGES } from "@/lib/legal";

type FooterLink = { href: string; label: string };

/* Liens du pied de page, rangés par catégorie. */
const SECTIONS: { title: string; links: readonly FooterLink[] }[] = [
  {
    title: "Le projet",
    links: [
      { href: "/", label: "Signalements" },
      { href: "/avis/", label: "Avis sur les recrutements" },
      { href: "/methodologie/", label: "Méthodologie" },
    ],
  },
  {
    title: "Participer",
    links: [
      { href: "/signaler/", label: "Signaler une offre" },
      { href: "/laisser-un-avis/", label: "Laisser un avis" },
      { href: "/motifs/", label: "Ce que l'on peut signaler" },
    ],
  },
  {
    title: "Informations légales",
    links: LEGAL_PAGES,
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border">
      <div className="mx-auto grid max-w-[1120px] gap-8 px-4 pt-8 pb-10 text-sm text-muted-foreground sm:grid-cols-3 sm:px-6">
        {SECTIONS.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <h2 className="mb-2 text-sm font-semibold text-foreground">{section.title}</h2>
            <ul className="m-0 list-none p-0">
              {section.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-muted-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
