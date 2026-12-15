"""Render an original 40-second wedding mood film from existing stock assets.
Requires Python with Pillow/numpy and ffmpeg (PATH, FFMPEG env, or imageio_ffmpeg).
No external recordings: the soft piano/string-like score is synthesized here.
"""
from pathlib import Path
import os, sys, shutil, subprocess, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
CACHE=ROOT/'.sites-runtime/video-tools'
if CACHE.exists():sys.path.insert(0,str(CACHE))
FF=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not FF:
 import imageio_ffmpeg
 FF=imageio_ffmpeg.get_ffmpeg_exe()
OUT=ROOT/'public/media/prewedding';OUT.mkdir(parents=True,exist_ok=True)
WORK=ROOT/'outputs/cinematic-work';WORK.mkdir(parents=True,exist_ok=True)
W,H,FPS=1920,1080,24
DURATION=40
FONT_DIR=Path('/System/Library/Fonts/Supplemental')
SERIF=os.environ.get('WEDDING_SERIF',str(FONT_DIR/'Times New Roman.ttf'))
SANS=os.environ.get('WEDDING_SANS',str(FONT_DIR/'Arial.ttf'))
def run(args):subprocess.run([FF,'-hide_banner','-loglevel','error','-y',*args],check=True)
def font(size,serif=True):return ImageFont.truetype(SERIF if serif else SANS,size)
def center(draw,text,y,size,color=(249,237,213,255),serif=True):
 f=font(size,serif);box=draw.textbbox((0,0),text,font=f);x=(W-(box[2]-box[0]))/2
 draw.text((x,y),text,font=f,fill=color,stroke_width=1 if serif else 0,stroke_fill=(35,28,23,90))
def title(name,lines):
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 for text,y,size,serif in lines:center(d,text,y,size,serif=serif)
 d.line((780,545,1140,545),fill=(213,181,132,210),width=2)
 im.save(WORK/name)
title('title.png',[('A CINEMATIC WEDDING STORY',218,24,False),('Nguyễn Minh Tiến',290,74,True),('&',370,46,True),('Trần Thị Ngọc Hân',425,74,True)])
title('end.png',[('MỘT ĐỜI, MỘT NGƯỜI',215,26,False),('Minh Tiến & Ngọc Hân',325,80,True),('Our next chapter, together.',435,34,True)])
caption=Image.new('RGBA',(W,H));d=ImageDraw.Draw(caption)
center(d,'PHIM MẪU · HÌNH ẢNH MINH HỌA',1013,21,(179,165,145,255),False)
caption.save(WORK/'sample-label.png')
# Gentle, original score; the attack is smooth and free of click transients.
SR=44100;N=int(DURATION*SR);mix=np.zeros((N,2),np.float64)
def tone(midi,start,length,amp,kind='piano',pan=0):
 n=min(int(length*SR),N-int(start*SR))
 if n<=0:return
 t=np.arange(n)/SR;f=440*2**((midi-69)/12)
 if kind=='pad':
  sound=(np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*f*2*t)+.12*np.sin(2*np.pi*f*3*t))
  env=np.minimum(t/1.0,1)*np.minimum((length-t)/1.4,1)
 else:
  sound=sum((1/h**2)*np.sin(2*np.pi*f*h*t)*np.exp(-t*(.7+h*.2)) for h in range(1,5))
  env=np.minimum(t/.025,1)*np.minimum((length-t)/.3,1)
 signal=sound*np.clip(env,0,1)*amp;pos=int(start*SR)
 mix[pos:pos+n,0]+=signal*(1-pan*.25);mix[pos:pos+n,1]+=signal*(1+pan*.25)
chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61],[50,57,62,66],[47,54,59,62],[43,50,55,59],[50,57,62,66]]
for i,c in enumerate(chords):
 start=i*5
 for note in c[:3]:tone(note,start,6.4,.035,'pad',-.25)
 for j in range(8):tone(c[1+j%3]+(12 if j in [3,7] else 0),start+.45+j*.56,2.8,.072,'piano',(-1 if j%2 else 1)*.35)
 if i>=2:
  for j,note in enumerate([c[2]+12,c[3]+12,c[2]+12]):tone(note,start+.7+j*1.3,3.2,.065,'piano',.2)
