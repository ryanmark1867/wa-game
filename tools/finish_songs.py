# Picked recordings -> docs/snd/song/<id>-<orig|good|dog|band>.mp3 + docs/snd/songs.json (timing of every syllable, and the tune as sung).
# Themes (wav/song/theme-*.wav) -> docs/snd/song/loop-<name>.mp3, seamless.   args: [ids]
import sys,os,json,subprocess,re;sys.path.insert(0,'tools')
from mp3 import *
D='wav/song';O='docs/snd/song';os.makedirs(O,exist_ok=True);pk=json.load(open(D+'/picks.json'))
SY=json.loads(subprocess.run(['node','-e',"const S=require('./docs/js/synth.js'),{SONGS}=require('./docs/js/songs.js'),o={};for(const s of SONGS)o[s.id]={bpm:s.bpm,style:s.style,star:s.star,...Object.fromEntries([['orig',s.orig],['good',s.good.lines],['dog',s.dog.lines]].map(([k,L])=>[k,L.map(l=>S.words(l).map(w=>[w,S.syllables(w).length]))]))};console.log(JSON.stringify(o))"],capture_output=True,text=True,encoding='utf8').stdout)
nz=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
def flux(m,sr,lo,hi):
    N=1024;h=sr//200;w=np.hanning(N);k=slice(int(lo*N/sr),int(hi*N/sr));S=np.stack([np.log(np.abs(np.fft.rfft(m[i:i+N]*w))[k]+.02) for i in range(0,len(m)-N,h)]);return np.concatenate([[0],np.maximum(0,np.diff(S,axis=0)).mean(1)]),N/2/sr
def tempo(m,sr,bpm):
    f,o=flux(m,sr,40,9000);f=f-f.mean();best=(-9,);t=np.arange(len(f))/200+o
    for b in np.arange(bpm*.94,bpm*1.06,.1):
        z=(f*np.exp(-2j*np.pi*t*b/60)).sum()
        if abs(z)>best[0]:best=(abs(z),b,(-np.angle(z)/(2*np.pi))%1*60/b)
    return best[1],best[2]
def pitch(m,sr,a,b,lo,hi):
    N=4096;c=[];w=np.hanning(N);cand=440*2**((np.arange(lo,hi,.25)-69)/12)
    for t in np.linspace(a+(b-a)*.3,a+(b-a)*.8,5):
        i=int(t*sr)-N//2
        if i<0 or i+N>len(m):continue
        S=np.sqrt(np.abs(np.fft.rfft(m[i:i+N]*w,4*N)));fr=4*N/sr;s=sum(.84**h*S[np.minimum(len(S)-1,(cand*(h+1)*fr).astype(int))] for h in range(9))-.5*sum(.84**h*S[np.minimum(len(S)-1,(cand*(h+.5)*fr).astype(int))] for h in range(9));c.append(lo+.25*int(np.argmax(s)))
    return float(np.median(c)) if c else None
