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

// Statuts (cahier des charges, § 7.2). Le libellé est toujours affiché en texte.
export const STATUS = {
  RECEIVED: { label: 'Reçu', cls: 'status-received', desc: 'Le signalement vient d’arriver ; les contrôles automatiques sont en cours.' },
  PENDING: { label: 'En attente', cls: 'status-pending', desc: 'En attente d’examen par un modérateur. Non visible du public.' },
  NEEDS_INFO: { label: 'Compléments demandés', cls: 'status-needs_info', desc: 'Le modérateur a demandé des justificatifs à l’auteur.' },
  PUBLISHED: { label: 'Publié', cls: 'status-published', desc: 'Relu par la modération et visible publiquement.' },
  CONTESTED: { label: 'Contesté', cls: 'status-contested', desc: 'L’entreprise ou un tiers conteste tout ou partie des informations ; le signalement reste visible pendant l’examen.' },
  CORRECTED: { label: 'Rectifié', cls: 'status-corrected', desc: 'Des informations ont été corrigées à la suite d’une contestation fondée.' },
  REJECTED: { label: 'Rejeté', cls: 'status-rejected', desc: 'Non publié : faits non documentés, hors périmètre ou contraires à la politique de modération.' },
  ARCHIVED: { label: 'Archivé', cls: 'status-archived', desc: 'Retiré de la consultation courante, conservé pour l’historique.' }
};

// Statuts visibles par le public, dans l'ordre de la légende.
export const PUBLIC_STATUSES = ['PUBLISHED', 'CONTESTED', 'CORRECTED', 'ARCHIVED'];

// Types d'observation affichés sur la fiche publique.
export const OBS_KIND = {
  verified: { label: 'Fait vérifié par la modération', cls: 'kind-verified' },
  user: { label: "Déclaration d'un utilisateur", cls: 'kind-user' },
  contested: { label: 'Information contestée', cls: 'kind-contested' }
};

