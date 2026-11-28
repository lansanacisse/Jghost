import { CATEGORIES, REPORTS, STATUS, PUBLIC_STATUSES, catLabel } from './data.js';
import { el, matches, registerRow, registerHead, firstSeen, lastSeen, todayIso } from './ui.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const PLATFORMS = [...new Set(REPORTS.map((r) => r.platform))].sort((a, b) => a.localeCompare(b, 'fr'));
const listParam = (name, allowed) => (params.get(name) || '').split(',').filter((v) => allowed.includes(v));

const state = {
  q: params.get('q') || '',
  motifs: listParam('motif', CATEGORIES.map((c) => c.code)),
  statuses: listParam('statut', PUBLIC_STATUSES),
  platform: PLATFORMS.includes(params.get('plateforme')) ? params.get('plateforme') : '',
  period: ['30', '90'].includes(params.get('periode')) ? params.get('periode') : '',
  doc: params.get('justificatifs') === '1',
  reply: params.get('reponse') === '1',
  sort: ['recent', 'oldest', 'obs'].includes(params.get('tri')) ? params.get('tri') : 'recent'
};

const daysAgo = (iso) => (Date.parse(todayIso()) - Date.parse(iso)) / 86400000;

function applyFilters(except) {
  return REPORTS.filter((r) =>
    matches(r, state.q) &&
    (except === 'motif' || !state.motifs.length || state.motifs.includes(r.cat)) &&
    (except === 'status' || !state.statuses.length || state.statuses.includes(r.status)) &&
    (!state.platform || r.platform === state.platform) &&
    (!state.period || daysAgo(lastSeen(r)) <= Number(state.period)) &&
    (!state.doc || r.doc) &&
    (!state.reply || !!r.reply)
  );
}

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q.trim()) p.set('q', state.q.trim());
  if (state.motifs.length) p.set('motif', state.motifs.join(','));
  if (state.statuses.length) p.set('statut', state.statuses.join(','));
  if (state.platform) p.set('plateforme', state.platform);
  if (state.period) p.set('periode', state.period);
  if (state.doc) p.set('justificatifs', '1');
  if (state.reply) p.set('reponse', '1');
  if (state.sort !== 'recent') p.set('tri', state.sort);
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
}

// Cases à cocher avec le nombre de résultats que chaque option donnerait.
function checkboxes(container, legend, options, selected, key) {
  const base = applyFilters(key);
  container.replaceChildren(el('legend', {}, legend), ...options.map(([value, label]) => {
    const n = base.filter((r) => (key === 'motif' ? r.cat : r.status) === value).length;
    const input = el('input', { type: 'checkbox', value });
    input.checked = selected.includes(value);
    input.addEventListener('change', () => {
      const list = key === 'motif' ? state.motifs : state.statuses;
      if (input.checked) list.push(value); else list.splice(list.indexOf(value), 1);
      render();
    });
    return el('label', { class: 'check' }, input, el('span', {}, label), el('span', { class: 'num' }, String(n)));
  }));
}

function activeTags() {
  const tags = [];
  const add = (label, clear) => tags.push(el('button', { type: 'button', class: 'tag-remove', 'aria-label': 'Retirer le filtre ' + label, onclick: () => { clear(); syncControls(); render(); } }, label, el('span', { 'aria-hidden': 'true' }, ' ×')));
  if (state.q.trim()) add(`« ${state.q.trim()} »`, () => { state.q = ''; });
  state.motifs.forEach((m) => add(catLabel(m), () => state.motifs.splice(state.motifs.indexOf(m), 1)));
  state.statuses.forEach((s) => add(STATUS[s].label, () => state.statuses.splice(state.statuses.indexOf(s), 1)));
  if (state.platform) add(state.platform, () => { state.platform = ''; });
  if (state.period) add(`${state.period} derniers jours`, () => { state.period = ''; });
  if (state.doc) add('Justificatifs publiés', () => { state.doc = false; });
  if (state.reply) add("Réponse de l'entreprise", () => { state.reply = false; });
  return tags;
}

function render() {
  const rows = applyFilters().sort((a, b) => {
    if (state.sort === 'obs') return b.obs - a.obs;
    if (state.sort === 'oldest') return firstSeen(a).localeCompare(firstSeen(b));
    return lastSeen(b).localeCompare(lastSeen(a));
  });

  checkboxes($('f-motif'), 'Motif', CATEGORIES.map((c) => [c.code, c.label]), state.motifs, 'motif');
  checkboxes($('f-status'), 'Statut', PUBLIC_STATUSES.map((s) => [s, STATUS[s].label]), state.statuses, 'status');

  $('list').replaceChildren(...rows.map(registerRow));
  $('list-head').hidden = rows.length === 0;
  $('empty').hidden = rows.length > 0;
  $('count').textContent = rows.length === REPORTS.length
    ? `${rows.length} signalements publiés`
    : `${rows.length} signalement${rows.length > 1 ? 's' : ''} sur ${REPORTS.length}`;

  const tags = activeTags();
  $('active').hidden = tags.length === 0;
  $('active').replaceChildren(...tags, tags.length > 1
    ? el('button', { type: 'button', class: 'link-btn', onclick: resetAll }, 'Tout retirer')
    : null);
  $('filters-count').textContent = tags.length ? `(${tags.length} actif${tags.length > 1 ? 's' : ''})` : '';
  syncUrl();
}

function syncControls() {
  $('q').value = state.q;
  $('f-platform').value = state.platform;
  $('f-period').value = state.period;
  $('f-doc').checked = state.doc;
  $('f-reply').checked = state.reply;
  $('sort').value = state.sort;
}

function resetAll() {
  Object.assign(state, { q: '', motifs: [], statuses: [], platform: '', period: '', doc: false, reply: false });
  syncControls();
  render();
  $('q').focus();
}

$('list-head').replaceWith(Object.assign(registerHead(), { id: 'list-head' }));
$('f-platform').replaceChildren(el('option', { value: '' }, 'Toutes les plateformes'), ...PLATFORMS.map((p) => el('option', { value: p }, p)));
syncControls();

$('search').addEventListener('submit', (e) => { e.preventDefault(); state.q = $('q').value; render(); });
$('q').addEventListener('input', (e) => { state.q = e.target.value; render(); });
$('f-platform').addEventListener('change', (e) => { state.platform = e.target.value; render(); });
$('f-period').addEventListener('change', (e) => { state.period = e.target.value; render(); });
$('f-doc').addEventListener('change', (e) => { state.doc = e.target.checked; render(); });
$('f-reply').addEventListener('change', (e) => { state.reply = e.target.checked; render(); });
$('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('empty-reset').addEventListener('click', resetAll);

// Sur petit écran, les filtres sont repliés par défaut.
if (matchMedia('(max-width: 960px)').matches) $('filters-panel').open = false;
render();
