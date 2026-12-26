# Which words are really sung? Compares each recording with its lyrics, writes word times next to it.  args: files... (<id>-<orig|good|dog>-<take>.wav)
import sys,os,re,json,subprocess,difflib;sys.path[:0]=['dl/whisper','tools']
from faster_whisper import WhisperModel
from mp3 import load; import numpy as np
S={s['id']:s for s in json.loads(subprocess.run(['node','-e',"console.log(JSON.stringify(require('./docs/js/songs.js').SONGS))"],capture_output=True,text=True,encoding='utf8').stdout)}
M=WhisperModel('dl/wsmall',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get("TH","8")))
nz=lambda w:re.sub(r"[^a-z0-9]",'',w.lower())
RUDE=re.compile(r'fuck|shit|bitch|cunt|dick|cock|pussy|nigg|fag|whore|slut|rape|tits|cum\b')
def grade(f):
    i,k,_=re.match(r'.*[\\/](\w+)-(orig|good|dog)-(\w+)\.wav',f).groups();L=S[i]['orig'] if k=='orig' else S[i][k]['lines']
    x,sr=load(f);m=x.mean(1);F=np.fft.rfft(m)[:int(len(m)*8000/sr)+1];n=int(len(m)*16000/sr);y=np.fft.irfft(F,n)*n/len(m)
    seg,_=M.transcribe(y.astype(np.float32),language='en',beam_size=5,word_timestamps=True,condition_on_previous_text=False,initial_prompt=None);W=[(nz(w.word),w.start,w.end) for s in seg for w in s.words if nz(w.word)]
    want=[(nz(w),li) for li,l in enumerate(L) for w in l.split() if nz(w)];a=[w for w,_ in want];b=[w[0] for w in W];hit=0;tm=[None]*len(a)
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if t=='equal':
            hit+=i2-i1
            for d in range(i2-i1):tm[i1+d]=W[j1+d][1:]
        elif t=='replace':
            for d in range(i2-i1):
                j=j1+min(j2-j1-1,d*(j2-j1)//(i2-i1));tm[i1+d]=W[j][1:]
                if difflib.SequenceMatcher(None,a[i1+d],b[j]).ratio()>.6:hit+=.7
    v=[li for (w,li),t in zip(want,tm) if t];lines=[round(sum(1 for (w,l),t in zip(want,tm) if l==q and t)/max(1,sum(l==q for _,l in want)),1) for q in range(4)]
    json.dump(dict(score=round(hit/len(a),2),words=[[w,l,t and round(float(t[0]),2),t and round(float(t[1]),2)] for (w,l),t in zip(want,tm)],heard=b,extra=len(b)-len(a),dur=len(m)/sr),open(f[:-4]+'.words.json','w'))
    rude=RUDE.search(' '.join(b)); print(('RUDE ' if rude else '')+f"{os.path.basename(f)[:-4]:22} {hit/len(a):.2f} lines {lines} first {W[0][1] if W else -1:.1f} last {W[-1][2] if W else -1:.1f}/{len(m)/sr:.0f} | {' '.join(b)[:170]}",flush=True)
    return 0 if rude else round(hit/len(a),2)-.04*max(0,len(b)-len(a)-3)
if __name__=='__main__':
    for f in sys.argv[1:]: grade(f)
