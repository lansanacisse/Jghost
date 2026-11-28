// Formulaire de signalement en quatre étapes.
// Aucun serveur n'est connecté : l'étape finale l'indique au lieu de simuler un envoi.
import { CATEGORIES, REPORTS, catLabel, findReport } from './data.js';
import { el, setInvalid, todayIso, frDate, normalize } from './ui.js';

const $ = (id) => document.getElementById(id);
const form = $('report');
const TODAY = todayIso();
const MIN_DESC = 30;
const MAX_FILES = 3;
const MAX_SIZE = 5 * 1024 * 1024;
const STEPS = 4;
let step = 1;

// Plateformes reconnues d'après le nom de domaine (déduction réelle, pas une extraction).
const PLATFORMS = {
  'linkedin.com': 'LinkedIn', 'indeed.com': 'Indeed', 'fr.indeed.com': 'Indeed', 'welcometothejungle.com': 'Welcome to the Jungle',
  'hellowork.com': 'HelloWork', 'apec.fr': 'APEC', 'francetravail.fr': 'France Travail', 'candidat.francetravail.fr': 'France Travail',
  'leboncoin.fr': 'Leboncoin', 'jobteaser.com': 'JobTeaser', 'glassdoor.fr': 'Glassdoor', 'monster.fr': 'Monster', 'cadremploi.fr': 'Cadremploi'
};
const APPLIED = { '': 'Non renseigné', non: 'Non', 'sans-reponse': 'Oui, sans réponse', refus: 'Oui, refus reçu', entretien: 'Oui, entretien obtenu' };

// ---------- Champs ----------
$('motifs').replaceChildren(...CATEGORIES.map((c) =>
  el('label', { class: 'choice' },
    el('input', { type: 'radio', name: 'motif', value: c.code }),
    el('span', {}, el('strong', {}, c.label), el('small', {}, c.desc))
  )
));
['d-pub', 'd-last', 'd-applied'].forEach((id) => { $(id).max = TODAY; });

function hostOf(value) {
  try {
    const u = new URL(value.trim());
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.hostname.replace(/^www\./, '') : '';
  } catch { return ''; }
}
function platformOf(host) {
  if (PLATFORMS[host]) return PLATFORMS[host];
  const parent = Object.keys(PLATFORMS).find((d) => host.endsWith('.' + d));
  return parent ? PLATFORMS[parent] : '';
}

let platformTouched = false;
$('platform').addEventListener('input', () => { platformTouched = true; });
$('url').addEventListener('input', () => {
  const host = hostOf($('url').value);
  if (host && !platformTouched) $('platform').value = platformOf(host) || host;
});

const desc = $('desc');
const updateCount = () => { $('desc-count').textContent = `${desc.value.trim().length} / 2000 caractères (${MIN_DESC} minimum)`; };
desc.addEventListener('input', updateCount);

$('files').addEventListener('change', () => {
  const files = [...$('files').files];
  $('files-list').replaceChildren(...files.map((f) => el('li', {}, `${f.name} — ${Math.round(f.size / 1024)} Ko`)));
});

// Une saisie corrige l'erreur affichée sur le champ concerné.
form.addEventListener('input', (e) => {
  const id = e.target.name === 'motif' ? 'motif' : e.target.id;
  const err = $(id + '-err');
  if (err) err.hidden = true;
  setInvalid(id === 'motif' ? $('motif-set') : e.target, false);
});

// ---------- Validation par étape ----------
function fail(id, message) {
  const err = $(id + '-err');
  if (message) err.textContent = message;
  err.hidden = false;
  setInvalid(id === 'motif' ? $('motif-set') : $(id), true);
  return id;
}

function validate(n) {
  // Repartir d'un état propre pour l'étape validée (une valeur peut avoir changé sans événement de saisie).
  form.querySelector(`.form-step[data-step="${n}"]`).querySelectorAll('.field-error').forEach((e) => { e.hidden = true; });
  form.querySelector(`.form-step[data-step="${n}"]`).querySelectorAll('[aria-invalid]').forEach((x) => setInvalid(x, false));
  const errors = [];
  const add = (id, msg) => errors.push(fail(id, msg));
  if (n === 1) {
    const raw = $('url').value.trim();
    if (!raw) add('url', "Indiquez l'adresse de l'annonce.");
    else if (!hostOf(raw)) add('url', "Cette adresse n'est pas valide. Elle doit commencer par https:// et contenir le nom du site.");
    if (!$('title').value.trim()) add('title');
    if (!$('company').value.trim()) add('company');
    const pub = $('d-pub').value;
    const last = $('d-last').value;
    if (pub && pub > TODAY) add('d-pub');
    if (last && last > TODAY) add('d-last', 'Cette date ne peut pas être dans le futur.');
    else if (last && pub && last < pub) add('d-last', 'Cette date doit être postérieure à la date de publication.');
  }
  if (n === 2) {
    if (!form.querySelector('input[name="motif"]:checked')) add('motif');
    if (desc.value.trim().length < MIN_DESC) add('desc');
    const applied = $('d-applied').value;
    if (applied && applied > TODAY) add('d-applied');
  }
  if (n === 3) {
    const files = [...$('files').files];
    if (files.length > MAX_FILES) add('files', `${MAX_FILES} fichiers au maximum.`);
    else if (files.some((f) => f.size > MAX_SIZE)) add('files', 'Un fichier dépasse 5 Mo.');
    const email = $('email').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) add('email');
    if (!$('accept').checked) add('accept');
  }
  return errors;
}

