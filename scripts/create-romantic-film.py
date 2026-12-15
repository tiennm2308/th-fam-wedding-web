"""Render a 40-second real-motion romantic reference film from licensed footage.
Input: outputs/romantic-work/raw/01.mp4 through 06.mp4 and shot metadata.
Output: public/media/prewedding/romantic-sample-40s.mp4 and poster/chapter stills.
Original pentatonic instrumental score: no third-party music or borrowed melody.
Requirements: ffmpeg, Pillow, numpy. Execute from any directory.
"""
from pathlib import Path
import os, sys, shutil, subprocess, wave, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1];WORK=ROOT/'outputs/romantic-work';WORK.mkdir(parents=True,exist_ok=True)
OUT=ROOT/'public/media/prewedding';OUT.mkdir(parents=True,exist_ok=True)
CACHE=ROOT/'.sites-runtime/video-tools'
if CACHE.exists():sys.path.insert(0,str(CACHE))
FF=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not FF:
 import imageio_ffmpeg
 FF=imageio_ffmpeg.get_ffmpeg_exe()
W,H,FPS,DURATION=1920,1080,24,40
FONT_DIR=Path('/System/Library/Fonts/Supplemental')
SERIF=os.environ.get('WEDDING_SERIF',str(FONT_DIR/'Times New Roman.ttf'))
SANS=os.environ.get('WEDDING_SANS',str(FONT_DIR/'Arial.ttf'))
def run(args):subprocess.run([FF,'-hide_banner','-loglevel','error','-y',*args],check=True)
def center(draw,text,y,size,color=(250,240,220,255),serif=True):
 f=ImageFont.truetype(SERIF if serif else SANS,size);box=draw.textbbox((0,0),text,font=f);x=(W-box[2]+box[0])/2
 draw.text((x,y),text,font=f,fill=color,stroke_width=1,stroke_fill=(20,20,20,110))
def overlay(name,lines,shade=False):
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 if shade:
  d.rectangle((0,132,W,948),fill=(12,16,16,90))
 for text,y,size,serif in lines:center(d,text,y,size,serif=serif)
 im.save(WORK/name)
overlay('title.png', [('BÌNH YÊN LÀ CÓ NHAU',638,23,False),('Nguyễn Minh Tiến',690,58,True),('&',756,34,True),('Trần Thị Ngọc Hân',798,58,True)],True)
overlay('end.png',[('MỘT ĐỜI, MỘT NGƯỜI',340,26,False),('Tiến & Hân',415,90,True),('Our next chapter, together.',535,32,True)],True)
overlay('label.png',[('PHIM MẪU · TƯ LIỆU MINH HỌA',1016,21,False)])
for key,title,subtitle in [('casual','NHỮNG NGÀY CÓ NHAU','01 / EVERYDAY LOVE'),('beach','HẸN NHAU DƯỚI HOÀNG HÔN','02 / BY THE SEA'),('wedding','MÌNH CHỌN MỘT ĐỜI','03 / FOREVER BEGINS')]:
 overlay(key+'.png',[(subtitle,180,20,False),(title,218,40,True)])
# A gentle original D-major-pentatonic theme, inspired by a Vietnamese lyrical mood.
SR=44100;N=DURATION*SR;mix=np.zeros((N,2),np.float64)
def note(midi,start,length,amp,kind='pluck',pan=0):
 n=min(int(length*SR),N-int(start*SR))
 if n<=0:return
 t=np.arange(n)/SR;f=440*2**((midi-69)/12)
 if kind=='pad':
  sound=np.sin(2*np.pi*f*t)+.16*np.sin(2*np.pi*2*f*t)
  env=np.minimum(t/1.0,1)*np.minimum((length-t)/1.1,1)
 else:
  sound=sum((1/h**2.1)*np.sin(2*np.pi*f*h*t)*np.exp(-t*(.55+h*.22)) for h in range(1,6))
  env=np.minimum(t/.035,1)*np.minimum((length-t)/.35,1)
 tone=sound*np.clip(env,0,1)*amp;start=int(start*SR)
 mix[start:start+n,0]+=tone*(1-.3*pan);mix[start:start+n,1]+=tone*(1+.3*pan)
chords=[[50,57,62],[47,54,59],[43,50,55],[45,52,57],[50,57,62],[47,54,59],[43,50,55],[50,57,62]]
melodies=[[74,76,78,81,78],[78,76,74,71,74],[74,78,81,83,81],[78,76,74,76,78],[81,83,81,78,76],[78,81,78,76,74],[74,76,78,81,78],[76,74,71,74,74]]
for bar,chord in enumerate(chords):
 start=bar*5
 for m in chord:note(m,start,6.4,.028,'pad',-.2)
 for j in range(6):note(chord[1+j%2]+12,start+.3+j*.72,2.8,.055,'pluck',(-1 if j%2 else 1)*.5)
 for j,m in enumerate(melodies[bar]):note(m,start+.6+j*.83,2.4,.063,'pluck',.15)
