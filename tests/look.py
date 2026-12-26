# Picture of a recording: spectrogram (top 8 kHz, log-ish mel) + loudness.  args: in.wav out.png [t0 t1]
import sys,struct,zlib;sys.path.insert(0,'tools')
from mp3 import *
x,sr=load(sys.argv[1]);m=x.mean(1)
if len(sys.argv)>4:m=m[int(float(sys.argv[3])*sr):int(float(sys.argv[4])*sr)]
N=2048;W=1400;hop=max(1,(len(m)-N)//W);w=np.hanning(N);S=np.stack([np.abs(np.fft.rfft(m[i*hop:i*hop+N]*w)) for i in range(W)],1)
H=420;mel=lambda f:2595*np.log10(1+f/700);e=700*(10**(np.linspace(mel(60),mel(10000),H+1)/2595)-1);b=np.clip((e*N/sr),1,N//2-1)
P=np.stack([S[int(b[k]):max(int(b[k])+1,int(b[k+1]))].mean(0) for k in range(H)])[::-1];d=20*np.log10(P+1e-5);d=np.clip((d-d.max()+70)/70,0,1)
I=np.stack([np.clip(d*2-.6,0,1),np.clip(d*1.8-.9,0,1)+d*.15,np.clip(np.sin(d*3.1)*.9,0,1)],2);I=(np.clip(I,0,1)*255).astype(np.uint8);sec=len(m)/sr
for s in range(int(sec)+1):
    c=min(W-1,int(s/sec*W));I[-10:,c]=255
def ch(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
open(sys.argv[2],'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in I)))+ch(b'IEND',b''))
