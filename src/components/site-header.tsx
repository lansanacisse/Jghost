"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Brand({ tag, admin = false }: { tag?: string; admin?: boolean }) {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 hover:text-foreground">
      <span className="text-lg font-semibold tracking-tight text-foreground">LensUp Work</span>
      {tag && <span className={cn("hidden text-sm sm:inline", admin ? "text-contested" : "text-muted-foreground")}>{tag}</span>}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const onReportPage = pathname.startsWith("/signaler");
  const active = (prefix: string) => (pathname.startsWith(prefix) ? "page" : undefined);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Navigation principale" className="flex items-center gap-3.5 text-sm sm:gap-6">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className="hidden min-h-11 items-center text-muted-foreground hover:text-foreground sm:inline-flex aria-[current=page]:text-foreground">
            Signalements
          </Link>
          <Link href="/methodologie/" aria-current={active("/methodologie")} className="hidden min-h-11 items-center text-muted-foreground hover:text-foreground sm:inline-flex aria-[current=page]:text-foreground">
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