def tail(m,sr,last):
    e=np.array([np.sqrt((m[i:i+sr//20]**2).mean()) for i in range(0,len(m)-sr//20,sr//20)]);q=np.where(e>e.max()*.03)[0];return min(len(m)/sr,19.9,max(last+.4,(q[-1]+1)/20+.1))
def syl(i,k,wj,m,sr):
    W=json.load(open(wj))['words'];L=SY[i][k];T=[];p=0
    for li,l in enumerate(L):
        for wi,(w,n) in enumerate(l):
            j=next((j for j in range(p,min(p+3,len(W))) if W[j][0]==nz(w)),None)
            if j is None:T.append([li,wi,n,None,None])
            else:T.append([li,wi,n,W[j][2],W[j][3]]);p=j+1
    n=len(T);last=0 # fill words that were not heard, by syllable count between known neighbours; keep times in order
    for a in range(n):
        if T[a][3] is not None and (T[a][3]<last-.05): T[a][3]=T[a][4]=None
        if T[a][3] is not None:last=T[a][3]
    end=max([t[4] for t in T if t[4]] or [len(m)/sr*.85]);a=0
    while a<n:
        if T[a][3] is None:
            b=a
            while b<n and T[b][3] is None:b+=1
            s=T[a-1][4] if a else 0;e=T[b][3] if b<n else min(len(m)/sr-.6,max(end,s+.22*sum(t[2] for t in T[a:b])));c=sum(t[2] for t in T[a:b]);u=max(.06*c,e-s)/c;x=s if a else max(0,e-min(u,.25)*c);u=min(u,.45) if a else min(u,.25)
            for t in T[a:b]:t[3]=x;x+=u*t[2];t[4]=x
            a=b
        a+=1
    f,o=flux(m,sr,300,5000);out=[];lo,hi=(53,79) if SY[i]['star']=='prima' and k=='orig' else (43,72)
    for a,(li,wi,c,s,e) in enumerate(T):
        nx=T[a+1][3] if a+1<n else e+.3;e=min(max(e,s+.1*c),max(nx,s+.08*c))
        for q in range(c):
            t=s+(e-s)*q/c;x=int((t-o)*200);r=range(max(1,x-22),min(len(f)-1,x+23))
            if len(r) and (not q):j=max(r,key=lambda j:f[j]*(1-abs(j-x)/45));t=max(0,j/200+o-.01) if f[j]>f.mean()*1.5 else t
            if out:t=max(t,out[-1][0]+.07)
            out.append([t,0,li,wi,int(q==0),0])
    for a,y in enumerate(out):
        nx=out[a+1][0] if a+1<len(out) else min(len(m)/sr,y[0]+.8);y[1]=min(nx-y[0],1.1 if a+1<len(out) and out[a+1][2]==y[2] else .8);y[5]=pitch(m,sr,y[0],y[0]+y[1],lo,hi) or 57
    # throw out octave mistakes
    med=np.median([y[5] for y in out])
    for y in out:
        while y[5]>med+9:y[5]-=12
        while y[5]<med-9:y[5]+=12
    return [[round(y[0],3),round(y[1],3),y[2],y[3],y[4],round(y[5])] for y in out]
J=json.load(open('docs/snd/songs.json')) if os.path.exists('docs/snd/songs.json') else {}
for i in (sys.argv[1].split(',') if len(sys.argv)>1 else SY):
    for k in ('orig','good','dog','band'):
        p=pk.get(f'{i}-{k}')
        if not p:continue
        if k in('good','dog') and p['score']<.4:J.pop(f'{i}-{k}',None);continue # too mumbled: the browser sings it over the band instead
        x,sr=load(p['file']);m=x.mean(1)
        if k!='band':y=syl(i,k,p['file'][:-4]+'.words.json',m,sr);end=tail(m,sr,y[-1][0]+y[-1][1])
        else:y=[];end=J.get(i+'-orig',{}).get('dur',19)
        b,ph=tempo(m[:int(end*sr)],sr,SY[i]['bpm']);x=x[:int(end*sr)].copy();
        if k=='band': # a band that stops before the singing does plays its last bars again
            e=np.array([np.sqrt((m[j:j+sr//4]**2).mean()) for j in range(0,len(m)-sr//4,sr//4)]);fade=(np.where(e>np.median(e[:40])*.45)[0][-1]+1)/4;need=J[i+'-orig']['syl'][-1];need=need[0]+min(need[1],.5)
            if fade<need-.3:
                bar=240/b;n=int(np.ceil((need-fade)/bar));z=int((fade-.25)*sr);c=z-int(n*bar*sr);F=int(.03*sr);w=np.linspace(0,1,F)[:,None];full=load(p['file'])[0];x=np.vstack([full[:z],full[z:z+F]*(1-w)+full[c:c+F]*w,full[c+F:]])[:int(end*sr)];print('   band stopped at',fade,'needed',round(need,1),'- repeated',n,'bars')
        if y and end<10: # too short for a clip: the last two lines come round again, spliced a whole number of beats later (a whole bar if there is one)
            s0=max(0,next(v[0] for v in y if v[2]==2)-.03);B=60/b;c=int(s0*sr);F=int(.03*sr);q=[]
            for n in range(int(np.ceil((y[-1][0]+.35-s0)/B-.1)),int((end-s0)/B)+1):
                z=int((s0+n*B)*sr)
                if z+F<len(x):q.append((n%4>0,n,z))
            z=min(q)[2];w=np.linspace(0,1,F)[:,None];x=np.vstack([x[:z],x[z:z+F]*(1-w)+x[c:c+F]*w,x[c+F:]]);print('   repeated the last two lines from',round(s0,2),'at',round(z/sr,2))
        n=int(.45*sr);x[-n:]*=np.linspace(1,0,n)[:,None]**1.3;x[:200]*=np.linspace(0,1,200)[:,None];save(level(x,sr),sr,f'{O}/{i}-{k}.mp3',112)
        J[f'{i}-{k}']=dict(dur=round(len(x)/sr,2),beat=round(60/b,4),lead=y[0][0] if y else 0,syl=y);print(i,k,round(len(x)/sr,1),'s bpm',round(b,1),'/',SY[i]['bpm'],'notes',[v[5] for v in y][:14],flush=True)
if len(sys.argv)<2:
    for f in sorted(os.listdir(D)):
        g=re.match(r'theme-(\w+)-\w+\.wav',f)
        if not g:continue
        x,sr=load(f'{D}/{f}');m=x.mean(1);bpm=json.load(open(f'{D}/{f[:-5]}.json'))['bpm'];b,ph=tempo(m,sr,bpm);bar=240/b;st=ph
        while st<1.5:st+=60/b
        N=int((len(m)/sr-3-st)/bar);sc=[]
        for c in range(N,max(2,N-4),-1): # the bar count whose end sounds most like its start
            a=m[int(st*sr):int((st+2)*sr)];z=m[int((st+c*bar)*sr):int((st+c*bar+2)*sr)];A,Z=(np.log(np.abs(np.fft.rfft(v))[40:6000].reshape(-1,20).mean(1)+.1) for v in (a,z[:len(a)]));sc.append((np.corrcoef(A,Z)[0,1]+c*.01,c))
        c=max(sc)[1];a=int(st*sr);z=int((st+c*bar)*sr);F=int(.06*sr);y=x[a:z].copy();w=np.linspace(0,1,F)[:,None];y[:F]=x[a:a+F]*np.sqrt(w)+x[z:z+F]*np.sqrt(1-w);P=int(.15*sr);y=np.vstack([y[-P:],y,y[:P]]);save(level(y,sr),sr,f'{O}/loop-{g[1]}.mp3',96);J['loop-'+g[1]]=dict(a=.15,b=round(.15+(z-a)/sr,4));print('loop',g[1],c,'bars',round((z-a)/sr,1),'s')
json.dump(J,open('docs/snd/songs.json','w'),separators=(',',':'))
