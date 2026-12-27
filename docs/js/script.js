/* Who says what next. say() passes every line through vary(): if the line belongs to a group in script-stars.js or script-crew.js,
   the next one in that group is used instead. A group is gone through in a shuffled order, new lines first, and starts again only when all have been heard.
   The place in each group is kept in the browser, so a new career carries on where the last one stopped. */
const HIDE = '\u2060', rows = t => t.split('\n').map(x => x.trim()).filter(Boolean);
const GROUPS = CREW_MORE.map(([who, on, text, retired]) => ({ who, on, retired: !!retired, more: rows(text) }));
{
  const first = { // the release-day lines, which live in game.js
    stolen: { prima: "You THIEF! I'll have you thrown", hare: "DUDE! You stole our song!", rapperz: "Yo, we said nah! TWICE!", memeo: "THEFT DETECTED. GARY", harry: "Now that's not nice, lad. That reminds" },
    changed: { prima: "Darling, I've changed my mind.", hare: "Our manager says we gotta say no", rapperz: "We been thinking. One of us changed", memeo: "WE HAVE RECALCULATED", harry: "I've had a think, son. A long think" }
  };
  for (const st in STAR_MORE) {
    const M = STAR_MORE[st], I = STARS[st], g = (k, on, who = st) => GROUPS.push({ who, on, retired: false, more: rows(M[k]) });
    g('hi', M.hi2 ? [I.hi[0]] : I.hi); if (M.hi2) g('hi2', [I.hi[1]]); for (const m in I.mood) g(m, I.mood[m]); g('yes', [I.yes]); g('no', [I.no]);
    for (const k of ['good', 'ok', 'bad']) g(k, [REACT[k][st]]); for (const k in first) g(k, [first[k][st]]);
    g('stageyes', ['but we get the good microphone']); g('stageno', ['On stage? With THAT? No.']); g('flatter', [TACTICS.flatter.say[st]], 'sal');
  }
  GROUPS.forEach(g => g.id = g.who + ':' + g.on[0].slice(0, 24));
}
let turns = null;
function turn(id, n, last = -1) { // the next number below n for this id; "last" goes to the end of the first round
  if (!turns) { try { turns = JSON.parse(localStorage.getItem('ws-turns')); } catch (e) { } if (!turns || typeof turns !== 'object') turns = {}; }
  let t = turns[id]; if (!t || !Array.isArray(t.o) || t.o.length !== n) { const o = shuffle([...Array(n).keys()].filter(i => i !== last)); if (last >= 0) o.push(last); t = turns[id] = { o, i: 0 }; }
  const k = t.o[t.i % n]; t.i = (t.i + 1) % n; try { localStorage.setItem('ws-turns', JSON.stringify(turns)); } catch (e) { } return k;
}
const next = (id, list) => list[turn(id, list.length)];
const fill = (line, v = {}) => line.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '').replace(/\[\[|\]\]/g, HIDE);
const groupOf = (who, text) => GROUPS.find(g => g.who === who && g.on.some(o => text.includes(o)));
function vary(who, text, v) { const g = groupOf(who, text); if (!g) return text; const n = g.more.length, k = turn(g.id, g.retired ? n : n + 1, g.retired ? -1 : n); return k === n ? text : fill(g.more[k], v); }
