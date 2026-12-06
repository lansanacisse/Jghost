// Génère supabase/seed.sql à partir des données de démonstration : `npx tsx scripts/generate-seed.ts`.
import { writeFileSync } from "node:fs";

import { REPORTS } from "../src/lib/data";
import { DEMO_EVENTS, DEMO_QUEUE, DEMO_REQUESTS, DEMO_REVIEWS, seedToModReport } from "../src/lib/store/demo-seed";

const q = (v: string | null | undefined): string => (v === null || v === undefined ? "null" : `'${v.replace(/'/g, "''")}'`);
const j = (v: unknown): string => (v === null || v === undefined ? "null" : `${q(JSON.stringify(v))}::jsonb`);

const rows: string[] = [...REPORTS.map(seedToModReport), ...DEMO_QUEUE].map(
  (r) =>
    `(${q(r.id)}, ${q(r.status)}, ${q(r.cat)}, ${q(r.title)}, ${q(r.company)}, ${q(r.contractType)}, ${q(r.city)}, ${q(r.platform)}, ${q(r.url)}, ${q(r.pubDate)}, ${q(r.lastSeen)}, ${q(r.description.padEnd(30, "."))}, ${q(r.experience)}, ${q(r.email)}, ${q(r.sector)}, ${q(r.size)}, ${q(r.submittedAt)}, ${q(r.publishedAt)}, ${q(r.decisionNote)}, ${q(r.reply?.date)}, ${q(r.reply?.text)}, ${j(r.observations)}, ${j(r.history)})`,
);

const events = DEMO_EVENTS.map((e) => `(${q(e.reportId)}, ${q(e.at)}, ${q(e.actor)}, ${q(e.action)}, ${q(e.note)})`);
const requests = DEMO_REQUESTS.map(
  (r) => `(${q(r.reportId)}, ${q(r.kind)}, ${q(r.email)}, ${q(r.message)}, ${q(r.status)}, ${q(r.createdAt)})`,
);

const n = (v: number | null): string => (v === null ? "null" : String(v));
const reviews = DEMO_REVIEWS.map(
  (r) =>
    `(${q(r.id)}, ${q(r.status)}, ${q(r.company)}, ${q(r.title)}, ${q(r.contractType)}, ${q(r.city)}, ${q(r.appliedMonth)}, ${r.interviews}, ${q(r.duration)}, ${q(r.outcome)}, ${n(r.salaryAnnounced)}, ${n(r.salaryOffered)}, ${r.rating}, ${q(`{${r.tags.join(",")}}`)}, ${q(r.comment)}, ${q(r.advice)}, ${q(r.email)}, ${q(r.submittedAt)}, ${q(r.publishedAt)})`,
);

const sql = `-- Données de démonstration (générées par scripts/generate-seed.ts, ne pas modifier à la main).
-- À exécuter après schema.sql. Les entreprises et signalements sont fictifs.

insert into reports (id, status, cat, title, company, contract_type, city, platform, url, pub_date, last_seen,
  description, experience, email, sector, size, submitted_at, published_at, decision_note, reply_date, reply_text,
  observations, history) values
${rows.join(",\n")};

insert into report_events (report_id, at, actor, action, note) values
${events.join(",\n")};

insert into company_requests (report_id, kind, email, message, status, created_at) values
${requests.join(",\n")};

insert into reviews (id, status, company, title, contract_type, city, applied_month, interviews, duration, outcome,
  salary_announced, salary_offered, rating, tags, comment, advice, email, submitted_at, published_at) values
${reviews.join(",\n")};
`;
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log(`seed.sql : ${rows.length} signalements, ${events.length} événements, ${requests.length} demandes, ${reviews.length} avis`);
