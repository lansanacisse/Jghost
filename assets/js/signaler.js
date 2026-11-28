import { CATEGORIES } from './data.js';
import { el, setInvalid } from './ui.js';

const $ = (id) => document.getElementById(id);
const MAX_FILE = 5 * 1024 * 1024;
const MIN_DESC = 30;

// Plateformes dont le prototype simule une extraction réussie.
const KNOWN = {
  'linkedin.com': 'LinkedIn', 'indeed.com': 'Indeed', 'fr.indeed.com': 'Indeed',
  'welcometothejungle.com': 'Welcome to the Jungle', 'hellowork.com': 'HelloWork', 'apec.fr': 'APEC'
};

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
url.addEventListener('input', () => { url.removeAttribute('aria-invalid'); urlHelp.textContent = URL_HELP; urlHelp.classList.remove('error'); });

$('step1').addEventListener('submit', (e) => {
  e.preventDefault();
  const host = parseHost(url.value);
  if (!host) {
    url.setAttribute('aria-invalid', 'true');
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
    $('title').value = platform ? 'Data Analyst confirmé (H/F)' : '';
    $('company').value = platform ? 'Altamira Conseil' : '';
    $('city').value = platform ? 'Lyon (69)' : '';
    $('platform').value = platform || host;
    $('extract-note').textContent = platform
      ? `Informations récupérées depuis ${host}. Vérifiez-les avant l'envoi.`
      : `Impossible de lire automatiquement ${host}. Complétez les champs vous-même.`;
    goTo(2);
    $('title').focus();
  }, 900);
});

// Étape 2 : détails
$('motifs').replaceChildren(...CATEGORIES.map((c) =>
  el('label', { class: 'motif' },
    el('input', { type: 'radio', name: 'motif', value: c.code }),
    el('span', {}, c.label, el('small', {}, c.desc))
  )
));

const desc = $('desc');
desc.addEventListener('input', () => { $('desc-count').textContent = String(desc.value.trim().length); });

const file = $('file');
const FILE_HELP = $('file-help').textContent;
file.addEventListener('change', () => {
  const f = file.files[0];
  const help = $('file-help');
  file.removeAttribute('aria-invalid');
  help.classList.remove('error');
  if (!f) { help.textContent = FILE_HELP; return; }
  if (f.size > MAX_FILE) {
    file.value = '';
    file.setAttribute('aria-invalid', 'true');
    help.classList.add('error');
    help.textContent = 'Fichier trop lourd : 5 Mo maximum.';
  } else {
    help.textContent = 'Fichier joint : ' + f.name;
  }
});

$('step2').addEventListener('submit', (e) => {
  e.preventDefault();
  const checks = [
    [$('title'), !!$('title').value.trim(), "l'intitulé du poste"],
    [$('company'), !!$('company').value.trim(), "le nom de l'entreprise"],
    [$('motif-set'), !!document.querySelector('input[name="motif"]:checked'), 'le motif du signalement'],
    [desc, desc.value.trim().length >= MIN_DESC, `une description des faits (${MIN_DESC} caractères minimum)`],
    [$('accept'), $('accept').checked, "l'attestation et l'acceptation des conditions"]
  ];
  checks.forEach(([node, ok]) => setInvalid(node, !ok));
  const missing = checks.filter(([, ok]) => !ok);
  const box = $('errors');
  if (missing.length) {
    $('error-list').replaceChildren(...missing.map(([, , label]) => el('li', {}, 'Indiquez ' + label + '.')));
    box.hidden = false;
    box.focus();
    return;
  }
  box.hidden = true;
  goTo(3);
  $('done-title').focus();
});

$('back').addEventListener('click', () => { $('errors').hidden = true; goTo(1); url.focus(); });
$('again').addEventListener('click', () => {
  $('step1').reset(); $('step2').reset();
  $('desc-count').textContent = '0';
  $('file-help').textContent = FILE_HELP;
  document.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
  goTo(1); url.focus();
});
