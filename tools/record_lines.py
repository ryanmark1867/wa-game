# Record every line of dialogue with Kokoro.  Run tools/lines.js first.  args: read [part of] | finish [keys]
#   read  : text -> wav/say/<key>.wav (slow, skips what exists)      finish : trim, character, level -> docs/snd/say/<key>.mp3 + index
import sys,os,re,json,wave,time; sys.path.insert(0,'dl/py')
import numpy as np
# voice (or blend), accent, speed, pitch shift in semitones when finishing, extra
CAST=dict(sal=('am_puck','en-us',1.08,1.2),mama=('af_kore+af_sarah','en-us',.95,-1.8),prima=('bf_isabella','en-gb',1.0,.6),hare=('am_fenrir','en-us',1.08,-.8),rapperz=('am_eric','en-us',1.08,-.6),
 memeo=('am_adam','en-us',.92,0,'robot'),harry=('bm_george','en-gb',.88,-.6),desmond=('bm_lewis','en-gb-scotland',1.05,-.8),band=('am_liam','en-us',1.0,0),ike=('am_onyx','en-us',1.22,.4,'loud'),bro=('am_michael+am_onyx','en-us',.86,-1.0),
 kid=('am_liam+am_puck','en-us',.92,-1.2),pop=('am_puck+am_fenrir','en-us',1.08,2.0),fresh=('am_echo','en-us',1.1,1.4),quentin=('am_fenrir+am_echo','en-us',1.16,.8),bernie=('bm_fable','en-gb',1.05,.8),demento=('am_michael','en-us',.98,-.4),
 prof=('bm_daniel','en-gb',.92,.8),chet=('am_adam+am_michael','en-us',1.08,-1.0),barb=('af_nova','en-us',1.08,0),extra=('af_river','en-us',1.0,0))
SECOND={'rapperz':('am_echo','en-us',1.08,-1.4)} # the other Rapper
L=json.load(open('wav/lines.json',encoding='utf8'))
def cast(l):
    c=CAST[l['who']]
    if l['who']=='rapperz' and ('Rapper Two' in l['text'] or sum(map(ord,l['text']))%2 and 'Rapper One' not in l['text']): c=SECOND['rapperz']
    return c
KEEP={'MTV','TV','NASA','DMV','VCR','II','I','A'}
ONES='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TENS='twenty thirty forty fifty sixty seventy eighty ninety'.split()
def year(m): # 1964 -> nineteen sixty-four (left as digits, it is read "nineteen hundred and sixty-four")
    n=int(m[1]); return 'nineteen '+('hundred' if n==0 else 'oh '+ONES[n-1] if n<10 else ONES[n-1] if n<20 else TENS[n//10-2]+('-'+ONES[n%10-1] if n%10 else ''))
def clean(t):
    t=re.sub(r'(?<![$\d,])\b19(\d\d)\b(?!,\d)',year,t)
    t=re.sub(r'\*[^*]*\*','',t); t=re.sub(r'\bK R\b','Kay Are',t); t=re.sub(r'\$(\d+)K',r'\1 thousand dollars',t)
    t=re.sub(r"\b[A-Z][A-Z']+\b",lambda m:m[0] if m[0] in KEEP else m[0].lower(),t); t=re.sub(r'\bmtv\b','MTV',t); t=re.sub(r"(^|[.!?]\s+)([a-z])",lambda m:m[1]+m[2].upper(),t.strip())
    t=t.replace('Producerberg','Producer-berg').replace('Meme-O','Meem Oh').replace('Meme-o','Meem Oh').replace('Rapperz','Rappers').replace('rapperz','rappers').replace('?.','?'); return re.sub(r'\s+',' ',t).strip() or '...'
def wr(f,x,sr):
    w=wave.open(f,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768,w.getframerate()
if sys.argv[1]=='read':
    import onnxruntime as ort; from kokoro_onnx import Kokoro
    k,n=(int(a) for a in (sys.argv[2:4] or (0,1))); o=ort.SessionOptions(); o.intra_op_num_threads=int(os.environ.get('THREADS',3)); K=Kokoro.from_session(ort.InferenceSession('dl/kokoro/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),'dl/kokoro/voices-v1.0.bin'); os.makedirs('wav/say',exist_ok=True); t=time.time(); c=0
    for l in L[k::n]:
        f=f"wav/say/{l['key']}.wav"
        if os.path.exists(f): continue
        v,lang,sp,*_=cast(l); st=np.mean([K.get_voice_style(x) for x in v.split('+')],0); x,sr=K.create(clean(l['text']),voice=st,speed=sp,lang=lang); wr(f,x,sr); c+=1
    print('read',c,'lines in',round(time.time()-t),'s')
else:
    import lameenc; out='docs/snd/say'; os.makedirs(out,exist_ok=True); keys={l['key'] for l in L}; tot=0; odd=[]
    for f in os.listdir(out):
        if f[:-4] not in keys: os.remove(f'{out}/{f}')
    for l in L:
        if sys.argv[2:] and l['key'] not in sys.argv[2:]: continue # finish <key> <key>... does only those
        x,sr=rd(f"wav/say/{l['key']}.wav"); c=cast(l); r=2**(c[3]/12); 
        if r!=1: x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
        e=np.convolve(np.abs(x),np.ones(240)/240,'same'); on=np.where(e>.012)[0]
        if len(on)<sr*.15: odd.append((l['key'],'silent')); continue
        x=x[max(0,on[0]-600):on[-1]+2400].copy()
        if 'robot' in c: # five men, one mind: the same line three times, a hair apart
            d=lambda k,p:np.interp(np.arange(len(x))*p-k,np.arange(len(x)),x,left=0,right=0); x=x*.7+d(260,1.006)*.45+d(430,.994)*.45
        F=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/sr); G=1/(1+(75/np.maximum(q,1))**4); G*=1+.25*np.exp(-((np.log2(np.maximum(q,1)/3200))/.8)**2); x=np.fft.irfft(F*G,len(x))
        g=np.sqrt(np.convolve(x*x,np.ones(2400)/2400,'same')); x*=np.power(np.maximum(g,.02)/.09,-.35)
        v=np.abs(x)>.02; x*=(.125 if 'loud' in c else .11)/np.sqrt((x[v]**2).mean()); x=np.tanh(x*1.1)/1.1; x[:120]*=np.linspace(0,1,120); x[-1200:]*=np.linspace(1,0,1200)
        if os.environ.get('CHECK'): os.makedirs('wav/done',exist_ok=True); wr(f"wav/done/{l['key']}.wav",x,sr)
        rate=len(clean(l['text']))/(len(x)/sr)
        if not 6<rate<27: odd.append((l['key'],l['text'][:40],round(rate,1)))
        m=lameenc.Encoder(); m.set_bit_rate(48); m.set_in_sample_rate(sr); m.set_channels(1); m.set_quality(2); b=bytes(m.encode((x*32767).astype('<i2').tobytes())+m.flush()); open(f"{out}/{l['key']}.mp3",'wb').write(b); tot+=len(b)
    json.dump(sorted(l['key'] for l in L),open('docs/snd/say.json','w'),separators=(',',':')); print(len(L),'lines',round(tot/1e6,2),'MB; check pace:',odd)
