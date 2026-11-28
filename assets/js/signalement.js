import { el, setInvalid } from './ui.js';

const $ = (id) => document.getElementById(id);

// Confirmations communautaires
const CONFIRMS = [
  ['seen', "J'ai aussi observé cette annonce", 11],
  ['applied', "J'ai candidaté", 5],
  ['repost', "J'ai constaté une republication", 4],
  ['info', "J'ai des informations complémentaires", 1]
];
$('confirms').replaceChildren(...CONFIRMS.map(([id, label, n]) => {
  const count = el('span', { class: 'count' }, String(n));
  const btn = el('button', { type: 'button', class: 'btn btn-sm confirm', 'aria-pressed': 'false', 'data-id': id }, label, count);
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    count.textContent = String(n + (on ? 1 : 0));
  });
  return btn;
}));

// Suivi
$('follow').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.textContent = on ? 'Annonce suivie' : 'Suivre cette annonce';
});

// Réponse de l'entreprise / contestation
const form = $('request');
const toggles = document.querySelectorAll('[data-mode]');
const TITLES = { claim: "Répondre au nom de l'entreprise", contest: 'Contester ou demander une rectification' };

function openForm(mode) {
  $('request-title').textContent = TITLES[mode];
  form.dataset.mode = mode;
  form.hidden = false;
  $('request-done').hidden = true;
  toggles.forEach((t) => t.setAttribute('aria-expanded', String(t.dataset.mode === mode)));
  $('r-email').focus();
}
function closeForm() {
  form.hidden = true;
  form.reset();
  $('r-error').textContent = '';
  form.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
  toggles.forEach((t) => t.setAttribute('aria-expanded', 'false'));
}
toggles.forEach((t) => t.addEventListener('click', () => openForm(t.dataset.mode)));
$('r-cancel').addEventListener('click', closeForm);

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
  closeForm();
  $('request-done').hidden = false;
});