// Signalements publiés (visibles par le public). Dates au format ISO.
export const REPORTS = [
  {
    id: 'GJ-01842', title: 'Data Analyst confirmé (H/F)', company: 'Altamira Conseil', city: 'Lyon', region: 'Lyon (69)', contract: 'CDI',
    platform: 'LinkedIn', platforms: 'LinkedIn et Indeed', cat: 'REPOST', status: 'PUBLISHED', date: '2026-11-24',
    obs: 14, reports: 3, evidence: '4 captures, dont 2 publiées', source: 'linkedin.com/jobs/view/…', doc: true, repub: true,
    observations: [
      { kind: 'verified', text: "L'annonce a été observée en ligne à 5 dates distinctes entre janvier et novembre 2026, dont 2 republications sous une nouvelle URL." },
      { kind: 'user', text: "« J'ai candidaté en mars, sans réponse. La même offre est réapparue en juin avec un descriptif quasi identique. »" },
      { kind: 'contested', text: "Selon un contributeur, le poste aurait été pourvu en avril. L'entreprise ne l'a pas confirmé." }
    ],
    history: [
      { date: '2026-01-12', event: 'Première observation sur LinkedIn' },
      { date: '2026-03-15', event: 'Nouvelle observation' },
      { date: '2026-06-20', event: 'Republication sous une nouvelle URL' },
      { date: '2026-09-10', event: 'Descriptif modifié : liste des missions réécrite' },
      { date: '2026-11-20', event: 'Nouvelle observation sur Indeed' }
    ],
    reply: { date: '2026-11-26', text: '« Ce poste correspond à un besoin récurrent : nous recrutons plusieurs analystes par an et republions l’offre à chaque ouverture. »' }
  },
  {
    id: 'GJ-01830', title: 'Chargé·e de recrutement', company: 'Brivane Logistique', city: 'Orléans', region: 'Orléans (45)', contract: 'CDI',
    platform: 'Indeed', platforms: 'Indeed', cat: 'GHOST', status: 'CONTESTED', date: '2026-11-22',
    obs: 9, reports: 2, evidence: 'Aucun justificatif publié', source: 'fr.indeed.com/viewjob?…', doc: false, repub: false,
    observations: [
      { kind: 'user', text: "« L'offre est en ligne depuis le printemps ; aucune des trois personnes de mon entourage qui ont postulé n'a reçu de réponse. »" },
      { kind: 'contested', text: "L'entreprise indique que le recrutement est actif et que des entretiens ont eu lieu en octobre." }
    ],
    history: [
      { date: '2026-04-03', event: 'Première observation sur Indeed' },
      { date: '2026-11-22', event: 'Signalement publié' },
      { date: '2026-11-25', event: "Contestation déposée par l'entreprise" }
    ],
    reply: { date: '2026-11-25', text: '« Le poste est toujours ouvert ; plusieurs candidats ont été reçus en entretien en octobre. »' }
  },
  {
    id: 'GJ-01827', title: 'Développeur Full-Stack', company: 'Kerlis Digital', city: 'Nantes', region: 'Nantes (44)', contract: 'CDI',
    platform: 'Welcome to the Jungle', platforms: 'Welcome to the Jungle', cat: 'CLOSED', status: 'PUBLISHED', date: '2026-11-21',
    obs: 6, reports: 1, evidence: '2 captures publiées', source: 'welcometothejungle.com/…', doc: true, repub: false,
    observations: [
      { kind: 'verified', text: "Le profil LinkedIn de l'entreprise annonce l'arrivée d'un développeur full-stack en septembre ; l'offre est toujours en ligne fin novembre." }
    ],
    history: [
      { date: '2026-07-02', event: 'Première observation' },
      { date: '2026-11-21', event: 'Signalement publié' }
    ],
    reply: null
  },
  {
    id: 'GJ-01815', title: 'Assistant·e commercial·e', company: 'Maison Ondine', city: 'Paris', region: 'Paris (75)', contract: 'CDI annoncé',
    platform: 'HelloWork', platforms: 'HelloWork', cat: 'BAIT', status: 'PUBLISHED', date: '2026-11-19',
    obs: 2, reports: 1, evidence: 'Aucun justificatif publié', source: 'hellowork.com/…', doc: false, repub: false,
    observations: [
      { kind: 'user', text: "« L'annonce parle d'un CDI ; en entretien, on m'a proposé un statut d'auto-entrepreneur. »" }
    ],
    history: [{ date: '2026-11-19', event: 'Signalement publié' }],
    reply: null
  },
  {
    id: 'GJ-01809', title: 'Télétravail – saisie de données', company: 'Solvane Services', city: 'À distance', region: 'À distance', contract: 'Non précisé',
    platform: 'Leboncoin', platforms: 'Leboncoin', cat: 'FRAUD', status: 'PUBLISHED', date: '2026-11-18',
    obs: 11, reports: 4, evidence: '3 captures et 1 échange d’e-mails, dont 2 publiés', source: 'leboncoin.fr/…', doc: true, repub: false,
    observations: [
      { kind: 'verified', text: "Quatre signalements indépendants décrivent une demande de paiement d'un « kit de démarrage » avant tout entretien." }
    ],
    history: [
      { date: '2026-11-10', event: 'Première observation' },
      { date: '2026-11-18', event: 'Signalement publié' }
    ],
    reply: null
  },
  {
    id: 'GJ-01790', title: 'Ingénieur·e IA – NLP', company: 'Altamira Conseil', city: 'Paris', region: 'Paris (75)', contract: 'CDI',
    platform: 'LinkedIn', platforms: 'LinkedIn', cat: 'REPOST', status: 'PUBLISHED', date: '2026-11-15',
    obs: 7, reports: 2, evidence: 'Aucun justificatif publié', source: 'linkedin.com/jobs/view/…', doc: false, repub: true,
    observations: [
      { kind: 'user', text: '« Même intitulé et même descriptif republiés trois fois depuis juillet. »' }
    ],
    history: [
      { date: '2026-07-08', event: 'Première observation' },
      { date: '2026-09-14', event: 'Republication constatée' },
      { date: '2026-11-15', event: 'Signalement publié' }
    ],
    reply: null
  },
  {
    id: 'GJ-01744', title: 'Comptable fournisseurs', company: 'Brivane Logistique', city: 'Tours', region: 'Tours (37)', contract: 'CDD',
    platform: 'APEC', platforms: 'APEC', cat: 'GHOST', status: 'PUBLISHED', date: '2026-11-02',
    obs: 3, reports: 1, evidence: 'Aucun justificatif publié', source: 'apec.fr/…', doc: false, repub: true,
    observations: [
      { kind: 'user', text: '« Offre republiée chaque mois depuis mai, sans changement de contenu. »' }
    ],
    history: [
      { date: '2026-05-06', event: 'Première observation' },
      { date: '2026-11-02', event: 'Signalement publié' }
    ],
    reply: null
  }
];

