import sys,os,wave,time;sys.path.insert(0,'dl/py')
import numpy as np,onnxruntime as ort
from kokoro_onnx import Kokoro
o=ort.SessionOptions();o.intra_op_num_threads=8;import glob
K=Kokoro.from_session(ort.InferenceSession('dl/kokoro/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),glob.glob('dl/kokoro/voices*')[0])
out=sys.argv[1];st=np.mean([K.get_voice_style(x) for x in ('am_fenrir','am_michael')],0)
L=[('intro1',"It's nineteen eighty-three.",.95),('intro2',"You make parody versions of the hits, to become:",1.08),('intro3',"Weird Sal!",.95),('end1',"Weird Sal.",.95),('end2',"Because imitation really is the sincerest form of flattery.",1.05)]
N=dict(sal='Weird Sal!',mama='Mama Sal!',prima='Prima Donna!',hare='Hare Metal!',rapperz='Two Rappers!',memeo='Meme Oh!',harry='Harry Liverpool!',ike='Ike Producer-berg!',desmond='Desmond Barrister!',bernie='Bernie Tin-pan!',band='The Band!',quentin='Quentin Arteest!',vjs='Pop and Fresh!',demento='Doctor Demento!',prof='Professor Joke Song!',bro='Doctor Bro!',kid='Kid Roll!',news='Chet Hairline, and Barb Shoulderpad!')
L+=[('n-'+k,v,dict(news=1.12,ike=1.12,memeo=1.1).get(k,1.22)) for k,v in N.items()]
for k,t,s in L:
    x,sr=K.create(t,voice=st,speed=s,lang='en-us');on=np.where(np.abs(x)>.012)[0];x=x[max(0,on[0]-240):on[-1]+1200]
    x=x*.13/np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*1.2)/1.2
    w=wave.open(f'{out}/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print(k,round(len(x)/sr,2),end=' | ')
