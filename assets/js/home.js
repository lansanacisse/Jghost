import { CATEGORIES, REPORTS, STATUS, PUBLIC_STATUSES } from './data.js';
import { el, registerRow, registerHead, lastSeen, statusBadge } from './ui.js';

const $ = (id) => document.getElementById(id);

// Registre : les cinq signalements dont le dernier événement est le plus récent.
const latest = [...REPORTS].sort((a, b) => lastSeen(b).localeCompare(lastSeen(a))).slice(0, 5);
$('latest-head').replaceWith(registerHead());
$('latest').replaceChildren(...latest.map(registerRow));
$('all-link').textContent = `Consulter les ${REPORTS.length} signalements`;

// Répartition par motif, calculée sur les signalements publiés.
$('by-motif').replaceChildren(...CATEGORIES.map((c) => {
  const n = REPORTS.filter((r) => r.cat === c.code).length;
  return el('li', {},
    n
      ? el('a', { href: 'explorer.html?motif=' + c.code }, el('span', {}, c.label), el('span', { class: 'num' }, String(n)))
      : el('span', { class: 'muted', style: null }, c.label + ' — aucun signalement')
  );
}));

// Légende des statuts publics.
$('legend').replaceChildren(...PUBLIC_STATUSES.flatMap((code) => [
  el('dt', {}, statusBadge(code)),
  el('dd', {}, STATUS[code].desc)
]));
