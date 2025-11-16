import { $, $$, el, clamp, get, set, calm, buzz, burst, drag, fx, play, song, start } from './kit.js';
import { options, first, things, last } from './words.js';
start(options);

const book = $('.book'), next = $('.next'), prev = $('.prev'), where = $('.where'), stage = $('.stage'), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const heart = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 92C18 68 6 52 6 33 6 8 40 6 50 28 60 6 94 8 94 33c0 19-12 35-44 59Z" fill="#e0263f" stroke="#331a10" stroke-width="4"/><g fill="#331a10"><circle cx="36" cy="42" r="4"/><circle cx="64" cy="42" r="4"/></g><path d="M43 50q7 8 14 0" fill="none" stroke="#331a10" stroke-width="4" stroke-linecap="round"/></svg>', scores = get('scores', {}) || {};
const sides = [
  `<div class="pg mid"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 98C48 70 52 60 50 44" stroke="#8fc59a" stroke-width="4" fill="none"/><path d="M50 82C62 66 78 68 84 74 74 88 60 90 50 82ZM50 72C38 56 22 58 16 64 26 78 40 80 50 72Z" fill="#8fc59a"/><g transform="translate(50 32)">${[0, 51, 103, 154, 206, 257, 309].map(a => `<path transform="rotate(${a})" d="M0 0C-16 -8 -16 -28 0 -32 16 -28 16 -8 0 0Z" fill="#ffb09a"/>`).join('')}<circle r="8" fill="#ffd45e"/></g></svg><h2>Things that lost to you</h2><p>a field guide by Arun</p></div>`,
  `<div class="pg"><h2>${esc(first.title)}</h2><p class="poem">${esc(first.text)}</p><p>${esc(first.date)}</p><p class="sign">Arun<svg viewBox="0 0 120 20" aria-hidden="true"><path d="M4 12Q50 -2 116 7Q70 8 44 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></p></div>`,
  `<div class="pg"><h2>How to use this guide</h2><p class="poem">${esc(first.how)}</p></div>`,
  ...things.flatMap((t, i) => [
    `<div class="pg"><h2>${esc(t.name)}<small>${esc(t.latin)}</small></h2><div class="pic"><img src="assets/${t.photo}" alt="${esc(t.alt)}" width="720" height="900" draggable="false"><span class="stamp">${t.score} / 10</span></div><ul class="facts">${t.facts.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ul></div>`,
    `<div class="pg"><h2>You<small>compared with ${esc(t.name.toLowerCase())}</small></h2>${t.face ? `<img class="face" src="assets/${t.face}" alt="Pooju" width="400" height="400" draggable="false">` : ''}<p class="poem">${esc(t.poem)}</p><p class="verdict" role="status">Slide the heart.</p><div class="meter" data-i="${i}"><i></i><em>10</em><button type="button" class="knob" role="slider" aria-label="Your score" aria-valuemin="1" aria-valuemax="10" aria-valuenow="1">${heart}</button></div></div>`]),
  `<div class="pg"><h2>The winner</h2><div class="pic"><img src="assets/her.webp" alt="Pooju" width="720" height="900" draggable="false"></div></div>`,
  `<div class="pg mid"><p>Final score</p><p class="total"></p><p>out of ${things.length * 10}</p><h2>${esc(last)}</h2><p class="sign">Arun<svg viewBox="0 0 120 20" aria-hidden="true"><path d="M4 12Q50 -2 116 7Q70 8 44 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></p></div>`,
  '<div class="pg mid"><p>No roses were hurt.<br>Their feelings were, a little.</p></div>',
];
const LAST = sides.length - 1, N = sides.length / 2;
for (let i = 0; i < N; i++) book.append(el(`<div class="leaf"><section class="side ${i ? '' : 'hard'}">${sides[i * 2]}</section><section class="side r ${i === N - 1 ? 'hard' : ''}">${sides[i * 2 + 1]}</section></div>`)); const leaves = $$('.leaf'), faces = leaves.flatMap(l => [...l.children]);

