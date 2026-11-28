// Outil de modération (démonstration). L'état vit en mémoire : rien n'est enregistré.
import { QUEUE, STATUS, DECISIONS, catLabel, findReport } from './data.js';
import { el, setInvalid, frDate, nowIso, normalize, statusBadge } from './ui.js';

const $ = (id) => document.getElementById(id);
const ACTOR = 'Vous (démonstration)';
const dossiers = QUEUE.map((d) => ({ ...d, hidden: false, evidence: d.evidence.map((e) => ({ ...e })), log: d.log.map((l) => ({ ...l })) }));

const VIEWS = {
  queue: {
    label: 'File de traitement', title: 'File de traitement',
    desc: 'Signalements en attente d’examen ou de compléments, du plus ancien au plus récent.',
    test: (d) => ['RECEIVED', 'PENDING', 'NEEDS_INFO'].includes(d.status),
    statuses: ['PENDING', 'NEEDS_INFO'],
    empty: 'La file est vide : tous les signalements reçus ont été traités.'
  },
  contested: {
    label: 'Contestations', title: 'Contestations',
    desc: 'Fiches publiées dont une information est contestée. La fiche reste visible pendant l’examen, sauf masquage motivé.',
    test: (d) => d.status === 'CONTESTED',
    statuses: [],
    empty: 'Aucune contestation en cours.'
  },
  audit: { label: 'Journal d’audit', title: 'Journal d’audit', desc: 'Toutes les actions, du plus récent au plus ancien. En production, ce journal doit être conservé côté serveur et ne pas être modifiable.' }
};

const state = { view: 'queue', selId: null, q: '', status: '' };

// ---------- Utilitaires ----------
const current = () => dossiers.find((d) => d.id === state.selId) || null;
function visible() {
  const v = VIEWS[state.view];
  return dossiers
    .filter((d) => v.test(d) && (!state.status || d.status === state.status))
    .filter((d) => !state.q.trim() || normalize([d.id, d.company, d.title].join(' ')).includes(normalize(state.q)))
    .sort((a, b) => a.received.localeCompare(b.received));
}
function log(d, what) { d.log.push({ at: nowIso(), who: ACTOR, what }); }
function flash(text) {
  $('flash').hidden = false;
  $('flash').replaceChildren(el('strong', {}, 'Décision consignée dans le journal'), text, el('p', { class: 'small' }, 'Démonstration : la décision n’est pas enregistrée sur un serveur.'));
  $('flash').focus();
}

function applicable(d) {
  return DECISIONS.filter((x) => {
    switch (x.id) {
      case 'publish': return d.status !== 'PUBLISHED';
      case 'needs_info': return ['RECEIVED', 'PENDING'].includes(d.status);
      case 'correct': return d.status === 'CONTESTED';
      case 'hide': return !d.hidden && ['PUBLISHED', 'CONTESTED', 'CORRECTED'].includes(d.status);
      case 'unhide': return d.hidden;
      case 'reject': return d.status !== 'REJECTED';
      default: return false;
    }
  }).map((x) => (x.id === 'publish' && d.status === 'CONTESTED' ? { ...x, label: 'Maintenir la publication' } : x));
}

// ---------- Navigation ----------
function renderNav() {
  $('views').replaceChildren(...Object.entries(VIEWS).map(([id, v]) => {
    const n = v.test ? dossiers.filter(v.test).length : null;
    return el('li', {}, el('button', {
      type: 'button', 'aria-current': state.view === id ? 'page' : 'false',
      onclick: () => { state.view = id; state.status = ''; state.q = ''; $('q-search').value = ''; $('flash').hidden = true; render(); }
    }, el('span', {}, v.label), n == null ? null : el('span', { class: 'num' }, String(n))));
  }));
}

// ---------- File ----------
function renderQueue() {
  const v = VIEWS[state.view];
  $('q-status').hidden = v.statuses.length === 0;
  $('q-status').replaceChildren(el('option', { value: '' }, 'Tous les statuts'), ...v.statuses.map((s) => el('option', { value: s }, STATUS[s].label)));
  $('q-status').value = state.status;

  const list = visible();
  if (!list.some((d) => d.id === state.selId)) state.selId = list.length ? list[0].id : null;

  $('queue-count').textContent = `${list.length} dossier${list.length > 1 ? 's' : ''}`;
  $('queue').replaceChildren(...list.map((d) => el('li', {},
    el('button', { type: 'button', 'aria-current': String(d.id === state.selId), onclick: () => { state.selId = d.id; $('flash').hidden = true; render(); if (matchMedia('(max-width: 960px)').matches) $('dossier').focus(); } },
      el('span', { class: 'q-line' }, el('span', { class: 'mono' }, d.id), el('span', {}, 'Reçu le ' + frDate(d.received))),
      el('span', { class: 'q-title' }, d.title),
      el('span', { class: 'q-meta' }, `${d.company} · ${catLabel(d.cat)}`),
      el('span', {}, statusBadge(d.status), d.hidden ? el('span', { class: 'status status-hidden' }, 'Masqué') : null)
    )
  )));
  $('queue-empty').hidden = list.length > 0;
  $('queue-empty-text').textContent = state.q || state.status ? 'Aucun dossier ne correspond à cette recherche.' : v.empty;
}

