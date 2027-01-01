// Isi jendela album stiker, peringkat, dan rapor (HTML saja).
import { art } from '../../shared/js/art.js';
import { portrait } from '../../shared/js/avatars.js';
import { esc } from '../../shared/js/ui.js';
import { LEVELS, SKILLS, STICKERS, inLang } from '../../shared/js/challenges.js';
import { ranking, reportOf, profileKey } from './records.js';

// Nama bawaan ditampilkan dalam bahasa yang sedang dipakai.
const shown = (name, tx) => { const key = profileKey(name); return key[0] === '#' && tx.names[key.slice(1)] || name; };

const chooser = (entries, chosen, tx) => (entries.length < 2 ? '' : `<div class="who">${entries.map(([key, p]) =>
  `<button type="button" data-who="${esc(key)}" aria-pressed="${key === chosen}"><span class="face">${portrait(p.token)}</span>${esc(shown(p.name, tx))}</button>`).join('')}</div>`);

function album(entries, chosen, tx, lang) {
  const profile = entries.find(([key]) => key === chosen)?.[1];
  if (!profile) return `<p class="hint">${tx.albumEmpty}</p>`;
  const owned = STICKERS.filter(s => profile.stickers[s.art]).length;
  return `${chooser(entries, chosen, tx)}<p class="tally">${tx.albumCount(owned, STICKERS.length)}</p>
    <div class="album">${[...STICKERS].sort((a, b) => Boolean(profile.stickers[b.art]) - Boolean(profile.stickers[a.art])).map(s => {
      const n = profile.stickers[s.art];
      const name = inLang(s.name, lang);
      return n ? `<button type="button" class="sticker" data-say="${esc(name)}"><span>${art(s.art)}</span>${esc(name)}${n > 1 ? `<i>×${n}</i>` : ''}</button>`
        : `<div class="sticker missing" role="img" aria-label="${tx.missing}"><span>${art(s.art)}</span>?</div>`;
    }).join('')}</div>`;
}

function board(records, tx, lang) {
  const list = ranking(records);
  if (!list.length && !records.history.length) return `<p class="hint">${tx.rankEmpty}</p>`;
  const date = at => new Date(at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short' });
  return `<ol class="ranks">${list.map((p, i) => `<li class="${i === 0 && p.wins ? 'first' : ''}"><b>${i + 1}</b><span class="face">${portrait(p.token)}</span>
      <span class="name">${esc(shown(p.name, tx))}<small>${tx.rankDetail(p.games, p.teamWins)}</small></span><span class="wins">${tx.rankWins(p.wins)}</span></li>`).join('')}</ol>
    ${records.history.length ? `<section><h3>${tx.lastGames}</h3><ul class="history">${records.history.slice(0, 10).map(g => {
      const names = g.names.map(n => shown(n, tx));
      const text = g.team ? (g.won ? tx.teamBeat(names) : tx.monkeyBeat(names)) : tx.wonGame(shown(g.won, tx), g.names.filter(n => n !== g.won).map(n => shown(n, tx)));
      return `<li><span>${date(g.at)}</span>${esc(text)}</li>`; }).join('')}</ul></section>` : ''}`;
}

function report(entries, chosen, tx, lang) {
  const profile = entries.find(([key]) => key === chosen)?.[1];
  if (!profile) return `<p class="hint">${tx.reportEmpty}</p>`;
  return `${chooser(entries, chosen, tx)}<p class="hint">${profile.adult ? tx.reportAdult : tx.reportHint}</p>
    ${profile.adult ? '' : `<div class="report">${reportOf(profile).map(({ id, recent, right, level, state }) => {
      const skill = SKILLS.find(s => s.id === id);
      return `<div class="topic ${state}"><div class="pic">${art(skill.art)}</div><div><h3>${inLang(skill.name, lang)}</h3>
        <p>${recent.length ? `${tx.states[state]}. ${tx.levelNow(LEVELS[lang][level])}` : tx.notYet}</p>
        <div class="dots" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${recent[i] === undefined ? '' : recent[i] ? 'yes' : 'no'}"></i>`).join('')}</div></div>
        <b>${recent.length ? `${right}/${recent.length}` : '–'}</b></div>`;
    }).join('')}</div>`}
    <button type="button" class="add" data-forget="${esc(chosen)}">${tx.forget(esc(shown(profile.name, tx)))}</button>`;
}

// view: 'album' | 'ranks' | 'report'
export function recordsHtml(view, records, who, tx, lang) {
  const entries = Object.entries(records.players).filter(([, p]) => view === 'report' || !p.adult);
  const chosen = entries.some(([key]) => key === who) ? who : entries[0]?.[0];
  const tab = (id, label) => `<button type="button" data-view="${id}" aria-pressed="${view === id}">${label}</button>`;
  return `<div class="bar"><h2 id="rec-title">${{ album: tx.album, ranks: tx.ranks, report: tx.report }[view]}</h2><button type="button" id="close-records">${tx.done}</button></div>
    ${view === 'report' ? '' : `<div class="tabs">${tab('album', tx.album)}${tab('ranks', tx.ranks)}</div>`}
    ${view === 'album' ? album(entries, chosen, tx, lang) : view === 'ranks' ? board(records, tx, lang) : report(entries, chosen, tx, lang)}`;
}
