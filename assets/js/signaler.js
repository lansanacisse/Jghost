import { CATEGORIES } from './data.js';
import { el, setInvalid, todayIso } from './ui.js';

const $ = (id) => document.getElementById(id);
const MAX_FILE = 5 * 1024 * 1024;
const MIN_DESC = 30;
const EXTRACT_DELAY = 900; // simule l'appel au service d'extraction

// Plateformes dont le prototype simule une extraction réussie.
const KNOWN = {
  'linkedin.com': 'LinkedIn', 'indeed.com': 'Indeed', 'fr.indeed.com': 'Indeed',
  'welcometothejungle.com': 'Welcome to the Jungle', 'hellowork.com': 'HelloWork', 'apec.fr': 'APEC'
};
let matched = false;

function goTo(step) {
  ['step1', 'step2', 'step3'].forEach((id, i) => { $(id).hidden = i + 1 !== step; });
  document.querySelectorAll('.stepper li').forEach((li) => {
    const n = Number(li.dataset.step);
    li.classList.toggle('done', n < step);
    if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
}

function parseHost(value) {
  try {
    const u = new URL(value.trim());
    return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, '') : '';
  } catch { return ''; }
}

// Étape 1 : URL
const url = $('url');
const urlHelp = $('url-help');
const URL_HELP = urlHelp.textContent;
url.addEventListener('input', () => { setInvalid(url, false); urlHelp.textContent = URL_HELP; urlHelp.classList.remove('error'); });

$('step1').addEventListener('submit', (e) => {
  e.preventDefault();
  const host = parseHost(url.value);
  if (!host) {
    setInvalid(url, true);
    urlHelp.textContent = "Cette adresse n'est pas valide. Copiez le lien complet de l'annonce, commençant par https://.";
    urlHelp.classList.add('error');
    url.focus();
    return;
  }
  const btn = $('extract');
  btn.disabled = true; url.disabled = true;
  btn.textContent = 'Analyse en cours…';
  setTimeout(() => {
    btn.disabled = false; url.disabled = false; btn.textContent = 'Continuer';
    const platform = KNOWN[host];
    matched = !!platform;
    $('title').value = matched ? 'Data Analyst confirmé (H/F)' : '';
    $('company').value = matched ? 'Altamira Conseil' : '';
    $('city').value = matched ? 'Lyon (69)' : '';
    $('platform').value = platform || host;
    $('extract-note').textContent = matched
      ? `Informations récupérées depuis ${host}. Vérifiez-les avant l'envoi.`
      : `Impossible de lire automatiquement ${host}. Complétez les champs vous-même.`;
    goTo(2);
    $('title').focus();
  }, EXTRACT_DELAY);
});

// Étape 2 : détails
$('motifs').replaceChildren(...CATEGORIES.map((c) =>
  el('label', { class: 'motif' },
    el('input', { type: 'radio', name: 'motif', value: c.code }),
    el('span', {}, c.label, el('small', {}, c.desc))
  )
));
$('motifs').addEventListener('change', () => setInvalid($('motif-set'), false));

const today = todayIso();
$('d-pub').max = today;
$('d-last').max = today;

const desc = $('desc');
desc.addEventListener('input', () => { $('desc-count').textContent = String(desc.value.trim().length); });

const file = $('file');
const FILE_HELP = $('file-help').textContent;
file.addEventListener('change', () => {
  const f = file.files[0];
  const help = $('file-help');
  setInvalid(file, false);
  help.classList.remove('error');
  if (!f) { help.textContent = FILE_HELP; return; }
  if (f.size > MAX_FILE) {
    file.value = '';
    setInvalid(file, true);
    help.classList.add('error');
    help.textContent = 'Fichier trop lourd : 5 Mo maximum.';
  } else {
    help.textContent = 'Fichier joint : ' + f.name;
  }
});

$('step2').addEventListener('submit', (e) => {
  e.preventDefault();
  const pub = $('d-pub').value;
  const last = $('d-last').value;
  const checks = [
    [$('title'), !!$('title').value.trim(), "Indiquez l'intitulé du poste."],
    [$('company'), !!$('company').value.trim(), "Indiquez le nom de l'entreprise."],
    [$('d-pub'), !pub || pub <= today, 'La date de publication ne peut pas être dans le futur.'],
    [$('d-last'), !last || (last <= today && (!pub || last >= pub)), 'La dernière observation doit être postérieure à la publication et non future.'],
    [$('motif-set'), !!document.querySelector('input[name="motif"]:checked'), 'Choisissez le motif du signalement.'],
    [desc, desc.value.trim().length >= MIN_DESC, `Décrivez les faits en ${MIN_DESC} caractères minimum.`],
    [$('accept'), $('accept').checked, "Cochez l'attestation et l'acceptation des conditions."]
  ];
  checks.forEach(([node, ok]) => setInvalid(node, !ok));
  const missing = checks.filter(([, ok]) => !ok);
  const box = $('errors');
  if (missing.length) {
    $('error-list').replaceChildren(...missing.map(([, , msg]) => el('li', {}, msg)));
    box.hidden = false;
    box.focus();
    return;
  }
  box.hidden = true;
  $('done-match').textContent = matched
    ? 'Une annonce déjà signalée semble correspondre (GJ-01842). La modération vérifiera le rapprochement.'
    : 'Un modérateur peut vous demander des justificatifs par e-mail.';
  $('match-link').hidden = !matched;
  goTo(3);
  $('done-title').focus();
});

$('back').addEventListener('click', () => { $('errors').hidden = true; goTo(1); url.focus(); });
$('again').addEventListener('click', () => {
  $('step1').reset(); $('step2').reset();
  matched = false;
  $('desc-count').textContent = '0';
  $('file-help').textContent = FILE_HELP;
  $('errors').hidden = true;
  document.querySelectorAll('[aria-invalid]').forEach((n) => setInvalid(n, false));
  goTo(1); url.focus();
});
