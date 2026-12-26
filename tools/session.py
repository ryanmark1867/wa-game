# The recording session: takes until the words come through, keeps the best.  Resumable; picks land in wav/song/picks.json.  needs ACE=<folder with ace-lm, ace-synth>
import sys,os,json,glob,subprocess,time;sys.path[:0]=['tests']
import words
D='wav/song';P=D+'/picks.json';pk=json.load(open(P)) if os.path.exists(P) else {}
G=D+'/grades.json';gr=json.load(open(G)) if os.path.exists(G) else {}
def grade(f):
    f=f.replace('\\','/')
    if f not in gr: gr[f]=words.grade(f);json.dump(gr,open(G,'w'),indent=0)
    return gr[f]
def rec(*a,**e):
    r=subprocess.run(['node','tools/record_songs.js',*map(str,a)],env={**os.environ,**e},capture_output=True,text=True)
    if r.returncode: print('FAILED',a,r.stderr[-400:],flush=True)
def keep(k,f,g): pk[k]=dict(file=f,score=g);json.dump(pk,open(P,'w'),indent=1);print('**',k,f,g,round((time.time()-t0)/60),'min',flush=True)
t0=time.time();ids=sys.argv[2].split(',') if len(sys.argv)>2 else list(words.S)
ENOUGH={'drumsolo':.5}
if sys.argv[1]=='orig':
    for i in ids:
        best=(-1,'')
        for t in range(2,8):
            f=f'{D}/{i}-orig-{t}00.wav'
            if not os.path.exists(f): rec('both',i,t)
            if os.path.exists(f): best=max(best,(grade(f),f))
            if best[0]>=ENOUGH.get(i,.85) or t>=5 and best[0]>=.7: break
        keep(i+'-orig',best[1],best[0])
if sys.argv[1]=='over':
    for i in ids:
        take=os.path.basename(pk[i+'-orig']['file'])[:-6].split('-')[-1]
        for k in ('good','dog','band'):
            best=(-1,'')
            for t in range(1,2 if k=='band' else 5):
                tag=f'{take}x{t}';f=f'{D}/{i}-{k}-{tag}0.wav'
                if not os.path.exists(f): rec('over',i,take,k,[1,.75,1,.5][t-1],t,TAG=tag)
                if not os.path.exists(f): continue
                best=max(best,(1 if k=='band' else grade(f),f))
                if best[0]>=.8 or t>=3 and best[0]>=.65: break
            keep(f'{i}-{k}',best[1],best[0])
if sys.argv[1]=='fresh': # parodies nobody could follow: sung from scratch instead of over the original
    for t in range(1,4):
        for i in ids:
            for k in ('good','dog'):
                p=pk[f'{i}-{k}']
                if p['score']>=(.4 if t==1 else .7) or t>1 and '-f' not in p['file']+('-f' if os.path.exists(f'{D}/{i}-{k}-f100.wav') else ''): continue
                f=f'{D}/{i}-{k}-f{t}00.wav'
                if not os.path.exists(f): rec('fresh',i,t,k)
                if os.path.exists(f) and grade(f)>p['score']: keep(f'{i}-{k}',f,grade(f))
