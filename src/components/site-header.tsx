"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Brand({ tag, admin = false }: { tag?: string; admin?: boolean }) {
  return (
    <Link href="/" className="inline-flex min-h-11 items-baseline gap-2.5 pt-2 hover:text-foreground">
      <span className="font-serif text-2xl font-semibold text-foreground">LensUp Work</span>
      {tag && <span className={cn("hidden text-sm sm:inline", admin ? "text-contested" : "text-muted-foreground")}>{tag}</span>}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const onReportPage = pathname.startsWith("/signaler");
  const active = (prefix: string) => (pathname.startsWith(prefix) ? "page" : undefined);

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Brand />
        <nav aria-label="Navigation principale" className="flex items-center gap-3.5 text-[15px] sm:gap-5">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className="hidden min-h-11 sm:inline-flex items-center aria-[current=page]:text-brand">
            Signalements
          </Link>
          <Link href="/methodologie/" aria-current={active("/methodologie")} className="hidden aria-[current=page]:text-brand min-h-11 items-center sm:inline-flex">
            Méthodologie
          </Link>
          {!onReportPage && (
            <Button asChild size="sm" className="px-3 sm:px-4">
              <Link href="/signaler/">
                Signaler<span className="hidden sm:inline">&nbsp;une offre</span>
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
