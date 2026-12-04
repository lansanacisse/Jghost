import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto max-w-[720px] px-4 py-24 sm:px-6">
        <h1 className="mb-4 text-[40px]">Page introuvable</h1>
        <p className="mb-7 text-muted-foreground">
          L&apos;adresse demandée n&apos;existe pas, ou le signalement n&apos;est pas publié ou a été retiré.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Explorer les signalements</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
