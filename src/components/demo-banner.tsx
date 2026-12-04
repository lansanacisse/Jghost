"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useState } from "react";

const MESSAGE = "LensUp Work, prototype 2026. Les entreprises et signalements présentés sont fictifs.";
const COPIES = 6;

/**
 * Bande défilante d'avertissement en haut de page.
 * Accessibilité : le texte est lu une seule fois par les lecteurs d'écran (copies masquées),
 * le défilement peut être mis en pause (WCAG 2.2.2) et il est désactivé si l'utilisateur
 * a demandé moins d'animations dans son système.
 */
export function DemoBanner() {
  const [paused, setPaused] = useState(false);

  return (
    <div role="region" aria-label="Avertissement" className="relative flex items-center border-b border-border bg-card text-sm text-[#c8c8c8]">
      <p className="sr-only">{MESSAGE}</p>
      <div aria-hidden="true" className="min-w-0 flex-1 overflow-hidden">
        <div
          data-paused={paused || undefined}
          className="flex w-max animate-marquee py-2.5 data-[paused]:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none"
        >
          {Array.from({ length: COPIES }, (_, i) => (
            <span key={i} className="shrink-0 px-8 motion-reduce:[&:not(:first-child)]:hidden">
              {MESSAGE}
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Reprendre le défilement" : "Mettre en pause le défilement"}
        className="flex size-11 shrink-0 items-center justify-center border-l border-border text-muted-foreground hover:text-foreground motion-reduce:hidden"
      >
        {paused ? <PlayIcon className="size-4" aria-hidden="true" /> : <PauseIcon className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