// ---------- Dossier ----------
function renderDossier() {
  const d = current();
  const box = $('dossier');
  if (!d) {
    box.replaceChildren(el('p', { class: 'muted' }, 'Sélectionnez un dossier dans la liste.'));
    return;
  }

  const dupes = d.dupes.length
    ? el('ul', { class: 'evidence' }, ...d.dupes.map((x) => el('li', {},
        findReport(x.id) ? el('a', { href: 'signalement.html?id=' + x.id, target: '_blank', rel: 'noopener' }, `${x.id} (nouvel onglet)`) : el('span', { class: 'mono' }, `${x.id} (non publié)`),
        el('span', { class: 'muted' }, 'Similarité ' + x.score))))
    : el('p', { class: 'muted' }, 'Aucun signalement similaire détecté.');

  const evidence = d.evidence.length
    ? el('ul', { class: 'evidence' }, ...d.evidence.map((e) => {
        const box = el('input', { type: 'checkbox' });
        box.checked = e.publishable;
        box.addEventListener('change', () => {
          e.publishable = box.checked;
          log(d, `Justificatif « ${e.name} » marqué ${e.publishable ? 'publiable' : 'privé'}`);
          renderDossier();
        });
        return el('li', {}, el('span', {}, el('strong', {}, e.name), el('span', { class: 'muted' }, ` — ${e.type}, ${e.size}`)),
          el('label', { class: 'check' }, box, 'Publiable'));
      }))
    : el('p', { class: 'muted' }, 'Aucun justificatif fourni.');

  box.replaceChildren(
    el('header', { class: 'dossier-head' },
      el('p', { class: 'q-line' }, el('span', { class: 'mono' }, d.id), el('span', {}, 'Reçu le ' + frDate(d.received))),
      el('h2', { id: 'd-title' }, d.title),
      el('p', { class: 'muted' }, `${d.company} · ${d.platform}`),
      el('p', {}, statusBadge(d.status), ' ', d.hidden ? el('span', { class: 'status status-hidden' }, 'Masqué') : null)
    ),
    el('h3', {}, 'Signalement'),
    el('dl', { class: 'facts' },
      el('dt', {}, 'Motif'), el('dd', {}, catLabel(d.cat)),
      el('dt', {}, 'Adresse'), el('dd', { class: 'source' }, d.url),
      el('dt', {}, 'Description'), el('dd', {}, d.desc),
      el('dt', {}, 'Candidature (privée)'), el('dd', {}, d.experience || 'Non renseignée')
    ),
    el('h3', {}, 'Justificatifs'),
    evidence,
    el('h3', {}, 'Signalements similaires'),
    dupes,
    el('h3', {}, 'Analyse automatique'),
    el('p', {}, d.ai, ' ', el('span', { class: 'muted' }, 'Suggestion à confirmer : elle ne vaut pas décision.')),
    decisionForm(d),
    el('h3', {}, 'Journal du dossier'),
    el('ol', { class: 'log' }, ...[...d.log].reverse().map((l) => el('li', {}, el('time', { datetime: l.at }, frDate(l.at)), el('span', {}, el('strong', {}, l.who), ' — ', l.what))))
  );
}

