/* The highlight reel's scenes, run inside the game page so the art, screens and mini-games are the real ones. Time is virtual: render.py steps it one frame at a time. */
(() => {
  const css = document.createElement('style'); css.textContent = `
  #reel{position:fixed;inset:0;z-index:100;overflow:hidden;color:var(--ink);font-family:Rubik;background:var(--teal)}
  #reel .rays{position:absolute;left:50%;top:50%;width:1300px;height:1300px;margin:-650px;animation:turn 24s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}
  #reel .big{font-family:var(--head);color:var(--sun);-webkit-text-stroke:10px var(--ink);paint-order:stroke fill;text-shadow:7px 7px 0 var(--ink);line-height:1}
  @keyframes slam{0%{transform:scale(2.6) rotate(-9deg);opacity:0}65%{transform:scale(.94) rotate(-2deg);opacity:1}100%{transform:scale(1) rotate(-3deg)}}
  @keyframes rise{0%{transform:translateY(70%)}70%{transform:translateY(-3%)}100%{transform:none}}
  @keyframes inL{from{transform:translateX(-900px) rotate(-8deg)}to{transform:rotate(-1.5deg)}}@keyframes inR{from{transform:translateX(900px) rotate(8deg)}to{transform:rotate(1.5deg)}}
  @keyframes sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg) translateY(-1.5%)}}
  #reel .y83{position:absolute;inset:0;display:grid;place-items:center;font-size:250px;animation:slam .38s ease-out both}
  #reel .hits{position:absolute;inset:26px 60px;display:grid;gap:14px;align-content:center}
  #reel .hitc{display:grid;grid-template-columns:120px 1fr;height:142px;background:#fff;border:5px solid var(--ink);box-shadow:7px 7px 0 var(--ink);align-items:center;gap:22px;overflow:hidden;animation:inL .3s ease-out both}#reel .hitc:nth-child(2){animation-name:inR}
  #reel .hitc .pic{height:100%;background:var(--teal);border-right:5px solid var(--ink);overflow:hidden}#reel .hitc .pic svg{width:116px;height:152px;display:block}
  #reel .hitc s{font-size:25px;font-weight:500;text-decoration-color:var(--hot);text-decoration-thickness:5px}#reel .hitc b{display:block;font:400 35px/1.1 var(--head);color:var(--hot);animation:pop2 .22s ease-out both}@keyframes pop2{from{transform:scale(0);opacity:0}}
  #reel .hero{position:absolute;left:50%;bottom:-14px;height:76%;aspect-ratio:200/262;margin-left:-157px;transform-origin:50% 100%}#reel .hero svg{width:100%;height:100%;overflow:visible}
  #reel .logo{position:absolute;left:0;right:0;top:26px;text-align:center;font-size:100px;color:var(--hot)!important;animation:slam .34s ease-out both}
  #reel .guy{position:absolute;left:50%;bottom:66px;width:900px;margin-left:-450px;height:450px;animation:rise .24s ease-out both}#reel .guy>div{height:100%;animation:sway .42s ease-in-out infinite alternate;transform-origin:50% 100%}
  #reel .name{position:absolute;left:-20px;right:-20px;bottom:18px;background:var(--ink);border-block:6px solid #fff;color:#fff;text-align:center;font:400 60px/1 var(--head);padding:18px 0 20px;animation:pop3 .2s ease-out both}@keyframes pop3{from{transform:translateY(130px) rotate(3deg)}to{transform:rotate(-1.2deg)}}
  #reel .tag{position:absolute;left:0;right:0;bottom:0;background:var(--ink);color:#fff;text-align:center;padding:16px 30px 18px;z-index:9;font:700 29px/1.25 Rubik}#reel .tag i{font-style:normal;opacity:0}#reel .tag i.on{opacity:1}#reel .tag small{display:block;font-size:22px;color:var(--sun);margin-top:5px;font-weight:700}
  #reel .gang{position:absolute;left:0;right:0;bottom:92px;height:215px;display:flex;justify-content:center}#reel .gang div{flex:0 0 100px;height:131px;margin:0 -23px;align-self:end}#reel .gang .bk{margin-bottom:62px}#reel .gang svg{width:100px;height:131px;overflow:visible}
  #ptr{position:fixed;z-index:120;width:44px;left:0;top:0;filter:drop-shadow(2px 2px 0 #0006)}
  .reelgame .row,.reelgame .game>p{display:none!important}.reelgame .game{min-height:0}.reelgame #foot,.reelvid #tvctl{display:none!important}.reelvid #hud,.reelvid #foot{display:none!important}.reelvid #panel{padding:0;background:none;border:0}#panel .vlyr{font-size:21px}.reelvid #app{padding:0;max-width:none}
  button:focus-visible{outline:0!important}.reel-on .line::after{display:none}`; document.head.append(css); document.body.classList.add('reel-on');
  const rays = (a, b) => `<div class="rays" style="background:repeating-conic-gradient(${a} 0 10deg,${b} 10deg 20deg)"></div>`;
  let R; const put = h => { R || (R = document.createElement('div'), R.id = 'reel', document.body.append(R)); R.innerHTML = h; }, off = () => { R && R.remove(); R = null; };
  const talk = (el, v) => el && el.classList.toggle('talk', v), at = []; let T0 = 0; // at: [reel time, action]
  const when = (t, f) => at.push([t, f]), P = window.PLAN, song = id => SONGS.find(s => s.id === id), art = id => Art.one(id, 'cartoon');
  Snd.fx = Snd.loop = Snd.hush = Snd.boot = () => { }; Snd.speak = () => { }; Snd.set.voice = 'off';
  const M = window.SONGDATA, r = { dur: 99, beat: M.beat, lead: M.lead, syl: M.syl.map(([t, d, line, word, first, midi]) => ({ t, d, line, word, first: !!first, midi })) };
  const player = () => ({ now: () => performance.now() / 1000 + T0 - P.song, stop() { }, done: new Promise(() => { }) }); Snd.play = player; Snd.render = async () => r;
  const L = song('luggage').good.lines;
  const scenes = {
    intro() {
      when(0, () => put(rays('#ff4f5e', '#ff6f7b') + `<div class="y83 big"><div><span style="margin-right:-.13em">1</span>983</div></div>`));
      when(P.parody, () => { const c = [['prima', 'luggage'], ['rapA', 'kingofchalk'], ['tophare', 'livinhare']]; put(rays('#17b3a6', '#1fc2b4') + `<div class="hits">${c.map(([a, id], i) => `<div class="hitc" style="animation-delay:${i * .28}s"><div class="pic">${art(a)}</div><div><s>${esc(song(id).title)}</s><b style="animation-delay:${.42 + i * .36}s">${esc(song(id).good.title)}</b></div></div>`).join('')}</div>`); });
      when(P.title, () => put(rays('#8e3df2', '#7a2ade') + `<div class="hero" style="animation:rise .3s ease-out both">${art('sal')}</div><div class="logo big">Weird Sal</div>`));
    },
    cast() { const C = [['#ffd83d', '#ffe169'], ['#ff4f5e', '#ff6f7b'], ['#17b3a6', '#1fc2b4'], ['#8e3df2', '#9d56f5']]; P.cast.forEach(([k, t], i) => when(t, () => put(rays(...C[i % 4]) + `<div class="guy"><div>${k === 'news' ? Art.actor('news', 'cartoon') : Art.actor(k, 'cartoon')}</div></div><div class="name"${k === 'news' ? ' style="font-size:42px;padding:26px 0 28px"' : ''}>${esc(k === 'news' ? 'Chet Hairline & Barb Shoulderpad' : nameOf(k))}</div>`))); },
    play() {
      let ptr;
      when(P.play, () => { off(); S = fresh(); S.cash = 20000; S.phase = 'permission'; hud(); vary = (w, t) => t; const I = STARS.prima; scene('dressing', { right: 'prima', tint: I.tint, name: 'Backstage with Prima Donna' }); document.querySelector('#foot').hidden = false; say('prima', P.txt.p1); });
      for (const [k, t, d] of P.say) { const side = k === 's1' ? '#left' : '#right'; when(t, () => { if (k !== 'p1') say(k === 's1' ? 'sal' : 'prima', P.txt[k]); talk($(side), true); }); when(t + d - .08, () => talk($(side), false)); }
      when(P.choice, () => { const ks = ['flatter', 'joke', 'honest', 'cash'].filter(k => TACTICS[k]), K = ks.length > 2 ? ks : Object.keys(TACTICS); choose('How do you play it?', K.slice(0, 3).map(k => ({ t: TACTICS[k].t, s: TACTICS[k].s }))); ptr = document.createElement('div'); ptr.id = 'ptr'; ptr.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2v17l4.500-4 3 7 3.500-1.500-3-6.800H18z" fill="#fff" stroke="#17101c" stroke-width="1.800"/></svg>'; document.body.append(ptr); const b = panel.querySelector('.opt').getBoundingClientRect(); ptr.animate([{ transform: `translate(${b.right + 120}px,${b.top - 130}px)` }, { transform: `translate(${b.left + b.width * .72}px,${b.top + b.height * .45}px)` }], { duration: 330, easing: 'ease-out', fill: 'both' }); });
      when(P.choice + .38, () => { const b = panel.querySelector('.opt'); b.style.cssText = 'background:var(--hot);color:#fff;transform:translate(3px,3px);box-shadow:none'; }); when(P.say[1][1] - .01, () => ptr.remove());
      when(P.song, () => {
        document.body.classList.add('reelgame'); rhythm(r, L, `Recording "${song('luggage').good.title}"`); $('#g-start').click();
        const ms = r.syl.map(s => s.midi).sort((a, b) => a - b), q = p => ms[Math.floor(p * (ms.length - 1))]; let lt = -9, ll = -1, n = 0; // the same notes the game makes, played for us
        r.syl.forEach(s => { if (s.t - lt < .23) return; let l = s.midi <= q(.25) ? 0 : s.midi <= q(.5) ? 1 : s.midi <= q(.75) ? 2 : 3; if (l === ll && n % 3 === 0) l = (l + 1) % 4; n++; lt = s.t; ll = l; when(P.song + s.t + .012, () => dispatchEvent(new KeyboardEvent('keydown', { key: 'dfjk'[l] }))); });
      });
    },
    video() { when(P.video, () => { off(); document.body.classList.add('reelvid'); musicVideo({ song: 'luggage', title: song('luggage').good.title, lyrics: L, video: { set: 'subway', crew: 'extra', gim: 'confetti' }, skill: 1 }); }); },
    end() {
      when(P.end, () => { const g = ['mama', 'ike', 'prima', 'tophare', 'rapA', 'rapB', 'memeo', 'harry', 'bernie', 'desmond', 'quentin', 'pop', 'fresh', 'demento', 'prof', 'bro', 'kid', 'chet', 'barb', 'drummer', 'keys']; const bk = g.slice(0, 10), fr = g.slice(10), h = Math.ceil(fr.length / 2); put(rays('#8e3df2', '#7a2ade') + `<div class="gang" style="animation:rise .35s ease-out both">${bk.map((k, i) => `<div class="bk" style="${i === 5 ? 'margin-left:215px' : ''}">${art(k)}</div>`).join('')}</div><div class="gang" style="animation:rise .45s ease-out both">${fr.map((k, i) => `<div style="${i === h ? 'margin-left:215px' : ''}">${art(k)}</div>`).join('')}</div><div class="hero" style="bottom:88px;height:60%;margin-left:-124px;animation:rise .3s ease-out both">${art('sal')}</div><div class="logo big">Weird Sal</div><div class="tag">${'Because imitation really is the sincerest form of flattery.'.split(' ').map(w => `<i>${w} </i>`).join('')}<small>ryanmark1867.github.io/wa-game</small></div>`); });
      const n = 9, d = P.total - .22 - P.tag; [0, .1, .26, .36, .43, .49, .69, .77, .82].forEach((f, i) => when(P.tag + f * d, () => R.querySelectorAll('.tag i')[i].classList.add('on')));
    }
  };
  const born = new Map();
  window.reel = { load(name, t0) { T0 = t0 - performance.now() / 1000; scenes[name](); at.sort((a, b) => a[0] - b[0]); }, // once per frame: due actions, then every CSS animation set to the same clock
    step() { const t = performance.now() / 1000 + T0; while (at.length && at[0][0] <= t + .017) { const [, f] = at.shift(); f(); at.sort((a, b) => a[0] - b[0]); } }, settle() { const now = performance.now(); for (const a of document.getAnimations()) { if (!born.has(a)) { born.set(a, now); a.pause(); } a.currentTime = now - born.get(a); } return document.querySelectorAll('svg').length; } };
})();
