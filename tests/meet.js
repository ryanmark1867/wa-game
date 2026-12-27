/* test only: counts meetings with each character and finds lines heard again within 12 of them */
window.meet=function(){let id=0,key='';const count={},last={},heard={},rep=[],os=window.scene,sp=Snd.speak;
 window.scene=function(p,o){const k=(S?S.cycle+S.phase:'')+p;if(k!==key){key=k;id++}return os(p,o)};
 Snd.speak=function(who,text){const c=count[who]=count[who]||{n:0,id:-1};if(c.id!==id){c.id=id;c.n++}const k=who+'|'+text;heard[who]=(heard[who]||0)+1;if(k in last){const gap=c.n-last[k];if(gap<12)rep.push([who,gap,text.slice(0,70)])}last[k]=c.n;return sp.call(Snd,who,text)};
 return ()=>({meetings:Object.fromEntries(Object.entries(count).map(([k,v])=>[k,v.n])),heard,rep})};
