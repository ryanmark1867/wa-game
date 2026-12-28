# The reel's soundtrack: narration, the game's voices, music and a few thumps.  -> wav/reel/mix.wav
import sys,wave;sys.path.insert(0,'tools/reel')
import numpy as np
from plan import plan,mp3,SAY
P=plan();SR=48000;N=int(P['total']*SR);out=np.zeros((N,2));rng=np.random.default_rng(3);talk=np.zeros(N)
def rms(x): m=np.abs(x).mean(1);v=m>m.max()*.08;return np.sqrt((x[v]**2).mean())
def put(x,t,g,voice=False):
    i=int(t*SR);x=x[:max(0,N-i)];out[i:i+len(x)]+=x*g
    if voice: talk[i:i+len(x)]=1
def bed(name,a,b,level,off=0,fin=.02,fout=.25):
    x=mp3(f'docs/snd/song/{name}.mp3')[int(off*SR):];n=int((b-a)*SR);assert len(x)>=n or name.startswith('loop'),(name,len(x)/SR,n/SR)
    while len(x)<n: x=np.concatenate([x,x])
    x=x[:n].copy();k=int(fin*SR);x[:k]*=np.linspace(0,1,k)[:,None];k=int(fout*SR);x[-k:]*=np.linspace(1,0,k)[:,None];return a,x*level/rms(x)
beds=[bed('loop-pop',0,P['play'],.072,.15),bed('loop-slow',P['play'],P['song'],.022,.15),bed('loop-polka',P['end'],P['total'],.075,.15,fout=.2)]
for k,t in P['vo']: x=mp3(f'wav/reel/{k}.wav');put(x,t,.15/rms(x),True)
for k,t,d in P['say']: x=mp3(f'docs/snd/say/{SAY[k]}.mp3');put(x,t,.14/rms(x),True)
k=int(.12*SR);duck=np.convolve(talk,np.ones(k)/k,'same');duck=1-.62*np.clip(duck,0,1)
for a,x in beds: i=int(a*SR);x=x[:N-i];out[i:i+len(x)]+=x*duck[i:i+len(x),None]
a,x=bed('luggage-good',P['song'],P['end']+.12,.15,fin=.005,fout=.14);i=int(a*SR);out[i:i+len(x)]+=x
def hit(t,g=.16):
    n=int(.16*SR);u=np.arange(n)/SR;y=np.sin(2*np.pi*(150*u-300*u*u))*np.exp(-u*26)+rng.normal(0,.3,n)*np.exp(-u*60);put(np.stack([y,y],1),max(0,t-.01),g)
for t in [0,P['title'],P['end']]: hit(t,.26)
for i in range(3): hit(P['parody']+i*.28,.12)
for _,t,_ in P['cast']: hit(t,.12)
n=int(.09*SR);u=np.arange(n)/SR;y=np.sin(2*np.pi*880*u)*np.exp(-u*45);put(np.stack([y,y],1),P['choice']+.38,.16)
out=np.tanh(out*1.1)/1.1;w=wave.open('wav/reel/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close();print('mix',round(N/SR,2),'s peak',round(np.abs(out).max(),2))