for delay,amount in [(.21,.11),(.41,.08),(.73,.05)]:
 shift=int(delay*SR);mix[shift:]+=mix[:-shift,::-1]*amount
mix[:2*SR]*=np.linspace(0,1,2*SR)[:,None];mix[-3*SR:]*=np.linspace(1,0,3*SR)[:,None]
mix*=.54/max(.54,np.abs(mix).max())
with wave.open(str(WORK/'score.wav'),'wb')as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
# Optional shot metadata: source_in seconds and crop_anchor (0..1).
metadata=json.loads((WORK/'shots.json').read_text()) if (WORK/'shots.json').exists() else json.loads((OUT/'romantic-sources.json').read_text())['render_settings']
for i in range(6):
 if os.environ.get('REUSE_SHOTS')=='1' and (WORK/f'shot-{i}.mp4').exists():continue
 raw=WORK/f'raw/{i+1:02}.mp4';meta=metadata[i];start=meta.get('source_in',0);speed=meta.get('speed',1);anchor=meta.get('crop_anchor',.5)
 vf=f"setpts=(PTS-STARTPTS)/{speed},scale=1920:816:force_original_aspect_ratio=increase,crop=1920:816:(iw-ow)*{anchor}:(ih-oh)*{meta.get('crop_y',.5)},fps=24,setsar=1,eq=saturation=.95:contrast=1.025:brightness={meta.get('brightness',0)}:gamma={meta.get('gamma',1)},colorbalance=rs=.025:bs=-.015,vignette=PI/6,pad=1920:1080:0:132:color=0x11110f,format=yuv420p"
 run(['-ss',str(start),'-i',str(raw),'-vf',vf,'-t','7.5','-c:v','libx264','-preset','fast','-crf','20','-an',str(WORK/f'shot-{i}.mp4')]);print(f'Rendered moving shot {i+1}/6',flush=True)
args=[]
for i in range(6):args+=['-i',str(WORK/f'shot-{i}.mp4')]
for name in ['title','end','label','casual','beach','wedding']:args+=['-loop','1','-i',str(WORK/(name+'.png'))]
args+=['-i',str(WORK/'score.wav')]
f=[]
for i in range(6):f.append(f'[{i}:v]settb=AVTB,setpts=PTS-STARTPTS[v{i}]')
prev='v0'
for i in range(1,6):
 nxt=f'x{i}';f.append(f'[{prev}][v{i}]xfade=transition=fade:duration=1:offset={i*6.5}[{nxt}]');prev=nxt
f+=[f'[{prev}]fade=t=in:st=0:d=1.2,fade=t=out:st=38:d=2[base]']
for index,name,start,end in [(6,'title',1,5.5),(7,'end',34.2,38),(9,'casual',7.4,11),(10,'beach',13.6,17.3),(11,'wedding',26.6,30.3)]:
 f.append(f'[{index}:v]format=rgba,fade=t=in:st={start}:d=0.8:alpha=1,fade=t=out:st={end}:d=0.8:alpha=1[{name}]')
prev='base'
for i,name in enumerate(['title','end','casual','beach','wedding']):
 f.append(f'[{prev}][{name}]overlay=0:0:format=auto[o{i}]');prev=f'o{i}'
f+=[f'[{prev}][8:v]overlay=0:0:format=auto,format=yuv420p[final]']
run([*args,'-filter_complex_threads','2','-filter_complex',';'.join(f),'-map','[final]','-map','12:a','-t','40','-r','24','-c:v','libx264','-preset','medium','-crf','21','-maxrate','3200k','-bufsize','6400k','-c:a','aac','-b:a','160k','-movflags','+faststart',str(OUT/'romantic-sample-40s.mp4')])
for name,time in [('romantic-poster.jpg',22.0),('romantic-chapter-01.jpg',8.8),('romantic-chapter-02.jpg',15.2),('romantic-chapter-03.jpg',28.2)]:run(['-ss',str(time),'-i',str(OUT/'romantic-sample-40s.mp4'),'-frames:v','1','-q:v','2',str(OUT/name)])
for t in [3.2,9,15,22,28,35]:run(['-ss',str(t),'-i',str(OUT/'romantic-sample-40s.mp4'),'-frames:v','1','-q:v','3',str(WORK/f'check-{t}.jpg')])
print('FINAL SIZE MB',round((OUT/'romantic-sample-40s.mp4').stat().st_size/1e6,2),flush=True)
