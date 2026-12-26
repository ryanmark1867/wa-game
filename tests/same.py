# Do two recordings share a tune and a beat? chroma similarity (1 = same harmony at each moment; compared with a time-shifted control) and beat alignment.  args: a.wav b.wav...
import sys;sys.path.insert(0,'tools')
from mp3 import *
def an(f):
    x,sr=load(f);m=x.mean(1);N=8192;h=sr//10;w=np.hanning(N);fr=np.fft.rfftfreq(N,1/sr);ok=(fr>110)&(fr<1800);pc=(np.round(12*np.log2(np.maximum(fr,1)/440))%12).astype(int);C=[]
    for i in range(0,len(m)-N,h):
        s=np.abs(np.fft.rfft(m[i:i+N]*w))*ok;c=np.bincount(pc,s**.7,12);C.append((c-c.mean())/(c.std()+1e-9))
    n=len(m)//480;e=np.array([np.abs(np.diff(m[i*480:i*480+480])).sum() for i in range(n)]);o=np.maximum(0,np.diff(np.log(e+.1)));return np.array(C),o-o.mean()
A,oa=an(sys.argv[1])
for f in sys.argv[2:]:
    B,ob=an(f);n=min(len(A),len(B));s=lambda k:(A[:n-k]*B[k:n]).mean();m=min(len(oa),len(ob));x=[(np.corrcoef(oa[60:m-60],ob[60+k:m-60+k])[0,1],k*10) for k in range(-50,51)];print(f, 'harmony',round(s(0),2),'control',round(np.mean([s(k) for k in (13,17,23,29)]),2),'| beat corr %.2f at %d ms'%max(x))
