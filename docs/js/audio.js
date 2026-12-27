/* Playback: music clips, scene loops, sound effects and character voices. */
const Snd = (() => {
  let ctx, master, musicBus, clipBus, sfxBus, worker, seq = 0, loopSrc = null, loopKey = '', clip = null;
  const waits = new Map(), cache = new Map(), set = { music: .5, voice: 'on', fx: 1 };
  function boot() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); clipBus = ctx.createGain(); sfxBus = ctx.createGain(); [musicBus, clipBus, sfxBus].forEach(b => b.connect(master)); musicBus.gain.value = set.music * .22; sfxBus.gain.value = .5;
    document.addEventListener('visibilitychange', () => { if (document.hidden) { ctx.suspend(); hush(); } else ctx.resume(); });
  }
  try { worker = new Worker('js/synth.js?v=7'); worker.onmessage = e => { const w = waits.get(e.data.id); waits.delete(e.data.id); if (w) e.data.err ? w[1](new Error(e.data.err)) : w[0](e.data.r); }; worker.onerror = () => { worker = null; got.clear(); for (const [, w] of waits) w[2](); waits.clear(); }; } catch (e) { worker = null; }
  const local = (kind, req) => new Promise((ok, no) => setTimeout(() => { try { ok(kind === 'speak' ? Synth.speak(req.text, req) : Synth.render(req)); } catch (e) { no(e); } }, 20));
  /* recordings: singers (snd/voice-*.wav) and instrument notes (snd/<instrument>.mp3 holds the notes end to end; index.json gives [midi, offset, length]), fetched the first time a song needs them */
  const got = new Map(); let notes = null;
  const give = (kind, req, move) => { if (worker) worker.postMessage({ kind, req }, move); else if (kind === 'voice') Synth.addVoice(req.name, req.bytes, req.meta); else req.notes.forEach(([m, x]) => Synth.addInst(req.name, m, x)); };
  const grab = async (u, how) => { const r = await fetch('snd/' + u + '?v=7'); if (!r.ok) throw new Error(u + ' ' + r.status); return r[how](); };
  const once = (k, f) => { if (!got.has(k)) { const p = f(); got.set(k, p); p.catch(e => { console.warn('sound file', k, e); setTimeout(() => got.delete(k), 5000); }); } return got.get(k).catch(() => { }); };
  const needVoice = n => once('v' + n, async () => { const [bytes, meta] = await Promise.all([grab(`voice-${n}.wav`, 'arrayBuffer'), grab(`voice-${n}.json`, 'json')]); give('voice', { name: n, bytes, meta }, [bytes]); });
  const needInst = n => once('i' + n, async () => { notes = notes || grab('index.json', 'json').catch(e => { notes = null; throw e; }); const [ix, all] = await Promise.all([notes, grab(n + '.mp3', 'arrayBuffer')]), list = ix[n], dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, Synth.SR); const out = await Promise.all(list.map(async ([m, at, len]) => { const b = await dec.decodeAudioData(all.slice(at, at + len)), x = new Float32Array(b.getChannelData(0)); if (b.numberOfChannels > 1) { const y = b.getChannelData(1); for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) / 2; } return [m, x]; })); give('inst', { name: n, notes: out }, out.map(o => o[1].buffer)); });
  const ready = (kind, req) => { const n = kind === 'speak' ? { inst: [], voices: [Synth.speakBank(req)] } : Synth.needs(req); return Promise.all([...n.inst.map(needInst), ...n.voices.map(needVoice)]); };
  const make = (kind, req) => ready(kind, req).then(() => send(kind, req));
  const send = (kind, req) => worker ? new Promise((ok, no) => { const id = ++seq; waits.set(id, [ok, no, () => local(kind, req).then(ok, no)]); worker.postMessage({ id, kind, req }); }) : local(kind, req);
  /* Recorded songs (snd/song): every hit, both of Bernie's parodies, and the band alone. songs.json holds the time and pitch of each syllable.
     Other lyrics are sung live over the recorded band, on the tune of the original. If a recording can't be fetched, the synth plays everything. */
  let book = null; const songBook = () => book || (book = grab('songs.json', 'json').catch(() => { book = null; return {}; }));
  const disc = name => grab('song/' + name + '.mp3', 'arrayBuffer').then(b => ctx.decodeAudioData(b)), same = (a, b) => b && a.join('|') === b.join('|');
  const facts = (m, q, buf, lines) => { const x = q.song.bpm / (SONGS.find(s => s.id === q.song.id) || q.song).bpm; return { buf, rate: x, wob: Math.max(0, .5 - (q.skill ?? 1)), dur: m.dur / x, beat: m.beat / x, lead: m.lead / x, line: m.dur / 4 / x, syl: lines.map(s => ({ ...s, t: s.t / x, d: s.d / x })) }; };
  const read = m => m.syl.map(([t, d, line, word, first, midi]) => ({ t, d, line, word, first: !!first, midi }));
  async function recorded(q) {
    boot(); if (!ctx || !q.lyrics) return null; const id = q.song.id, bk = await songBook(), S0 = SONGS.find(s => s.id === id); if (!S0 || !bk[id + '-orig']) return null;
    const sal = q.singer === 'sal', kind = !sal ? 'orig' : same(q.lyrics, S0.good.lines) ? 'good' : same(q.lyrics, S0.dog.lines) ? 'dog' : ''; if (kind && bk[`${id}-${kind}`]) return facts(bk[`${id}-${kind}`], q, await disc(`${id}-${kind}`), read(bk[`${id}-${kind}`]));
    const m = bk[id + '-orig'], bm = bk[id + '-band']; if (!bm) return null; const lines = [0, 1, 2, 3].map(l => m.syl.filter(s => s[2] === l).map(s => [s[0], s[1], s[5]])); if (lines.some(l => !l.length)) return null;
    const [v, band] = await Promise.all([make('render', { ...q, song: S0, guide: { dur: m.dur, lines } }), disc(id + '-band')]), rate = 44100, oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, Math.ceil(m.dur * rate), rate);
    const vb = oc.createBuffer(2, v.L.length, v.sr); vb.copyToChannel(v.L, 0); vb.copyToChannel(v.R, 1); const a = oc.createBufferSource(), b = oc.createBufferSource(), room = oc.createBiquadFilter(), g = oc.createGain(), gv = oc.createGain(); a.buffer = vb; b.buffer = band; room.type = 'peaking'; room.frequency.value = 1800; room.Q.value = .6; room.gain.value = -5; g.gain.value = .49; gv.gain.value = .63;
    b.connect(room); room.connect(g); g.connect(oc.destination); a.connect(gv); gv.connect(oc.destination); a.start(); b.start(); const mix = await new Promise((ok, no) => { oc.oncomplete = e => ok(e.renderedBuffer); const p = oc.startRendering(); if (p && p.then) p.then(ok, no); });
    return facts({ ...m, lead: v.syl.length ? v.syl[0].t : m.lead }, q, mix, v.syl);
  }
  function render(req) { const k = JSON.stringify([req.song.id, req.song.bpm, req.song.key, req.lyrics, req.voice, req.singer, req.skill]); if (!cache.has(k)) { const p = recorded(req).catch(e => { console.warn('recording', e); return null; }).then(r => r || make('render', req)); cache.set(k, p); p.catch(() => cache.delete(k)); if (cache.size > 10) cache.delete(cache.keys().next().value); } return cache.get(k); }
  function buf(r) { if (r.buf) return r.buf; const b = ctx.createBuffer(2, r.L.length, r.sr); b.copyToChannel(r.L, 0); b.copyToChannel(r.R, 1); return r.buf = b; }
  /* foreground clip: returns {now(), done, stop()} */
  function play(r, delay = .05) {
    stopClip(); boot(); if (!ctx) { const s0 = performance.now(); return { now: () => (performance.now() - s0) / 1000 - delay, done: new Promise(o => setTimeout(o, (r.dur + delay) * 1000)), stop() { } }; }
    const s = ctx.createBufferSource(); s.buffer = buf(r); if (r.rate) s.playbackRate.value = r.rate; if (r.wob > 0 && s.detune) { const o = ctx.createOscillator(), w = ctx.createGain(); o.frequency.value = .8; w.gain.value = r.wob * 110; o.connect(w); w.connect(s.detune); o.start(); s.addEventListener('ended', () => o.stop()); } s.connect(clipBus); const at = ctx.currentTime + delay; s.start(at); duck(true);
    let end; const done = new Promise(o => end = o); const h = { now: () => ctx.currentTime - at - (ctx.outputLatency || 0), done, stop() { try { s.stop(); } catch (e) { } if (clip === h) { clip = null; duck(false); } end(); } }; s.onended = () => h.stop(); clip = h; return h;
  }
  const stopClip = () => clip && clip.stop();
  function duck(on) { if (ctx) musicBus.gain.setTargetAtTime(on ? 0 : set.music * .22, ctx.currentTime, .12); }
  const T = (id, style, bpm, key, seed, prog, minor, arr) => ({ id: 't-' + id, style, bpm, key, seed, prog, minor, arr, tune: id });
  const THEMES = { polka: T('polka', 'polka', 126, 55, 5, [0, 4, 4, 0, 0, 3, 4, 0]), home: T('home', 'polka', 92, 53, 8, [0, 3, 4, 0, 0, 3, 4, 0]), pop: T('pop', 'pop', 108, 50, 15, [0, 5, 3, 4, 0, 5, 3, 4], 0, 'crossline'), rap: T('rap', 'rap', 92, 50, 6, [0, 0, 3, 0, 0, 0, 5, 4], 1, 'kingofchalk'), rock: T('rock', 'metal', 108, 52, 21, [0, 5, 6, 0, 0, 5, 6, 6], 1, 'livinhare'), wave: T('wave', 'new', 128, 50, 33, [0, 0, 3, 4, 0, 0, 5, 4], 1, 'jocko'), slow: T('slow', 'ballad', 72, 48, 44, [0, 5, 3, 4, 0, 5, 3, 4]) };
  async function loop(key) {
    if (key === loopKey) return; loopKey = key; if (loopSrc) { const o = loopSrc; loopSrc = null; try { o.g.gain.setTargetAtTime(0, ctx.currentTime, .15); o.s.stop(ctx.currentTime + .8); } catch (e) { } } if (!key || !ctx || !THEMES[key]) return;
    const bk = await songBook(), m = bk['loop-' + key], rec = m && await disc('loop-' + key).catch(() => null); if (loopKey !== key) return;
    if (rec) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = rec; s.loop = true; s.loopStart = m.a; s.loopEnd = m.b; s.connect(g); g.connect(musicBus); s.start(0, m.a); loopSrc = { s, g }; return; }
    const r = await render({ song: THEMES[key], skill: .97 }).catch(() => null); if (!r || loopKey !== key) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf(r); s.loop = true; s.loopStart = r.lead; s.loopEnd = r.lead + 4 * r.line; s.connect(g); g.connect(musicBus); s.start(0, r.lead); loopSrc = { s, g };
  }
  /* effects */
  function blip(f, d, type = 'square', v = .3, to, at = 0) { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + d); }
  function hiss(d, v, f, at = 0, q = 1, swell) { if (!ctx) return; const n = ctx.sampleRate * d | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (swell ? (Math.random() < .5 ? 1 : .2) : 1); const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter(), t = ctx.currentTime + at; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; s.buffer = b; g.gain.setValueAtTime(swell ? .001 : v, t); if (swell) g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l); l.connect(g); g.connect(sfxBus); s.start(t); }
  const FX = { click: () => blip(620, .05, 'triangle', .12, 880), good: () => [523, 659, 784].forEach((f, i) => blip(f, .14, 'triangle', .16, 0, i * .07)), bad: () => [330, 262].forEach((f, i) => blip(f, .2, 'sawtooth', .16, f * .9, i * .14)), cash: () => { hiss(.05, .4, 3000); blip(1568, .3, 'triangle', .4, 0, .06); blip(2093, .5, 'triangle', .4, 0, .12); }, crowd: () => { hiss(2.6, 1.1, 1300, 0, .5, 1); for (let i = 0; i < 6; i++) blip(900 + Math.random() * 700, .25, 'sine', .06, 1900, Math.random() * 1.4); }, boo: () => [0, .1, .22].forEach((a, i) => blip(170 + i * 22, 1.1, 'sawtooth', .12, 120, a)), trombone: () => [[311, .28], [294, .28], [277, .28], [262, .9]].forEach((n, i) => blip(n[0], n[1], 'sawtooth', .22, i === 3 ? 230 : 0, i * .3)), phone: () => [0, .5].forEach(a => { for (let i = 0; i < 9; i++) blip(i % 2 ? 1250 : 1000, .04, 'triangle', .12, 0, a + i * .04); }), scratch: () => { blip(300, .1, 'sawtooth', .25, 1800); blip(1800, .1, 'sawtooth', .25, 300, .1); }, hit: () => hiss(.05, .35, 5200), miss: () => blip(150, .1, 'sawtooth', .16, 90), news: () => [784, 784, 1047, 784, 1047, 1319].forEach((f, i) => blip(f, .12, 'triangle', .18, 0, i * .11)), squeeze: () => [392, 494, 587].forEach(f => blip(f, .4, 'sawtooth', .09)), boom: () => { hiss(.9, 1.4, 200); blip(110, .7, 'sine', .7, 30); } };
  const fx = n => { boot(); if (ctx && FX[n]) FX[n](); };
  /* voices: recorded dialogue first (snd/say, see story.js); for anything not recorded, the device's own speech voices, cast by accent; failing that, the singing voices read it */
  let said = null; const lines = new Map(), saidList = () => said || (said = grab('say.json', 'json').then(a => new Set(a)).catch(() => { said = null; return new Set(); }));
  async function line(id, text) { const k = sayKey(id, text); if (!(await saidList()).has(k)) return null; if (!lines.has(k)) { const p = grab('say/' + k + '.mp3', 'arrayBuffer').then(b => ctx.decodeAudioData(b)); lines.set(k, p); p.catch(() => lines.delete(k)); if (lines.size > 40) lines.delete(lines.keys().next().value); } return lines.get(k); }
  function sound(b, k, gain) { const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain; s.buffer = b; s.connect(g); g.connect(master); s.onended = () => { if (k === token) { onTalk(false); hushMusic(false); } }; s.start(); speakSrc = s; onTalk(true); hushMusic(true); }
  const hushMusic = on => { if (ctx && !clip) musicBus.gain.setTargetAtTime(set.music * (on ? .1 : .22), ctx.currentTime, on ? .08 : .4); };
  const V = { // pitch, rate, want female, accents in order, fallback midi / formant shift
    sal: [1.45, 1.12, 0, ['en-US'], 57, 1.1], mama: [.95, .98, 1, ['en-US'], 60, 1.12], prima: [1.35, .95, 1, ['en-GB', 'en-US'], 65, 1.18], hare: [.75, 1.15, 0, ['en-US'], 50, 1], tophare: [.55, .95, 0, ['en-US'], 45, .94], rapperz: [.8, 1.2, 0, ['en-US'], 48, .97], memeo: [.35, .85, 0, ['en-US'], 52, 1], harry: [.95, .82, 0, ['en-GB', 'en-AU', 'en-IE'], 52, 1], desmond: [.6, 1.2, 0, ['en-SC', 'en-IE', 'en-GB'], 47, .95], band: [1, 1.05, 0, ['en-AU', 'en-US'], 50, 1], ike: [.5, 1.3, 0, ['en-US'], 44, .92], bro: [.35, .82, 0, ['en-US'], 41, .9], kid: [1.1, .9, 0, ['en-US'], 51, 1.05], pop: [1.7, 1.35, 0, ['en-US'], 60, 1.08], fresh: [1.2, 1.4, 0, ['en-US'], 55, 1.02], quentin: [1.3, 1.45, 0, ['en-US'], 54, 1.04], bernie: [1.15, 1.1, 0, ['en-GB', 'en-CA', 'en-US'], 53, 1.02], demento: [.7, 1.05, 0, ['en-US'], 47, .97], prof: [1.55, .85, 0, ['en-GB', 'en-IN', 'en-US'], 58, 1.06], chet: [.7, 1.12, 0, ['en-US'], 47, .96], barb: [1.1, 1.12, 1, ['en-US'], 62, 1.15]
  };
  let list = [], fails = 0, speakSrc = null, token = 0, tts = null; const syn = window.speechSynthesis;
  const load = () => { try { list = syn ? syn.getVoices().filter(v => /^en/i.test(v.lang)) : []; } catch (e) { list = []; } }; load(); if (syn) try { syn.addEventListener('voiceschanged', load); } catch (e) { }
  const FEM = /female|zira|samantha|susan|hazel|karen|moira|tessa|fiona|victoria|allison|ava|jenny|aria|michelle|libby|sonia|catherine|kate|serena|linda|heera|google us english|emma|ana|nancy|clara/i;
  const picks = {}; function pick(id) { if (picks[id] && list.includes(picks[id])) return picks[id]; const c = V[id] || V.sal; let best = null, bs = -1; list.forEach((v, i) => { const lang = v.lang.replace('_', '-'), li = c[3].findIndex(x => lang.startsWith(x)); let s = li < 0 ? 0 : 4 - li; if (FEM.test(v.name) === !!c[2]) s += 6; if (/natural|neural|premium|enhanced|siri|google|online/i.test(v.name)) s += 5; s += ((i * 7 + id.length * 3 + id.charCodeAt(0)) % 10) / 10; if (/bells|bubbles|jester|organ|trinoids|whisper|zarvox|boing|cellos|bahh|albert|bad news|good news|wobble|superstar|deranged/i.test(v.name)) s -= 9; if (s > bs) { bs = s; best = v; } }); return picks[id] = best; }
  function hush() { token++; try { syn && syn.cancel(); } catch (e) { } if (speakSrc) { try { speakSrc.stop(); } catch (e) { } speakSrc = null; } if (tts) try { tts.stop(); } catch (e) { } onTalk(false); hushMusic(false); }
  let onTalk = () => { };
  async function speak(id, text) {
    hush(); boot(); const mine = token;
    if (set.voice === 'on' && ctx) { const b = await Promise.race([line(id, text).catch(() => null), new Promise(ok => setTimeout(ok, 4000, null))]); if (mine !== token) return; if (b) return sound(b, mine, 1); }
    device(id, text);
  }
  function device(id, text) {
    if (set.voice === 'off') { onTalk(true); const k = token; setTimeout(() => k === token && onTalk(false), Math.min(3500, text.length * 38)); return; }
    const k = token, clean = text.replace(/[*_~\u2060]/g, '').replace(/\$(\d+)K/gi, '$1 thousand dollars'), c = V[id] || V.sal;
    if (set.voice === 'claude' && tts) { onTalk(true); tts.speak(clean, { voice: c[2] ? (id === 'prima' ? 'airy' : 'glassy') : c[0] < .8 ? 'buttery' : 'rounded', rate: Math.max(.7, Math.min(1.5, c[1])), language: 'en' }).catch(() => { }).finally(() => k === token && onTalk(false)); return; }
    const v = fails < 2 && list.length ? pick(id) : null; if (!v) return robot(c, clean, k);
    const u = new SpeechSynthesisUtterance(clean); u.voice = v; u.lang = v.lang; u.pitch = Math.max(.8, Math.min(1.2, c[0])); u.rate = Math.min(1.15, c[1]); u.volume = 1; let on = false; u.onstart = () => { on = true; fails = 0; if (k === token) onTalk(true); }; u.onend = u.onerror = () => { if (k === token) onTalk(false); }; try { syn.speak(u); } catch (e) { fails = 9; robot(c, clean, k); return; }
    setTimeout(() => { if (!on && k === token) { fails++; try { syn.cancel(); } catch (e) { } robot(c, clean, k); } }, 1600);
  }
  async function robot(c, text, k) { if (!ctx) { onTalk(true); setTimeout(() => k === token && onTalk(false), 1500); return; } const r = await make('speak', { text, midi: c[4], shift: c[5], rate: Math.min(1.35, c[1] * 1.1) }).catch(() => null); if (!r || k !== token) return; sound(buf(r), k, .8); }
  return { boot, render, play, stopClip, loop, fx, speak, hush, duck, set, setMusic(v) { set.music = v; if (ctx && !clip) duck(false); }, onTalk: f => onTalk = f, useTts: t => tts = t, hasTts: () => !!tts, info: () => ({ voices: list.length, fails, worker: !!worker, ctx: ctx && ctx.state }) };
})();
