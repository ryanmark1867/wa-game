# Draws the reel, one JPEG per frame.  args: scene [from to] (files are read straight from docs/)
import sys,os,json,time;sys.path.insert(0,'tools/reel')
from plan import plan
from playwright.sync_api import sync_playwright
P=plan();FPS=30;OUT=os.environ.get('OUT','wav/reel/frames');os.makedirs(OUT,exist_ok=True)
N=round(P['total']*FPS);F=lambda t:round(t*FPS)
span=dict(intro=(0,F(P['cast'][0][1])),cast=(F(P['cast'][0][1]),F(P['play'])),play=(F(P['play']),F(P['video'])),video=(F(P['video']),F(P['end'])),end=(F(P['end']),N))
scene=sys.argv[1];a,b=span[scene];only=[F(float(x)) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
k,n=(int(x) for x in os.environ.get('PART','0/1').split('/'));lo,hi=a+(b-a)*k//n,a+(b-a)*(k+1)//n
D=json.load(open('docs/snd/songs.json'))['luggage-good'];t0=time.time()
with sync_playwright() as p:
    br=p.chromium.launch(channel='msedge',args=['--force-color-profile=srgb']);pg=br.new_page(viewport={'width':960,'height':540},device_scale_factor=2)
    err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/*goatcounter*',lambda r:r.abort());pg.route('**/gc.zgo.at/**',lambda r:r.abort())
    pg.route('http://reel.localhost/**',lambda r:r.fulfill(path='docs/'+(r.request.url.split('/',3)[3].split('?')[0] or 'index.html')))
    pg.clock.install(time=0);pg.goto('http://reel.localhost/');pg.evaluate("Promise.all(['400 40px \"Bowlby One\"','400 20px Rubik','500 20px Rubik','700 20px Rubik'].map(f=>document.fonts.load(f)))")
    pg.clock.pause_at(60_000);pg.evaluate('async([P,D])=>{window.PLAN=P;window.SONGDATA=D;Math.random=(s=>()=>(s=s*16807%2147483647)/2147483647)(7);await Art.place("dressing","cartoon",STARS.prima.tint);await Art.place("subway","cartoon")}',[P,D]);pg.add_script_tag(path='tools/reel/reel.js')
    # a little early, so the first frame of the scene lands exactly on it
    pg.evaluate('([s,t])=>reel.load(s,t)',[scene,a/FPS]);ms=0;end=max(only)+1 if only else hi
    for i in range(a,end):
        want=round((i-a)*1000/FPS)
        if want>ms: pg.clock.run_for(want-ms);ms=want
        pg.evaluate('reel.step()');
        if i==a: pg.evaluate('new Promise(r=>{const c=new MessageChannel();let n=0;c.port1.onmessage=()=>++n>50?r():c.port2.postMessage(0);c.port2.postMessage(0)})')
        pg.evaluate('reel.settle()')
        if (i in only) if only else lo<=i<hi: pg.screenshot(path=f'{OUT}/{i:05d}.jpg',type='jpeg',quality=94)
    br.close()
print(scene,a,b,'frames',round(time.time()-t0),'s','errors:',err[:3])
