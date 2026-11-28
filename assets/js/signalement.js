import { OBS_KIND, catLabel, findReport } from './data.js';
import { el, setInvalid, frDate, firstSeen, lastSeen, statusBadge } from './ui.js';

const $ = (id) => document.getElementById(id);
const report = findReport(new URLSearchParams(location.search).get('id') || '');

if (!report) {
  $('crumb').textContent = 'Introuvable';
  $('not-found').hidden = false;
  document.title = 'Signalement introuvable — GhostJob';
} else {
  renderFiche(report);
  setupRequest();
}

function renderFiche(r) {
  document.title = `${r.title}, ${r.company} — GhostJob`;
  document.querySelector('meta[name="description"]').content =
    `Signalement (${catLabel(r.cat).toLowerCase()}) : ${r.title} chez ${r.company}, ${r.region}. Constats, historique de l'annonce et réponse de l'entreprise.`;

  $('crumb').textContent = `${r.company} · ${r.id}`;
  $('f-status').replaceChildren(statusBadge(r.status));
  $('f-cat').textContent = catLabel(r.cat);
  $('f-id').textContent = r.id;
  $('f-title').textContent = r.title;
  $('f-sub').textContent = `${r.company} · ${r.region} · ${r.contract} · diffusée sur ${r.platforms}`;

  $('f-obs').replaceChildren(...r.observations.map((o) =>
    el('div', {}, el('dt', { class: OBS_KIND[o.kind].cls }, OBS_KIND[o.kind].label), el('dd', {}, o.text))
  ));
  $('f-history').replaceChildren(...r.history.map((h) =>
    el('li', {}, el('time', { datetime: h.date }, frDate(h.date)), el('span', {}, h.event))
  ));
  $('f-reply').replaceChildren(...(r.reply
    ? [el('p', { class: 'small muted' }, `Publiée le ${frDate(r.reply.date)} par un représentant dont l'identité a été vérifiée.`),
       el('blockquote', { class: 'reply' }, r.reply.text)]
    : [el('p', { class: 'muted' }, "L'entreprise n'a pas répondu à ce jour. Elle peut le faire à tout moment ; sa réponse sera publiée ici après vérification de son identité.")]
  ));

  $('f-ref').textContent = r.id;
  $('f-reports').textContent = String(r.reports);
  $('f-count').textContent = String(r.obs);
  $('f-first').textContent = frDate(firstSeen(r));
  $('f-last').textContent = frDate(lastSeen(r));
  $('f-evidence').textContent = r.evidence;
  $('f-source').textContent = r.source;
  $('add-obs').href = 'signaler.html?ref=' + encodeURIComponent(r.id);
  $('fiche').hidden = false;
}

function setupRequest() {
  const form = $('request');
  const email = $('r-email');
  const msg = $('r-msg');
  const toggles = document.querySelectorAll('[data-mode]');
  const TITLES = { claim: "Répondre au nom de l'entreprise", contest: 'Contester une information' };

  const showErrors = (emailOk, msgOk) => {
    setInvalid(email, !emailOk); $('r-email-err').hidden = emailOk;
    setInvalid(msg, !msgOk); $('r-msg-err').hidden = msgOk;
  };
  const close = () => {
    form.hidden = true;
    form.reset();
    showErrors(true, true);
    toggles.forEach((t) => t.setAttribute('aria-expanded', 'false'));
  };

  toggles.forEach((t) => t.addEventListener('click', () => {
    $('request-title').textContent = TITLES[t.dataset.mode];
    form.hidden = false;
    $('request-result').hidden = true;
    toggles.forEach((x) => x.setAttribute('aria-expanded', String(x === t)));
    email.focus();
  }));
  $('r-cancel').addEventListener('click', close);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const msgOk = msg.value.trim().length >= 30;
    showErrors(emailOk, msgOk);
    if (!emailOk) { email.focus(); return; }
    if (!msgOk) { msg.focus(); return; }
    close();
    $('request-result').hidden = false;
    $('request-result').focus();
  });
}
