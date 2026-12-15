'use client';

import {useEffect,useRef,useState} from 'react';
import {Music2,X} from 'lucide-react';
import {useLanguage} from './Language';
import '../../app/wedding-audio.css';

const VIDEO_URL='https://www.youtube.com/watch?v=JuPHXpEsF-Y';

export default function WeddingAudio(){
 const {t}=useLanguage();
 const [open,setOpen]=useState(false);
 const launch=useRef<HTMLButtonElement>(null),closeButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(open)closeButton.current?.focus({preventScroll:true})},[open]);
 const close=()=>{setOpen(false);launch.current?.focus({preventScroll:true})};
 return <aside className="wedding-music" aria-label={t('Âm nhạc đám cưới')} onKeyDown={event=>{if(event.key==='Escape'&&open){event.stopPropagation();close()}}}>
  {open&&<section id="wedding-music-panel" className="wedding-music-panel" aria-label={t('Bản nhạc chính thức trên YouTube')}>
   <div className="wedding-music-heading"><div><span>{t('Bản nhạc chính thức trên YouTube')}</span><h2>Lỡ Thương Nhau</h2><p>Nguyễn Hùng × Mounter</p></div><button type="button" ref={closeButton} onClick={close} aria-label={t('Đóng thông tin bài hát')}><X size={20} aria-hidden="true"/></button></div>
   <p className="wedding-music-status">{t('Bản nhạc này chưa phát trực tiếp trên website. Mời bạn nghe tại YouTube.')}</p>
   <a className="wedding-music-listen" href={VIDEO_URL} target="_blank" rel="noopener noreferrer">{t('Nghe trên YouTube')}<span>{t('Mở trong tab mới')}</span></a>
  </section>}
  <button type="button" className="wedding-music-launch" ref={launch} aria-expanded={open} aria-controls="wedding-music-panel" onClick={()=>open?close():setOpen(true)}>
   <span className="wedding-music-disc" aria-hidden="true"><Music2 size={20}/></span><span>{t('Bài hát của chúng mình')}<small>Lỡ Thương Nhau</small></span>
  </button>
 </aside>;
}
