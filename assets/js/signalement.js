import { STATUS, OBS_KIND, catLabel, findReport } from './data.js';
import { el, setInvalid, frDate } from './ui.js';

const $ = (id) => document.getElementById(id);
const report = findReport(new URLSearchParams(location.search).get('id') || '');

if (!report) {
  $('crumb').textContent = 'Introuvable';
  $('not-found').hidden = false;
  document.title = 'Signalement introuvable — GhostJob';
} else {
  renderFiche(report);
  setupInteractions(report);
}

function renderFiche(r) {
  const st = STATUS[r.status];
  document.title = `${r.title}, ${r.company} — signalement GhostJob`;
  document.querySelector('meta[name="description"]').content =
    `Signalement modéré (${catLabel(r.cat).toLowerCase()}) : ${r.title} chez ${r.company}, ${r.region}. Observations, historique et réponse de l'entreprise.`;

  $('crumb').textContent = r.company;
  $('f-cat').textContent = catLabel(r.cat);
  $('f-status').textContent = r.status === 'PUBLISHED' ? 'Publié après modération' : st.label;
  $('f-status').className = st.cls;
  $('f-id').textContent = r.id;
  $('f-title').textContent = r.title;
  $('f-sub').textContent = [r.company, r.region, r.contract, 'diffusée sur ' + r.platforms].join(' · ');

  $('f-obs').replaceChildren(...r.observations.map((o) =>
    el('div', {}, el('dt', { class: OBS_KIND[o.kind].cls }, OBS_KIND[o.kind].label), el('dd', {}, o.text))
  ));
  $('f-history').replaceChildren(...r.history.map((h) =>
    el('li', {}, el('time', { datetime: h.date }, frDate(h.date)), el('span', {}, h.event))
  ));
  $('f-reply').replaceChildren(...(r.reply
    ? [el('p', { class: 'caption' }, `Publiée le ${frDate(r.reply.date)} par un représentant dont l'identité a été vérifiée.`),
       el('blockquote', { class: 'reply' }, r.reply.text)]
    : [el('p', { class: 'muted' }, "L'entreprise n'a pas encore répondu. Elle peut le faire à tout moment après vérification de son identité.")]
  ));

  $('f-reports').textContent = String(r.reports);
  $('f-count').textContent = String(r.obs);
  $('f-first').textContent = frDate(r.history[0].date);
  $('f-last').textContent = frDate(r.history[r.history.length - 1].date);
  $('f-evidence').textContent = r.evidence;
  $('f-source').textContent = r.source;
  $('fiche').hidden = false;
}

function setupInteractions(r) {
  // Confirmations communautaires (compteurs de démonstration dérivés du nombre d'observations)
  const base = Math.max(1, Math.round(r.obs * 0.7));
  const CONFIRMS = [
    ["J'ai aussi observé cette annonce", base],
    ["J'ai candidaté", Math.round(base / 2)],
    ["J'ai constaté une republication", r.repub ? Math.max(1, Math.round(base / 3)) : 0],
    ["J'ai des informations complémentaires", 1]
  ];
  $('confirms').replaceChildren(...CONFIRMS.map(([label, n]) => {
    const count = el('span', { class: 'count', 'aria-hidden': 'true' }, String(n));
    const btn = el('button', { type: 'button', class: 'btn btn-sm confirm', 'aria-pressed': 'false', 'aria-label': `${label} (${n})` }, label, count);
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      const total = n + (on ? 1 : 0);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `${label} (${total})`);
      count.textContent = String(total);
    });
    return btn;
  }));

  // Suivi
  $('follow').addEventListener('click', (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(on));
    e.currentTarget.textContent = on ? 'Annonce suivie' : 'Suivre cette annonce';
  });

  // Réponse de l'entreprise ou contestation
  const form = $('request');
  const toggles = document.querySelectorAll('[data-mode]');
  const TITLES = { claim: "Répondre au nom de l'entreprise", contest: 'Contester ou demander une rectification' };

  const close = () => {
    form.hidden = true;
    form.reset();
    $('r-error').textContent = '';
    setInvalid($('r-email'), false);
    setInvalid($('r-msg'), false);
    toggles.forEach((t) => t.setAttribute('aria-expanded', 'false'));
  };
  toggles.forEach((t) => t.addEventListener('click', () => {
    $('request-title').textContent = TITLES[t.dataset.mode];
    form.hidden = false;
    $('request-done').hidden = true;
    toggles.forEach((x) => x.setAttribute('aria-expanded', String(x === t)));
    $('r-email').focus();
  }));
  $('r-cancel').addEventListener('click', close);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('r-email');
    const msg = $('r-msg');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const msgOk = msg.value.trim().length >= 30;
    setInvalid(email, !emailOk);
    setInvalid(msg, emailOk && !msgOk);
    if (!emailOk) { $('r-error').textContent = 'Indiquez une adresse e-mail valide.'; email.focus(); return; }
    if (!msgOk) { $('r-error').textContent = 'Le message doit contenir au moins 30 caractères.'; msg.focus(); return; }
    close();
    $('request-done').hidden = false;
  });
}
