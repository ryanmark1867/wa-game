// Checks the written tunes: one note per original syllable, strong beats on chord notes, every lyric fits in order, and no two songs alike.
const S=require('../docs/js/synth.js'),{SONGS}=require('../docs/js/songs.js');let bad=0;const seen={};
for(const s of SONGS){const sh=S.shape(s);if(!sh.notes){if(!sh.flow){console.log(s.id,'no tune');bad++}for(const l of [...s.orig,...s.good.lines,...s.dog.lines])if(S.count(l)>16)console.log(s.id,'long rap line',S.count(l));continue}
let st=0,ok=0,lo=99,hi=-99;sh.notes.forEach((l,li)=>{const c0=S.count(s.orig[li]);if(l.length!==c0){console.log(s.id,'line',li+1,'has',l.length,'notes for',c0,'syllables');bad++}l.forEach(([p,d],i)=>{lo=Math.min(lo,d);hi=Math.max(hi,d);if(i&&p<=l[i-1][0])bad++,console.log('order',s.id,li);if(p%4===0){st++;const c=sh.ch[li*2+(p>=8?1:0)],r=((d-c)%7+7)%7;if([0,2,4].includes(r))ok++;else console.log(s.id,'line',li+1,'slot',p,'step',d,'against chord',c)}});
for(let n=1;n<=20;n++){const f=S.fit(l,n);if(f.length!==n||f.some((x,i)=>i&&x[0]<=f[i-1][0])||f.some(x=>x[0]>16||x[1]!==x[1])){bad++;console.log(s.id,'fit',n,'broken')}}});
const k=sh.notes.map(l=>l.map(x=>x[1]).join('')).join('/');if(seen[k])bad++,console.log('same tune',s.id,seen[k]);seen[k]=s.id;console.log(s.id.padEnd(12),`strong beats on chord ${ok}/${st}`,`range ${lo}..${hi}`)}
console.log(bad?bad+' problems':'all tunes fit');process.exitCode=bad?1:0;
