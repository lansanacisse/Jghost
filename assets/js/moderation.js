import { QUEUE, STATUS } from './data.js';
import { el, chipButton, setInvalid } from './ui.js';

const $ = (id) => document.getElementById(id);
const items = QUEUE.map((q) => ({ ...q, hidden: false, log: [...q.log] }));
const state = { selId: items[0].id, tab: 'todo' };

const TABS = [
  { id: 'todo', label: 'À traiter', test: (i) => i.status === 'PENDING' || i.status === 'NEEDS_INFO' },
  { id: 'contested', label: 'Contestations', test: (i) => i.status === 'CONTESTED' },
  { id: 'all', label: 'Tous', test: () => true }
];

const pad = (n) => String(n).padStart(2, '0');
function stamp() {
  const d = new Date();
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const statusText = (i) => STATUS[i.status].label + (i.hidden ? ' · masqué' : '');
const current = () => items.find((i) => i.id === state.selId);

function setNoteError(on) {
  setInvalid($('note'), on);
  $('note-help').classList.toggle('error', on);
  $('note-help').textContent = on ? 'Un rejet doit être motivé : indiquez la raison.' : 'Obligatoire pour un rejet, facultative sinon.';
}

function decide(apply, { needNote = false } = {}) {
  const note = $('note').value.trim();
  if (needNote && !note) { setNoteError(true); $('note').focus(); return; }
  const item = current();
  const label = apply(item);
  item.log.push(`${stamp()} · ${label}${note ? ' — ' + note : ''}`);
  $('note').value = '';
  setNoteError(false);
  render();
}

function render() {
  const tab = TABS.find((t) => t.id === state.tab);
  const visible = items.filter(tab.test);
  const n = (s) => items.filter((i) => i.status === s).length;
  $('counts').textContent = `${n('PENDING')} en attente · ${n('NEEDS_INFO')} en attente de justificatifs · ${n('CONTESTED')} contestation(s)`;
  $('tabs').replaceChildren(...TABS.map((t) => chipButton(t.label, t.id === state.tab, () => { state.tab = t.id; render(); }, 'alt')));

  $('queue').replaceChildren(...visible.map((i) =>
    el('li', {},
      el('button', {
        type: 'button', 'aria-current': String(i.id === state.selId),
        onclick: () => { state.selId = i.id; setNoteError(false); $('note').value = ''; render(); }
      },
        el('span', { class: 'q-top' }, el('span', {}, `${i.id} · ${i.cat}`), el('span', { class: STATUS[i.status].cls }, statusText(i))),
        el('span', { class: 'q-title' }, i.title),
        el('span', { class: 'q-meta' }, `${i.company} · reçu ${i.age}`)
      )
    )
  ));
  $('queue-empty').hidden = visible.length > 0;

  const s = current();
  $('d-ref').textContent = `${s.id} · ${s.cat}`;
  $('d-status').textContent = statusText(s);
  $('d-status').className = STATUS[s.status].cls;
  $('d-title').textContent = s.title;
  $('d-sub').textContent = `${s.company} · ${s.platform}`;
  $('d-dupes').textContent = s.dupes;
  $('d-evidence').textContent = s.evidence;
  $('d-desc').textContent = s.desc;
  $('d-ai').textContent = s.ai;
  $('d-log').replaceChildren(...s.log.map((l) => el('li', {}, l)));

  $('a-publish').disabled = s.status === 'PUBLISHED';
  $('a-info').disabled = s.status === 'NEEDS_INFO';
  $('a-reject').disabled = s.status === 'REJECTED';
  $('a-hide').textContent = s.hidden ? 'Réafficher' : 'Masquer temporairement';
}

$('a-publish').addEventListener('click', () => decide((i) => { i.status = 'PUBLISHED'; return 'PUBLISHED · publié'; }));
$('a-info').addEventListener('click', () => decide((i) => { i.status = 'NEEDS_INFO'; return 'NEEDS_INFO · justificatifs demandés'; }));
$('a-reject').addEventListener('click', () => decide((i) => { i.status = 'REJECTED'; return 'REJECTED · rejeté'; }, { needNote: true }));
$('a-hide').addEventListener('click', () => decide((i) => { i.hidden = !i.hidden; return i.hidden ? 'masqué temporairement' : 'réaffiché'; }));
$('note').addEventListener('input', () => setNoteError(false));
render();
