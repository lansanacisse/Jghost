"use client";

import { ScanEyeIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";

export function Brand() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-3 hover:text-foreground">
      <span className="flex flex-col items-center leading-none">
        <ScanEyeIcon className="mb-1 size-6 text-foreground" strokeWidth={2.25} aria-hidden="true" />
        <span className="text-[15px] font-bold tracking-tight text-foreground">LensUp Work</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const onReportPage = pathname.startsWith("/signaler");

  return (
    <header className="relative z-40 bg-hero-from">
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Navigation principale" className="flex items-center gap-3.5 text-sm sm:gap-6">
          <Link
            href="/avis/"
            aria-current={pathname.startsWith("/avis") ? "page" : undefined}
            className="inline-flex min-h-11 items-center text-[15px] text-foreground hover:underline aria-[current=page]:font-semibold"
          >
            Avis<span className="hidden sm:inline">&nbsp;recrutements</span>
          </Link>
          {!onReportPage && (
            <Button asChild className="h-11 px-4 text-[15px] sm:h-12 sm:px-7">
              <Link href="/signaler/">
                <span>
                  Signaler<span className="hidden sm:inline"> une offre</span>
                </span>
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
