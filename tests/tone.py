import wave,numpy as np,glob,os,itertools
F={}
for f in sorted(glob.glob('wav/mix/*-inst.wav')):
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)/32768; X=np.abs(np.fft.rfft(x))**2; q=np.fft.rfftfreq(len(x),1/32000); E=np.array([X[(q>=a)&(q<b)].sum() for a,b in zip([30,120,400,1500,5000],[120,400,1500,5000,16000])]); F[os.path.basename(f)[:-9]]=10*np.log10(E/sum(E))
print('dB share: sub low mid pres air'); [print(k.ljust(12),*[f'{v:5.0f}' for v in e]) for k,e in F.items()]
