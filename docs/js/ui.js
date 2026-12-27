/* Stage, dialogue and small widgets */
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rnd = n => Math.floor(Math.random() * n), any = a => a[rnd(a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const kd = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const app = $('#app'), panel = $('#panel');
let style = 'cartoon', on = { left: '', right: '' }, talker = '';
const where = { bedroom: "Sal's bedroom", kitchen: "Mama Sal's kitchen", studio: 'Recording studio', mtv: 'MTV studio', lawyer: "Desmond's office", crib: "Dr. Bro's crib", label: 'Producerberg Records', dressing: 'Backstage', subway: 'Video set: subway', street: 'Release night', radio: "Dr. Demento's radio show" };
const themeOf = { bedroom: 'pop', kitchen: 'home', studio: 'rock', mtv: 'wave', lawyer: 'slow', crib: 'rap', label: 'pop', street: 'wave', radio: 'polka', subway: 'rap' };
function mode(m) { app.className = m || ''; panel.scrollTop = 0; }
function setStyle(s) { style = s; document.body.className = 'st-' + s; try { localStorage.setItem('ws-style', s); } catch (e) { } if (cur) paint(); }
let cur = null;
function paint() { const c = cur; if (!c) return; Art.place(c.place, style, c.tint).then(u => { if (cur === c) $('#bg').style.backgroundImage = u; }); for (const k of ['left', 'right']) $('#' + k).innerHTML = c[k] ? Art.actor(c[k], style) : ''; on = { left: c.left, right: c.right }; $('#where').textContent = c.name || where[c.place] || ''; }
function scene(place, o = {}) { cur = { place, left: 'left' in o ? o.left : 'sal', right: o.right || '', tint: o.tint, name: o.name }; mode(''); paint(); Snd.loop(o.music === undefined ? themeOf[place] || 'pop' : o.music); }
Snd.onTalk(v => { for (const k of ['left', 'right']) $('#' + k).classList.toggle('talk', v && on[k] === talker); document.querySelectorAll('[data-who]').forEach(e => e.classList.toggle('talk', v && e.dataset.who === talker)); });
function say(who, text, v) { // v fills in {title} and friends
  text = vary(who, text, v);
  return new Promise(done => {
    if (cur && who !== on.left && who !== on.right && who !== 'sal' && (LOOK[who] || CAST[who])) { cur.right = who; paint(); }
    talker = who; panel.innerHTML = `<button class="line ${who === 'sal' ? 'sal' : ''}" id="next" type="button"><b>${esc(nameOf(who))}</b><span></span></button>`; const b = $('#next'); b.querySelector('span').textContent = text.replaceAll(HIDE, ''); b.focus({ preventScroll: true });
    b.onclick = () => { b.onclick = null; Snd.hush(); Snd.fx('click'); done(); }; Snd.speak(who, text);
  });
}
function note(text) { return new Promise(done => { panel.innerHTML = `<p class="ask"></p><div class="row"><button class="go" id="next" type="button">Carry on</button></div>`; panel.querySelector('p').textContent = text; const b = $('#next'); b.focus({ preventScroll: true }); b.onclick = () => { Snd.fx('click'); done(); }; }); }
function choose(q, opts) { // opts: {t, s, dis} -> index
  return new Promise(done => {
    panel.innerHTML = `<p class="ask">${esc(q)}</p><div class="opts">${opts.map((o, i) => `<button class="opt" type="button" data-i="${i}" ${o.dis ? 'disabled' : ''}>${esc(o.t)}${o.s ? `<small>${esc(o.s)}</small>` : ''}</button>`).join('')}</div>`;
    panel.scrollTop = 0; panel.querySelectorAll('.opt').forEach(b => b.onclick = () => { panel.querySelectorAll('.opt').forEach(x => x.disabled = true); Snd.fx('click'); done(+b.dataset.i); });
  });
}
addEventListener('keydown', e => { if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(); return; } if (/^[1-9]$/.test(e.key) && !/INPUT|SELECT/.test(e.target.tagName)) { const b = panel.querySelectorAll('.opt')[+e.key - 1]; if (b && !b.disabled && !panel.querySelector('.budget')) b.click(); } });
function toast(t, cls = '') { const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = t; const box = $('#toasts'); box.append(d); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function modal(html) { $('#modal').innerHTML = `<div role="dialog" aria-modal="true">${html}<div class="row"><button class="go" id="m-close" type="button">Close</button></div></div>`; $('#modal').hidden = false; $('#m-close').onclick = closeModal; $('#m-close').focus(); }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; Snd.stopClip(); }
const face = id => `<span class="f face">${Art.one((CAST[id] || [id])[0], style)}</span>`;
/* karaoke captions driven by a render's syllable times */
function karaoke(el, r, lines) { let last = -1, key = ''; return t => { let k = -1; for (let i = 0; i < r.syl.length; i++) if (r.syl[i].t <= t + .04) k = i; const s = r.syl[Math.max(0, k)]; if (!s) return; const kk = s.line + ':' + (k < 0 ? -1 : s.word); if (kk === key) return; key = kk; if (s.line !== last) { last = s.line; el.innerHTML = String(lines[last] || '').split(/\s+/).filter(w => /\w/.test(w)).map(w => `<i>${esc(w)} </i>`).join(''); } [...el.children].forEach((c, i) => c.classList.toggle('on', k >= 0 && i <= s.word)); }; }
/* 80s television */
async function tv(html, cls = '') { mode('full'); const vb = await Art.place(html.bg || 'radio', style, html.tint); panel.innerHTML = `<div class="game"><div style="flex:1;min-height:0;display:grid"><div class="crt ${cls}"><div class="tube">${html.pre || ''}<div class="cam"><div class="vbg"></div>${html.body || ''}</div>${html.post || ''}</div></div></div><div id="tvctl"></div></div>`; panel.querySelector('.vbg').style.backgroundImage = vb; }
async function news(head, sub, lines) { // lines: [who, text]
  Snd.loop(''); Snd.fx('news'); await tv({ bg: 'label', body: `<div class="who l" data-who="chet">${Art.one('chet', style)}</div><div class="who r" data-who="barb">${Art.one('barb', style)}</div>`, post: `<div class="lower"></div><div class="tick"><span></span></div>` }, 'news');
  panel.querySelector('.lower').textContent = head; panel.querySelector('.tick span').textContent = shuffle(TICKER).slice(0, 9).join('  ★  ');
  const ctl = $('#tvctl'); for (const [w, t] of lines.map(([w, t]) => [w, vary(w, t)])) await new Promise(ok => { ctl.innerHTML = `<button class="line" id="next" type="button"><b>${esc(nameOf(w))}</b><span></span></button>`; ctl.querySelector('span').textContent = t; talker = w; const b = $('#next'); b.focus({ preventScroll: true }); b.onclick = () => { Snd.hush(); Snd.fx('click'); ok(); }; Snd.speak(w, t); });
  mode('');
}
