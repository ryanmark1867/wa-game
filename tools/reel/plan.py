# The highlight reel's running order: what is seen and heard, and when. Shared by the picture (render.py) and the sound (mix.py).
import wave,os,subprocess,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();W='wav/reel'
def vo(k): w=wave.open(f'{W}/{k}.wav');return w.getnframes()/w.getframerate()
SAY={'p1':'prima-4m4lbe','s1':None,'p2':'prima-1x722cq'}
import json
L=json.load(open('wav/lines.json',encoding='utf8'));SAY['s1']=next(l['key'] for l in L if l['text'].startswith('If hats had a queen'))
TXT={k:next(l['text'] for l in L if l['key']==v) for k,v in SAY.items()}
def mp3(f,sr=48000):
    import numpy as np
    b=subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout;return np.frombuffer(b,'<f4').reshape(-1,2).astype(float)
CAST=['mama','ike','band','prima','hare','rapperz','memeo','harry','bernie','desmond','quentin','vjs','demento','prof','bro','kid','news']
def plan():
    P={'vo':[],'say':[]};t=.15
    P['vo'].append(('intro1',t));a=t+vo('intro1')+.1;P['vo'].append(('intro2',a));b=a+vo('intro2')+.08;P['vo'].append(('intro3',b));P['parody']=a;P['title']=b
    t=b+vo('intro3')+.32;P['intro']=t;P['cast']=[]
    for k in CAST: d=vo('n-'+k)+.08;P['cast'].append((k,t,d));P['vo'].append(('n-'+k,t+.05));t+=d
    t+=.1;P['cast'][-1]=(*P['cast'][-1][:2],P['cast'][-1][2]+.1);P['play']=t
    dur={k:len(mp3(f'docs/snd/say/{v}.mp3'))/48000 for k,v in SAY.items()}
    t+=.1;P['say'].append(('p1',t,dur['p1']));t+=dur['p1']+.05;P['choice']=t;t+=.64;P['say'].append(('s1',t,dur['s1']));t+=dur['s1']+.05;P['say'].append(('p2',t,dur['p2']));t+=dur['p2']+.1
    P['song']=t;P['video']=t+3.55;P['end']=t+11.3;t=P['end']+.1;P['vo'].append(('end1',t));P['tag']=t+vo('end1')+.18;P['vo'].append(('end2',P['tag']));P['total']=P['tag']+vo('end2')+.22;P['txt']=TXT;return P
if __name__=='__main__':
    P=plan();print({k:(round(v,2) if isinstance(v,float) else v) for k,v in P.items() if k in('parody','title','intro','play','choice','song','video','end','tag','total')});print(P['say'],TXT)
