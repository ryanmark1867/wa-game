/* test only, never published */
window.__err=[];addEventListener('error',e=>__err.push(e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>__err.push('rej '+(e.reason&&e.reason.stack||e.reason)));
window.bot=async function(games,skill,write){Snd.set.voice='off';const out=[];
 const realR=rhythm,realL=lipsync,realV=musicVideo;rhythm=async()=>({acc:skill,best:1});lipsync=async()=>skill;musicVideo=async()=>{};const rn=Snd.render;Snd.render=async()=>({L:new Float32Array(9),R:new Float32Array(9),sr:24000,dur:1,syl:[],beat:.5,lead:1,line:2});const w0=wait;
 for(let g=0;g<games;g++){let steps=0,seen={},ended=null;start(fresh());
  while(!ended&&steps<9000){steps++;await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});if(steps%40===0)await new Promise(r=>setTimeout(r,1));
   const v=document.querySelector('.title .verdict');if(v){ended=v.textContent;break}
   if(S)seen[S.phase]=(seen[S.phase]||0)+1;
   const lyo=document.querySelector('#ly-ok');if(lyo){[0,1,2,3].forEach(i=>{const e=document.querySelector('#ly-'+i);if(!e.value){e.value=song().good.lines[i];e.oninput()}});lyo.click();continue}
   const vo=document.querySelector('#v-ok');if(vo){const b=[...document.querySelectorAll('[data-g]')];b[Math.floor(Math.random()*b.length)].click();vo.click();continue}
   const pk=[...document.querySelectorAll('[data-c]')];if(pk.length){pk[Math.floor(Math.random()*pk.length)].click();continue}
   const n=document.querySelector('#next');if(n&&n.onclick){n.click();continue}
   let o=[...document.querySelectorAll('.opt:not(:disabled)')];if(o.length){if(!write)o=o.filter(x=>!/write it myself/.test(x.textContent)).length?o.filter(x=>!/write it myself/.test(x.textContent)):o;o[Math.floor(Math.random()*o.length)].click();continue}
   await new Promise(r=>setTimeout(r,15))}
  out.push({ended,steps,cyc:S.cycle,hits:S.hits,cash:S.cash,scores:S.discs.map(d=>d.score).reverse().join(' ')});if(!ended){out.push('STUCK '+S.phase+' '+document.querySelector('#panel').innerHTML.slice(0,200));break}}
 rhythm=realR;lipsync=realL;musicVideo=realV;Snd.render=rn;return out};
