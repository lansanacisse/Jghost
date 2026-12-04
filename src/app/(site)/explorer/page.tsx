import type { Metadata } from "next";

import { RedirectHome } from "@/components/redirect-home";

export const metadata: Metadata = {
  title: "Signalements",
  robots: { index: false, follow: true },
};

export default function ExplorerPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[720px] px-4 pt-12 pb-20 sm:px-6">
      <RedirectHome />
    </main>
  );
}
