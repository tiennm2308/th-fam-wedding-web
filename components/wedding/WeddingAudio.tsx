'use client';

import {useEffect,useEffectEvent,useRef,useState} from 'react';
import {ChevronDown,Music2,Pause,Play,Video} from 'lucide-react';
import {useLanguage} from './Language';
import '../../app/wedding-audio.css';

const VIDEO_ID='JuPHXpEsF-Y';
const VIDEO_URL=`https://www.youtube.com/watch?v=${VIDEO_ID}`;
const PREF_KEY='wedding-music';

type YTPlayer={playVideo():void;pauseVideo():void;setVolume(volume:number):void;destroy():void};
type YTNamespace={Player:new(element:HTMLElement,options:Record<string,unknown>)=>YTPlayer;PlayerState:{PLAYING:number;PAUSED:number;ENDED:number;BUFFERING:number}};
type YTWindow=Window&{YT?:YTNamespace;onYouTubeIframeAPIReady?:()=>void};
type Status='idle'|'loading'|'playing'|'paused'|'error';

let apiPromise:Promise<YTNamespace>|null=null;
function loadYouTube():Promise<YTNamespace>{
 const w=window as YTWindow;
 if(w.YT?.Player)return Promise.resolve(w.YT);
 apiPromise??=new Promise((resolve,reject)=>{
  const previous=w.onYouTubeIframeAPIReady;
  w.onYouTubeIframeAPIReady=()=>{previous?.();if(w.YT)resolve(w.YT)};
  const script=document.createElement('script');
  script.src='https://www.youtube.com/iframe_api';
  script.async=true;
  script.onerror=()=>{apiPromise=null;reject(new Error('YouTube unavailable'))};
  document.head.appendChild(script);
 });
 return apiPromise;
}

export default function WeddingAudio(){
 const {t}=useLanguage();
 const [status,setStatus]=useState<Status>('idle');
 const [showVideo,setShowVideo]=useState(false);
 const host=useRef<HTMLDivElement>(null);
 const player=useRef<YTPlayer|null>(null);
 const root=useRef<HTMLElement>(null);
 const wantPlaying=useRef(false);

 async function start(){
  wantPlaying.current=true;
  if(player.current){player.current.playVideo();return}
  setStatus('loading');
  try{
   const YT=await loadYouTube();
   if(!host.current||player.current)return;
   const mount=document.createElement('div');
   host.current.replaceChildren(mount);
   player.current=new YT.Player(mount,{
    videoId:VIDEO_ID,
    host:'https://www.youtube-nocookie.com',
    width:'100%',height:'100%',
    playerVars:{autoplay:1,loop:1,playlist:VIDEO_ID,playsinline:1,rel:0,modestbranding:1},
    events:{
     onReady:(event:{target:YTPlayer})=>{event.target.setVolume(65);if(wantPlaying.current)event.target.playVideo()},
     onStateChange:(event:{data:number})=>{
      if(event.data===YT.PlayerState.PLAYING)setStatus('playing');
      else if(event.data===YT.PlayerState.PAUSED)setStatus('paused');
      else if(event.data===YT.PlayerState.BUFFERING)setStatus(value=>value==='playing'?value:'loading');
     },
     onError:()=>setStatus('error'),
    },
   });
  }catch{setStatus('error')}
 }

 function pause(){wantPlaying.current=false;player.current?.pauseVideo();setStatus('paused')}

 function toggle(){
  if(status==='playing'||status==='loading'){pause();try{localStorage.setItem(PREF_KEY,'off')}catch{}}
  else{try{localStorage.setItem(PREF_KEY,'on')}catch{}void start()}
 }

 const autoStart=useEffectEvent(()=>{void start()});
 useEffect(()=>{
  let optedOut=false;
  try{optedOut=localStorage.getItem(PREF_KEY)==='off'}catch{}
  if(optedOut)return;
  const types=['pointerdown','keydown','touchend'];
  const cleanup=()=>{for(const type of types)window.removeEventListener(type,first,true)};
  function first(event:Event){
   if(root.current?.contains(event.target as Node))return;
   cleanup();
   autoStart();
  }
  for(const type of types)window.addEventListener(type,first,true);
  return cleanup;
 },[]);

 useEffect(()=>()=>{player.current?.destroy();player.current=null},[]);

 const playing=status==='playing';
 const started=status!=='idle';
 return <aside ref={root} className={`wedding-music${playing?' is-playing':''}${showVideo?' show-video':''}${started?' is-started':''}`} aria-label={t('Âm nhạc đám cưới')}>
  <div className="wedding-music-player" aria-hidden={!showVideo}>
   <div className="wedding-music-video" ref={host}/>
   <div className="wedding-music-caption"><b>Lỡ Thương Nhau</b><span>Nguyễn Hùng × Mounter · YouTube</span></div>
  </div>
  {status==='error'&&<a className="wedding-music-fallback" href={VIDEO_URL} target="_blank" rel="noopener noreferrer">{t('Nghe trên YouTube')}</a>}
  <div className="wedding-music-bar">
   <button type="button" className="wedding-music-launch" onClick={toggle} aria-pressed={playing} aria-label={t(playing?'Tạm dừng nhạc':'Phát nhạc')}>
    <span className="wedding-music-disc" aria-hidden="true">{playing?<Pause size={18}/>:status==='loading'?<Music2 size={18}/>:<Play size={18}/>}</span>
    <span className="wedding-music-text">{t('Bài hát của chúng mình')}<small>Lỡ Thương Nhau</small></span>
    <span className="wedding-music-eq" aria-hidden="true"><i/><i/><i/><i/></span>
   </button>
   {started&&status!=='error'&&<button type="button" className="wedding-music-video-toggle" onClick={()=>setShowVideo(value=>!value)} aria-expanded={showVideo} aria-label={t(showVideo?'Thu nhỏ video':'Xem video bài hát')}>{showVideo?<ChevronDown size={18}/>:<Video size={18}/>}</button>}
  </div>
 </aside>;
}