function decisionForm(d) {
  const options = applicable(d);
  const reason = el('select', { id: 'dec-reason', class: 'select', 'aria-describedby': 'dec-reason-err' });
  const note = el('textarea', { id: 'dec-note', class: 'textarea', rows: '3', 'aria-describedby': 'dec-note-hint dec-note-err' });
  const reasonField = el('div', { class: 'field', hidden: true },
    el('label', { for: 'dec-reason' }, 'Motif de la décision'), reason,
    el('p', { id: 'dec-reason-err', class: 'field-error', hidden: true }, 'Choisissez un motif.'));
  const noteHint = el('p', { id: 'dec-note-hint', class: 'hint' }, 'Facultative pour cette décision.');
  const noteErr = el('p', { id: 'dec-note-err', class: 'field-error', hidden: true }, 'Une note est obligatoire pour cette décision.');
  const choiceErr = el('p', { id: 'dec-choice-err', class: 'field-error', hidden: true }, 'Choisissez une décision.');

  const chosen = () => {
    const r = form.querySelector('input[name="decision"]:checked');
    return r ? options.find((o) => o.id === r.value) : null;
  };
  const noteRequired = (dec) => dec && (dec.noteRequired || reason.value === 'Autre');
  // Les motifs ne sont reconstruits que lorsque la décision change, pour conserver le motif choisi.
  const refresh = (decisionChanged) => {
    const dec = chosen();
    reasonField.hidden = !dec || dec.reasons.length === 0;
    if (dec && decisionChanged) reason.replaceChildren(el('option', { value: '' }, 'Choisir…'), ...dec.reasons.map((r) => el('option', { value: r }, r)));
    noteHint.textContent = noteRequired(dec) ? 'Obligatoire : expliquez la décision, elle sera versée au journal.' : 'Facultative pour cette décision.';
  };

  const form = el('form', { class: 'decision', novalidate: true, 'aria-labelledby': 'dec-title' },
    el('h3', { id: 'dec-title' }, 'Décision'),
    el('fieldset', { 'aria-describedby': 'dec-choice-err' },
      el('legend', { class: 'label' }, 'Action'),
      el('div', { class: 'choices' }, ...options.map((o) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: 'decision', value: o.id }),
        el('span', {}, el('strong', {}, o.label), o.status ? el('small', {}, 'Nouveau statut : ' + STATUS[o.status].label) : el('small', {}, 'Le statut ne change pas'))
      ))),
      choiceErr
    ),
    reasonField,
    el('div', { class: 'field' }, el('label', { for: 'dec-note' }, 'Note de décision'), note, noteHint, noteErr),
    el('div', { class: 'actions' }, el('button', { type: 'submit', class: 'btn btn-primary' }, 'Enregistrer la décision'))
  );

  form.addEventListener('change', (e) => {
    if (e.target.name === 'decision') { choiceErr.hidden = true; refresh(true); }
    if (e.target === reason) { reasonField.querySelector('.field-error').hidden = true; setInvalid(reason, false); refresh(false); }
  });
  note.addEventListener('input', () => { noteErr.hidden = true; setInvalid(note, false); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dec = chosen();
    if (!dec) { choiceErr.hidden = false; form.querySelector('input[name="decision"]').focus(); return; }
    let ok = true;
    if (dec.reasons.length && !reason.value) { reasonField.querySelector('.field-error').hidden = false; setInvalid(reason, true); reason.focus(); ok = false; }
    if (noteRequired(dec) && !note.value.trim()) { noteErr.hidden = false; setInvalid(note, true); if (ok) note.focus(); ok = false; }
    if (!ok) return;

    const detail = [reason.value, note.value.trim()].filter(Boolean).join(' — ');
    if (dec.id === 'hide') d.hidden = true;
    else if (dec.id === 'unhide') d.hidden = false;
    else d.status = dec.status;
    log(d, dec.label + (detail ? ' — ' + detail : ''));

    const stillHere = VIEWS[state.view].test(d);
    render();
    flash(`${d.id} — ${dec.label}.${stillHere ? '' : ' Le dossier a quitté cette file.'}`);
  });

  return form;
}

// ---------- Journal d'audit ----------
function renderAudit() {
  const rows = dossiers.flatMap((d) => d.log.map((l) => ({ ...l, id: d.id }))).sort((a, b) => b.at.localeCompare(a.at));
  $('audit-rows').replaceChildren(...rows.map((r) => el('tr', {},
    el('td', {}, el('time', { datetime: r.at }, frDate(r.at))), el('td', { class: 'mono' }, r.id), el('td', {}, r.who), el('td', {}, r.what))));
}

// ---------- Rendu ----------
function render() {
  const v = VIEWS[state.view];
  $('view-title').textContent = v.title;
  $('view-desc').textContent = v.desc;
  renderNav();
  const isAudit = state.view === 'audit';
  $('workspace').hidden = isAudit;
  $('audit').hidden = !isAudit;
  if (isAudit) { renderAudit(); return; }
  renderQueue();
  renderDossier();
}

$('q-search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
$('q-status').addEventListener('change', (e) => { state.status = e.target.value; render(); });
render();
