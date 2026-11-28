// Aides DOM partagées. Le texte est toujours inséré via textContent (jamais innerHTML).
import { STATUS, catLabel } from './data.js';

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export const normalize = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export function matches(report, query) {
  if (!query.trim()) return true;
  const hay = normalize([report.title, report.company, report.city, report.platform, catLabel(report.cat)].join(' '));
  return normalize(query).split(/\s+/).every((word) => hay.includes(word));
}

/** 2026-11-24 → 24/11/2026 ; 2026-11-24T06:42 → 24/11/2026 06:42 */
export function frDate(iso) {
  const [d, t] = iso.split('T');
  const out = d.split('-').reverse().join('/');
  return t ? `${out} ${t.slice(0, 5)}` : out;
}

export function todayIso() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export function nowIso() {
  const d = new Date();
  return `${todayIso()}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const firstSeen = (r) => r.history[0].date;
export const lastSeen = (r) => r.history[r.history.length - 1].date;

/** aria-invalid doit valoir "true" (et non une chaîne vide) pour être reconnu. */
export function setInvalid(node, invalid) {
  if (invalid) node.setAttribute('aria-invalid', 'true');
  else node.removeAttribute('aria-invalid');
}

export function statusBadge(code) {
  const st = STATUS[code];
  return el('span', { class: 'status ' + st.cls }, st.label);
}

/** Ligne du registre des signalements (accueil et explorateur). */
export function registerRow(r) {
  const href = 'signalement.html?id=' + encodeURIComponent(r.id);
  return el('li', {},
    el('article', { class: 'register-row', 'aria-labelledby': 't-' + r.id },
      el('div', { class: 'register-date' },
        el('time', { datetime: lastSeen(r) }, frDate(lastSeen(r))),
        el('small', {}, 'depuis le ' + frDate(firstSeen(r)))
      ),
      el('div', { class: 'register-main' },
        el('h3', { class: 'register-title', id: 't-' + r.id }, el('a', { href }, r.title)),
        el('p', { class: 'register-meta' }, [r.company, r.region, r.platforms].join(' · ')),
        el('p', { class: 'register-extra' },
          `${r.obs} observations · ${r.reports} signalement${r.reports > 1 ? 's' : ''}` + (r.reply ? ' · réponse de l’entreprise' : ''))
      ),
      el('div', { class: 'register-motif' }, catLabel(r.cat)),
      el('div', { class: 'register-status' }, statusBadge(r.status))
    )
  );
}

export function registerHead() {
  return el('div', { class: 'register-head', 'aria-hidden': 'true' },
    el('span', {}, 'Dernier événement'), el('span', {}, 'Annonce'), el('span', {}, 'Motif'), el('span', {}, 'Statut'));
}
