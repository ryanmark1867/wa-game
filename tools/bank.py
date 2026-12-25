# Build a diphone singing bank from CMU ARCTIC: one wav of joined units + one json index.
import sys,os,glob,json,wave,numpy as np
s=sys.argv[1]; D=f'dl/voices/x_{s}'; SR=16000
def rd(p):
    w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768; assert w.getframerate()==SR and w.getnchannels()==1; return x
MAP={'ax':'ah','axr':'er','ix':'ih','dx':'d','nx':'n','el':'l','em':'m','en':'n','hv':'hh','h#':'pau','sil':'pau','brth':'pau','ssil':'pau'}
V=set('iy ih eh ae aa ao uh uw ah er ey ay oy aw ow'.split()); UV=set('p t k f th s sh ch hh pau'.split())
# mel-ish bands for join cost
N=512; f=np.fft.rfftfreq(N,1/SR); mel=lambda z:1127*np.log(1+z/700); edges=np.interp(np.linspace(mel(120),mel(7200),24),mel(f),f)
FB=np.stack([np.clip(np.minimum((f-a)/(b-a),(c-f)/(c-b)),0,1) for a,b,c in zip(edges,edges[1:],edges[2:])]); win=np.hanning(N)
def spec(x,t):
    i=int(t*SR)-N//2; g=np.zeros(N); a,b=max(0,i),min(len(x),i+N); 
    if b>a: g[a-i:b-i]=x[a:b]
    e=np.log(FB@np.abs(np.fft.rfft(g*win))**2+1e-6); return np.append(e-e.mean(), e.mean()*.5)
utts=[]; inst={}
for li,lab in enumerate(sorted(glob.glob(D+'/lab/arctic_*.lab'))):
    b=os.path.basename(lab)[:-4]; wp=f'{D}/wav/{b}.wav'; pp=f'{D}/pm/{b}.pm'
    if not(os.path.exists(wp) and os.path.exists(pp)): continue
    x=rd(wp); x=x-x.mean(); L=[l.split() for l in open(lab,errors='ignore')]; L=[(float(l[0]),l[2].lower()) for l in L if len(l)>=3 and l[0][0].isdigit()]
    P=[l.split() for l in open(pp,errors='ignore')]; pm=np.array([float(l[0]) for l in P if l and l[0][0].isdigit()]); 
    if len(pm)<20: continue
    t0=0; ph=[]
    for t1,p in L: ph.append((MAP.get(p,p),p,t0,t1)); t0=t1
    ui=len(utts); utts.append((x,pm))
    dp=np.diff(pm)
    for k in range(len(ph)-1):
        a,b2=ph[k],ph[k+1]
        ma=(a[2]+a[3])/2 if a[0]!='pau' else max(a[2],a[3]-.06); mb=(b2[2]+b2[3])/2 if b2[0]!='pau' else min(b2[3],b2[2]+.07)
        # stops: take the whole closure+burst on the side that has it
        if mb-ma<.035: continue
        inst.setdefault((a[0],b2[0]),[]).append((ui,ma,a[3],mb,a[3]-a[2],b2[3]-b2[2],a[1],b2[1]))
# per phone statistics at mid points
mids={}
def feat(ui,t): return spec(utts[ui][0],t)
cache={}
def F(ui,t):
    k=(ui,round(t,4))
    if k not in cache: cache[k]=feat(ui,t)
    return cache[k]
rng=np.random.default_rng(1)
for (a,b),L in inst.items():
    for i in rng.permutation(len(L))[:12]:
        q=L[i]; mids.setdefault(a,[]).append(F(q[0],q[1])); mids.setdefault(b,[]).append(F(q[0],q[3]))
mean={p:np.median(np.array(v),0) for p,v in mids.items()}
durs={}
for (a,b),L in inst.items():
    for q in L: durs.setdefault(a,[]).append(q[4])
md={p:np.median(v) for p,v in durs.items()}
vf=[]
for ui in range(0,len(utts),20): d=np.diff(utts[ui][1]); vf+=list(d)
med=np.median(vf)
out=[np.zeros(400,np.float32)]; pos=400; U={}
def marks(ui,t0,t1): pm=utts[ui][1]; return pm[(pm>=t0-1e-4)&(pm<=t1+1e-4)]
def voiced(x,m,T):
    i=int(m*SR); n=int(T*SR); a=x[max(0,i-n):i]; b=x[i:i+n]
    if len(a)<n or len(b)<n or n<20: return False
    return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-9))>.55
for (a,b),L in sorted(inst.items()):
    best=None; idx=range(len(L)) if len(L)<=45 else rng.permutation(len(L))[:45]
    for i in idx:
        ui,ma,bd,mb,da,db,ra,rb=L[i]; c=0
        c+=np.linalg.norm(F(ui,ma)-mean[a])*(1 if a!='pau' else 0)+np.linalg.norm(F(ui,mb)-mean[b])*(1 if b!='pau' else 0)
        for p,d,r in((a,da,ra),(b,db,rb)):
            if p in V: c+= max(0,(.13-d)/.02)*1.2 + max(0,(d-.3)/.03) + (3 if r in('ax','ix') else 0)
            elif p!='pau': c+=abs(np.log(d/md[p]))*1.5
        m=marks(ui,ma,mb)
        if len(m)<3: continue
        if a in V or b in V:
            d=np.diff(m); d=d[d<.0125]
            if len(d)>1: c+=abs(np.log(np.median(d)/med))*7+np.std(d)/np.mean(d)*5
        if best is None or c<best[0]: best=(c,L[i])
    if not best: continue
    ui,ma,bd,mb,*_=best[1]; x,pm=utts[ui]; m=marks(ui,ma,mb); T=np.diff(np.append(m,m[-1]+(m[-1]-m[-2])))
    pad=.0125; i0=int((m[0]-pad)*SR); i1=int((m[-1]+pad)*SR); i0c,i1c=max(0,i0),min(len(x),i1); seg=np.concatenate([np.zeros(i0c-i0),x[i0c:i1c],np.zeros(i1-i1c)]).astype(np.float32)
    # snap marks to the strongest nearby glottal peak, same polarity for the whole speaker
    vo=[]; ms=[]
    for q,t in zip(m,T):
        v=voiced(x,q,min(t,.0125)); vo.append(int(v)); ms.append(int(q*SR)-i0)
    g=1.0
    e=[]
    for p,t in((a,ma),(b,mb)):
        if p in V: r=x[max(0,int(t*SR)-240):int(t*SR)+240]; e.append(np.sqrt((r*r).mean()+1e-9))
    if e: g=float(np.clip(.09/np.mean(e),.4,3))
    out.append(seg*min(g,.98/max(1e-4,np.abs(seg).max()))); g2=1
    U[f'{a}-{b}']=[pos,int((bd-ma)*SR)+int(ma*SR)-i0,[ms[0]]+[int(z) for z in np.diff(ms)],''.join(map(str,vo))]
    pos+=len(seg)
y=np.concatenate(out); y=np.clip(y,-1,1)
w=wave.open(f'docs/snd/voice-{s}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
json.dump({'f0':round(1/float(med),1),'units':U},open(f'docs/snd/voice-{s}.json','w'),separators=(',',':'))
print(s,'units',len(U),'secs',round(len(y)/SR,1),'f0',round(1/med,1),'MB',round(len(y)*2/1e6,2),'phones',sorted({p for k in inst for p in k}))
