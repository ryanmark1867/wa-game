/* 1. The take: hit syllables in time.  2. Lip-sync: hold to sing.  3. The finished video. */
function canvasFit(cv) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d; cv.height = h * d; } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; }
const LANE = ['#ff4f5e', '#ffd83d', '#17b3a6', '#8a6aff'], KEYS = [['d', 'arrowleft', '1'], ['f', 'arrowdown', '2'], ['j', 'arrowup', '3'], ['k', 'arrowright', '4']];
function gameFrame(title, how, canvasLabel) { mode('full'); Snd.loop(''); panel.innerHTML = `<div class="game"><h2>${esc(title)}</h2><p style="margin:0">${how}</p><div class="kara" id="kara"></div><canvas id="cv" tabindex="0" aria-label="${canvasLabel}"></canvas><div class="row" style="margin:0"><button class="go" id="g-start" type="button">Start</button><button class="go alt" id="g-skip" type="button">Skip and take an average score</button></div></div>`; }
function rhythm(r, lines, title) {
  return new Promise(done => {
    gameFrame(title, 'Hit each note as it reaches the line. Keys <b>D F J K</b>, the arrow keys, or tap the lanes.', 'Rhythm game');
    const cv = $('#cv'), ks = karaoke($('#kara'), r, lines); $('#kara').textContent = lines[0];
    const ms = r.syl.map(s => s.midi).sort((a, b) => a - b), q = p => ms[Math.floor(p * (ms.length - 1))], notes = []; let lt = -9, ll = -1;
    r.syl.slice().sort((a, b) => a.t - b.t).forEach(s => { if (s.t - lt < .23) return; let l = s.midi <= q(.25) ? 0 : s.midi <= q(.5) ? 1 : s.midi <= q(.75) ? 2 : 3; if (l === ll && notes.length % 3 === 0) l = (l + 1) % 4; notes.push({ t: s.t, l, s: 0 }); lt = s.t; ll = l; });
    let h = null, raf, over = false, combo = 0, best = 0, pts = 0, msg = '', mt = -9; const flash = [-9, -9, -9, -9], F = 1.5;
    const now = () => h ? h.now() : -1;
    function press(l) { if (!h || over) return; const t = now(); flash[l] = t; let b = null; for (const n of notes) if (!n.s && n.l === l && Math.abs(n.t - t) < .17 && (!b || Math.abs(n.t - t) < Math.abs(b.t - t))) b = n; if (b) { const e = Math.abs(b.t - t); b.s = 1; b.at = t; combo++; best = Math.max(best, combo); pts += e < .075 ? 1 : .7; msg = e < .075 ? 'Parody gold!' : 'Nice'; mt = t; Snd.fx('hit'); } }
    function draw() {
      const [x, w, H] = canvasFit(cv), t = now(), lw = Math.min(110, w / 4), x0 = (w - lw * 4) / 2, y = H - 54; x.fillStyle = '#241a2e'; x.fillRect(0, 0, w, H);
      for (let l = 0; l < 4; l++) { x.fillStyle = l % 2 ? '#32263e' : '#3a2d48'; x.fillRect(x0 + l * lw, 0, lw, H); if (t - flash[l] < .14) { x.fillStyle = LANE[l]; x.globalAlpha = .45; x.fillRect(x0 + l * lw, 0, lw, H); x.globalAlpha = 1; } x.strokeStyle = LANE[l]; x.lineWidth = 5; x.strokeRect(x0 + l * lw + 8, y - 15, lw - 16, 30); x.fillStyle = '#fff'; x.font = '700 15px Rubik,sans-serif'; x.textAlign = 'center'; x.fillText('DFJK'[l], x0 + l * lw + lw / 2, H - 12); }
      if (h) for (const n of notes) { const ny = y - (n.t - t) / F * y; if (n.s === 1) { const a = (t - n.at) / .25; if (a < 1) { x.globalAlpha = 1 - a; x.strokeStyle = '#fff'; x.lineWidth = 4; const g = a * 18; x.strokeRect(x0 + n.l * lw + 8 - g, y - 15 - g, lw - 16 + 2 * g, 30 + 2 * g); x.globalAlpha = 1; } continue; } if (!n.s && t - n.t > .17) { n.s = 2; combo = 0; msg = any(['Missed', 'Oof', 'Squeak']); mt = t; } if (ny < -20 || ny > H + 20) continue; x.fillStyle = n.s === 2 ? '#6b6078' : LANE[n.l]; x.fillRect(x0 + n.l * lw + 10, ny - 11, lw - 20, 22); x.fillStyle = '#0003'; x.fillRect(x0 + n.l * lw + 10, ny + 4, lw - 20, 7); }
      x.fillStyle = '#fff'; x.textAlign = 'center'; if (t - mt < .6) { x.font = '400 24px "Bowlby One",Impact,sans-serif'; x.fillText(msg, w / 2, H * .38); } if (combo > 3) { x.font = '700 18px Rubik,sans-serif'; x.fillText(combo + ' in a row', w / 2, H * .38 + 28); }
      if (h) { ks(t); if (t > r.dur - .5) return finish(); } raf = requestAnimationFrame(draw);
    }
    function finish(skip) { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd2); h && h.stop(); done(skip ? { acc: .55, skip: 1, best: 0 } : { acc: clamp(pts / Math.max(1, notes.length), 0, 1), best }); }
    const kd2 = e => { if (e.repeat) return; const l = KEYS.findIndex(k => k.includes(e.key.toLowerCase())); if (l >= 0) { e.preventDefault(); press(l); } }; addEventListener('keydown', kd2);
    cv.onpointerdown = e => { const b = cv.getBoundingClientRect(), lw = Math.min(110, b.width / 4), l = Math.floor((e.clientX - b.left - (b.width - lw * 4) / 2) / lw); if (l >= 0 && l < 4) press(l); };
    $('#g-start').onclick = () => { $('#g-start').disabled = true; $('#g-skip').textContent = 'Bail out'; Snd.fx('click'); h = Snd.play(r, .9); cv.focus(); }; $('#g-skip').onclick = () => finish(true); draw();
  });
}
function lipsync(r, lines, set) {
  return new Promise(done => {
    gameFrame('Lip-sync it, Sal!', '<b>Hold the space bar</b> (or press and hold the screen) while a word is passing the marker. Let go in the gaps.', 'Lip-sync game');
    const cv = $('#cv'), ks = karaoke($('#kara'), r, lines); $('#kara').textContent = lines[0];
    const seg = []; r.syl.slice().sort((a, b) => a.t - b.t).forEach((s, i, a) => { const l = seg[seg.length - 1], e = s.t + s.d * .92; if (l && s.t - l.b < .13 && s.t - l.a < 1.5 && s.line === l.line) l.b = Math.max(l.b, e); else { if (l && s.t - l.b < .2) l.b = Math.max(l.a + .15, s.t - .2); seg.push({ a: s.t, b: e, line: s.line }); } });
    let h = null, raf, over = false, hold = false, good = 0, tot = 0, lt = 0, sum = 0; const inn = t => seg.some(s => t >= s.a - .05 && t <= s.b + .05);
    const im = {}; const mk = (k, open) => { const d = document.createElement('div'); d.innerHTML = Art.one('sal', style); const v = d.firstChild; v.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); const [bw, bh] = style === 'pixel' ? [240, 340] : [400, 524]; v.setAttribute('width', bw); v.setAttribute('height', bh); v.querySelectorAll('.lid').forEach(e => e.remove()); v.querySelector(open ? '.mc' : '.mo').remove(); const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(v.outerHTML); im[k] = i; }; mk('o', 1); mk('c', 0);
    const bg = new Image(); Art.place(set, style).then(u => bg.src = u.slice(5, -2));
    function draw() {
      const [x, w, H] = canvasFit(cv), t = h ? h.now() : -1, on = inn(t); x.imageSmoothingEnabled = style !== 'pixel'; x.fillStyle = '#241a2e'; x.fillRect(0, 0, w, H); const top = H - 84;
      if (bg.complete && bg.naturalWidth) { const s = Math.max(w / bg.naturalWidth, top / bg.naturalHeight), bw = bg.naturalWidth * s, bh = bg.naturalHeight * s; x.save(); x.beginPath(); x.rect(0, 0, w, top); x.clip(); x.drawImage(bg, (w - bw) / 2, (top - bh) * .7, bw, bh); x.restore(); }
      const i = hold ? im.o : im.c; if (i.complete && i.naturalWidth) { const ih = top * .95, iw = ih * i.naturalWidth / i.naturalHeight, b = h ? Math.abs(Math.sin(t * Math.PI / r.beat)) * 8 : 0; x.drawImage(i, w / 2 - iw / 2, top - ih + b, iw, ih - b); }
      x.fillStyle = '#241a2e'; x.fillRect(0, top, w, 84); const px = 170, mx = Math.min(140, w * .25); for (const s of seg) { const a = mx + (s.a - Math.max(t, 0)) * px, b = mx + (s.b - Math.max(t, 0)) * px; if (b < 0 || a > w) continue; x.fillStyle = t >= s.a && t <= s.b ? (hold ? '#7be08a' : '#ff4f5e') : '#ffd83d'; x.fillRect(a, top + 22, b - a, 40); } x.fillStyle = '#fff'; x.fillRect(mx - 2, top + 8, 5, 68);
      if (h) { const dt = Math.min(.1, t - lt); lt = t; if (t > r.lead - .2 && dt > 0) { tot += dt; if (on === hold) good += dt; } ks(t); if (t > r.dur - .6) return finish(); x.fillStyle = '#fff'; x.fillRect(12, 12, 118, 30); x.fillStyle = '#17101c'; x.font = '700 16px Rubik,sans-serif'; x.textAlign = 'left'; x.fillText('In sync ' + Math.round(100 * good / Math.max(.1, tot)) + '%', 20, 33); }
      raf = requestAnimationFrame(draw);
    }
    const kd2 = e => { if (e.key === ' ' && h) { e.preventDefault(); hold = true; } }, ku = e => { if (e.key === ' ') { hold = false; if (h) e.preventDefault(); } }, up = () => hold = false;
    addEventListener('keydown', kd2); addEventListener('keyup', ku); addEventListener('pointerup', up); cv.onpointerdown = () => hold = true; cv.oncontextmenu = e => e.preventDefault();
    function finish(skip) { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd2); removeEventListener('keyup', ku); removeEventListener('pointerup', up); h && h.stop(); done(skip ? .55 : clamp((good / Math.max(.1, tot) - .4) / .5, 0, 1)); }
    $('#g-start').onclick = e => { e.target.disabled = true; $('#g-skip').textContent = 'Bail out'; Snd.fx('click'); cv.focus(); h = Snd.play(r, .8); }; $('#g-skip').onclick = () => finish(true); draw();
  });
}
const SETS = { subway: ['NY subway station', 2, ['life', 'work', 'travel', 'dance', 'fashion']], space: ['Outer space', 4, ['science', 'art', 'travel']], castle: ['Spooky castle', 4, ['rock', 'love', 'art']], gym: ['Aerobics studio', 2, ['dance', 'sport', 'fashion', 'love']], kitchen: ["Mama's kitchen", 0, ['food', 'life', 'money', 'shopping']], studio: ['Recording booth', 1, ['work', 'school', 'music', 'money', 'shopping']] };
const CREW = { dancer: ['Dancers', 1, 'Classy. Leggy. Warm ankles.'], clown: ['Clowns', 1, 'Risky. Honking.'], extra: ['Bored commuters', 0, 'Free. They were just standing there.'], tophare: ['Rabbit cameo', 3, 'Star power, some chewing.'] };
const GIMS = { wind: ['Wind machine', 1], smoke: ['Smoke machine', 1], boom: ['Explosions', 3], confetti: ['Confetti', 0] };
async function musicVideo(d, small) { // plays the finished video on the TV
  const v = d.video, song = SONGS.find(s => s.id === d.song), r = await Snd.render({ song: tune(d), lyrics: d.lyrics, singer: 'sal', skill: d.skill }); Snd.loop('');
  const g = v.gim, n = { wind: 7, smoke: 5, boom: 4, confetti: 26 }[g] || 0, fx = `<div class="${g}">${Array.from({ length: n }, (_, i) => `<i style="${g === 'wind' ? `top:${8 + i * 13}%;animation-delay:${-i * .23}s` : g === 'smoke' ? `left:${i * 20 - 5}%;animation-delay:${-i * .7}s` : g === 'boom' ? `left:${[4, 66, 34, 72][i]}%;top:${[10, 22, 4, 48][i]}%;animation-delay:${i * .47}s` : `left:${i * 4}%;background:${LANE[i % 4]};animation-delay:${-i * .37}s`}"></i>`).join('')}</div>`;
  await tv({ bg: v.set, body: `<div class="who l s dance">${Art.one(v.crew, style)}</div><div class="who r s dance" style="animation-delay:-.5s">${Art.one(v.crew, style)}</div><div class="who c dance" id="vsal" style="animation-duration:${r.beat}s">${Art.one('sal', style)}</div>${fx}`, post: `<div class="vlyr kara"></div><div class="vtext"></div>` });
  panel.querySelector('.vtext').innerHTML = `Weird Sal<br>"${esc(d.title)}"<br>Producerberg Records`; $('#tvctl').innerHTML = `<div class="row" style="margin:0"><button class="go" id="next" type="button">Stop the tape</button></div>`;
  const cam = panel.querySelector('.cam'), sal = $('#vsal'), ks = karaoke(panel.querySelector('.vlyr'), r, d.lyrics), h = Snd.play(r, .3); let run = true; $('#next').onclick = () => h.stop();
  (function f() { if (!run) return; const t = h.now(); ks(t); sal.classList.toggle('open', r.syl.some(s => t >= s.t && t < s.t + s.d * .7)); const b = Math.floor((t - r.lead) / (r.beat * 4)); cam.className = 'cam ' + ['', 'cam1', '', 'cam2', 'cam3', '', 'cam1', 'cam2'][((b % 8) + 8) % 8]; requestAnimationFrame(f); })();
  await h.done; run = false; mode('');
}
function tune(d) { const s = SONGS.find(x => x.id === d.song); return d.remix ? { ...s, key: s.key + 2, bpm: s.style === 'ballad' ? s.bpm + 8 : s.bpm + 12 } : s; }
