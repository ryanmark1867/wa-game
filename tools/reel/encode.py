# Frames + sound -> docs/weird-sal-highlights.mp4
import sys,subprocess;sys.path.insert(0,'tools/reel')
from plan import FF
subprocess.run([FF,'-y','-v','error','-framerate','30','-i','wav/reel/frames/%05d.jpg','-i','wav/reel/mix.wav','-vf','scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-af','loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000','-c:v','libx264','-preset','medium','-crf','19','-c:a','aac','-b:a','192k','-movflags','+faststart','docs/weird-sal-highlights.mp4'],check=True)
