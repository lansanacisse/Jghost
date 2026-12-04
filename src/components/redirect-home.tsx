"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ancienne adresse /explorer/ : renvoie vers l'accueil en gardant les filtres. */
export function RedirectHome() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/" + window.location.search);
  }, [router]);
  return (
    <p className="text-muted-foreground">
      Les signalements sont désormais sur la{" "}
      <Link href="/" className="text-brand underline-offset-4 hover:underline">
        page d&apos;accueil
      </Link>
      .
    </p>
  );
}
