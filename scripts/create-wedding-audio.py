"""Original instrumental waltz and menu chime; no third-party recordings."""
import numpy as np, wave, pathlib, subprocess, sys
SR=32000; beat=60/84; bars=32; duration=bars*3*beat; out=pathlib.Path('public/media/audio');out.mkdir(exist_ok=True,parents=True)
mix=np.zeros((int((duration+3)*SR),2),dtype=np.float64)
def note(midi,start,length,volume=.14,pan=0):
 f=440*2**((midi-69)/12);t=np.arange(int(length*SR))/SR
 tone=sum((1/(h*h))*np.sin(2*np.pi*f*h*t)*np.exp(-t*(.65+h*.18)) for h in range(1,5))
 envelope=np.minimum(t/.015,1)*np.minimum((length-t)/.12,1);tone*=envelope*volume
 offset=int(start*SR);n=min(len(tone),len(mix)-offset)
 if n>0:mix[offset:offset+n,0]+=tone[:n]*(1-pan*.35);mix[offset:offset+n,1]+=tone[:n]*(1+pan*.35)
chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]]
motifs=[[74,78,76,74],[71,74,78,76],[74,71,69,67],[69,73,76,73]]
for bar in range(bars):
 start=bar*3*beat;c=chords[(bar//2)%4];m=motifs[(bar//2)%4]
 note(c[0],start,2.8*beat,.12,-.2)
 for j in range(6):note(c[1+j%3],start+j*.5*beat,1.7*beat,.07,(-1 if j%2 else 1)*.5)
 for j in range(3):note(m[(j+bar%2)%4],start+j*beat,1.8*beat,.085,.15)
# Soft stereo echo, then fade at the loop boundary.
for delay,amount in [(.19,.12),(.37,.08),(.61,.05)]:
 shift=int(delay*SR);mix[shift:]+=mix[:-shift,::-1]*amount
mix=mix[:int(duration*SR)];fade=int(1.5*SR);mix[:fade]*=np.linspace(0,1,fade)[:,None];mix[-fade:]*=np.linspace(1,0,fade)[:,None]
mix*=.7/max(.7,np.max(np.abs(mix)))
def wav(path,data):
 with wave.open(str(path),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())
wav('/private/tmp/wedding-waltz.wav',mix)
mix=np.zeros((int(1.2*SR),2));note(86,0,.9,.15,-.3);note(90,.1,.9,.10,.3);note(93,.2,.9,.07,0);wav('/private/tmp/wedding-menu.wav',mix)
ff='/private/tmp/wedding-video-tools/imageio_ffmpeg/binaries/ffmpeg-macos-x86_64-v9.0.2'
for source,target in [('wedding-waltz','wedding-waltz'),('wedding-menu','menu-chime')]:
 subprocess.run([ff,'-y','-loglevel','error','-i','/private/tmp/'+source+'.wav','-codec:a','libmp3lame','-b:a','128k',str(out/(target+'.mp3'))],check=True)
print(f'Created original waltz {duration:.2f}s and menu chime 1.20s')
