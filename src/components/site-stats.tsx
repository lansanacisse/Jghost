import { REPORTS } from "@/lib/data";
import { LONG_RUNNING_DAYS, siteStats } from "@/lib/reports";
import { cn } from "@/lib/utils";

const MONTHS = Math.round(LONG_RUNNING_DAYS / 30);

/** Accord du libellé : « 1 offre signalée », « 7 offres signalées ». */
const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

/** Chiffres clés de l'accueil, calculés à partir des signalements publiés. */
export function SiteStats() {
  const s = siteStats(REPORTS);
  const items: { value: number; label: string }[] = [
    { value: s.offers, label: plural(s.offers, "offre signalée", "offres signalées") },
    { value: s.companies, label: plural(s.companies, "entreprise concernée", "entreprises concernées") },
    { value: s.verified, label: plural(s.verified, "signalement vérifié", "signalements vérifiés") },
    {
      value: s.longRunning,
      label: `${plural(s.longRunning, "offre toujours diffusée", "offres toujours diffusées")} après ${MONTHS} mois`,
    },
    { value: s.replies, label: plural(s.replies, "réponse d'entreprise", "réponses d'entreprises") },
  ];

  return (
    <section aria-labelledby="h-chiffres" className="mx-auto max-w-[1240px] px-4 pt-4 pb-6 sm:px-6">
      <h2 id="h-chiffres" className="mb-4 text-xl font-bold">
        LensUp Work en chiffres
      </h2>
      <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item, i) => (
          <div
            key={item.label}
            className={cn(
              "flex flex-col rounded-2xl bg-card px-5 py-4 shadow-[0_4px_20px_-8px_rgba(58,61,59,0.18)] ring-1 ring-border",
              i === 0 && "col-span-2 sm:col-span-1",
            )}
          >
            <dt className="order-2 text-sm leading-snug text-muted-foreground">{item.label}</dt>
            <dd className="order-1 m-0 text-4xl leading-none font-black tracking-tight text-foreground tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[13px] text-subtle">
        Calculés sur les signalements publiés. Un signalement est vérifié quand la modération a contrôlé au moins un fait ;
        une offre est toujours diffusée quand elle est encore observée en ligne {MONTHS} mois ou plus après sa première
        observation.
      </p>
    </section>
  );
}
