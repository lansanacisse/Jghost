// Conversions entre les données de modération et l'affichage public, communes aux deux modes.

import { findReport, type Report } from "@/lib/data";
import { normalize } from "@/lib/reports";
import { hostOf } from "@/lib/validation";

import type { ModReport } from "./types";

const day = (iso: string): string => iso.slice(0, 10);

/** Version publique d'un signalement publié : aucune donnée privée (e-mail, expérience, notes internes). */
export function toPublicReport(m: ModReport): Report {
  const published = m.publishedAt ? day(m.publishedAt) : day(m.submittedAt);
  const history =
    m.history ??
    [
      m.pubDate ? { date: m.pubDate, event: `Annonce publiée sur ${m.platform}` } : null,
      m.lastSeen ? { date: m.lastSeen, event: "Dernière observation" } : null,
      { date: published, event: "Signalement publié" },
    ]
      .filter((h): h is { date: string; event: string } => h !== null)
      .sort((a, b) => a.date.localeCompare(b.date));
  const host = hostOf(m.url);
  // Signalement de démonstration : on garde ses compteurs et justificatifs détaillés, absents de la base.
  const seed = findReport(m.id);
  const rich = seed
    ? { contract: seed.contract, platforms: seed.platforms, obs: seed.obs, reports: seed.reports, evidence: seed.evidence, source: seed.source, doc: seed.doc, repub: seed.repub }
    : {};
  return {
    id: m.id,
    title: m.title,
    company: m.company,
    city: m.city,
    contract: m.contractType,
    contractType: m.contractType,
    sector: m.sector,
    size: m.size,
    platform: m.platform,
    platforms: m.platform,
    cat: m.cat,
    status: m.status,
    date: published,
    obs: 1,
    reports: 1,
    evidence: "Aucun justificatif publié",
    source: host ? `${host}/…` : "",
    doc: false,
    repub: m.cat === "REPOST",
    observations: m.observations ?? [{ kind: "user", text: m.description }],
    history,
    reply: m.reply,
    ...rich,
  };
}

const words = (s: string): Set<string> => new Set(normalize(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2));

/** Similarité entre deux intitulés (indice de Jaccard sur les mots), de 0 à 1. */
export function titleSimilarity(a: string, b: string): number {
  const x = words(a);
  const y = words(b);
  if (!x.size || !y.size) return 0;
  let common = 0;
  for (const w of x) if (y.has(w)) common++;
  return common / (x.size + y.size - common);
}

/** Signalements probablement en double : même entreprise et intitulé proche. */
export function findDuplicates(
  target: { id: string; company: string; title: string },
  others: { id: string; company: string; title: string }[],
  threshold = 0.5,
): { id: string; score: number }[] {
  return others
    .filter((o) => o.id !== target.id && normalize(o.company) === normalize(target.company))
    .map((o) => ({ id: o.id, score: Math.round(titleSimilarity(o.title, target.title) * 100) / 100 }))
    .filter((d) => d.score >= threshold)
    .sort((a, b) => b.score - a.score);
}
