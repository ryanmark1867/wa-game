/* Weird Sal sound engine.
   Pure JavaScript, no DOM: runs in the page, in a Web Worker and in Node.
   1. Letters -> phonemes -> syllables (so any typed lyric can be sung)
   2. A formant voice, used only if the recorded voices cannot load
   2b. A recorded voice that sings syllables on a melody
   3. A sampled band with its own arrangement for every song, plus polka for Sal
   render(req) returns {L, R, sr, dur, syl:[{t,d,line,word,midi}]} */
const Synth = (() => {
  const TUNE = { fric: .35, asp: .6, k: .18, tilt: 0, pre: .4, clen: 1.2, bw: 1.5 };
  const SR = 32000, TAU = Math.PI * 2;
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- 1. Letters to sounds ---------- */
  const VOW = new Set('IY IH EH AE AA AO UH UW AH ER EY AY OY AW OW'.split(' '));
  const DICT = {};
  `a AH|the DH AH|of AH V|to T UW|too T UW|two T UW|and AE N D|i AY|you Y UW|your Y AO R|you're Y AO R|yours Y AO R Z|my M AY|me M IY|we W IY|he HH IY|she SH IY|be B IY|is IH Z|it IH T|it's IH T S|in IH N|on AA N|was W AH Z|were W ER|are AA R|for F AO R|or AO R|as AE Z|with W IH TH|his HH IH Z|her HH ER|they DH EY|them DH EH M|their DH EH R|there DH EH R|they're DH EH R|this DH IH S|that DH AE T|that's DH AE T S|these DH IY Z|those DH OW Z|than DH AE N|then DH EH N|have HH AE V|has HH AE Z|had HH AE D|do D UW|does D AH Z|don't D OW N T|done D AH N|doing D UW IH NG|did D IH D|say S EY|says S EH Z|said S EH D|what W AH T|what's W AH T S|who HH UW|who's HH UW Z|whole HH OW L|where W EH R|when W EH N|why W AY|how HH AW|now N AW|no N OW|know N OW|not N AA T|nothing N AH TH IH NG|one W AH N|once W AH N S|some S AH M|something S AH M TH IH NG|come K AH M|love L AH V|loves L AH V Z|lover L AH V ER|lovin L AH V IH N|give G IH V|live L IH V|gone G AO N|got G AA T|go G OW|goes G OW Z|going G OW IH NG|gonna G AH N AH|wanna W AA N AH|want W AA N T|wants W AA N T S|water W AO T ER|all AO L|call K AO L|small S M AO L|would W UH D|could K UH D|should SH UH D|put P UH T|push P UH SH|full F UH L|pull P UH L|bull B UH L|good G UH D|book B UH K|look L UH K|cook K UH K|took T UH K|foot F UH T|wood W UH D|hood HH UH D|blood B L AH D|flood F L AH D|heart HH AA R T|hearts HH AA R T S|head HH EH D|dead D EH D|bread B R EH D|instead IH N S T EH D|spread S P R EH D|ready R EH D IY|heavy HH EH V IY|heaven HH EH V AH N|sweat S W EH T|death D EH TH|breath B R EH TH|weather W EH DH ER|leather L EH DH ER|bear B EH R|wear W EH R|pear P EH R|tear T EH R|great G R EY T|break B R EY K|steak S T EY K|eye AY|eyes AY Z|night N AY T|people P IY P AH L|baby B EY B IY|babe B EY B|lady L EY D IY|money M AH N IY|honey HH AH N IY|monkey M AH NG K IY|month M AH N TH|mother M AH DH ER|brother B R AH DH ER|other AH DH ER|another AH N AH DH ER|father F AA DH ER|mama M AA M AH|sal S AE L|woman W UH M AH N|women W IH M AH N|girl G ER L|world W ER L D|word W ER D|words W ER D Z|work W ER K|working W ER K IH NG|worth W ER TH|worst W ER S T|walk W AO K|talk T AO K|walking W AO K IH NG|talking T AO K IH NG|every EH V R IY|everybody EH V R IY B AA D IY|everything EH V R IY TH IH NG|very V EH R IY|ever EH V ER|never N EH V ER|over OW V ER|under AH N D ER|only OW N L IY|any EH N IY|many M EH N IY|again AH G EH N|been B IH N|friend F R EH N D|friends F R EH N D Z|because B IH K AH Z|cause K AH Z|laugh L AE F|enough IH N AH F|rough R AH F|tough T AH F|though DH OW|through TH R UW|thought TH AO T|cough K AO F|dough D OW|door D AO R|floor F L AO R|four F AO R|pour P AO R|more M AO R|store S T AO R|shoe SH UW|shoes SH UW Z|lose L UW Z|move M UW V|movie M UW V IY|prove P R UW V|soup S UW P|group G R UW P|sure SH UH R|sugar SH UH G ER|music M Y UW Z IH K|used Y UW Z D|use Y UW Z|new N UW|news N UW Z|few F Y UW|view V Y UW|beautiful B Y UW T AH F AH L|tonight T AH N AY T|today T AH D EY|tomorrow T AH M AA R OW|away AH W EY|about AH B AW T|around AH R AW N D|alone AH L OW N|along AH L AO NG|above AH B AH V|ago AH G OW|awake AH W EY K|okay OW K EY|oh OW|ooh UW|ah AA|whoa W OW|hey HH EY|yeah Y AE|yes Y EH S|la L AA|na N AA|radio R EY D IY OW|video V IH D IY OW|stereo S T EH R IY OW|tv T IY V IY|mtv EH M T IY V IY|vcr V IY S IY AA R|vhs V IY EY CH EH S|irs AY AA R EH S|pizza P IY T S AH|cheese CH IY Z|please P L IY Z|tuna T UW N AH|sandwich S AE N W IH CH|potato P AH T EY T OW|tomato T AH M EY T OW|spaghetti S P AH G EH T IY|lasagna L AH Z AA N Y AH|bologna B AH L OW N IY|banana B AH N AE N AH|burrito B ER IY T OW|mayonnaise M EY OW N EY Z|mayo M EY OW|chocolate CH AO K L AH T|coffee K AO F IY|christmas K R IH S M AH S|santa S AE N T AH|holiday HH AA L AH D EY|machine M AH SH IY N|police P AH L IY S|guitar G IH T AA R|hour AW ER|hours AW ER Z|our AW ER|minute M IH N AH T|busy B IH Z IY|business B IH Z N AH S|island AY L AH N D|half HH AE F|calf K AE F|half-off HH AE F AO F|sign S AY N|sigh S AY|high HH AY|buy B AY|guy G AY|die D AY|lie L AY|pie P AY|tie T AY|wild W AY L D|child CH AY L D|mind M AY N D|find F AY N D|kind K AY N D|behind B IH HH AY N D|old OW L D|cold K OW L D|gold G OW L D|told T OW L D|hold HH OW L D|roll R OW L|soul S OW L|bowl B OW L|both B OW TH|most M OW S T|post P OW S T|ghost G OW S T|host HH OW S T|toe T OW|broke B R OW K|own OW N|grown G R OW N|low L OW|slow S L OW|show SH OW|snow S N OW|blow B L OW|throw TH R OW|grow G R OW|row R OW|yellow Y EH L OW|window W IH N D OW|pillow P IH L OW|fever F IY V ER|even IY V AH N|evil IY V AH L|idea AY D IY AH|diet D AY AH T|quiet K W AY AH T|science S AY AH N S|giant JH AY AH N T|lion L AY AH N|lawyer L AO Y ER|tax T AE K S|taxes T AE K S AH Z|fax F AE K S|ex EH K S|toupee T UW P EY|buffet B AH F EY|ballet B AE L EY|cafe K AE F EY|disco D IH S K OW|video's V IH D IY OW Z|polyester P AA L IY EH S T ER|accordion AH K AO R D IY AH N|polka P OW L K AH|computer K AH M P Y UW T ER|robot R OW B AA T|laundry L AO N D R IY|toilet T OY L AH T|mirror M IH R ER|garage G AH R AA ZH|spandex S P AE N D EH K S|microwave M AY K R OW W EY V|refrigerator R IH F R IH JH ER EY T ER|stomach S T AH M AH K|jealous JH EH L AH S|ocean OW SH AH N|sweet S W IY T|swiss S W IH S|bliss B L IH S|mr M IH S T ER|dr D AA K T ER|ma'am M AE M|can't K AE N T|won't W OW N T|isn't IH Z AH N T|i'm AY M|i'll AY L|i've AY V|i'd AY D|let's L EH T S|he's HH IY Z|she's SH IY Z|we're W IY R|we'll W IY L|you'll Y UW L|you've Y UW V|couldn't K UH D AH N T|didn't D IH D AH N T|doesn't D AH Z AH N T|wouldn't W UH D AH N T|ain't EY N T|breakfast B R EH K F AH S T|bicycle B AY S IH K AH L|underwear AH N D ER W EH R|gouda G UW D AH|diamonds D AY M AH N D Z|diamond D AY M AH N D|wrestling R EH S L IH NG|cholesterol K AH L EH S T ER AO L|toothbrush T UW TH B R AH SH|turkey T ER K IY|gravy G R EY V IY|stuffing S T AH F IH NG|darling D AA R L IH NG|metaphor M EH T AH F AO R|matador M AE T AH D AO R|salsa S AA L S AH|celery S EH L ER IY|yogurt Y OW G ER T|cotton K AA T AH N|bowler B OW L ER|stroller S T R OW L ER|robots R OW B AA T S|copy K AA P IY|paper P EY P ER|santa's S AE N T AH Z|elvis EH L V IH S|america AH M EH R IH K AH|reagan R EY G AH N|television T EH L AH V IH ZH AH N|telephone T EH L AH F OW N|hamburger HH AE M B ER G ER|cousin K AH Z AH N|uncle AH NG K AH L|aunt AE N T|moustache M AH S T AE SH|hello HH EH L OW|goodbye G UH D B AY|name N EY M|dryer D R AY ER|castle K AE S AH L|knee N IY|knees N IY Z|won W AH N|son S AH N|sew S OW|aisle AY L|total T OW T AH L|animal AE N AH M AH L|ready R EH D IY|body B AA D IY|nobody N OW B AA D IY|belly B EH L IY|jelly JH EH L IY|kitty K IH T IY|city S IH T IY|pretty P R IH T IY|family F AE M L IY`.split('|').forEach(e => { const i = e.indexOf(' '); DICT[e.slice(0, i)] = e.slice(i + 1).split(' '); });

  // [letters (regex source), sounds, optional test on what came before]
  const C = '[bcdfghjklmnpqrstvwxz]';
  const RULES = [
    ['tion', 'SH AH N'], ['ssion', 'SH AH N'], ['sion', 'ZH AH N'], ['cious|tious', 'SH AH S'], ['cial|tial', 'SH AH L'], ['ture', 'CH ER'],
    ['ious', 'IY AH S'], ['ous$', 'AH S'], ['ight', 'AY T'], ['igh', 'AY'], ['eigh', 'EY'], ['ough', 'AO'], ['augh', 'AO'], ['alk', 'AO K'], ['all', 'AO L'], ['ald', 'AO L D'],
    ['tch', 'CH'], ['sch', 'S K'], ['ch', 'CH'], ['sh', 'SH'], ['th(?=er|e$|es$|ing)', 'DH', /./], ['th', 'TH'], ['ph', 'F'], ['wh', 'W'], ['wr', 'R'], ['kn', 'N', /^$/], ['gn', 'N', /^$/], ['ck', 'K'], ['dge', 'JH'], ['qu', 'K W'], ['que$', 'K'],
    ['ng(?=$|s$)', 'NG'], ['n(?=[kg])', 'NG'], ['mb$', 'M'], ['x', 'K S'],
    ['oo(?=k)', 'UH'], ['oo', 'UW'], ['ee', 'IY'], ['ea', 'IY'], ['oa', 'OW'], ['ai', 'EY'], ['ay', 'EY'], ['ey$', 'IY'], ['ey', 'EY'], ['ei', 'IY'], ['ie(?=$|s$|d$)', 'AY', /^[^aeiou]+$/], ['ie', 'IY'], ['oy|oi', 'OY'], ['ow(?=n|d|l|er)', 'AW'], ['ow', 'OW'], ['ou', 'AW'], ['au|aw', 'AO'], ['ew|eu', 'UW'], ['ue', 'UW'], ['ui', 'UW'],
    ['or$', 'ER', /[aeiouy].*[a-z]/], ['ar$', 'ER', /[aeiouy].*[a-z]/], ['ors$', 'ER Z', /[aeiouy].*[a-z]/], ['air|are$', 'EH R'], ['ar', 'AA R'], ['ore?', 'AO R'], ['ire', 'AY ER'], ['ure', 'Y UH R'], ['er|ir|ur', 'ER'],
    ['a(?=' + C + 'e($|s$|d$|r$|rs$))', 'EY'], ['e(?=' + C + 'e($|s$|d$|r$))', 'IY'], ['i(?=' + C + 'e($|s$|d$|r$|rs$))', 'AY'], ['o(?=' + C + 'e($|s$|d$|r$|rs$))', 'OW'], ['u(?=' + C + 'e($|s$|d$|r$|rs$))', 'UW'],
    ['a(?=' + C + 'ing)', 'EY'], ['i(?=' + C + 'ing)', 'AY'], ['o(?=' + C + 'ing)', 'OW'], ['i(?=nd$)', 'AY'], ['o(?=l[dt])', 'OW'],
    ['ed$', 'AH D', /[td]$/], ['ed$', 'T', /[pkfsx]$|[cs]h$/], ['ed$', 'D', /[aeiouy].*/], ['es$', 'AH Z', /[sxz]$|[cs]h$|[cg]$/], ['e(?=s$)', '', /[aeiouy].*/], ['le$', 'AH L', /[bcdfgkpstz]$/],
    ['e$', '', /[aeiouy]/], ['e$', 'IY'], ['a$', 'AH'], ['o$', 'OW'], ['i$', 'IY'], ['u$', 'UW'], ['y$', 'IY', /[aeiouy]/], ['y$', 'AY'], ['y(?=[aeiou])', 'Y', /^$/], ['y', 'IH'],
    ['c(?=[eiy])', 'S'], ['c', 'K'], ['g(?=e|i[aon])', 'JH'], ['gg', 'G'], ['g', 'G'], ['j', 'JH'], ['s$', 'Z', /[aeioubdgmnrlvwy]$/], ['s(?=e$)', 'Z', /[aeiou]$/], ['ss', 'S'], ['s', 'S'],
    ['bb?', 'B'], ['dd?', 'D'], ['ff?', 'F'], ['h', 'HH'], ['k', 'K'], ['ll?', 'L'], ['mm?', 'M'], ['nn?', 'N'], ['pp?', 'P'], ['q', 'K'], ['rr?', 'R'], ['tt?', 'T'], ['vv?', 'V'], ['w', 'W'], ['zz?', 'Z'],
    ['a', 'AE'], ['e', 'EH'], ['i', 'IH'], ['o', 'AA'], ['u', 'AH']
  ].map(([r, p, before]) => [new RegExp('^(?:' + r + ')'), p ? p.split(' ') : [], before]);
  const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
  function phones(word) {
    let w = word.toLowerCase().replace(/[’]/g, "'").replace(/^'+|'+$/g, '');
    if (DICT[w]) return DICT[w].slice();
    if (/^\d+$/.test(w)) return w.split('').flatMap(d => phones(+w <= 10 ? NUM[+w] : NUM[+d]).concat([])).slice(0, +w <= 10 ? 9 : 99);
    if (w.endsWith("in'") || /[a-z]in$/.test(w) && DICT[w + 'g']) { const b = DICT[w.replace(/'$/, '') + 'g']; if (b) return b.slice(0, -1).concat('N'); }
    if (w.endsWith("'s")) { const b = phones(w.slice(0, -2)); return b.concat(/^(P|T|K|F|TH)$/.test(b[b.length - 1]) ? 'S' : 'Z'); }
    w = w.replace(/[^a-z]/g, '');
    if (!w) return [];
    if (DICT[w]) return DICT[w].slice();
    if (w.endsWith('s') && !w.endsWith('ss') && DICT[w.slice(0, -1)]) { const b = DICT[w.slice(0, -1)]; const l = b[b.length - 1]; return b.concat(/^(S|Z|SH|CH|JH)$/.test(l) ? ['AH', 'Z'] : /^(P|T|K|F|TH)$/.test(l) ? 'S' : 'Z'); }
    const out = []; let i = 0;
    while (i < w.length) {
      const rest = w.slice(i), pre = w.slice(0, i); let hit = false;
      for (const [re, ph, before] of RULES) { const m = re.exec(rest); if (m && (!before || before.test(pre))) { out.push(...ph); i += m[0].length; hit = true; break; } }
      if (!hit) i++;
    }
    if (!out.some(p => VOW.has(p))) out.push('AH');
    return out;
  }
  const ON2 = new Set('P L,P R,B L,B R,T R,D R,K L,K R,K W,G L,G R,F L,F R,TH R,SH R,S P,S T,S K,S L,S M,S N,S W,T W,HH Y,M Y,B Y,F Y,V Y,K Y,P Y'.split(','));
  function syllables(word) { // -> [{on:[], v, co:[]}]
    const ph = phones(word), out = []; let pend = [];
    for (const p of ph) {
      if (!VOW.has(p)) { pend.push(p); continue; }
      let on = pend; const last = out[out.length - 1];
      if (last) { let k = pend.length ? pend.length - 1 : 0; if (k > 0 && ON2.has(pend[k - 1] + ' ' + pend[k])) k--; last.co = pend.slice(0, k); on = pend.slice(k); }
      out.push({ on, v: p, co: [] }); pend = [];
    }
    if (out.length) out[out.length - 1].co = pend;
    return out;
  }
  const words = line => String(line).split(/[\s\-–—\/]+/).map(w => w.replace(/[^\w'’]/g, '')).filter(w => /\w/.test(w));
  const count = line => words(line).reduce((n, w) => n + syllables(w).length, 0);
  function rhymeKey(line) { const ws = words(line); if (!ws.length) return ''; const s = syllables(ws[ws.length - 1]).pop(); return s ? s.v + ' ' + s.co.join(' ') : ''; }
  const norm = k => k.replace(/ Z$/, ' S').replace(/AO/, 'AA').replace(/M$|NG$/, 'N').replace(/D$/, 'T');
  const rhymes = (a, b) => { const x = rhymeKey(a), y = rhymeKey(b); if (!x || !y) return 0; if (x === y) return 1; if (norm(x) === norm(y)) return .75; return x.split(' ')[0] === y.split(' ')[0] ? .5 : 0; };

  /* ---------- 2. Singing voice ---------- */
  const FV = { IY: [280, 2250, 3000], IH: [400, 1950, 2560], EH: [540, 1820, 2500], AE: [680, 1700, 2420], AA: [740, 1120, 2450], AO: [580, 880, 2420], UH: [440, 1050, 2250], UW: [310, 900, 2240], AH: [630, 1220, 2400], ER: [480, 1330, 1680] };
  const GL = { EY: ['EH', 'IY'], AY: ['AA', 'IH'], OY: ['AO', 'IH'], AW: ['AA', 'UH'], OW: ['AO', 'UW'] };
  // consonants: formants, voicing, frication level, frication centre, bandwidth, length, kind
  const CO = {
    L: [360, 1050, 2700, .75, 0, 0, 0, .065], R: [330, 1080, 1420, .75, 0, 0, 0, .07], W: [300, 640, 2150, .75, 0, 0, 0, .07], Y: [270, 2150, 3020, .75, 0, 0, 0, .06],
    M: [270, 950, 2200, .5, 0, 0, 0, .075], N: [270, 1650, 2600, .5, 0, 0, 0, .07], NG: [270, 2200, 2750, .5, 0, 0, 0, .075],
    S: [320, 1700, 2600, 0, .5, 6200, 1500, .1], Z: [280, 1700, 2600, .4, .3, 6000, 1500, .08], SH: [300, 1900, 2600, 0, .55, 3000, 900, .1], ZH: [280, 1900, 2600, .4, .35, 3000, 900, .08],
    F: [320, 1100, 2100, 0, .2, 5000, 5000, .09], V: [280, 1100, 2100, .45, .1, 5000, 5000, .06], TH: [320, 1350, 2550, 0, .18, 6500, 4500, .08], DH: [280, 1350, 2550, .45, .08, 6000, 4500, .045], HH: [0, 0, 0, 0, .0, 0, 0, .06],
    P: [280, 850, 2150, 0, .5, 900, 700, .075, 1], B: [220, 850, 2150, .3, .3, 800, 700, .055, 1], T: [300, 1750, 2600, 0, .6, 4800, 2000, .075, 1], D: [230, 1750, 2600, .3, .35, 4200, 2000, .05, 1], K: [300, 1900, 2500, 0, .6, 2100, 700, .08, 1], G: [230, 1900, 2500, .3, .4, 2000, 700, .06, 1],
    CH: [300, 1900, 2600, 0, .6, 3100, 1000, .11, 2], JH: [240, 1900, 2600, .3, .45, 3000, 1000, .08, 2]
  };
  const clen = p => CO[p] ? CO[p][7] * TUNE.clen : 0;
  // bank: which recorded speaker; shift: size of the singer's head; top: highest home note; the rest feeds the formant fallback
  const VOICES = {
    prima:   { bank: 'slt', top: 62, shift: 1.02, vib: .28, scoop: 1.4, bright: 3, breath: .10, oq: .62 },
    hare:    { bank: 'rms', top: 54, shift: 1.05, vib: .5, scoop: 2.2, rasp: .55, comp: .7, drop: 1.6, bright: 2, breath: .05, oq: .42, with: ['sal'] },
    rapA:    { bank: 'rms', talk: 45, top: 50, shift: .98, vib: 0, crisp: .9, comp: .6, bright: 3, breath: .05, oq: .5, rap: 1, with: ['rapB'] },
    rapB:    { bank: 'bdl', talk: 48, top: 50, shift: .97, vib: 0, crisp: .9, comp: .6, bright: 2, breath: .05, oq: .48, rap: 1 },
    memeo:   { bank: 'bdl', top: 52, shift: 1.06, vib: 0, glide: .7, scoop: .1, crisp: .85, comp: .65, loose: .4, bright: 3, breath: 0, oq: .3, with: ['hare'] },
    harry:   { bank: 'rms', top: 52, shift: 1.0, vib: .32, scoop: 1, glide: .14, warm: 1, breath: .14, oq: .66 },
    sal:     { bank: 'bdl', top: 53, talk: 50, shift: 1.1, vib: .22, scoop: 1.2, nasal: 1, breath: .04, oq: .42 }
  };

  function singTrack(events, V, total, seed) {
    // events: [{syl, t, d, midi, to}] ; returns mono Float32Array
    const n = Math.ceil(total * SR), out = new Float32Array(n), HOP = 96, nf = Math.ceil(n / HOP) + 2;
    const F1 = new Float32Array(nf).fill(500), F2 = new Float32Array(nf).fill(1500), F3 = new Float32Array(nf).fill(2500), AV = new Float32Array(nf), AF = new Float32Array(nf), FC = new Float32Array(nf).fill(4000), FB = new Float32Array(nf).fill(1500), AH = new Float32Array(nf), P0 = new Float32Array(nf), VT = new Float32Array(nf);
    const fr = t => Math.max(0, Math.min(nf - 1, Math.round(t * SR / HOP))), r = rng(seed || 7);
    const setF = (a, b, f) => { for (let i = a; i < b; i++) { F1[i] = f[0]; F2[i] = f[1]; F3[i] = f[2]; } };
    function cons(p, t0, t1, next) {
      const c = CO[p]; if (!c) return; const a = fr(t0), b = Math.max(a + 1, fr(t1));
      if (p === 'HH') { setF(a, b, next || FV.AH); for (let i = a; i < b; i++) { AV[i] = 0; AH[i] = .5; AF[i] = 0; } return; }
      let f = c; if ((p === 'K' || p === 'G') && next) f = [c[0], (c[1] + next[1]) / 2, c[2]];
      setF(a, b, f);
      const stop = c[8];
      for (let i = a; i < b; i++) {
        const x = (i - a) / (b - a);
        AH[i] = 0; FC[i] = (p === 'K' || p === 'G') && next ? Math.max(1200, next[1] * 1.05) : c[5] || 4000; FB[i] = c[6] || 1500;
        if (stop === 1) { AV[i] = c[3] * (x < .7 ? 1 : .6); AF[i] = x > .55 && x < .8 ? c[4] : 0; if (x >= .75 && !c[3]) AH[i] = .3; }
        else if (stop === 2) { AV[i] = c[3]; AF[i] = x > .35 ? c[4] : 0; }
        else { AV[i] = c[3]; AF[i] = c[4]; }
      }
    }
    events.forEach((e, k) => {
      const nx = events[k + 1], g = GL[e.syl.v], v0 = FV[g ? g[0] : e.syl.v], v1 = g ? FV[g[1]] : v0;
      const onL = Math.min(.2, e.syl.on.reduce((s, p) => s + clen(p), 0)), coL = Math.min(.22, e.syl.co.reduce((s, p) => s + clen(p), 0), e.d * .5);
      const nextOn = nx ? Math.min(.2, nx.syl.on.reduce((s, p) => s + clen(p), 0)) : 0;
      let end = e.t + e.d; if (nx) end = Math.min(end, Math.max(e.t + .07, nx.t - nextOn));
      let t = Math.max(0, e.t - onL); const os = e.syl.on.reduce((s, p) => s + clen(p), 0) || 1;
      for (const p of e.syl.on) { const d = clen(p) / os * onL; cons(p, t, t + d, v0); t += d; }
      const ve = Math.max(e.t + .05, end - coL), a = fr(e.t), b = fr(ve);
      for (let i = a; i < b; i++) { const x = (i - a) / Math.max(1, b - a), y = g ? Math.max(0, Math.min(1, (x - .45) / .45)) : 0; F1[i] = v0[0] + (v1[0] - v0[0]) * y; F2[i] = v0[1] + (v1[1] - v0[1]) * y; F3[i] = v0[2] + (v1[2] - v0[2]) * y; AV[i] = e.loud || 1; AH[i] = V.breath; AF[i] = 0; }
      t = ve; const cs = e.syl.co.reduce((s, p) => s + clen(p), 0) || 1;
      for (const p of e.syl.co) { const d = clen(p) / cs * (end - ve); cons(p, t, t + d, v1); t += d; }
      const s0 = fr(e.t - onL), s1 = fr(end + .05);
      for (let i = s0; i < s1; i++) { const x = (i - a) / Math.max(1, s1 - a); P0[i] = e.midi + (V.rap ? (x < 0 ? 1.5 : 2.2 * Math.exp(-x * 3) - 1.6 * x) : 0); VT[i] = V.vib * Math.max(0, Math.min(1, ((i - a) * HOP / SR - .16) * 5)); }
    });
    // hold pitch through gaps, then smooth all tracks
    let lp = events.length ? events[0].midi : 60; for (let i = 0; i < nf; i++) { if (P0[i]) lp = P0[i]; else P0[i] = lp; }
    const smooth = (a, k) => { let y = a[0]; for (let i = 0; i < nf; i++) { y += (a[i] - y) * k; a[i] = y; } y = a[nf - 1]; for (let i = nf - 1; i >= 0; i--) { y += (a[i] - y) * Math.min(1, k * 1.6); a[i] = y; } };
    for (const a of [F1, F2, F3]) smooth(a, TUNE.k); smooth(AV, .45); smooth(AF, .6); smooth(AH, .4); smooth(P0, V.robot ? .9 : V.rap ? .5 : .22);
    // synthesis
    const T = 1 / SR, R = []; for (let i = 0; i < 7; i++) R.push([0, 0, 0, 0, 0]);
    const setR = (q, f, bw) => { const c = -Math.exp(-TAU * bw * T), b = 2 * Math.exp(-Math.PI * bw * T) * Math.cos(TAU * Math.min(f, SR * .47) * T); q[0] = 1 - b - c; q[1] = b; q[2] = c; };
    const run = (q, x) => { const y = q[0] * x + q[1] * q[3] + q[2] * q[4]; q[4] = q[3]; q[3] = y; return y; };
    let ph = 0, tilt = 0, cyc = 0, jit = 1, prev = 0; const sh = V.shift;
    for (let f = 0; f < nf - 1; f++) {
      const i0 = f * HOP, i1 = Math.min(n, i0 + HOP);
      if (AV[f] < .004 && AF[f] < .004 && AH[f] < .004) { ph = 0; for (let i = i0; i < i1; i++) { let y = 0; for (const q of R) { q[4] *= .97; q[3] *= .97; } out[i] = y; } continue; }
      setR(R[0], F1[f] * sh, 70 * TUNE.bw); setR(R[1], F2[f] * sh, 95 * TUNE.bw); setR(R[2], F3[f] * sh, 150); setR(R[3], 3500 * sh, 240); setR(R[4], 4600 * sh, 340); setR(R[5], FC[f], FB[f]);
      if (V.nasal) setR(R[6], 1100, 160);
      const t = f * HOP / SR, f0 = hz(P0[f] + VT[f] * Math.sin(TAU * 5.6 * t)) * (V.detune || 1);
      for (let i = i0; i < i1; i++) {
        ph += f0 * jit * T; if (ph >= 1) { ph -= 1; cyc++; jit = 1 + (r() - .5) * (V.robot ? 0 : .012); }
        let g; if (V.robot) g = (ph < .28 ? 1 : -.39); else { const x = ph / V.oq; g = x < 1 ? (2 * x - 3 * x * x) * 1.6 : 0; }
        if (V.rough && cyc & 1) g *= 1 - V.rough;
        tilt += (g - tilt) * Math.min(1, .85 + TUNE.tilt); g = tilt;
        const ns = r() * 2 - 1;
        let src = g * AV[f] + ns * AH[f] * .35 * TUNE.asp * (ph < V.oq || AV[f] < .1 ? 1 : .3);
        let y = src; for (let k = 0; k < 5; k++) y = run(R[k], y);
        if (V.nasal) y += run(R[6], src) * .16;
        const pre = y - prev * TUNE.pre; prev = y;
        out[i] = pre * 1.6 + run(R[5], ns * AF[f]) * (.5 + 600 / FB[f]) * .55 * TUNE.fric;
      }
    }
    if (V.robot) for (let i = 0; i < n; i++) out[i] *= .75 + .25 * Math.sin(TAU * 62 * i / SR);
    normalize(out, .85); return out;
  }
  function normalize(b, to) { let m = 1e-6; for (let i = 0; i < b.length; i++) { const a = Math.abs(b[i]); if (a > m) m = a; } const g = to / m; for (let i = 0; i < b.length; i++) b[i] *= g; }

  /* ---------- 2b. Recorded voice: real sung-over speech ----------
     Each voice bank holds one recorded join for every pair of sounds. We lay the joins end to end,
     stretch the vowels to the note and re-space the glottal pulses to the tune (pitch-synchronous overlap-add),
     so the breath, grain and formants of the original speaker survive. */
  const BANK = {}, PS = { win: 1, join: 1, shim: .03, tone: 1, cons: 1, cmin: .045, cmax: .14, clus: .3, sib: 1, drift: .12, jit: .004 };
  function addVoice(name, bytes, meta) { // bytes: mu-law wav file
    const u8 = new Uint8Array(bytes), off = 58, n = u8.length - off, pcm = new Float32Array(n);
    for (let i = 0; i < n; i++) { const u = ~u8[off + i] & 255, m = (((u & 15) << 3) + 132 << (u >> 4 & 7)) - 132; pcm[i] = (u & 128 ? -m : m) / 32768; }
    const U = {}; for (const k in meta.units) { const [p, bd, d, v] = meta.units[k]; const m = new Int32Array(d.length); let s = 0; d.forEach((x, i) => m[i] = s += x); const f = v.replace(/(?<=1)0{1,2}(?=1)/g, z => '1'.repeat(z.length)); U[k] = { p, bd, m, v: f }; }
    BANK[name] = { pcm, U, sr: meta.sr || 16000, f0: meta.f0, half: {} };
  }
  const LIKE = { zh: 'sh jh z', oy: 'ao ow', uh: 'ah uw', aw: 'aa ah', ng: 'n m', y: 'iy', dh: 'd v', th: 'f s', jh: 'ch d', ch: 'jh sh', ao: 'aa ow', aa: 'ao ah', g: 'k d', w: 'uw', hh: 'pau', er: 'r ah', v: 'f b', z: 's', b: 'p', p: 'b', iy: 'ih', uw: 'uh', ey: 'eh', ay: 'aa', ow: 'ao', ih: 'iy eh', eh: 'ih ae', ae: 'eh', ah: 'eh uh', r: 'er', l: 'ow', m: 'n', n: 'm', d: 't', t: 'd', k: 'g', s: 'z', sh: 'ch', f: 'th' };
  const alt = p => [p, ...(LIKE[p] || '').split(' ').filter(Boolean)];
  function halves(B, a, b) { // -> [left half of a, right half of b]
    const k = a + '-' + b; if (B.half[k]) return B.half[k]; let x = null, y = null;
    if (B.U[k]) x = y = B.U[k];
    else { for (const q of alt(b)) if (B.U[a + '-' + q]) { x = B.U[a + '-' + q]; break; } for (const q of alt(a)) if (B.U[q + '-' + b]) { y = B.U[q + '-' + b]; break; } x = x || B.U[a + '-pau'] || B.U[a + '-ah']; y = y || B.U['pau-' + b] || B.U['ah-' + b]; }
    return B.half[k] = [x, y];
  }
  const VOWL = new Set([...VOW].map(v => v.toLowerCase())), SONO = new Set('l r w y m n ng'.split(' ')), DIPH = new Set(['ay', 'aw', 'oy', 'ey', 'ow']);
  function natural(B, a, p, b) { const A = halves(B, a, p)[1], Z = halves(B, p, b)[0]; return ((A ? A.m[A.m.length - 1] - A.bd : .05 * B.sr) + (Z ? Z.bd - Z.m[0] : .05 * B.sr)) / B.sr; } // seconds this sound lasted when it was recorded
  /* Two recordings of one vowel never have quite the same colour. Tint each toward the average of both, fully at the join and not at all where the vowel starts and ends. */
  function match(B, A, Z, a, z, Ts) {
    const pcm = B.pcm, K = 33, spec = c => { const o = new Float32Array(K); for (let k = 0; k < K; k++) { let e = 1e-9; for (const d of [-.35, 0, .35]) { const w = Math.PI * Math.max(.2, k + d) / (K - 1); let x = 0, y = 0; for (let j = -Ts; j <= Ts; j++) { const v = (pcm[Math.round(c) + j] || 0) * (.5 + .5 * Math.cos(Math.PI * j / Ts)); x += v * Math.cos(w * j); y += v * Math.sin(w * j); } e += x * x + y * y; } o[k] = Math.log(e) / 2; } return o; };
    const sa = spec(a), sz = spec(z), d = sa.map((x, k) => (sz[k] - x) / 2), top = Math.max(...sa, ...sz), D = d.map((x, k) => { const m = ((d[k - 1] ?? x) + 2 * x + (d[k + 1] ?? x)) / 4; return Math.max(-1, Math.min(1, m)) * Math.max(0, Math.min(1, (Math.max(sa[k], sz[k]) - top + 7) / 2)); });
    const tint = (U, sg, r0, r1) => { const N = 2 * (K - 1), h = new Float32Array(N + 1), hf = N / 2; for (let j = -hf; j <= hf; j++) { let x = 0; for (let k = 0; k < K; k++) x += Math.exp(sg * D[k]) * Math.cos(Math.PI * k * j / hf) * (k && k < K - 1 ? 2 : 1); h[j + hf] = x / N * (.5 + .5 * Math.cos(Math.PI * j / (hf + 1))); }
      const M = 3 * Ts, o = Math.floor(U.p + Math.min(r0, r1) - M), n = Math.ceil(Math.abs(r1 - r0) + 2 * M), x = new Float32Array(n), c = sg > 0 ? a : z; let e0 = 1e-9, e1 = 1e-9; const f = new Float32Array(n);
      for (let i = 0; i < n; i++) { let y = 0; for (let j = 0; j <= N; j++) y += h[j] * (pcm[o + i + j - hf] || 0); f[i] = y; if (Math.abs(o + i - c) < Ts) { e0 += (pcm[o + i] || 0) ** 2; e1 += y * y; } } const g = Math.sqrt(e0 / e1);
      for (let i = 0; i < n; i++) { const m = Math.max(0, Math.min(1, (o + i - U.p - r0) / (r1 - r0))); x[i] = (pcm[o + i] || 0) * (1 - m) + f[i] * g * m; } return { o, x }; };
    const mA = A.m, mZ = Z.m; return [tint(A, 1, A.bd, mA[mA.length - 2]), tint(Z, -1, Z.bd, mZ[Math.min(1, mZ.length - 1)])];
  }
  function sing(events, V, total, seed) {
    const B = BANK[V.bank], RS = B.sr, n = Math.ceil(total * SR), out = new Float32Array(n), r = rng(seed || 7); if (!events.length) return out;
    /* sounds and their times */
    const P = []; const lc = a => a.map(p => p.toLowerCase());
    const cdur = (p, a, b) => Math.max(PS.cmin, Math.min(PS.cmax, natural(B, a, p, b))) * PS.cons * (V.crisp || 1);
    events.forEach((e, i) => {
      const pv = events[i - 1], nx = events[i + 1], on = lc(e.syl.on), co = lc(e.syl.co), v = e.syl.v.toLowerCase();
      const cap = (a, m, l, z) => { const d = a.map((p, j) => cdur(p, j ? a[j - 1] : l, j < a.length - 1 ? a[j + 1] : z)), s = d.reduce((x, y) => x + y, 0); return d.map(x => x * (s > m ? m / s : 1)); };
      const tail = e => { const c = lc(e.syl.co); return c.length ? c[c.length - 1] : e.syl.v.toLowerCase(); }, vow = e => e.syl.v.toLowerCase();
      const non = nx ? Math.min(cap(lc(nx.syl.on), PS.clus, tail(e), vow(nx)).reduce((a, b) => a + b, 0), nx.t - e.t - .06) : 0;
      let end = e.t + e.d; const legato = nx && nx.t - end < .13; if (nx) end = legato ? nx.t - non : Math.min(end, nx.t - non - .03);
      end = Math.max(end, e.t + .06);
      const onD = cap(on, PS.clus, pv && pv.legato ? tail(pv) : 'pau', v), room = pv ? Math.max(.02, e.t - pv.endT) : 9, os = onD.reduce((a, b) => a + b, 0), k = os > room ? room / os : 1;
      let t = e.t - os * k; if (!pv || !pv.legato) P.push({ p: 'pau', t0: t - .09, t1: t, e });
      on.forEach((p, j) => { P.push({ p, t0: t, t1: t += onD[j] * k, e }); }); t = e.t;
      const coD = cap(co, Math.min(PS.clus, (end - e.t) * .55), v, legato ? (lc(nx.syl.on)[0] || vow(nx)) : 'pau'), cs = coD.reduce((a, b) => a + b, 0);
      P.push({ p: v, t0: t, t1: t = Math.max(t + .04, end - cs), e, v: 1 }); if (e.out) e.out.vt = [e.t, t]; co.forEach((p, j) => { P.push({ p, t0: t, t1: t += coD[j], e }); });
      e.endT = t; e.legato = legato; if (!legato) P.push({ p: 'pau', t0: t, t1: t + .09, e });
    });
    /* pitch line: glides between notes, scoops into phrases, wanders a little, vibrato on held notes */
    const HOP = 160, nf = Math.ceil(n / HOP) + 2, mid = new Float32Array(nf), vb = new Float32Array(nf), amp = new Float32Array(nf).fill(1), fr = t => Math.max(0, Math.min(nf, Math.round(t * SR / HOP)));
    let a0 = 0; events.forEach((e, i) => {
      const nx = events[i + 1], b = nx ? fr((e.endT + nx.t) / 2) : nf, s = fr(e.t), ve = fr(e.endT), first = !i || !events[i - 1].legato;
      for (let f = a0; f < b; f++) { const x = (f - s) * HOP / SR, y = x / Math.max(.05, e.endT - e.t); let m = e.midi; if (V.rap) m += y < 0 ? .6 : 1.6 * Math.exp(-y * 2.5) - (V.fall ?? 1.8) * Math.min(1.2, y); else { if (first && x < .12) m -= (V.scoop || .8) * (1 - Math.max(0, x) / .12); if (!nx || !e.legato) m -= Math.max(0, y - .82) * 2.2 * (V.drop || 1); } mid[f] = m; vb[f] = V.vib * 1.5 * Math.max(0, Math.min(1, (x - .24) * 2.4)) * (e.endT - e.t > .34 ? 1 : .35); amp[f] = (e.loud || 1) * (e.arc || 1) * (V.rap ? 1 : .86 + .18 * Math.sin(Math.PI * Math.max(0, Math.min(1, y * .8 + .12)))); }
      a0 = b;
    });
    const sm = (a, k) => { let y = a[0]; for (let i = 0; i < nf; i++) a[i] = y += (a[i] - y) * k; y = a[nf - 1]; for (let i = nf - 1; i >= 0; i--) a[i] = y += (a[i] - y) * k; }; sm(mid, V.rap ? .4 : V.glide || .19); sm(vb, .3); sm(amp, .25);
    let dr = 0, vp = r() * 6; const pit = new Float32Array(nf); for (let f = 0; f < nf; f++) { dr += (r() - .5) * .12 - dr * .02; vp += TAU * (5.4 + .5 * Math.sin(f * .01 + seed)) * HOP / SR; pit[f] = mid[f] + dr * PS.drift * (V.loose || 1) + vb[f] * Math.sin(vp); }
    /* joins: line up the pulses of neighbouring snippets and meet at one loudness */
    const pcm = B.pcm, J = P.map((c, i) => { const nb = P[i + 1]; return nb && nb.t0 <= c.t1 + .001 ? halves(B, c.p, nb.p) : null; }), off = P.map(() => 0), hue = P.map(() => [null, null]), fade = P.map(() => [1, 1]);
    P.forEach((c, i) => {
      const A = i && J[i - 1] ? J[i - 1][1] : null, Z = J[i] ? J[i][0] : null; if (!A || !Z || !c.v && !SONO.has(c.p)) return; const mA = A.m, mZ = Z.m, a = A.p + mA[mA.length - 2] + off[i - 1], z = Z.p + mZ[Math.min(1, mZ.length - 1)], Ts = Math.max(RS / 400, Math.min(RS / 73, (mA[mA.length - 1] - mA[mA.length - 2] + mZ[1] - mZ[0]) / 2)) | 0;
      let rA = 0, rZ = 0; for (let k = -Ts; k < Ts; k++) { rA += (pcm[a + k | 0] || 0) ** 2; rZ += (pcm[z + k] || 0) ** 2; } rA = Math.sqrt(rA / Ts / 2) + 1e-4; rZ = Math.sqrt(rZ / Ts / 2) + 1e-4; const M = c.v ? Math.pow(rA * rZ, .3) * Math.pow(.09, .4) : Math.sqrt(rA * rZ), lim = x => Math.max(.45, Math.min(2.2, x)); fade[i] = PS.join ? [lim(M / rA), lim(M / rZ)] : [1, 1];
      if (PS.join) { let best = -9, bl = 0; const w = Ts * .45 | 0; for (let l = -w; l <= w; l++) { let x = 0; for (let k = -Ts; k < Ts; k += 2) x += (pcm[a + k | 0] || 0) * (pcm[z + l + k] || 0); x = x / (rA * rZ * Ts) - Math.abs(l) / Ts * .12; if (x > best) { best = x; bl = l; } } off[i] = bl; }
      if (PS.tone && c.v) hue[i] = match(B, A, Z, a - off[i - 1], z, Ts);
    });
    const sh = V.shift || 1, q = B.sr / SR * sh;
    const grain = (c, h, at, g, E) => { // recorded centre, half width in recorded samples, output time, gain
      if (g < .002) return; const src = E ? E.x : pcm; if (E) c -= E.o; const L = Math.floor(h / q), o = Math.floor(at), fo = at - o;
      for (let j = -L; j <= L; j++) { const i = o + j; if (i < 0 || i >= n) continue; const x = (j - fo) * q; if (x <= -h || x >= h) continue; const s = c + x, k = Math.floor(s), f = s - k, y0 = src[k - 1] || 0, y1 = src[k] || 0, y2 = src[k + 1] || 0, y3 = src[k + 2] || 0;
        out[i] += (y1 + .5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0)))) * (.5 + .5 * Math.cos(Math.PI * x / h)) * g; }
    };
    let i = 0, t = P[0].t0; const lastT = P[P.length - 1].t1;
    while (t < lastT) {
      while (i < P.length - 1 && t >= P[i].t1) i++; const c = P[i], ci = i; if (t < c.t0) { t = c.t0; continue; }
      const pa = P[i - 1], nb = P[i + 1], A = pa && pa.t1 >= c.t0 - .001 ? halves(B, pa.p, c.p)[1] : null, Z = nb && nb.t0 <= c.t1 + .001 ? halves(B, c.p, nb.p)[0] : null;
      const D = c.t1 - c.t0, x = t - c.t0, mA = A && A.m, mZ = Z && Z.m, LA = A ? Math.max(.004, (mA[mA.length - 1] - A.bd) / RS) : 0, LZ = Z ? Math.max(.004, (Z.bd - mZ[0]) / RS) : 0, tot = LA + LZ; let pA = 0, pZ = 0, w = 1; // seconds into each half, weight of Z
      if (c.p === 'pau') { if (Z) { pZ = LZ - (c.t1 - t); w = 1; if (pZ < 0) { t += .004; continue; } } else if (A) { pA = x; w = 0; if (pA > LA) { t += .004; continue; } } else { t += .004; continue; } }
      else if (!A || !Z) { w = A ? 0 : 1; pA = x / D * LA; pZ = x / D * LZ; }
      else if (D <= tot || !c.v && !SONO.has(c.p)) { const y = x / D * tot, bl = c.v ? .02 : .006; pA = Math.min(LA, y); pZ = Math.max(0, y - LA); w = Math.max(0, Math.min(1, (y - LA) / bl / 2 + .5)); }
      else { const di = DIPH.has(c.p), hA = LA * (di ? .55 : .8), hZ = LZ * (di ? .02 : .2), M = D - hA - (LZ - hZ); if (x < hA) { pA = x; pZ = 0; w = 0; } else if (x > hA + M) { pA = LA; pZ = hZ + x - hA - M; w = 1; } else { const y = (x - hA) / M; pA = hA + (LA - hA) * (di ? y * y : y); pZ = hZ * y; w = di ? Math.max(0, Math.min(1, (y - .62) / .34)) : Math.max(0, Math.min(1, (y - .15) / .7)); w = w * w * (3 - 2 * w); } }
      const f = Math.min(nf - 1, t * SR / HOP | 0), T0 = 1 / (hz(pit[f]) * (V.detune || 1)), at = t * SR; let step = 0, sv = 0;
      for (const [U, pos, w0, of, gj, E] of [[A, A ? A.bd + pA * RS : 0, 1 - w, ci ? off[ci - 1] : 0, 1 + (fade[ci][0] - 1) * Math.min(1, pA / (LA || 1)), hue[ci][0]], [Z, Z ? mZ[0] + pZ * RS : 0, w, off[ci], 1 + (fade[ci][1] - 1) * Math.max(0, 1 - pZ / (LZ || 1)), hue[ci][1]]]) {
        if (!U || w0 < .002) continue; const ww = w0; const m = U.m; let k = 0; while (k < m.length - 2 && m[k + 1] <= pos) k++; const Ts = m[k + 1] - m[k], voiced = (U.v[k] === '1' || c.v && x > .04 && c.t1 - t > .03) && Ts < RS / 70;
        if (voiced) { const fx = Math.max(0, Math.min(1, (pos - m[k]) / Ts)), Tt = T0 * RS * sh, h = Math.max(Math.min(Ts, Tt * 1.02), Ts * PS.win), g = gj * ww * amp[f] * Math.sqrt(Math.min(1.6, Tt / h)) * (1 + (r() - .5) * PS.shim); grain(U.p + m[k] + of, h, at, g * (1 - fx), E); grain(U.p + m[k + 1] + of, h, at, g * fx, E); if (ww >= .5) step = T0 * (1 + (r() - .5) * 2 * PS.jit * (V.loose || 1)); sv = 1; }
        else { const st = .005; grain(U.p + pos, st * SR * q, at, ww * amp[f] * (V.sib || PS.sib)); if (ww >= .5) step = st; }
      }
      t += step || .005;
    }
    polish(out, V, r); if (!V.rap && !V.still) breaths(out, events, r, V); return out;
  }
  function breaths(b, ev, r, V) { // a quiet intake before each phrase, where there is room for one
    ev.forEach((e, i) => { const gap = i ? e.t - ev[i - 1].endT : .5; if (i && ev[i - 1].legato || gap < .3) return; const d = Math.min(.34, gap * .6), n = d * SR | 0, x = new Float32Array(n); for (let k = 0; k < n; k++) x[k] = (r() * 2 - 1) * Math.pow(Math.sin(Math.PI * k / n), 1.5) * (.4 + .6 * k / n); biq(x, 'bp', 1500 * (V.shift || 1), .7); biq(x, 'pk', 3800, 1.2, 5); const s = (e.t - .13 - d) * SR | 0; for (let k = 0; k < n; k++) if (s + k >= 0 && s + k < b.length) b[s + k] += x[k] * .06; });
  }
  /* voice channel: rumble filter, character EQ, levelling, a little drive */
  function polish(b, V, r) {
    const n = b.length; biq(b, 'hp', V.low || 95, .7); if (V.nasal) { biq(b, 'pk', 1150, 1.6, 5); biq(b, 'pk', 2700, 1.4, 4); biq(b, 'pk', 380, 1, -3); } if (V.warm) { biq(b, 'pk', 260, .8, 2.5); biq(b, 'hs', 4200, .7, -3); } if (V.bright) biq(b, 'hs', 3000, .7, V.bright);
    let e = 0, m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(b[i])); const g0 = .5 / (m || 1); let ph = 0;
    for (let i = 0; i < n; i++) { let x = b[i] * g0; const a = Math.abs(x); e += (a - e) * (a > e ? .006 : .0004); x *= Math.pow(Math.max(.02, e) / .16, -(V.comp || .5)); if (V.rasp) { ph += 72 / SR; x = Math.tanh(x * (2.2 + V.rasp * 3) * (1 + .16 * V.rasp * Math.sin(TAU * ph + 3 * Math.sin(i * .0011)))) * .5; } b[i] = x; }
    if (V.rasp) biq(b, 'lp', 7000, .7); normalize(b, .85);
  }
  function biq(b, type, f, q, db) { // RBJ filters
    const w = TAU * Math.min(f, SR * .47) / SR, c = Math.cos(w), s = Math.sin(w), al = s / 2 / q, A = Math.pow(10, (db || 0) / 40); let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'pk') { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; } else { const k = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + k); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - k); a0 = A + 1 - (A - 1) * c + k; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - k; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < b.length; i++) { const x = b[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; b[i] = y; } return b;
  }
  VOICES.rapperz = VOICES.rapA;
  const voice = (ev, V, total, seed) => BANK[V.bank] ? sing(ev.map(e => ({ ...e })), V, total, seed) : singTrack(ev, V, total, seed);

  /* ---------- 3. Backing band: recorded instruments plus 1983 drum machines ---------- */
  const INST = {};
  function addInst(name, midi, x) { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); let s = 0; while (s < x.length && Math.abs(x[s]) < p * .02) s++; s = Math.max(0, s - 24); let e = 0, L = Math.min(x.length - s, SR * .6 | 0); for (let i = 0; i < L; i++) e += x[s + i] ** 2; (INST[name] = INST[name] || {})[midi] = { x: x.subarray(s), g: .13 / Math.sqrt(e / L + 1e-9) }; }
  const NICK = { dist: 'distortion_guitar', drive: 'overdriven_guitar', mute: 'electric_guitar_muted', bass: 'electric_bass_finger', slap: 'slap_bass_1', synb: 'synth_bass_1', ep: 'electric_piano_1', piano: 'acoustic_grand_piano', str: 'string_ensemble_1', syn: 'synth_strings_1', acc: 'accordion', tuba: 'tuba', sax: 'alto_sax', brass: 'brass_section', clar: 'clarinet', ac: 'acoustic_guitar_steel' };
  function needs(q) { const a = arrOf(q.song), s = new Set(a.parts.map(p => p[0])); s.add(a.lead || 'syn'); if (q.singer === 'sal') s.add('acc'); const v = q.lyrics ? q.singer === 'sal' ? ['bdl'] : [...new Set([VOICES[q.voice || 'prima'].bank, ...(VOICES[q.voice || 'prima'].with || []).map(w => VOICES[w].bank)])] : []; return { inst: q.guide ? [] : [...s].map(k => NICK[k]), voices: v }; }

  function Kit(total, seed, kind) {
    const n = Math.ceil(total * SR), r = rng(seed), bus = () => new Float32Array(n), B = { L: bus(), R: bus(), sL: bus(), sR: bus(), dL: bus(), dR: bus(), dS: bus() };
    const put = (y, t, g, pan = 0, send = 0) => { const s = Math.round(t * SR), l = g * Math.cos((pan + 1) * Math.PI / 4) * 1.41, q = g * Math.sin((pan + 1) * Math.PI / 4) * 1.41; for (let i = s < 0 ? -s : 0; i < y.length && s + i < n; i++) { B.dL[s + i] += y[i] * l; B.dR[s + i] += y[i] * q; B.dS[s + i] += y[i] * send * g; } };
    const memo = {}, once = (k, f) => { const v = r() * 3 | 0, id = k + v; return memo[id] || (memo[id] = f(v)); };
    const mk = (d, f) => { const y = new Float32Array(d * SR | 0); for (let i = 0; i < y.length; i++) y[i] = f(i / SR, i); const e = Math.min(200, y.length); for (let i = 0; i < e; i++) y[y.length - 1 - i] *= i / e; return y; }, ns = () => r() * 2 - 1, add = (a, b, g) => { for (let i = 0; i < b.length && i < a.length; i++) a[i] += b[i] * g; return a; };
    const K = { rock: { kf: 52, kd: 9, sd: 14, sf: 185, room: .55 }, linn: { kf: 58, kd: 13, sd: 17, sf: 205, room: .5 }, '808': { kf: 44, kd: 4.2, sd: 20, sf: 180, room: .1 }, wave: { kf: 60, kd: 15, sd: 21, sf: 230, room: .15 }, soft: { kf: 55, kd: 13, sd: 15, sf: 175, room: .3 }, brush: { kf: 58, kd: 16, sd: 18, sf: 210, room: .15 } }[kind] || { kf: 55, kd: 11, sd: 16, sf: 190, room: .3 };
    const S = {
      k: () => once('k', () => { let p = 0; const c = biq(mk(.03, x => ns() * Math.exp(-x * 220)), 'bp', kind === '808' ? 1200 : 3200, .8); return add(mk(kind === '808' ? .75 : .32, x => { p += (K.kf + (kind === '808' ? 60 : 150) * Math.exp(-x * 45) + 40 * Math.exp(-x * 12)) / SR; return Math.tanh(1.5 * Math.sin(TAU * p)) * Math.exp(-x * K.kd) * Math.min(1, x * 900); }), c, kind === '808' ? .5 : 1.6); }),
      s: () => once('s', v => { const f = K.sf * (1 + v * .012), body = mk(.3, x => (Math.sin(TAU * f * x + 2 * Math.exp(-x * 60)) + .6 * Math.sin(TAU * f * 1.78 * x)) * Math.exp(-x * 26) * .55), w = biq(biq(mk(.4, x => ns() * (Math.exp(-x * K.sd) + .8 * Math.exp(-x * 90))), 'hp', 900, .6), 'pk', 4200, .8, 5), y = add(mk(.4, () => 0), body, 1); add(y, w, .5); for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * 1.5) * .8; return y; }),
      h: () => once('h', () => metal(.07, 55)), o: () => once('o', () => metal(.38, 9)), e: () => once('e', () => biq(mk(.09, x => ns() * Math.sin(Math.PI * Math.min(1, x / .08))), 'bp', 7000, .8)),
      c: () => once('c', () => biq(mk(.28, x => ns() * ((x < .032 ? Math.exp(-(x % .0105) * 260) : 0) + (x > .03 ? Math.exp(-(x - .03) * 19) * .8 : 0))), 'bp', 1350, .9).map(x => x * 2.6)),
      r: () => once('r', () => mk(.05, x => (Math.sin(TAU * 1720 * x) + .7 * Math.sin(TAU * 510 * x)) * Math.exp(-x * 95))),
      b: () => once('b', () => biq(mk(.3, x => (Math.sign(Math.sin(TAU * 562 * x)) + Math.sign(Math.sin(TAU * 845 * x))) * (.6 * Math.exp(-x * 60) + .4 * Math.exp(-x * 12))), 'bp', 900, 1.1)),
      j: () => once('j', () => biq(mk(.14, x => ns() * (Math.exp(-x * 30) + .7 * Math.exp(-Math.abs(x - .03) * 160))), 'bp', 8200, 1.8).map(x => x * 1.6)),
      y: () => once('y', () => metal(1.7, 2.4)), i: () => once('i', () => metal(.7, 5, 1)),
      T: () => tom(196), M: () => tom(142), F: () => tom(96), g: () => conga(330), G: () => conga(218)
    };
    function metal(d, dec, bell) { const f = [2050, 3072, 3690, 4140, 5340, 7990].map(x => x * .51), ph = f.map(() => r()); let y = mk(d, x => { let v = 0; for (let k = 0; k < 6; k++) { ph[k] += f[k] / SR * 2; v += ph[k] % 1 < .5 ? 1 : -1; } return (v * .11 + ns() * .55 + (bell ? Math.sin(TAU * 2790 * x) * .4 : 0)) * (Math.exp(-x * dec) + .3 * Math.exp(-x * dec * 6)); }); return biq(biq(y, 'hp', bell ? 2500 : 6200, .7), 'hp', bell ? 1500 : 5000, .7); }
    const tom = f => once('t' + f, () => { let p = 0; return add(mk(.6, x => { p += f * (1 + .5 * Math.exp(-x * 22)) / SR; return Math.sin(TAU * p) * Math.exp(-x * 7.5); }), biq(mk(.05, x => ns() * Math.exp(-x * 90)), 'lp', 3000, .7), .7); }), conga = f => once('g' + f, () => mk(.3, x => (Math.sin(TAU * f * x * (1 + .03 * Math.exp(-x * 40))) + .4 * Math.sin(TAU * f * 2.1 * x) * Math.exp(-x * 30)) * Math.exp(-x * 15)));
    const LV = { k: [.95, 0, .04], s: [.72, .03, 1], h: [.3, .35, .02], o: [.27, .35, .05], e: [.3, -.4, .05], c: [.5, -.1, .7], r: [.42, .2, .3], b: [.3, .3, .1], j: [.3, -.45, .15], y: [.36, -.4, .2], i: [.24, .5, .1], T: [.6, .45, .8], M: [.65, 0, .8], F: [.7, -.45, .8], g: [.4, -.3, .25], G: [.42, -.15, .25] };
    const hit = (c, t, v = 1) => { const l = LV[c]; if (l && S[c]) put(S[c](), t, l[0] * v * (.94 + r() * .1), l[1], l[2] * K.room); };
    function note(name, t, d, m, v, o = {}) {
      const z = INST[NICK[name]]; if (!z) return tone(t, d, m, v * .16, o); let k = 0, bd = 99; for (const q in z) { const e = Math.abs(q - m) + (q > m ? .3 : 0); if (e < bd) { bd = e; k = +q; } }
      const { x, g } = z[k], rate = Math.pow(2, (m - k + (o.det || 0)) / 12), rel = o.rel ?? .07, s0 = Math.round(t * SR), len = Math.min((d + rel) * SR | 0, (x.length - 3) / rate | 0), G = g * v * (.93 + r() * .14), pan = o.pan || 0, l = G * Math.cos((pan + 1) * Math.PI / 4), q = G * Math.sin((pan + 1) * Math.PI / 4), sd = o.send ?? .25, at = (o.att || .002) * SR, cut = o.cut ? 1 - Math.exp(-TAU * o.cut / SR) : 1; let lp = 0, pos = 0;
      for (let i = 0; i < len; i++) { const j = pos | 0, f = pos - j; pos += rate * (o.bend ? 1 + (Math.pow(2, o.bend / 12) - 1) * Math.min(1, i / SR / .12) : 1); if (j + 1 >= x.length) break; let y = x[j] + (x[j + 1] - x[j]) * f; lp += (y - lp) * cut; y = lp; if (i < at) y *= i / at; const u = i / SR - d; if (u > 0) y *= Math.max(0, 1 - u / rel) ** 2; const p = s0 + i; if (p < 0 || p >= n) continue; B.L[p] += y * l; B.R[p] += y * q; B.sL[p] += y * l * sd; B.sR[p] += y * q * sd; }
    }
    function tone(t, d, m, a) { const s = Math.round(t * SR), L = (d + .05) * SR | 0, f = hz(m) / SR; let p = 0, l = 0; for (let i = 0; i < L && s + i < n; i++) { p += f; l += ((p % 1) * 2 - 1 - l) * .2; if (s + i >= 0) { const y = l * a * Math.min(1, (L - i) / 1600); B.L[s + i] += y; B.R[s + i] += y; } } }
    const scratch = (t, a = .35) => { const src = S.s(), N = SR * .3 | 0, y = new Float32Array(N); let p = 500; const w = biq(mk(.3, x => ns()), 'bp', 1500, 1.5); for (let i = 0; i < N; i++) { const x = i / N, v = Math.sin(TAU * x * 1.5) * 2.1; p = Math.max(1, Math.min(src.length - 2, p + v)); y[i] = (src[p | 0] * .7 + w[(p * 2 | 0) % w.length] * 1.8 * Math.abs(v)) * Math.min(1, Math.abs(v)); } put(y, t, a, .2, .1); };
    return { n, r, B, hit, note, scratch };
  }
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  const deg = (sc, d) => sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

  const STYLE = { pop: { bpl: 8 }, metal: { bpl: 8 }, rap: { bpl: 8 }, new: { bpl: 8 }, ballad: { bpl: 4 }, polka: { bpl: 8 } }; // beats per line
  /* Arrangements. A bar is 16 steps.
     drums: one string per drum. k kick, s snare, h hat, o open hat, e shaker, c clap, r rim, b cowbell, j tambourine, i ride bell, T M F toms, g G congas; x hit, X accent, - quiet
     parts: [instrument, how, pattern, level, options]. chord/power patterns use x and X; line patterns name scale steps above the chord:
     r root, n 2nd, t 3rd, q 4th, f 5th, a 6th, s 7th, o octave, p 9th, H high 3rd, b flat fifth, h half step up. "-" holds, "." rests. A list of patterns alternates bar by bar. */
  const ARR = {
    mercenary: { kit: 'linn', sw: .16, lead: 'sax', dr: { k: 'X...x...X..xx...', s: '....X.......X..-', c: '....x.......x...', h: 'x.-xx.-xx.-xx.-x', j: '..x...x...x...x.' }, parts: [['synb', 'line', ['r.or..r.o.r.f.s.', 'r.or..r.o.f.a.o.'], .85, { cut: 1500 }], ['mute', 'chord', '..x..x.x..x..x..', .3, { oct: 1, pan: .55, len: .5 }], ['ep', 'chord', 'x--.....x--..x..', .3, { oct: 1, pan: -.35 }], ['brass', 'chord', ['................', '..........x.X-..'], .5, { oct: 1, pan: .2 }], ['syn', 'pad', 'x---------------', .2, { oct: 1, from: 4 }]] },
    luggage: { kit: 'linn', lead: 'clar', dr: { k: 'X..xX..xX..xX..x', s: '....x.......x...', h: '..x...x...x...x.', e: 'x-xxx-xxx-xxx-xx', g: 'x..x..x...x.x...', G: '..x...xx......xx', b: 'x.....x...x.....' }, parts: [['slap', 'line', ['r..r..o.r.r.f.o.', 'r..r..o.s.f.t.n.'], .9], ['piano', 'line', ['o.HF.oH.F.oH.Fo.', 'o.HF.oH.s.fs.f..'], .42, { oct: 1, pan: -.4, oc: 1 }], ['str', 'line', ['................', 'o---s---f-------'], .3, { oct: 1, pan: .3 }], ['ac', 'chord', 'x..x..x.x..x..x.', .22, { oct: 1, pan: .6, strum: .012 }]] },
    crossline: { kit: 'soft', lead: 'sax', dr: { k: 'X.....x.X.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.', j: '....x.......x...', M: '................' }, parts: [['bass', 'line', ['r-----r-r---f---', 'r-----r-r-s-f-t-'], .85], ['piano', 'chord', 'X---x---x---x-x-', .4, { oct: 1, pan: -.25 }], ['str', 'pad', 'x---------------', .34, { oct: 1, from: 2 }], ['ac', 'chord', 'x...x.xx..x.x.xx', .2, { oct: 1, pan: .6, strum: .014 }], ['ep', 'line', 'r.f.o.H.o.f.o.f.', .2, { oct: 1, pan: .4, from: 4 }]] },
    metaphor: { kit: '808', lead: 'clar', dr: { k: 'X.........x.....', r: '....x..x....x...', e: 'x.-.x.-.x.-.x.-.' }, parts: [['synb', 'line', 'r-------..r-f-..', .8, { cut: 700 }], ['syn', 'pad', 'x---------------', .34, { oct: 1, att: .3 }], ['clar', 'line', ['....o-p-H-------', '........b---f---'], .34, { oct: 1, pan: .4 }], ['ep', 'line', 'o...f...p.......', .3, { oct: 1, pan: -.5, send: .7 }]] },
    carrot: { kit: 'rock', lead: 'drive', dr: { k: 'X..x....X.x.....', s: '....X.......X...', c: '....X.......X...', b: 'x...x...x...x...', o: 'x...x...x...x...' }, parts: [['bass', 'line', 'r..r....r.r.....', .85], ['dist', 'power', ['X--x....X.x-....', 'X--x....X-x-X-x-'], .5, { pan: -.6 }], ['dist', 'power', ['X--x....X.x-....', 'X--x....X-x-X-x-'], .5, { pan: .6, det: .09 }], ['drive', 'line', ['................', '........o-s-f-t-'], .42, { oct: 1, pan: .15 }]], low: ['c0', 'gang'] },
    livinhare: { kit: 'rock', lead: 'drive', dr: { k: 'X..xX...X..xX...', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }, dr2: { o: 'x...x...x...x...' }, parts: [['bass', 'line', 'r.rrr.rrr.rrr.rr', .8], ['dist', 'power', 'x.xxx.xxx.xxx.xx', .42, { pan: -.6, len: .55, cut: 1500, to: 4 }], ['dist', 'power', 'X-------X-------', .5, { pan: -.6, from: 4 }], ['dist', 'power', ['X-----x-X-------', 'X-----x-X---x-x-'], .42, { pan: .6, det: .08 }], ['syn', 'line', ['o.f.H.o.p.o.f.o.', 'o.f.H.o.F.H.p.o.'], .32, { oct: 1, pan: .25 }]] },
    cottontail: { kit: 'soft', kit2: 1, lead: 'drive', dr: { k: 'X.........x.....', r: '....x.......x...' , h: 'x.x.x.x.x.x.x.x.' }, dr2: { s: '....X.......X..x', i: 'x...x...x...x...' }, parts: [['ac', 'line', ['r.f.o.H.o.f.o.f.', 'r.f.o.p.H.p.o.f.'], .55, { oct: 1, pan: -.35 }], ['ac', 'chord', 'X...x.x..xx.x.x.', .3, { oct: 1, pan: .5, strum: .018 }], ['bass', 'line', 'r-------r---f---', .8], ['dist', 'power', 'X---------------', .36, { pan: .6, from: 4 }], ['drive', 'line', ['................', '....o-p-H---F-H-'], .36, { oct: 1, from: 4, pan: .1 }], ['str', 'pad', 'x---------------', .26, { oct: 1, from: 4 }]] },
    drumsolo: { kit: 'rock', loud: 7, lead: 'dist', dr: { k: ['X.xxX.xxX.xxX.xx', 'xxxxxxxxxxxxxxxx'], s: ['....X.......X...', 'X..x..x.........'], T: ['................', '........xxx.....'], M: ['..............x.', '...........xxx..'], F: ['...............x', '..............xx'], y: 'X...............', b: ['..x...x...x...x.', ''] }, parts: [['dist', 'power', ['X---............', 'X.X.X...........'], .5, { pan: -.5 }], ['dist', 'power', ['X---............', 'X.X.X...........'], .5, { pan: .5, det: .1 }], ['bass', 'line', ['r---............', 'r.r.r...........'], .8]] },
    kicks: { kit: '808', lead: 'dist', dr: { k: 'X..x..x...x.....', s: '....X.......X...', c: '....X.......X...', h: 'x.x.x.x.x.x.x.xx', b: '..x..x....x..x..' }, scr: 1, parts: [['dist', 'power', ['X---........x-x-', 'X---..x-X---....'], .48, { pan: -.3 }], ['dist', 'power', ['X---........x-x-', 'X---..x-X---....'], .4, { pan: .5, det: .1 }], ['brass', 'chord', ['................', '............X...'], .5, { oct: 1 }]] },
    walkthis: { kit: 'rock', lead: 'drive', dr: { k: 'X.x....x..x.....', s: '....X..-.-..X...', h: 'x.x.x.x.x.x.x.x.', b: 'x...x...x...x...' }, scr: 1, parts: [['drive', 'line', ['r.r.t.q.b.f...r.', 'r.r.t.q.s.o.f.t.'], .55, { oct: 1, pan: -.4 }], ['bass', 'line', ['r.r.t.q.b.f...r.', 'r.r.t.q.s.o.f.t.'], .85], ['mute', 'chord', '..x...x...x...xx', .3, { oct: 1, pan: .6, len: .5 }]] },
    kingofchalk: { kit: '808', lead: 'syn', dr: { k: 'X.....x.X..x....', s: '....X.......X...', c: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx', o: '..............x.', T: ['................', '..........x.x...'], F: ['................', '.............xxx'] }, scr: 1, parts: [['synb', 'line', ['r..r..o.r..s..o.', 'r..r..o.f.s.o.p.'], .9, { cut: 1800 }], ['str', 'chord', ['X...............', 'X.....X.........'], .55, { oct: 1, len: .8, send: .5 }], ['syn', 'line', '....o...f...s...', .3, { oct: 1, pan: .5 }]] },
    inventory: { kit: '808', lead: 'ep', dr: { k: 'X......xX.......', s: '....X.......X...', r: '...x..x...x..x..', e: 'x-x-x-x-x-x-x-x-' }, scr: 1, parts: [['slap', 'line', ['r..o..r...s.o...', 'r..o..r.f.r.s...'], .95], ['ep', 'chord', ['................', '..x..x..........'], .34, { oct: 1, pan: -.4 }]] },
    dripit: { kit: 'wave', lead: 'syn', dr: { k: 'X...x...X...x...', s: '....X.......X.x.', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' }, parts: [['synb', 'line', ['r.r.o.r.s.r.f.r.', 'r.r.o.r.t.r.q.b.'], .95, { cut: 1700 }], ['mute', 'line', '..o.o...o.o...s.', .55, { oct: 1, pan: .55 }], ['syn', 'line', ['o-s-o-..........', 'o-s-o-..H-p-o---'], .42, { oct: 1, pan: -.3, len: .8 }], ['drive', 'power', '....x.......x...', .3, { oct: 1, pan: -.6, len: .5 }]] },
    subhuman: { kit: 'brush', lead: 'mute', dr: { k: 'X...x..xX...x...', s: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.', F: ['................', '........x.x.x.x.'], T: '................' }, parts: [['drive', 'line', ['r.h.r.b.r.h.f.b.', 'o.s.b.f.t.h.r...'], .5, { oct: 1, pan: -.45 }], ['bass', 'line', 'r.r.r.r.r.r.b.f.', .85], ['mute', 'line', '..o...o...o...o.', .5, { oct: 1, pan: .6 }], ['ep', 'line', ['............p.b.', '................'], .35, { oct: 2, pan: .3 }]] },
    beaker: { kit: '808', lead: 'clar', dr: { k: 'X.....X...X.....', s: '........x.......', r: 'x..x..x..x..x.x.', b: '...........x....', h: '..x...x...x...x.' }, parts: [['clar', 'line', ['o.b.p.o.b.t.o...', 'p.o.b.o.p.b.r...'], .5, { oct: 1, pan: -.5, len: .5 }], ['synb', 'line', ['r..r..b.r...h...', 'r..r..b.f.b.h...'], .9, { cut: 900 }], ['ep', 'line', '..o..p..o..H..o.', .4, { oct: 2, pan: .5, len: .4 }], ['syn', 'pad', 'x---------------', .18, { oct: 1, from: 4 }]] },
    jocko: { kit: 'brush', lead: 'brass', dr: { k: 'X.......X.......', s: 'x..xx.x.x.xxx.xx', j: '....x.......x...' }, parts: [['tuba', 'line', 'r...f...r...f...', .9], ['piano', 'chord', '..x...x...x...x.', .4, { oct: 1, pan: -.3, len: .4 }], ['brass', 'line', ['............f.a.', 'o---f-t-r.......'], .5, { oct: 1, pan: .3 }], ['mute', 'line', 'o.o.o.o.o.o.o.o.', .3, { oct: 1, pan: .6 }]] },
    longroad: { kit: 'soft', lead: 'str', dr: { k: ['................', 'X.......X.....x.'], r: ['................', '....x.......x...'] }, dr2: { k: 'X.......X.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, parts: [['piano', 'chord', 'X...x...x...x...', .5, { oct: 1, pan: -.15, ring: 1 }], ['piano', 'line', 'r-------r-----f-', .5, { ring: 1 }], ['bass', 'line', 'r-------r-----f-', .75, { from: 1 }], ['str', 'pad', 'x---------------', .4, { oct: 1, from: 1, att: .15 }], ['str', 'line', ['........p---H---', '........F---H-p-'], .3, { oct: 1, from: 2, pan: .3 }]] },
    yesterbeard: { kit: 'none', lead: 'str', dr: {}, parts: [['ac', 'line', 'r.f.o.f.H.f.o.f.', .75, { oct: 0, pan: -.25, ring: 1 }], ['ac', 'chord', '....x.......x...', .3, { oct: 1, pan: -.25, strum: .02, ring: 1 }], ['str', 'line', 'r-------r-------', .45, { pan: .45, from: 1 }], ['str', 'line', ['f-------t-------', 't-------n---t---'], .32, { oct: 1, pan: .2, from: 1 }], ['str', 'line', ['o-----p-H-------', 'H---p---o-------'], .32, { oct: 1, pan: -.5, from: 2 }]] },
    ebony: { kit: 'soft', lead: 'sax', dr: { k: 'X......xX.......', r: '....x.......x...', e: 'x-x-x-x-x-x-x-x-', h: 'x.x.x.x.x.x.x.x.' }, parts: [['ep', 'chord', 'X..x..x.X..x..x.', .5, { oct: 1, pan: -.3, ring: 1, sev: 1 }], ['bass', 'line', 'r-----f-r---f-o-', .85], ['str', 'pad', 'x---------------', .28, { oct: 1, from: 1 }], ['sax', 'line', ['................', '........H-p-o-f-'], .42, { oct: 1, pan: .3 }], ['ac', 'chord', '..x...x...x...x.', .22, { oct: 1, pan: .6, strum: .012 }]] },
    heyjudy: { kit: 'soft', lead: 'brass', dr: { j: '....x.......x...' }, dr2: { k: 'X.....x.X.x.....', s: '....X.......X...', i: 'x.x.x.x.x.x.x.x.', M: '..............x.' }, parts: [['piano', 'chord', 'X...X...X...X...', .55, { oct: 1, ring: 1 }], ['piano', 'line', 'r-------f-------', .5], ['bass', 'line', 'r-----r-f---f-s-', .8, { from: 1 }], ['ac', 'chord', 'x...x.x.x...x.x.', .25, { oct: 1, pan: .5, strum: .015 }], ['brass', 'chord', 'X-------X-------', .4, { oct: 1, from: 2, pan: .2 }], ['str', 'pad', 'x---------------', .34, { oct: 1, from: 2 }]] },
    polka: { kit: 'brush', lead: 'clar', dr: { k: 'X.......X.......', s: '....x..-....x.x-' , j: '................' }, parts: [['tuba', 'line', 'r.......f.......', 1], ['acc', 'chord', '....X.......X...', .5, { oct: 1, pan: .35, len: .6 }], ['acc', 'mel', '', .5, { oct: 1, pan: -.3 }], ['clar', 'mel', '', .32, { oct: 1, pan: .2, third: 1, from: 4 }]] }
  };
  /* Loudness targets in dB, measured the way ears weigh sound: voice above the whole band, drums against the rest of the band */
  const MIX = { pop: [2.5, -3], metal: [1.5, -3.5], rap: [4.5, 0], new: [2.5, -3], ballad: [4, -9], polka: [3, -8] };
  function loud(L, R) { // K-weighted level of the parts that are not silence
    const n = L.length, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (L[i] + R[i]) / 2; biq(a, 'hp', 90, .6); biq(a, 'hs', 1700, .7, 4); const w = SR * .2 | 0, e = []; for (let i = 0; i + w < n; i += w) { let x = 0; for (let k = 0; k < w; k += 3) x += a[i + k] ** 2; e.push(x / (w / 3)); }
    const m = Math.max(...e, 1e-12), v = e.filter(x => x > m * .02); return Math.sqrt(v.reduce((x, y) => x + y, 0) / (v.length || 1)) || 1e-6;
  }
  const BASE = { pop: 'mercenary', metal: 'livinhare', rap: 'kicks', new: 'dripit', ballad: 'longroad', polka: 'polka' };
  const arrOf = song => ARR[song.arr || song.id] || ARR[BASE[song.style]] || ARR.mercenary;

  /* Tunes. One string per line of lyric: "slots | scale steps". A line has 16 slots; step 0 is the home note, 7 the octave.
     One note per syllable of the original; other lyrics split the longest notes or drop the weakest. Raps give the order in which slots fill, and a cadence in semitones. */
  const TUNES = {
    mercenary: ['0 2 3 5 6 8 10|4 4 5 4 2 5 2', '0 2 3 5 6 8 10|5 5 6 5 3 4 1', '0 2 3 5 6 8 10|4 4 5 4 2 7 5', '0 2 3 5 6 8 10|4 4 6 4 1 2 0'],
    luggage: ['0 1.5 3 4 6 8 11|0 0 2 4 2 0 4', '0 1.5 3 4 6 8 11|5 5 4 2 0 1 -1', '0 1 2 4 6 8 10|4 4 4 7 6 4 2', '0 1.5 3 4 6 8 10|5 4 5 2 0 3 1'],
    crossline: ['0 1 2 4 5 6 8 10|2 2 2 4 3 2 1 1', '0 1 2 4 5 6 8 10|0 0 0 2 1 0 3 0', '0 2 4 6 7 8 10|4 5 7 5 4 6 4', '0 2 4 6 8 10 12|7 7 5 4 5 3 0'],
    metaphor: ['0 4 5 6 8 10 12|4 2 2 3 5 3 1', '0 2 4 5 6 8 10 12|0 0 2 0 2 3 1 3', '0 4 5 6 8 10 12|4 2 2 4 5 3 5', '0 4 5 6 8 10 12|7 4 4 2 3 1 1'],
    carrot: ['0 2 3 4 6 8 10|0 0 2 4 4 2 0', '0 2 3 4 6 8 10|5 5 4 2 5 6 3', '0 2 4 5 6 8 10|4 4 7 6 4 7 4', '0 2 4 5 6 8 10|5 4 5 7 5 6 6'],
    livinhare: ['0 2 4 5 6 8 10|4 4 2 4 5 5 2', '0 1 2 4 5 6 8 9 10 12|3 3 3 1 3 3 4 4 2 0', '0 2 4 5 6 8 10|7 7 4 5 4 5 7', '0 2 3 4 6 8 10 12|6 6 5 3 1 2 1 0'],
    cottontail: ['0 1 2 4 5 6 8 10 11 12|2 1 0 2 3 4 5 3 5 3', '0 1 2 4 5 6 8 10 11 12|2 1 0 4 3 2 3 5 3 0', '0 2 4 5 6 8 10|5 5 7 5 4 4 1', '0 2 3 4 6 8 10|5 5 3 5 1 2 0'],
    drumsolo: ['0 2 4 6 8 10 12|0 0 0 0 4 4 0', '0 2 4 5 6 8 10|0 0 0 2 2 4 0', '0 2 4 5 6 8 10|4 4 4 2 2 0 2', '0 2 4 6 8 10 12|0 0 0 4 2 1 0'],
    dripit: ['0 1 2 3 4 6 8|4 4 4 2 4 2 0', '0 1 2 3 4 6 8|5 4 5 4 5 4 2', '0 1 2 3 4 6 8|4 4 4 2 4 6 7', '0 1 2 3 4 6 8|5 4 5 4 3 5 4'],
    subhuman: ['0 1 2 8 9 10|4 3 4 5 4 5', '0 1 2 4 6 8 10|2 2 2 4 2 1 1', '0 1 2 4 6 8 10|4 4 4 2 4 5 3', '0 1 2 4 6 8 10|3 3 3 1 3 6 6'],
    beaker: ['0 1 2 3 4 5 8|0 2 0 2 4 2 3', '0 1 2 3 4 5 8|4 2 4 2 0 2 1', '0 1 2 3 4 5 8|0 2 0 2 4 4 6', '0 1 2 3 4 6 8|7 6 4 2 0 2 1'],
    jocko: ['0 2 3 4 6 8 10|4 5 4 2 0 3 3', '0 2 3 4 6 8 10|1 1 4 1 4 2 0', '0 2 3 4 6 8 10|4 5 4 7 4 5 3', '0 2 3 4 6 8 10|6 6 4 1 4 2 0'],
    longroad: ['0 2 4 6 8 9 10 12|0 2 4 4 5 4 2 0', '0 2 4 6 8 9 10 12|3 3 5 5 4 4 3 1', '0 2 4 6 8 9 10 12|4 5 7 7 5 4 5 2', '0 2 4 6 8 9 10 12|4 4 6 5 4 2 1 0'],
    yesterbeard: ['0 1 2 5 6 8 9 10 12|4 5 7 5 4 6 6 5 4', '0 1 2 4 6 8 9 10 12|5 5 4 5 4 3 2 3 0', '0 2 4 6 8 9 10 12|0 2 4 5 6 6 5 4', '0 2 4 6 8 9 10 12|5 5 3 3 2 4 2 0'],
    ebony: ['0 1 2 4 5 6 8 10 11 12|0 0 2 4 4 2 3 5 4 3', '0 1 2 4 5 6 8 10 11 12|3 3 4 5 4 3 4 1 2 1', '0 2 4 6 8 9 10 12|4 4 7 4 5 5 4 3', '0 2 4 6 8 9 10 12|3 3 5 3 4 2 1 0'],
    heyjudy: ['0 3 4 6 8 9 10 12|0 2 4 2 1 1 3 4', '0 3 4 6 8 9 10 12|4 4 6 4 2 1 2 4', '0 3 4 6 8 9 10 12|5 5 7 5 4 4 2 4', '0 3 4 6 8 9 10 12|4 6 4 1 2 2 1 0'],
    kicks: { fill: '0 12 4 8 2 6 10 3 7 11 5 9 1 11.5 7.5 3.5', up: [2.5, 0, 0, 0], end: [2, -3, 2, -5] },
    walkthis: { fill: '0 12 4 8 1 2 5 6 9 10 3 11 7 7.5 3.5 11.5', up: [0, 0, 3, 0], end: [3, 3, 3, -4] },
    kingofchalk: { fill: '0 12 3 4 7 8 11 2 6 10 1 5 9 11.5 7.5 3.5', up: [3, 1.5, 0, -1.5], end: [0, -3, 0, -5] },
    inventory: { fill: '0 12 2 4 3 8 10 11 6 1 7 9 5 3.5 7.5 11.5', up: [0, 0, 2, 2], end: [4, -3, 4, -5] },
    polka: ['0 2 3 4 6 8 10 12 14|0 2 0 4 7 6 4 1 4', '0 2 3 4 6 8 10 12 14|6 8 6 4 1 2 4 2 0', '0 2 3 4 6 8 10 12 14|4 5 4 7 4 5 7 5 3', '0 2 3 4 6 8 10 12 14|4 6 4 1 -1 0 2 0 0'],
    home: ['0 2 4 6 8 10 12|2 4 2 0 3 5 3', '0 2 4 6 8 10 12|4 6 4 1 2 1 0', '0 2 4 6 8 10 12|4 7 4 2 5 7 5', '0 2 4 6 8 10 12|6 4 3 1 2 1 0']
  };
  const tuneOf = song => TUNES[song.tune || song.id];
  const line_ = s => { const [a, b] = s.split('|').map(x => x.trim().split(/\s+/).map(Number)); return a.map((p, i) => [p, b[i]]); };
  function fit(notes, n) { // same hook, different number of syllables
    const a = notes.map(x => x.slice()), gap = i => (i + 1 < a.length ? a[i + 1][0] : a[i][0] + 2.5) - a[i][0], weak = p => p % 1 ? 3 : p % 2 ? 2 : p % 4 ? 1 : 0;
    while (a.length > n && a.length > 1) { let k = 1, bs = -9; for (let i = 1; i < a.length - 1 || i < 2; i++) { const s = weak(a[i][0]) * 2 - gap(i) * .5 - (a[i][0] - a[i - 1][0]) * .3; if (s > bs) { bs = s; k = i; } } a.splice(Math.min(k, a.length - 1), 1); }
    while (a.length < n) { let k = 0, bs = -1; for (let i = 0; i < a.length; i++) { const g = i + 1 < a.length ? gap(i) : a[i][0] < 12 ? 1.9 : a[i][0] < 14 ? .9 : .4; if (g > bs + .01) { bs = g; k = i; } } const g = k + 1 < a.length ? gap(k) : Math.min(2, 15.5 - a[k][0]), nx = k + 1 < a.length ? a[k + 1][1] : a[k][1]; a.splice(k + 1, 0, [a[k][0] + (g >= 2 ? Math.ceil(g / 2) : g / 2), Math.abs(nx - a[k][1]) === 2 ? (nx + a[k][1]) / 2 : a[k][1]]); }
    return a;
  }
  function shape(song) { // everything both the original and the parody share
    const st = STYLE[song.style], beat = 60 / song.bpm, slot = st.bpl * beat / 16, lead = 2 * beat, line = st.bpl * beat;
    const sc = song.minor ? MIN : MAJ, r = rng(song.seed * 977 + 13), ch = song.prog; // 8 chord degrees, 2 per line
    const walk = up => { let d = [0, 2, 4, 2][Math.floor(r() * 4)] + up; const a = []; for (let i = 0; i < 16; i++) { if (i && r() < .72) d += r() < .5 ? -1 : 1; if (r() < .1) d += r() < .5 ? -2 : 2; d = Math.max(-2 + up, Math.min(5 + up, d)); a.push(d); } return a; };
    const A = walk(0), Bm = walk(2);
    const mel = [A, A, Bm, A].map((src, li) => src.map((d, i) => {
      const c = ch[li * 2 + (i >> 3)];
      if (i % 4 === 0) { let best = d, bd = 9; for (let k = -3; k <= 8; k++) { const rel = ((k - c) % 7 + 7) % 7; if ((rel === 0 || rel === 2 || rel === 4) && Math.abs(k - d) < bd) { bd = Math.abs(k - d); best = k; } } d = best; }
      if (li === 3 && i >= 12) d = i % 2 ? 1 : 0; if (li === 1 && i >= 12) d = 4;
      return d;
    }));
    if (song.style === 'ballad' || song.style === 'metal') mel[3][13] = mel[3][14] = mel[3][15] = 0;
    const T = tuneOf(song), notes = Array.isArray(T) ? T.map(line_) : null; if (notes) notes.forEach((l, li) => { for (let i = 0; i < 16; i++) { let d = l[0][1]; for (const [p, x] of l) if (p <= i) d = x; mel[li][i] = d; } });
    return { st, beat, slot, lead, line, sc, mel, notes, flow: T && T.fill ? T : null, ch, dur: lead + 4 * line + (song.style === 'ballad' ? 1.9 : 1.05) };
  }
  function place(n, rap) { // which of 16 slots each syllable lands on
    if (n <= 0) return []; const span = rap ? 14 : 13.4, q = n > 13 ? .5 : 1, pos = [];
    if (n <= 7) for (let i = 0; i < n; i++) pos.push(i * 2); else for (let i = 0; i < n; i++) pos.push(Math.round(i * span / (n - 1) / q) * q);
    for (let i = 1; i < n; i++) if (pos[i] <= pos[i - 1]) pos[i] = pos[i - 1] + Math.min(.5, 15.5 / n);
    const over = pos[n - 1] / 15; if (over > 1) for (let i = 0; i < n; i++) pos[i] /= over; return pos;
  }
  const STEPS = { r: 0, n: 1, t: 2, q: 3, f: 4, a: 5, s: 6, o: 7, p: 8, H: 9, F: 11 };

  function band(song, sh, q) {
    const A = arrOf(song), { beat, lead, line, sc, mel, ch, dur } = sh, sal = q.singer === 'sal', skill = q.skill ?? 1, K = Kit(dur, song.seed * 31 + 5, A.kit), r = K.r, st = beat / 4, bars = Math.round(4 * line / beat / 4), cpb = 8 / bars, root = song.key;
    const slop = () => (r() - .5) * ((1 - skill) * .085 + .008), wrong = () => r() < (1 - skill) * .13 ? (r() < .5 ? 1 : -1) : 0, sw = s => s % 2 ? st * (A.sw || 0) : 0, at = (b, s) => lead + b * 4 * beat + s * st + sw(s);
    const chAt = (b, s) => ch[Math.min(7, b * cpb + (cpb > 1 && s >= 8 ? 1 : 0))], pick = (p, b) => Array.isArray(p) ? p[b % p.length] : p, late = bars / 2;
    const parts = A.parts.slice(); if (sal && song.style !== 'polka') parts.push(['acc', 'chord', { pop: '..x...x...x...x.', metal: '....X.......X...', rap: '....x.......x.x.', new: '..x...x...x...x.', ballad: '....x.......x...' }[song.style], .4, { oct: 1, pan: .3, len: .7 }], ['acc', 'line', ['................', { ballad: '........p-H-o-f-' }[song.style] || '..........o.p.H.'], .42, { oct: 1, pan: -.25 }]);
    if (!q.lyrics && song.style !== 'polka') parts.push([A.lead, 'mel', '', .5, { oct: 1, pan: .05, send: .45 }]);
    for (let b = 0; b < bars; b++) {
      const fill = b === bars - 1 || b === late - 1, D = { ...A.dr, ...(b >= late ? A.dr2 : {}) };
      for (const c in D) { const p = pick(D[c], b); for (let s = 0; s < 16; s++) { const x = p[s]; if (!x || x === '.') continue; if (fill && s >= 12 && 'shc'.includes(c) && A.kit !== 'none') continue; K.hit(c, at(b, s) + slop() * .6, x === 'X' ? 1.1 : x === '-' ? .35 : c === 'h' || c === 'e' ? (s % 4 ? .7 : .95) : .85); } }
      if (fill && Object.keys(D).length > 1) { const f = { rock: ['s', 's', 'T', 'M', 'M', 'F'], linn: ['s', '', 's', 's', 'T', 'F'], '808': ['s', '', 'c', '', 's', 's'], wave: ['s', '', 's', '', 's', 's'], soft: ['s', '', 'T', '', 'M', 'F'], brush: ['s', 's', 's', '', 's', 's'] }[A.kit] || []; f.forEach((c, i) => c && K.hit(c, at(b, 12) + i * beat / 6, .6 + i * .07)); }
      if ((b === 0 || b === late) && /rock|linn|soft/.test(A.kit)) K.hit('y', at(b, 0), .8);
      if (A.scr && b % 2) K.scratch(at(b, 14), .4);
      for (const [nm, how, pat, v, o = {}] of parts) {
        if (b < (o.from || 0) * bars / 8 || b >= (o.to ?? 8) * bars / 8) continue; const up = 12 * (o.oct || 0), opt = { ...o, rel: o.ring ? .5 : o.rel };
        if (how === 'mel' && sh.notes) { const u = 64 / bars; for (let li = 0; li < 4; li++) sh.notes[li].forEach(([p, d], i, l) => { const x = li * 16 + p; if (x < b * u || x >= (b + 1) * u) return; const nx = i + 1 < l.length ? l[i + 1][0] : Math.min(16, p + 3); K.note(nm, lead + x * sh.slot + slop(), (nx - p) * sh.slot * .94, root + up + deg(sc, d + (o.third ? 2 : 0)) + wrong(), v * 1.5, opt); }); continue; }
        if (how === 'mel') { for (let s = 0; s < 16; s += 2) { const p = (b * 16 + s) / (bars * 16) * 64, li = p >> 4, i = p & 15; if (bars === 4 && s % 4) continue; const d = mel[li][i] + (o.third ? 2 : 0); if (i > 13) continue; if (i && mel[li][i - 1] === mel[li][i] && s % 4 && !o.third) continue; K.note(nm, at(b, s) + slop(), st * (bars === 4 ? 3.8 : 1.9), root + up + deg(sc, d) + wrong(), v, opt); } continue; }
        const p = pick(pat, b); if (!p) continue;
        for (let s = 0; s < 16; s++) {
          const x = p[s]; if (x === '.' || x === '-') continue; let len = 1; while (s + len < 16 && p[s + len] === '-') len++; if (how === 'pad' && cpb > 1) len = 8;
          const c = chAt(b, s), t = at(b, s) + slop(), d = (len * st) * (o.len || .96), vel = v * (/bass|slap|synb|tuba/.test(nm) ? .9 : /brass|str|syn$|clar|drive/.test(nm) ? 1.6 : 1.3) * (x === 'X' ? 1.12 : 1) * (s % 4 ? .9 : 1); let lo = deg(sc, c); if (lo > 6) lo -= 12;
          if (how === 'power') { let g = root - 12 + lo; while (g < 38) g += 12; for (const m of [0, 7, 12]) K.note(nm, t + m * .0006, d, g + m + up + wrong(), vel * (m === 12 ? .6 : .9), opt); }
          else if (how === 'line') { const low = /bass|slap|synb|tuba/.test(nm), oc = low ? (root + lo > 52 ? -24 : -12) : 0; const m = x === 'b' ? lo + 6 : x === 'h' ? lo + 1 : lo + deg(sc, c + STEPS[x]) - deg(sc, c); K.note(nm, t, d, root + oc + up + m + wrong(), vel, opt); if (o.oc) K.note(nm, t, d, root + up + m + 12, vel * .7, opt); }
          else { const v3 = [0, 2, 4].concat(o.sev ? 6 : []).map(k => { let m = deg(sc, c + k); while (root + m > 62) m -= 12; while (root + m < 49) m += 12; return m; }).sort((a, z) => a - z); const go = s0 => v3.forEach((m, i) => K.note(nm, t + s0 + (o.strum || .002) * i, d, root + up + m + wrong(), vel * .62, { ...opt, pan: (o.pan || 0) + (how === 'pad' ? (i - 1) * .4 : 0), att: how === 'pad' ? o.att || .08 : o.att, rel: how === 'pad' ? .25 : opt.rel })); go(0); if (how === 'pad' && cpb > 1) { const v4 = [0, 2, 4].map(k => { let m = deg(sc, chAt(b, 8) + k); while (root + m > 62) m -= 12; while (root + m < 49) m += 12; return m; }); v4.forEach((m, i) => K.note(nm, at(b, 8), 8 * st, root + up + m, vel * .62, { ...opt, pan: (o.pan || 0) + (i - 1) * .4, att: .1, rel: .3 })); } }
        }
      }
    }
    /* pick-up and last hit */
    const fin = lead + 4 * line, bd = /rock|linn|wave|brush/.test(A.kit);
    if (A.kit === 'none') [0, 4, 7, 9].forEach((d, i) => K.note('ac', i * beat / 2, beat * 2, root + deg(sc, d), .6, { rel: .4 })); else if (song.style === 'ballad') [0, 2, 4, 7].forEach((d, i) => K.note(A.parts[0][0], i * beat / 2, beat * 2, root + deg(sc, d), .5, { rel: .4 })); else if (bd) [['s', 0], ['s', 2], ['T', 4], ['T', 5], ['M', 6], ['F', 7]].forEach(([c, s]) => K.hit(A.kit === 'rock' ? c : 's', s * st, .5 + s * .06)); else [0, 2, 4, 6].forEach(s => K.hit(s === 6 ? 'c' : 'r', s * st, .9));
    if (A.kit !== 'none') { K.hit('k', fin, 1.1); K.hit('y', fin, 1); }
    const has = new Set(A.parts.map(p => p[0])), low = ['bass', 'slap', 'synb', 'tuba'].find(x => has.has(x)), hi = ['dist', 'piano', 'ep', 'ac', 'syn', 'acc'].find(x => has.has(x)) || 'ep', L = song.style === 'ballad' ? 1.6 : 1; if (low) K.note(low, fin, L, root - 12 > 40 ? root - 24 : root - 12, .85, { rel: .3 });
    (hi === 'dist' ? [-12, -5, 0] : [0, song.minor ? 3 : 4, 7, 12]).forEach((m, i) => K.note(hi, fin + i * .012, L, root + m, .45, { rel: .3, pan: i * .25 - .35 })); if (sal) K.note('acc', fin + beat * .5, .12, root + 19, .5), K.note('acc', fin + beat, .2, root + 12, .55);
    return K;
  }

  function levels(song) { // loudness of each part on its own, for balancing
    const A = arrOf(song), sh = shape(song), q = { song, lyrics: [], skill: 1 }, id = '_lv', go = a => { ARR[id] = a; const K = band({ ...song, arr: id }, sh, q); const f = (x, y) => { let e = 0; for (let i = 0; i < K.n; i++) e += x[i] ** 2 + y[i] ** 2; return Math.sqrt(e / K.n / 2); }; return [f(K.B.L, K.B.R), f(K.B.dL, K.B.dR)]; };
    const parts = A.parts.map(p => go({ ...A, dr: {}, parts: [p] })[0]), drums = go(A)[1]; delete ARR[id]; return { parts, drums };
  }
  const silent = dur => { const n = Math.ceil(dur * SR), z = () => new Float32Array(n); return { n, B: { L: z(), R: z(), dL: z(), dR: z(), sL: z(), sR: z(), dS: z() } }; };
  /* a recorded line [[time, length, midi], ...] refitted to n syllables: [[time, midi], ...] and where it ends */
  function follow(notes, n) { const a = notes[0][0], z = notes[notes.length - 1], b = z[0] + Math.max(.25, z[1]), k = 16 / Math.max(1, b - a + .2); return { t: fit(notes.map(x => [(x[0] - a) * k, x[2]]), n).map(([p, m]) => [a + p / k, m]), end: b }; }
  function render(q) {
    const song = q.song, sh = shape(song), { beat, slot, lead, line, sc, mel } = sh, dur = q.guide ? q.guide.dur : sh.dur, sal = q.singer === 'sal', skill = q.skill ?? 1, S = song.style, r = rng(song.seed * 7 + 3), G = q.guide, K = G ? silent(G.dur) : band(song, sh, q), t0 = lead; // guide: sing alone, on the notes of a recording
    /* vocals */
    const tl = [], tracks = []; const nm = sal ? 'sal' : q.voice || 'prima', V = VOICES[nm];
    if (q.lyrics) {
      const evs = [], evB = []; let tonic = song.key; while (tonic > V.top) tonic -= 12; while (tonic <= V.top - 12) tonic += 12;
      let up = 0; if (G) { const a = G.lines.flat().map(x => x[2]).sort((x, y) => x - y), hi = a[a.length * .9 | 0]; while (hi + up > V.top + 6) up -= 12; while (hi + up <= V.top - 6) up += 12; }
      q.lyrics.slice(0, 4).forEach((ln, li) => {
        const list = []; words(ln).forEach((w, wi) => syllables(w).forEach((s, si) => list.push({ s, wi, si })));
        const hook = sh.notes ? fit(sh.notes[li], list.length) : null, F = sh.flow, pos = hook ? hook.map(x => x[0]) : F && list.length <= 16 && list.length > 2 ? F.fill.split(' ').slice(0, list.length).map(Number).sort((a, b) => a - b) : place(list.length, S === 'rap');
        const F2 = G && list.length ? follow(G.lines[li], list.length) : null;
        list.forEach((x, i) => {
          let p = pos[i], last = i === list.length - 1, push = !hook && !last && i && p % 4 === 2 && (S === 'pop' || S === 'metal') && r() < .3 && p - pos[i - 1] > 1 ? .5 : 0, t = t0 + li * line + (p - push) * slot, nx = last ? Math.min(16, p + (S === 'rap' ? 2 : S === 'ballad' ? 3.4 : 3.2)) : pos[i + 1], d = Math.min((nx - p + push) * slot, last ? 1.3 : 1) * (S === 'rap' ? .9 : nm === 'memeo' ? .72 : .97);
          let midi; if (S === 'rap') midi = V.talk + (p % 4 === 0 ? 2 : 0) + (F ? F.up[li] + (last ? F.end[li] : 0) : last ? (li % 2 ? -2.5 : 1) : 0) + (i % 3 === 1 ? .8 : 0); else { midi = tonic + deg(sc, hook ? hook[i][1] : mel[li][Math.min(15, Math.floor(p))]);  if (sal) midi += (r() - .5) * (1 - skill) * .7; }
          if (F2) { const g = F2.t[i], nx = last ? F2.end : F2.t[i + 1][0]; t = g[0]; d = Math.max(.07, Math.min(nx - t, last ? .9 : 1.2)); if (S !== 'rap') { midi = g[1] + up + (r() - .5) * (1 - skill) * .7; } }
          const ev = { syl: x.s, t: t + (r() - .5) * .014, d, midi, arc: .88 + .16 * Math.sin(Math.PI * (i + .5) / list.length), loud: (p % 4 === 0 ? 1.06 : .94) * (x.s.v === 'AH' && !last ? .85 : 1) }; tl.push({ t, d, line: li, word: x.wi, first: x.si === 0, midi, v: x.s.v }); ev.out = tl[tl.length - 1];
          (S === 'rap' && !sal && li % 2 ? evB : evs).push(ev); if (S === 'rap' && !sal && i >= list.length - 2) (li % 2 ? evs : evB).push({ ...ev });
        });
      });
      const rap = S === 'rap' ? { rap: 1, vib: 0 } : {}, by = a => a.sort((x, y) => x.t - y.t); by(evs); by(evB);
      const third = e => { const c = [3, 4].find(c => sc.includes(((Math.round(e.midi) + c - tonic) % 12 + 12) % 12)) || 3; return { ...e, midi: e.midi + c }; }, late = (e, k) => ({ ...e, t: e.t + .012 + (k || 0) });
      const go = (ev, v, g, pan, sd) => ev.length && tracks.push([voice(ev, { ...v, ...rap }, dur, sd), g, pan]);
      go(evs, V, 1, evB.length ? -.22 : 0, song.seed);
      if (nm === 'rapA' || nm === 'rapperz') go(evB, VOICES.rapB, .95, .22, song.seed + 1);
      else if (nm === 'hare') { go(evs.filter(e => e.t > t0 + 2 * line || e.d > slot * 2.5).map(third), { ...V, bank: 'bdl', shift: 1.06 }, .42, .5, 99); go(evs.map(e => late(e)), { ...V, detune: 1.005 }, .34, -.5, 98); }
      else if (nm === 'prima') { go(evs.map(e => late(e)), { ...V, detune: .995 }, .3, .4, 98); go(evs.filter(e => e.t > t0 + 2 * line).map(third), V, .24, -.45, 97); }
      else if (nm === 'memeo') { go(evs.map(e => late(e, .006)), { ...V, bank: 'rms', shift: 1.06, detune: .997 }, .5, .45, 98); go(evs.map(e => late(e, -.006)), { ...V, shift: 1.2, detune: 1.004 }, .4, -.45, 97); }
      else if (nm === 'harry') go(evs.filter(e => e.t > t0 + 2 * line).map(third), { ...V, shift: 1.04 }, .28, .3, 97);
      else if (nm === 'sal' && S === 'metal') go(evs.map(e => late(e)), { ...V, detune: 1.006 }, .3, .4, 98);
    }
    if (q.dry) return { L: tracks[0][0], R: tracks[0][0], sr: SR, dur: K.n / SR, syl: tl, beat, lead, line }; // lead voice alone, for tests
    /* mix */
    const n = K.n, L = new Float32Array(n), R = new Float32Array(n), B = K.B, sL = B.sL, sR = B.sR, mx = MIX[S], ln = arrOf(song).kit === 'none' ? 0 : 1, dg = ln * loud(B.L, B.R) / loud(B.dL, B.dR) * 10 ** ((mx[1] + (arrOf(song).loud || 0)) / 20), gate = roomL(B.dS, song), wet = S === 'ballad' ? .26 : S === 'rap' ? .05 : .12, dl = Math.round(beat * (S === 'metal' ? .5 : .75) * SR), vx = new Float32Array(n), vL = new Float32Array(n), vR = new Float32Array(n);
    for (const [b, g, pan] of tracks) { const l = g * Math.cos((pan + 1) * Math.PI / 4) * 1.41, q = g * Math.sin((pan + 1) * Math.PI / 4) * 1.41; for (let i = 0; i < n; i++) { vL[i] += b[i] * l; vR[i] += b[i] * q; vx[i] += b[i] * g * .7; } }
    const bL = new Float32Array(n), bR = new Float32Array(n), pL = new Float32Array(n), pR = new Float32Array(n); for (let i = 0; i < n; i++) { bL[i] = B.L[i] + (B.dL[i] + gate[0][i]) * dg; bR[i] = B.R[i] + (B.dR[i] + gate[1][i]) * dg; pL[i] = bL[i]; pR[i] = bR[i]; }
    for (const b of [bL, bR, pL, pR]) biq(b, 'hp', 38, .7); for (const b of [pL, pR]) { biq(b, 'pk', 1900, .7, -6); biq(b, 'pk', 420, .9, -2.5); } // p: the band with room for a voice
    const bg = q.solo ? 0 : .11 / loud(bL, bR), vg = tracks.length ? .11 / loud(vL, vR) * 10 ** (mx[0] / 20) : 0, echo = new Float32Array(n), ew = S === 'ballad' ? .12 : S === 'rap' ? .03 : .07; let du = 0;
    for (let i = 0; i < n; i++) { echo[i] = vx[i] + (i >= dl ? echo[i - dl] * .32 : 0); sL[i] = sL[i] * bg + vL[i] * vg * wet; sR[i] = sR[i] * bg + vR[i] * vg * wet; const a = Math.min(1, Math.abs(vx[i]) * vg * 9); du += (a - du) * (a > du ? .003 : .00012); const k = Math.min(1, du * 1.6), e = i >= dl ? echo[i - dl] * vg * ew : 0; L[i] = (bL[i] + (pL[i] - bL[i]) * k) * bg + vL[i] * vg + e; R[i] = (bR[i] + (pR[i] - bR[i]) * k) * bg + vR[i] * vg + e * .75; }
    if (q.stems) return { v: loud(vL, vR) * vg, b: loud(L.map((x, i) => x - vL[i] * vg), R.map((x, i) => x - vR[i] * vg)), d: loud(B.dL, B.dR) * dg * bg, i: loud(B.L, B.R) * bg };
    hall(sL, sR, L, R, S === 'ballad' ? .86 : .78, .5);
    limit(L, R, 1.9); let m = 1e-6; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
    const g = .94 / m, fo = Math.round(.5 * SR); for (let i = 0; i < n; i++) { const f = i > n - fo ? (n - i) / fo : 1; L[i] *= g * f; R[i] *= g * f; }
    return { L, R, sr: SR, dur: n / SR, syl: tl, beat, lead, line };
  }
  function limit(L, R, drive) { // turns peaks down for a moment instead of flattening them
    const n = L.length, la = SR * .004 | 0; let g = 1; for (let i = 0; i < n; i++) { L[i] *= drive; R[i] *= drive; }
    const pk = new Float32Array(n); for (let i = 0; i < n; i++) pk[i] = Math.max(Math.abs(L[i]), Math.abs(R[i])); let hold = 0, h = 0;
    for (let i = 0; i < n; i++) { const a = pk[Math.min(n - 1, i + la)]; if (a >= hold) { hold = a; h = la * 2; } else if (--h < 0) hold = Math.max(a, hold * .9997); const t = hold > .8 ? .8 / hold : 1; g += (t - g) * (t < g ? .02 : .0003); L[i] = Math.tanh(L[i] * g * 1.05); R[i] = Math.tanh(R[i] * g * 1.05); }
  }
  /* drum room: dense early reflections, cut off sharply for the big gated 1983 snare */
  function roomL(s, song) { const n = s.length, r = rng(77), out = []; const len = song.style === 'metal' || song.style === 'pop' ? .2 : .12; for (let c = 0; c < 2; c++) { const o = new Float32Array(n), taps = 90; for (let k = 0; k < taps; k++) { const d = (.006 + len * r()) * SR | 0, g = (r() < .5 ? -1 : 1) * .17 * (1 - .35 * d / SR / len); for (let i = d; i < n; i++) o[i] += s[i - d] * g; } biq(o, 'lp', 6500, .7); biq(o, 'hp', 180, .7); out.push(o); } return out; }
  function hall(sL, sR, L, R, fb, w) {
    const n = L.length; [[sL, L, 0], [sR, R, 31]].forEach(([s, o, off]) => { const acc = new Float32Array(n), pd = SR * .018 | 0; for (const d0 of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) { const d = Math.round((d0 + off) * SR / 44100 * 1.25), c = new Float32Array(d); let k = 0, lp = 0; for (let i = pd; i < n; i++) { const y = c[k]; lp += (y - lp) * .6; c[k] = s[i - pd] + lp * fb; acc[i] += y; if (++k === d) k = 0; } } for (const d0 of [556, 441, 341, 225]) { const d = Math.round((d0 + off) * SR / 44100), c = new Float32Array(d); let k = 0; for (let i = 0; i < n; i++) { const y = c[k], x = acc[i]; c[k] = x + y * .5; acc[i] = y - x * .5; if (++k === d) k = 0; } } biq(acc, 'hp', 220, .7); for (let i = 0; i < n; i++) o[i] += acc[i] * w * .16; });
  }
  /* A line of speech in a recorded voice, for browsers with no speech voices */
  function speak(text, o = {}) {
    const ev = [], rate = o.rate || 1; let t = .25; const ws = String(text).split(/\s+/).slice(0, 60); let k = 0; const base = o.midi || 50;
    ws.forEach((raw, wi) => { words(raw).forEach(w => { const s = syllables(w); s.forEach((x, i) => { const c = x.on.length + x.co.length, last = i === s.length - 1, end = /[.!?,;:]$/.test(raw) && last, d = ((x.v === 'AH' ? .1 : .14) + c * .06 + (end ? .1 : 0)) / rate; ev.push({ syl: x, t, d: d - .004, midi: base + (x.v === 'AH' ? 0 : 1.6) + 1.2 * Math.sin(k * 1.3) - Math.min(3, k * .12) + (/\?$/.test(raw) && last ? 4 : 0), loud: x.v === 'AH' ? .8 : 1 }); t += d; k++; }); }); if (/[.!?;:]$/.test(raw)) { t += .28 / rate; k = 0; } else if (/,$/.test(raw)) t += .15 / rate; });
    const fem = (o.shift || 1) >= 1.11 && base >= 59, bank = o.bank || (fem ? 'slt' : base < 48 ? 'rms' : 'bdl'), buf = voice(ev, { ...VOICES.rapA, bank, shift: BANK[bank] ? 1 + ((o.shift || 1) - (fem ? 1.14 : 1)) * 1.1 : o.shift || 1, fall: .8, comp: .3, loose: 1.4, still: 1, bright: 0, warm: 0 }, t + .3, 5);
    return { L: buf, R: buf, sr: SR, dur: t + .3, syl: [], bank };
  }
  const speakBank = o => (o.shift || 1) >= 1.11 && (o.midi || 50) >= 59 ? 'slt' : (o.midi || 50) < 48 ? 'rms' : 'bdl';
  return { render, speak, count, words, syllables, phones, rhymes, rhymeKey, shape, fit, TUNES, SR, TUNE, PS, ARR, VOICES, addVoice, addInst, needs, levels, speakBank, has: k => !!(BANK[k] || INST[k]) };
})();
if (typeof module !== 'undefined') module.exports = Synth;
if (typeof importScripts === 'function') self.onmessage = e => {
  const { id, kind, req } = e.data;
  if (kind === 'voice') return Synth.addVoice(req.name, req.bytes, req.meta); if (kind === 'inst') return req.notes.forEach(([m, x]) => Synth.addInst(req.name, m, x));
  try { const r = kind === 'speak' ? Synth.speak(req.text, req) : Synth.render(req); self.postMessage({ id, r }, r.L === r.R ? [r.L.buffer] : [r.L.buffer, r.R.buffer]); } catch (err) { self.postMessage({ id, err: String(err) }); }
};
