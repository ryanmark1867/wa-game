// Every line of dialogue in the game -> JSON [{who, text, key}]. Reads the source, so new say(...) lines are picked up.
const fs=require('fs'),vm=require('vm'),J=f=>fs.readFileSync('docs/js/'+f,'utf8');
const X=vm.runInNewContext('const shuffle=a=>a;'+['story','script-stars','script-crew','script-extra','script'].map(f=>J(f+'.js')).join('\n')+';({STARS,TACTICS,REACT,SCANDALS,SCANDALS_MORE,GROUPS,VJ_ASK,VJ_OPEN,VJ_FIGHT,Q_PITCH,ARGS_MORE,fill,groupOf,spoken,sayKey})',{}),G=J('game.js'),stars=Object.keys(X.STARS),out=new Map(),odd=[];
const IDS=new Set('sal mama prima hare rapperz memeo harry desmond band ike bro kid pop fresh quentin bernie demento prof chet barb extra'.split(' '));
const add=(w,t)=>{t=X.spoken(t);if(t.length>1)out.set(X.sayKey(w,t),{who:w,text:t,key:X.sayKey(w,t)})};
const un=s=>vm.runInNewContext(s);
const call=i=>{let d=0,q='',a=[],st=i,k=i;for(;k<G.length;k++){const c=G[k];if(q){if(c==='\\')k++;else if(c===q)q='';else if(q==='`'&&c==='$'&&G[k+1]==='{'){let e=1;k+=2;while(e){if(G[k]==='{')e++;if(G[k]==='}')e--;k++}k--}continue}if('"\'`'.includes(c)){q=c;continue}if('([{'.includes(c))d++;if(')]}'.includes(c)){if(!d){a.push(G.slice(st,k));return a}d--}if(c===','&&!d){a.push(G.slice(st,k));st=k+1}}};
const DQ=/"(?:[^"\\]|\\.)*"/g;
const tpl=t=>{// fill a template with stand-ins; spoken() then removes them
  let v=[t.slice(1,-1)];const sub=(re,l)=>v=v.flatMap(s=>re.test(s)?l.map(x=>s.replace(re,()=>x)):[s]);
  sub(/\$\{st === 'harry' \? ("[^"]*") : ("[^"]*")\}/,[...(t.match(/\? ("[^"]*") : ("[^"]*")/)||[]).slice(1).map(un)]);sub(/\$\{kd\([^)]*\)\}/,['$9K']);sub(/\$\{(sg|d|e|S\.d)\.title\}/,['T']);sub(/\$\{p\}/,['50']);sub(/\$\{j\.notes.*\}/,['N']);
  sub(/\$\{nameOf\(st\)\}/,['Prima Donna','Hare Metal','Two Rapperz','Meme-O','Harry Liverpool']);if(/S\.patience/.test(t))v=[1,2,3].map(n=>`A FLOP! My own MOTHER returned it! You've got ${n} more chance${n>1?'s':''}, Sal!`);
  if(/h\.charAt/.test(t))v=Object.values(X.SCANDALS).map(([h])=>`Breaking news. ${h.charAt(0)+h.slice(1).toLowerCase()}.`);return v};
const texts=s=>{const r=[],tp=s.match(/`(?:[^`$]|\$(?!\{)|\$\{(?:[^{}`])*\})*`/g)||[];let rest=s;for(const t of tp){r.push(...tpl(t));rest=rest.replace(t,'')}r.push(...(rest.match(DQ)||[]).map(un));return r};
for(let i=G.indexOf('say(');i>=0;i=G.indexOf('say(',i+4)){if(/[\w.]/.test(G[i-1]))continue;const a=call(i+4);if(!a||a.length<2)continue;let who=(a[0].match(/'(\w+)'/g)||[]).map(x=>x.slice(1,-1)).filter(x=>IDS.has(x));if(!who.length)who=stars;let r=a.slice(1).join(',');
  const map=[...r.matchAll(/\b(\w+): ("(?:[^"\\]|\\.)*")/g)].filter(m=>stars.includes(m[1]));for(const m of map){add(m[1],un(m[2]));r=r.replace(m[2],'')}for(const w of who)for(const t of texts(r))add(w,t);}
for(const m of G.matchAll(/\['(chet|barb)', ("(?:[^"\\]|\\.)*"|`[^`]*`)/g))for(const t of texts(m[2]))add(m[1],t);
for(const s of stars){const I=X.STARS[s];[...I.hi,...Object.values(I.mood).flat(),I.yes,I.no].forEach(t=>add(s,t));Object.values(X.REACT).forEach(r=>add(s,r[s]));add('barb',X.SCANDALS[s][1])}
for(const t of Object.values(X.TACTICS))Object.values(t.say).forEach(x=>add('sal',x));
const arr=(name)=>{const i=G.indexOf(name);let d=0,k=G.indexOf(/ARGS/.test(name)?'{':'[',i),st=k,q='';for(;;k++){const c=G[k];if(q){if(c==='\\')k++;else if(c===q)q='';continue}if('"\'`'.includes(c)){q=c;continue}if('[{'.includes(c))d++;if(']}'.includes(c)&&!--d)return un('('+G.slice(st,k+1)+')')}};
const flat=x=>typeof x==='string'?[x]:Array.isArray(x)?x.flatMap(flat):x&&typeof x==='object'?Object.values(x).flatMap(flat):[];
flat(arr('const MAMAS')).forEach(t=>add('mama',t));flat(arr('ARGS =')).forEach(t=>add('sal',t));
const LN=un('('+G.match(/const LN = (\{.*?\});/)[1]+')');for(const k in LN)add(k==='news'?'chet':k,LN[k]);
const base=[...out.values()]; // lines the game asks for; vary() may swap in one of these:
for(const g of X.GROUPS)for(const t of g.more)add(g.who,X.fill(t));
for(const g of X.GROUPS)for(const o of g.on)if(!base.some(l=>l.who===g.who&&l.text.includes(o)))console.log('NO ORIGINAL',g.who,o);
for(const l of base){const n=X.GROUPS.filter(g=>g.who===l.who&&g.on.some(o=>l.text.includes(o))).length;if(n>1)console.log('TWO GROUPS',l.who,l.text);if(!n&&process.argv[2])console.log('single:',l.who,'|',l.text)}
for(const q of X.VJ_ASK)add('pop',q[0]);for(const [a,b] of X.VJ_OPEN){add('pop',a);add('fresh',b)}for(const q of X.VJ_FIGHT)add('fresh',q[0]+" WE'RE FIGHTING! ON TELEVISION!");for(const q of X.Q_PITCH)add('quentin',q[0]);
flat(X.ARGS_MORE).forEach(t=>add('sal',t));for(const [h,sub] of Object.values(X.SCANDALS_MORE).flat()){add('barb',sub);add('chet',`Breaking news. ${h.charAt(0)+h.slice(1).toLowerCase()}.`)}
const L=[...out.values()].filter(l=>!/\$\{/.test(l.text)||(odd.push(l.text),false));fs.mkdirSync('wav',{recursive:true});fs.writeFileSync('wav/lines.json',JSON.stringify(L,null,1));
const n={};L.forEach(l=>n[l.who]=(n[l.who]||0)+1);console.log(L.length,'lines',L.reduce((s,l)=>s+l.text.length,0),'chars',JSON.stringify(n));if(odd.length)console.log('unresolved',odd);
