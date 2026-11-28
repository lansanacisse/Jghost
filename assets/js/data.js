// Données de démonstration : entreprises et signalements fictifs.
// À remplacer par les appels à l'API (Supabase) lors du développement du MVP.

export const CATEGORIES = [
  { code: 'GHOST', label: 'Job fantôme présumé', desc: "L'offre semble ne pas correspondre à un recrutement actif." },
  { code: 'REPOST', label: 'Republication répétée', desc: "L'annonce semble republiée régulièrement." },
  { code: 'CLOSED', label: 'Poste potentiellement pourvu', desc: "L'annonce reste accessible malgré des indices de clôture." },
  { code: 'BAIT', label: 'Annonce trompeuse présumée', desc: "Écart apparent entre l'annonce et le poste proposé." },
  { code: 'FRAUD', label: "Suspicion d'arnaque", desc: "L'annonce présente des caractéristiques potentiellement frauduleuses." },
  { code: 'OTHER', label: 'Autre', desc: 'Autre situation à documenter.' }
];

export const STATUS = {
  PUBLISHED: { label: 'Publié', cls: 'st-published' },
  CONTESTED: { label: 'Contesté', cls: 'st-contested' },
  NEEDS_INFO: { label: 'Infos demandées', cls: 'st-info' },
  PENDING: { label: 'En attente', cls: 'st-pending' },
  REJECTED: { label: 'Rejeté', cls: 'st-contested' }
};

// Signalements publiés (visibles par le public).
export const REPORTS = [
  { id: 'GJ-01842', title: 'Data Analyst confirmé (H/F)', company: 'Altamira Conseil', city: 'Lyon', platform: 'LinkedIn', cat: 'REPOST', obs: 14, status: 'PUBLISHED', date: '2026-11-24', doc: true, repub: true },
  { id: 'GJ-01830', title: 'Chargé·e de recrutement', company: 'Brivane Logistique', city: 'Orléans', platform: 'Indeed', cat: 'GHOST', obs: 9, status: 'CONTESTED', date: '2026-11-22', doc: false, repub: false },
  { id: 'GJ-01827', title: 'Développeur Full-Stack', company: 'Kerlis Digital', city: 'Nantes', platform: 'Welcome to the Jungle', cat: 'CLOSED', obs: 6, status: 'PUBLISHED', date: '2026-11-21', doc: true, repub: false },
  { id: 'GJ-01815', title: 'Assistant·e commercial·e', company: 'Maison Ondine', city: 'Paris', platform: 'HelloWork', cat: 'BAIT', obs: 2, status: 'PUBLISHED', date: '2026-11-19', doc: false, repub: false },
  { id: 'GJ-01809', title: 'Télétravail – saisie de données', company: 'Solvane Services', city: 'À distance', platform: 'Leboncoin', cat: 'FRAUD', obs: 11, status: 'PUBLISHED', date: '2026-11-18', doc: true, repub: false },
  { id: 'GJ-01790', title: 'Ingénieur·e IA – NLP', company: 'Altamira Conseil', city: 'Paris', platform: 'LinkedIn', cat: 'REPOST', obs: 7, status: 'PUBLISHED', date: '2026-11-15', doc: false, repub: true },
  { id: 'GJ-01744', title: 'Comptable fournisseurs', company: 'Brivane Logistique', city: 'Tours', platform: 'APEC', cat: 'GHOST', obs: 3, status: 'PUBLISHED', date: '2026-11-02', doc: false, repub: true }
];

// Dossiers de la file de modération.
export const QUEUE = [
  { id: 'GJ-01907', cat: 'REPOST', status: 'PENDING', title: 'Data Analyst confirmé (H/F)', company: 'Altamira Conseil', platform: 'LinkedIn', age: 'il y a 12 min', dupes: 'GJ-01842 (similarité 0,94), GJ-01611 (0,81, à vérifier)', evidence: '1 capture d’écran', desc: 'Annonce vue en janvier, mars et juin. Candidature en mars sans réponse ; même descriptif republié sous une nouvelle URL.', ai: 'Rapprochement probable avec GJ-01842 : même entreprise, titre identique, descriptif similaire à 94 %.', log: ['28/11 06:42 · RECEIVED · soumission utilisateur', '28/11 06:42 · contrôle automatique : OK'] },
  { id: 'GJ-01903', cat: 'FRAUD', status: 'PENDING', title: 'Télétravail – saisie de données', company: 'Solvane Services', platform: 'Leboncoin', age: 'il y a 1 h', dupes: 'Aucun', evidence: '2 captures, 1 échange d’e-mails', desc: 'Le recruteur demande un paiement pour un « kit de démarrage » avant tout entretien.', ai: 'Le motif FRAUD est cohérent avec la demande de paiement préalable décrite.', log: ['28/11 05:51 · RECEIVED · soumission utilisateur'] },
  { id: 'GJ-01899', cat: 'GHOST', status: 'NEEDS_INFO', title: 'Chargé·e de recrutement', company: 'Brivane Logistique', platform: 'Indeed', age: 'il y a 1 j', dupes: 'GJ-01702 (0,77, à vérifier)', evidence: 'Aucun', desc: 'Offre en ligne depuis plus de 6 mois selon l’utilisateur.', ai: 'Date de première observation non justifiée.', log: ['27/11 · RECEIVED', '27/11 · NEEDS_INFO · justificatif demandé'] },
  { id: 'GJ-01894', cat: 'BAIT', status: 'CONTESTED', title: 'Assistant·e commercial·e', company: 'Maison Ondine', platform: 'HelloWork', age: 'il y a 3 j', dupes: 'Aucun', evidence: '1 capture', desc: 'Poste présenté comme un CDI ; l’entretien portait sur un statut d’auto-entrepreneur.', ai: 'Contestation reçue d’un représentant, identité en cours de vérification.', log: ['25/11 · PUBLISHED', '27/11 · CONTESTED · demande de rectification'] }
];

export const catLabel = (code) => (CATEGORIES.find((c) => c.code === code) || {}).label || code;