// ---------- Récapitulatif ----------
function values() {
  const motif = form.querySelector('input[name="motif"]:checked');
  return {
    url: $('url').value.trim(), title: $('title').value.trim(), company: $('company').value.trim(),
    city: $('city').value.trim(), platform: $('platform').value.trim(),
    pub: $('d-pub').value, last: $('d-last').value,
    motif: motif ? motif.value : '', desc: desc.value.trim(),
    applied: $('applied').value, appliedDate: $('d-applied').value,
    files: [...$('files').files].map((f) => f.name), email: $('email').value.trim()
  };
}

const GROUPS = (v) => [
  ['L’annonce', 1, [
    ['Adresse', v.url], ['Intitulé', v.title], ['Entreprise', v.company], ['Lieu', v.city || '—'], ['Plateforme', v.platform || '—'],
    ['Publiée le', v.pub ? frDate(v.pub) : '—'], ['Vue pour la dernière fois le', v.last ? frDate(v.last) : '—']
  ]],
  ['Constats', 2, [
    ['Motif', catLabel(v.motif)], ['Description', v.desc],
    ['Candidature (privée)', APPLIED[v.applied] + (v.appliedDate ? `, le ${frDate(v.appliedDate)}` : '')]
  ]],
  ['Justificatifs et contact', 3, [
    ['Fichiers (privés)', v.files.length ? v.files.join(', ') : 'Aucun'], ['E-mail (privé)', v.email || 'Non communiqué']
  ]]
];

// Rapprochement avec les signalements déjà publiés : même entreprise et intitulé proche.
function similar(v) {
  const words = (s) => new Set(normalize(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2));
  const t = words(v.title);
  return REPORTS.find((r) => {
    if (normalize(r.company) !== normalize(v.company)) return false;
    const rt = words(r.title);
    const common = [...t].filter((w) => rt.has(w)).length;
    return common / Math.max(1, Math.min(t.size, rt.size)) >= 0.5;
  });
}

function renderRecap() {
  const v = values();
  $('recap').replaceChildren(...GROUPS(v).flatMap(([label, n, rows]) => [
    el('div', { class: 'section-head' },
      el('h3', { class: 'recap-group' }, label),
      el('button', { type: 'button', class: 'link-btn', onclick: () => go(n) }, 'Modifier', el('span', { class: 'sr-only' }, ' : ' + label))
    ),
    el('dl', { class: 'recap' }, ...rows.map(([k, val]) => el('div', {}, el('dt', {}, k), el('dd', {}, val))))
  ]));

  const ref = refReport;
  const dup = ref || similar(v);
  $('dup-notice').hidden = !dup;
  if (dup) {
    $('dup-notice').replaceChildren(
      el('strong', {}, ref ? 'Observation complémentaire' : 'Annonce peut-être déjà signalée'),
      ref
        ? `Votre signalement sera proposé au rattachement à la fiche ${dup.id}.`
        : `Un signalement publié concerne la même entreprise et un intitulé proche (${dup.id}). La modération vérifiera s'il s'agit de la même annonce ; votre observation y sera alors ajoutée.`,
      el('div', { class: 'actions' }, el('a', { href: 'signalement.html?id=' + dup.id, target: '_blank', rel: 'noopener' }, `Ouvrir la fiche ${dup.id} (nouvel onglet)`))
    );
  }
}

function recapText() {
  const v = values();
  return ['Signalement GhostJob (non envoyé)', '', ...GROUPS(v).flatMap(([label, , rows]) => [label.toUpperCase(), ...rows.map(([k, val]) => `${k} : ${val}`), ''])].join('\n');
}

// ---------- Navigation ----------
function go(n, focus = true) {
  step = n;
  form.querySelectorAll('.form-step').forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
  document.querySelectorAll('.progress li').forEach((li) => {
    const k = Number(li.dataset.step);
    li.classList.toggle('done', k < n);
    if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  $('prev').hidden = n === 1;
  $('next').textContent = n === STEPS ? 'Soumettre le signalement' : 'Continuer';
  if (n === STEPS) renderRecap();
  form.hidden = false;
  $('result').hidden = true;
  if (focus) $(`s${n}-title`).focus();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step < STEPS) {
    const errors = validate(step);
    if (errors.length) { (errors[0] === 'motif' ? form.querySelector('input[name="motif"]') : $(errors[0])).focus(); return; }
    go(step + 1);
    return;
  }
  // Dernière étape : pas de serveur, on le dit.
  form.hidden = true;
  $('result').hidden = false;
  $('copy-status').textContent = '';
  $('result').focus();
});

$('prev').addEventListener('click', () => go(step - 1));
$('edit').addEventListener('click', () => go(STEPS));
$('restart').addEventListener('click', () => {
  form.reset();
  platformTouched = false;
  $('files-list').replaceChildren();
  updateCount();
  go(1);
});
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(recapText());
    $('copy-status').textContent = 'Récapitulatif copié dans le presse-papiers.';
  } catch {
    $('copy-status').textContent = "La copie a échoué : votre navigateur n'autorise pas l'accès au presse-papiers.";
  }
});

// ---------- Observation complémentaire (?ref=GJ-…) ----------
const refReport = findReport(new URLSearchParams(location.search).get('ref') || '');
if (refReport) {
  $('title').value = refReport.title;
  $('company').value = refReport.company;
  $('city').value = refReport.region;
  $('platform').value = refReport.platform;
  $('ref-notice').hidden = false;
  $('ref-notice').replaceChildren(
    el('strong', {}, `Observation complémentaire pour ${refReport.id}`),
    `Les informations de l'annonce sont reprises de la fiche « ${refReport.title} ». Indiquez l'adresse où vous l'avez vue et vos constats.`
  );
}

updateCount();
go(1, false); // pas de focus forcé au chargement