// Dossiers de la file de modération (fictifs).
export const QUEUE = [
  {
    id: 'GJ-01907', cat: 'REPOST', status: 'PENDING', received: '2026-11-28T06:42', title: 'Data Analyst confirmé (H/F)', company: 'Altamira Conseil', platform: 'LinkedIn',
    url: 'linkedin.com/jobs/view/…', dupes: [{ id: 'GJ-01842', score: '0,94' }, { id: 'GJ-01611', score: '0,81' }],
    desc: 'Annonce vue en janvier, mars et juin. Candidature en mars sans réponse ; même descriptif republié sous une nouvelle URL.',
    experience: 'Candidature le 14/03/2026, aucune réponse.',
    evidence: [{ name: 'capture-2026-06-20.png', type: 'Capture d’écran', size: '412 Ko', publishable: false }],
    ai: 'Rapprochement probable avec GJ-01842 : même entreprise, titre identique, descriptif similaire à 94 %.',
    log: [{ at: '2026-11-28T06:42', who: 'Système', what: 'Signalement reçu' }, { at: '2026-11-28T06:42', who: 'Système', what: 'Contrôle automatique des champs : conforme' }]
  },
  {
    id: 'GJ-01903', cat: 'FRAUD', status: 'PENDING', received: '2026-11-28T05:51', title: 'Télétravail – saisie de données', company: 'Solvane Services', platform: 'Leboncoin',
    url: 'leboncoin.fr/…', dupes: [{ id: 'GJ-01809', score: '0,88' }],
    desc: 'Le recruteur demande un paiement pour un « kit de démarrage » avant tout entretien.',
    experience: '',
    evidence: [
      { name: 'annonce.png', type: 'Capture d’écran', size: '388 Ko', publishable: false },
      { name: 'echange-recruteur.pdf', type: 'Échange d’e-mails', size: '96 Ko', publishable: false }
    ],
    ai: 'Le motif « Suspicion d’arnaque » est cohérent avec la demande de paiement préalable décrite.',
    log: [{ at: '2026-11-28T05:51', who: 'Système', what: 'Signalement reçu' }]
  },
  {
    id: 'GJ-01899', cat: 'GHOST', status: 'NEEDS_INFO', received: '2026-11-27T18:10', title: 'Chargé·e de recrutement', company: 'Brivane Logistique', platform: 'Indeed',
    url: 'fr.indeed.com/viewjob?…', dupes: [{ id: 'GJ-01830', score: '0,77' }],
    desc: 'Offre en ligne depuis plus de 6 mois selon l’utilisateur.',
    experience: '',
    evidence: [],
    ai: 'Information manquante : la date de première observation n’est pas justifiée.',
    log: [{ at: '2026-11-27T18:10', who: 'Système', what: 'Signalement reçu' }, { at: '2026-11-27T19:02', who: 'Modérateur A.', what: 'Compléments demandés — Date de première observation non justifiée' }]
  },
  {
    id: 'GJ-01894', cat: 'BAIT', status: 'CONTESTED', received: '2026-11-25T09:30', title: 'Assistant·e commercial·e', company: 'Maison Ondine', platform: 'HelloWork',
    url: 'hellowork.com/…', dupes: [],
    desc: 'Poste présenté comme un CDI ; l’entretien portait sur un statut d’auto-entrepreneur.',
    experience: 'Entretien le 18/11/2026.',
    evidence: [{ name: 'annonce-cdi.png', type: 'Capture d’écran', size: '275 Ko', publishable: true }],
    ai: 'Contestation reçue d’un représentant ; identité en cours de vérification.',
    log: [{ at: '2026-11-25T09:30', who: 'Système', what: 'Signalement reçu' }, { at: '2026-11-25T14:12', who: 'Modérateur B.', what: 'Publié' }, { at: '2026-11-27T10:05', who: 'Entreprise (non vérifiée)', what: 'Contestation déposée : demande de rectification' }]
  }
];

// Décisions de modération et motifs codifiés (une décision défavorable doit être motivée).
export const DECISIONS = [
  { id: 'publish', label: 'Publier', status: 'PUBLISHED', reasons: [], noteRequired: false },
  { id: 'needs_info', label: 'Demander des compléments', status: 'NEEDS_INFO', reasons: ['Date de première observation non justifiée', 'Capture d’écran manquante', 'Description insuffisante', 'Autre'], noteRequired: false },
  { id: 'correct', label: 'Rectifier après contestation', status: 'CORRECTED', reasons: ['Contestation fondée', 'Erreur factuelle de l’auteur', 'Autre'], noteRequired: true },
  { id: 'hide', label: 'Masquer temporairement', status: null, reasons: ['Contestation en cours d’examen', 'Données personnelles à retirer', 'Contenu potentiellement illicite', 'Autre'], noteRequired: true },
  { id: 'unhide', label: 'Réafficher', status: null, reasons: [], noteRequired: false },
  { id: 'reject', label: 'Rejeter', status: 'REJECTED', reasons: ['Faits non documentés', 'Propos accusatoires ou diffamatoires', 'Doublon', 'Hors périmètre', 'Données personnelles', 'Autre'], noteRequired: true }
];

export const catLabel = (code) => (CATEGORIES.find((c) => c.code === code) || {}).label || code;
export const findReport = (id) => REPORTS.find((r) => r.id === id);
