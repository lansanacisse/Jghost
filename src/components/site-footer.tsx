import Link from "next/link";

const LINKS = [
  { href: "/#methodologie", label: "Méthodologie" },
  { href: "/explorer/", label: "Explorer" },
  { href: "/signaler/", label: "Signaler une offre" },
  { href: "/moderation/", label: "Espace modération (démo)" },
];

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border">
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-x-8 gap-y-3 px-4 pt-6 pb-8 text-sm text-muted-foreground sm:px-6">
        <nav aria-label="Pied de page" className="flex flex-wrap gap-x-5">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-[#b5b5b5]">
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="basis-full">
          GhostJob, observatoire indépendant, prototype 2026. Mentions légales, CGU, confidentialité et politique de
          modération : en préparation avant l&apos;ouverture publique.
        </p>
      </div>
    </footer>
  );
}