let at = 0, turn = 0, goal = 0, held = false, raf;
const single = () => matchMedia('(max-width: 760px) and (orientation: portrait)').matches, leafAt = k => Math.ceil(k / 2);
function draw() { leaves.forEach((l, i) => { const t = clamp(turn - i); l.style.setProperty('--t', t); l.style.setProperty('--z', (t > .5 ? i : N - i) * .5 + Math.sin(t * Math.PI) * 6 + 'px'); l.hidden = i < turn - 2.01 || i > turn + 2.01; }); }
function run() { cancelAnimationFrame(raf); if (calm()) { turn = goal; return draw(); } let was = performance.now(); raf = requestAnimationFrame(function f(now) { turn += (goal - turn) * (1 - Math.exp((was - now) / 170)); was = now; if (Math.abs(goal - turn) < .003) turn = goal; draw(); if (turn !== goal && !held) raf = requestAnimationFrame(f); }); }
function go(k, quiet) {
  const one = single(); k = clamp(k, 0, LAST); if (!one && k && k < LAST) k = k % 2 ? k : k - 1; const changed = k !== at; at = k; goal = leafAt(k); run();
  book.style.setProperty('--shift', one ? (k % 2 ? 25 : -25) + '%' : k === 0 ? '-25%' : k === LAST ? '25%' : '0%');
  const seen = one ? [k] : [k, k + 1], exhibit = Math.floor((k - 3) / 2); faces.forEach((f, i) => (f.inert = !seen.includes(i))); prev.disabled = k === 0; next.textContent = k === 0 ? 'Open it' : k === LAST ? 'Read again' : 'Next'; where.textContent = k === 0 ? 'The cover' : k === LAST ? 'The end' : k < 3 ? 'Before you start' : exhibit < things.length ? things[exhibit].name : 'You';
  if (changed && !quiet) { fx('paper'); buzz(8); song(k > 0 && k < LAST, `sounds/track${clamp(exhibit + 1, 1, 5)}.mp3`); if (exhibit === things.length && !get('won')) { set('won', true); fx('win'); burst(innerWidth / 2, innerHeight * .4, ['#e0263f', '#ffd45e', '#fff'], { heart: true, n: 40 }); } } total();
}
const step = d => go(single() ? at + d : d > 0 ? (at ? at + 2 : 1) : at === 1 ? 0 : at - 2);
next.onclick = () => (at === LAST ? go(0) : step(1)); prev.onclick = () => step(-1); addEventListener('keydown', e => { if ($('dialog') || e.target.closest?.('.knob')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
let from; drag(stage, { start: e => { if (e.target.closest('button,.meter')) return false; from = turn; }, move: ({ dx }) => { if (single() && ((dx < 0 && at % 2) || (dx > 0 && !(at % 2)))) return; held = true; turn = clamp(from - dx / (book.offsetWidth * .5), Math.max(0, Math.ceil(from) - 1), Math.min(N, Math.floor(from) + 1)); draw(); }, end: ({ dx, vx, moved }) => { held = false; if (!moved) return; if (Math.abs(dx) > 50 || Math.abs(vx) > .4) step(dx < 0 ? 1 : -1); else run(); }, tap: ({ x }) => step(x > innerWidth / 2 ? 1 : -1) });

// The scale stops at ten. She does not.
function total() { const n = things.reduce((s, _, i) => s + (scores[i] || 0), 0); $('.total').textContent = Object.keys(scores).length < things.length ? '?' : n; }
$$('.meter').forEach(m => {
  const i = +m.dataset.i, k = $('.knob', m), say = $('.verdict', m.parentNode); let v = 1, broke = false;
  const show = x => { v = clamp(x, 1, 11.2); m.style.setProperty('--v', (v - 1) / 9 * 87 + '%'); k.setAttribute('aria-valuenow', Math.min(10, Math.round(v))); };
  const done = quiet => { broke = true; scores[i] = 11; set('scores', scores); show(11.2); say.textContent = things[i].verdict; if (quiet) return; m.classList.add('broke', 'back'); fx('crack'); setTimeout(() => fx('win'), 200); buzz([20, 40, 30]); const r = k.getBoundingClientRect(); burst(r.x + r.width / 2, r.y, ['#e0263f', '#ffd45e', '#ffb09a'], { heart: true, n: 22 }); total(); };
  const move = x => { const r = m.getBoundingClientRect(), n = 1 + (x - r.left) / (r.width * .87) * 9; if (broke) return; if (Math.floor(n) !== Math.floor(v)) { play(Math.floor(n), .14); buzz(5); } show(n); say.textContent = v < 5 ? 'Be honest.' : v < 9 ? 'Higher.' : 'Keep going.'; if (n > 10.3) done(); };
  drag(m, { start: e => { e.stopPropagation(); m.classList.remove('back'); }, move: ({ x }) => move(x), end: () => { if (!broke && v > 1.2) { m.classList.add('back'); show(9.6); say.textContent = 'It wants to go further.'; } } });
  k.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d || broke) return; e.preventDefault(); e.stopPropagation(); if (v >= 10 && d > 0) return done(); show(v + d); play(Math.round(v), .14); }); if (scores[i]) done(true); else show(1);
});
addEventListener('resize', () => go(at, true)); go(0, true);
