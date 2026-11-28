import { CATEGORIES, REPORTS } from './data.js';
import { matches, reportRow, chipButton } from './ui.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const validCat = CATEGORIES.some((c) => c.code === params.get('motif')) ? params.get('motif') : null;
const state = { query: params.get('q') || '', cat: validCat, filter: null, sort: 'date' };

const FILTERS = [
  { id: 'recent', label: 'Moins de 10 jours', test: (r) => daysSince(r.date) <= 10 },
  { id: 'doc', label: 'Avec justificatifs', test: (r) => r.doc },
  { id: 'cont', label: 'Contestés', test: (r) => r.status === 'CONTESTED' },
  { id: 'multi', label: '5 observations ou plus', test: (r) => r.obs >= 5 },
  { id: 'repub', label: 'Republication constatée', test: (r) => r.repub }
];

// Les données de démonstration sont datées de fin novembre 2026 : on mesure l'ancienneté à partir de la plus récente.
const REF = Math.max(...REPORTS.map((r) => Date.parse(r.date)));
function daysSince(iso) { return (REF - Date.parse(iso)) / 86400000; }

function syncUrl() {
  const p = new URLSearchParams();
  if (state.query.trim()) p.set('q', state.query.trim());
  if (state.cat) p.set('motif', state.cat);
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
}

function render() {
  const f = FILTERS.find((x) => x.id === state.filter);
  const rows = REPORTS
    .filter((r) => (!state.cat || r.cat === state.cat) && (!f || f.test(r)) && matches(r, state.query))
    .sort((a, b) => (state.sort === 'obs' ? b.obs - a.obs : b.date.localeCompare(a.date)));

  $('list').replaceChildren(...rows.map((r) => reportRow(r)));
  $('empty').hidden = rows.length > 0;
  $('count').textContent = rows.length + ' résultat(s)';
  $('reset').hidden = !(state.query.trim() || state.cat || state.filter);

  $('cats').replaceChildren(
    ...[{ code: null, label: 'Tous les motifs' }, ...CATEGORIES].map((c) =>
      chipButton(c.label, state.cat === c.code, () => { state.cat = c.code; render(); }))
  );
  $('filters').replaceChildren(
    ...FILTERS.map((x) => chipButton(x.label, state.filter === x.id, () => {
      state.filter = state.filter === x.id ? null : x.id; render();
    }, 'alt'))
  );
  syncUrl();
}

$('q').value = state.query;
$('q').addEventListener('input', (e) => { state.query = e.target.value; render(); });
$('search-form').addEventListener('submit', (e) => e.preventDefault());
$('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('reset').addEventListener('click', () => {
  state.query = ''; state.cat = null; state.filter = null; $('q').value = ''; render(); $('q').focus();
});
render();
