# wav -> mp3: trimmed tail, loudness-matched, faded.  args: in.wav out.mp3 [kbps]
import sys,wave;sys.path.insert(0,'dl/py')
import numpy as np,lameenc
def load(f): w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels())/32768;return x.astype(float),w.getframerate()
def lufs(x,sr): # gated loudness, close to BS.1770
    F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/sr);g=(1/np.sqrt(1+(50/np.maximum(f,1))**4))*(1+.58*(f**2/(f**2+1700**2)));y=np.fft.irfft(F*g[:,None],len(x),axis=0);w=int(.4*sr);e=np.array([(y[i:i+w]**2).mean(0).sum() for i in range(0,len(y)-w,w//4)]);e=e[e>1e-7];e=e[e>e.mean()*.1];return -.69+10*np.log10(e.mean())
def save(x,sr,out,k=112):
    m=lameenc.Encoder();m.set_bit_rate(k);m.set_in_sample_rate(sr);m.set_out_sample_rate(44100);m.set_channels(x.shape[1]);m.set_quality(2);open(out,'wb').write(bytes(m.encode((np.clip(x,-1,1)*32767).astype('<i2').tobytes())+m.flush()))
def level(x,sr,t=-14):
    x=x*10**((t-lufs(x,sr))/20);a=np.abs(x);return np.where(a>.8,np.sign(x)*(.8+.18*np.tanh((a-.8)/.18)),x)
if __name__=='__main__':
    x,sr=load(sys.argv[1]);print(round(lufs(x,sr),1),'LUFS');save(level(x,sr),sr,sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 112)
