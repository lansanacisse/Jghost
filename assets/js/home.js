import { CATEGORIES, REPORTS } from './data.js';
import { el, matches, reportRow, chipButton } from './ui.js';

const state = { query: '', cat: null };
const $ = (id) => document.getElementById(id);

function render() {
  const rows = REPORTS.slice(0, 5).filter((r) => (!state.cat || r.cat === state.cat) && matches(r, state.query));
  $('list').replaceChildren(...rows.map((r, i) => reportRow(r, i + 1)));
  $('empty').hidden = rows.length > 0;
  const obs = rows.reduce((sum, r) => sum + r.obs, 0);
  const contested = rows.filter((r) => r.status === 'CONTESTED').length;
  $('summary').textContent = `${rows.length} signalement(s) · ${obs} observations · ${contested} contesté(s)`;

  $('chips').replaceChildren(
    ...[{ code: null, label: 'Tous les motifs' }, ...CATEGORIES].map((c) =>
      chipButton(c.label, state.cat === c.code, () => { state.cat = c.code; render(); }))
  );

  // La recherche avancée reprend la recherche en cours.
  const params = new URLSearchParams();
  if (state.query.trim()) params.set('q', state.query.trim());
  if (state.cat) params.set('motif', state.cat);
  $('advanced').href = 'explorer.html' + (params.toString() ? '?' + params : '');
}

$('cats').replaceChildren(...CATEGORIES.map((c) => el('div', {}, el('dt', {}, c.label), el('dd', {}, c.desc))));
$('q').addEventListener('input', (e) => { state.query = e.target.value; render(); });
$('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  location.href = $('advanced').href;
});
$('reset').addEventListener('click', () => { state.query = ''; state.cat = null; $('q').value = ''; render(); $('q').focus(); });
render();