for delay,amount in [(.23,.13),(.47,.09),(.79,.06),(.99,.03)]:
 shift=int(delay*SR);mix[shift:]+=mix[:-shift,::-1]*amount
mix[:2*SR]*=np.linspace(0,1,2*SR)[:,None];mix[-3*SR:]*=np.linspace(1,0,3*SR)[:,None]
mix*=.58/max(.58,np.max(np.abs(mix)))
with wave.open(str(WORK/'score.wav'),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
shots=[(6,'bottom'),(1,'center'),(7,'center'),(5,'top'),(4,'bottom'),(6,'bottom')]
# Supersample prior to zoompan to avoid small integer crop jitter.
for i,(index,anchor) in enumerate(shots):
 target=WORK/f'shot-{i}.mp4'
 y={'bottom':'ih-oh','center':'(ih-oh)/2','top':'0'}[anchor]
 z='1.08-0.07*on/179' if i%2 else '1.01+0.07*on/179'
 vf=f"scale=2560:1632:force_original_aspect_ratio=increase,crop=2560:1088:(iw-ow)/2:{y},zoompan=z='{z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=180:s=1920x816:fps=24,setsar=1,eq=saturation=0.82:contrast=1.04:brightness=-0.015,colorbalance=rs=.025:bs=-.025:rh=.02:bh=-.02,vignette=PI/5,pad=1920:1080:0:132:color=0x10100f,format=yuv420p"
 run(['-i',str(ROOT/f'public/media/gallery/sample-{index:02}.jpg'),'-vf',vf,'-t','7.5','-c:v','libx264','-preset','fast','-crf','19','-an',str(target)])
 print(f'Rendered shot {i+1}/6',flush=True)
args=[]
for i in range(6):args+=['-i',str(WORK/f'shot-{i}.mp4')]
args+=['-loop','1','-i',str(WORK/'title.png'),'-loop','1','-i',str(WORK/'end.png'),'-loop','1','-i',str(WORK/'sample-label.png'),'-i',str(WORK/'score.wav')]
filters=[]
for i in range(6):filters.append(f'[{i}:v]settb=AVTB,setpts=PTS-STARTPTS[v{i}]')
prev='v0'
for i in range(1,6):
 nxt=f'x{i}';filters.append(f'[{prev}][v{i}]xfade=transition=fade:duration=1:offset={i*6.5}[{nxt}]');prev=nxt
filters += [f'[{prev}]fade=t=in:st=0:d=1.5,fade=t=out:st=38.2:d=1.8[base]',
 '[6:v]format=rgba,fade=t=in:st=1:d=1:alpha=1,fade=t=out:st=5.5:d=1:alpha=1[title]',
 '[7:v]format=rgba,fade=t=in:st=33.8:d=1.2:alpha=1,fade=t=out:st=38.3:d=1.7:alpha=1[end]',
 '[base][title]overlay=0:0:format=auto[a]','[a][end]overlay=0:0:format=auto[b]',
 '[b][8:v]overlay=0:0:format=auto,format=yuv420p[final]']
run([*args,'-filter_complex_threads','2','-filter_complex',';'.join(filters),'-map','[final]','-map','9:a','-t','40','-r','24','-c:v','libx264','-preset','medium','-crf','20','-maxrate','3500k','-bufsize','7000k','-c:a','aac','-b:a','160k','-movflags','+faststart',str(OUT/'cinematic-sample-40s.mp4')])
run(['-ss','3.2','-i',str(OUT/'cinematic-sample-40s.mp4'),'-frames:v','1','-q:v','2',str(OUT/'cinematic-poster.jpg')])
for second in [3.2,10,20,29,36]:run(['-ss',str(second),'-i',str(OUT/'cinematic-sample-40s.mp4'),'-frames:v','1','-q:v','3',str(WORK/f'check-{second}.jpg')])
print(f'Created {OUT / "cinematic-sample-40s.mp4"}: {(OUT/"cinematic-sample-40s.mp4").stat().st_size/1e6:.2f} MB')
