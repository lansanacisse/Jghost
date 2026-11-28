// Petites aides DOM partagées. Le texte est toujours inséré via textContent.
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

export const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export function matches(report, query) {
  if (!query) return true;
  const hay = normalize([report.title, report.company, report.city, report.platform].join(' '));
  return normalize(query).split(/\s+/).every((word) => hay.includes(word));
}

export const frDate = (iso) => iso.split('-').reverse().join('/');

// Date du jour au format AAAA-MM-JJ, en heure locale.
export function todayIso() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export function reportRow(r, n) {
  const st = STATUS[r.status];
  return el('li', {},
    el('a', { class: 'report', href: 'signalement.html?id=' + encodeURIComponent(r.id) },
      n ? el('span', { class: 'report-n' }, String(n).padStart(2, '0')) : null,
      el('span', { class: 'report-main' },
        el('span', { class: 'report-title' }, r.title),
        el('span', { class: 'report-meta' }, [r.company, r.city, r.platform].join(' · ') + (n ? '' : ' · signalé le ' + frDate(r.date)))
      ),
      el('span', { class: 'report-cat' }, catLabel(r.cat)),
      el('span', { class: 'report-obs' }, r.obs + ' observations'),
      el('span', { class: 'report-status ' + st.cls }, st.label)
    )
  );
}

export function chipButton(label, pressed, onClick, extraClass = '') {
  return el('button', { type: 'button', class: ('chip ' + extraClass).trim(), 'aria-pressed': String(pressed), onclick: onClick }, label);
}

// aria-invalid doit valoir "true" (et non une chaîne vide) pour être reconnu.
export function setInvalid(node, invalid) {
  if (invalid) node.setAttribute('aria-invalid', 'true');
  else node.removeAttribute('aria-invalid');
}
