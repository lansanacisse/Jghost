import type { Metadata } from "next";
import Link from "next/link";

import { ModerationQueue } from "@/components/moderation-queue";
import { Brand } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Modération",
  robots: { index: false, follow: false },
};

export default function ModerationPage() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Brand tag="modération" admin />
          <Link href="/" className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground">
            Retour au site public
          </Link>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-[1240px] px-4 pt-12 pb-20 sm:px-6">
        <h1 className="mb-2 text-[clamp(32px,5vw,42px)] leading-tight">File de modération</h1>
        <ModerationQueue />
        <p className="mt-8 text-[13px] text-subtle">Prototype : dossiers fictifs. Les décisions ne sont pas enregistrées.</p>
      </main>
    </>
  );
}
