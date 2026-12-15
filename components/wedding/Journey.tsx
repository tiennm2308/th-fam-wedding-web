'use client';

import {Fragment, useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {useLanguage} from './Language';
import {resolveMediaUrl} from '../../lib/media-url.mjs';

export type JourneyPhoto = {url: string; caption: string; alt: string; position?: string};
export type StoryChapter = {title: string; date: string; text: string; paragraphs?: string[]; quote?: string; shortTitle?: string; photos?: JourneyPhoto[]};
type JourneyProps = {story: StoryChapter[]; demo: boolean; motion?: boolean};
const samplePhotos: JourneyPhoto[][] = [
  [
    {url:'/media/story/journey/01-first-meeting/01-portrait.jpg',caption:'Chạm vào hạnh phúc',alt:'Ảnh minh họa: đôi uyên ương giữa khu vườn ngập nắng',position:'50% 35%'},
    {url:'/media/story/journey/01-first-meeting/02-flowers.jpg',caption:'Giữ một chút thương',alt:'Ảnh minh họa: bó hoa cưới dưới bầu trời xanh'},
  ],
  [
    {url:'/media/story/journey/02-days-together/01-adventure.jpg',caption:'Một lời hẹn xanh',alt:'Ảnh minh họa: đôi uyên ương cùng bước đi giữa núi đồi',position:'50% 60%'},
    {url:'/media/story/journey/02-days-together/02-little-moments.jpg',caption:'Mình có nhau',alt:'Ảnh minh họa: đôi uyên ương và bó hoa trong nắng chiều'},
  ],
  [
    {url:'/media/story/journey/03-a-lifetime/01-promise.jpg',caption:'Nắm tay nhau nhé',alt:'Ảnh minh họa: đôi uyên ương ôm nhau dưới khăn voan'},
    {url:'/media/story/journey/03-a-lifetime/02-celebration.jpg',caption:'Cùng nhau rực rỡ',alt:'Ảnh minh họa: cô dâu chú rể thả bóng bay trong lễ cưới'},
  ],
  [
    {url:'/media/story/journey/04-seasons/01-table.jpg',caption:'Bữa tiệc của yêu thương',alt:'Ảnh minh họa: bàn tiệc cưới với hoa và ánh nến'},
    {url:'/media/story/journey/04-seasons/02-memory.jpg',caption:'Giữ một chút thương',alt:'Ảnh minh họa: một khoảnh khắc lãng mạn trong ngày cưới'},
  ],
  [
    {url:'/media/story/journey/05-a-promise/01-celebration.jpg',caption:'Cùng nhau rực rỡ',alt:'Ảnh minh họa: không gian chung vui trong ngày cưới'},
    {url:'/media/story/journey/05-a-promise/02-light.jpg',caption:'Ngày nắng dịu dàng',alt:'Ảnh minh họa: ánh sáng dịu dàng trên bàn tiệc'},
  ],
  [
    {url:'/media/story/journey/06-new-beginning/01-seaside.jpg',caption:'Một trời kỷ niệm',alt:'Ảnh minh họa: đôi uyên ương bên bờ biển'},
    {url:'/media/story/journey/06-new-beginning/02-together.jpg',caption:'Mình có nhau',alt:'Ảnh minh họa: đôi uyên ương trong lễ cưới'},
  ],
];

function JourneyDoodle({chapter}: {chapter:number}) {
  return <svg className="journey-doodle" viewBox="0 0 120 90" fill="none" aria-hidden="true">
    {chapter%6===0?<><path pathLength="1" d="M61 68S22 47 26 29c3-16 24-17 35-2 11-15 32-14 35 2 4 18-35 39-35 39Z"/><path pathLength="1" d="m17 18-7-5m93 4 7-6M19 43l-9 2m94-3 9 3M48 10l-2-7m31 7 3-7"/></>:
    chapter%6===1?<><path pathLength="1" d="M19 22h45v31H43L30 65V53H19ZM56 36h45v31H90L78 79V67H56"/><path pathLength="1" d="M30 35h23m-23 8h16m42 3 5 5 5-5"/></>:
    chapter%6===2?<><path pathLength="1" d="M20 45h49v15c0 22-49 22-49 0ZM70 48c27-9 26 26 0 19M14 80h64M33 32c-8-10 8-13 0-23m18 23c-8-10 8-13 0-23"/><path pathLength="1" d="M91 30s-15-9-12-15c2-6 10-6 12 0 3-6 10-6 12 0 3 6-12 15-12 15Z"/></>:
    chapter%6===3?<><path pathLength="1" d="m20 59 22-32 17 25 17-36 27 43M13 69c27-8 37 9 64 0 13-5 20-3 29 0M44 31l4 8m24-15 6 8 4-6"/><circle pathLength="1" cx="23" cy="19" r="7"/><path pathLength="1" d="M59 82c-6-5-13-10-10-15 3-4 7-2 10 1 3-3 7-5 10-1 3 5-4 10-10 15Z"/></>:
    chapter%6===4?<><circle pathLength="1" cx="46" cy="49" r="24"/><circle pathLength="1" cx="76" cy="49" r="24"/><path pathLength="1" d="m45 18-6-9 8-6 8 6-6 9m29-2 3-9 10 2 1 10-9 4M60 35l7 6m-8 16 7 5M16 25v-8m-4 4h8m87 40v-8m-4 4h8"/></>:
    <><path pathLength="1" d="m16 44 44-31 44 31M27 38v40h66V38M50 78V54h20v24M34 26V14h11v5"/><path pathLength="1" d="M60 44s-14-8-12-14c2-5 9-5 12 0 3-5 10-5 12 0 2 6-12 14-12 14Z"/></>}
  </svg>;
}

export default function Journey({story,demo,motion=true}:JourneyProps) {
  const {t}=useLanguage();
  const chapterIdentity=JSON.stringify(story.map(chapter=>chapter.date));
  const chapters=story.map((chapter,index)=>({...chapter,photos:chapter.photos?.length?chapter.photos:samplePhotos[index%samplePhotos.length],illustrative:!chapter.photos?.length}));
  const photos=chapters.flatMap(chapter=>chapter.photos.map(photo=>({...photo,chapter:chapter.title,illustrative:chapter.illustrative})));
  const [selectedIndex,setSelectedIndex]=useState<number|null>(null),[reduced,setReduced]=useState(false),[activeChapter,setActiveChapter]=useState(0);
  const sectionRef=useRef<HTMLElement>(null),dialogRef=useRef<HTMLDialogElement>(null),closeRef=useRef<HTMLButtonElement>(null),openerRef=useRef<HTMLButtonElement|null>(null);
  const isOpen=selectedIndex!==null,selected=selectedIndex===null?null:photos[selectedIndex];

  useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setReduced(media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[]);
  useEffect(()=>{
    const section=sectionRef.current;if(!section)return;
    const targets=[...section.querySelectorAll<HTMLElement>('[data-journey-reveal]')];
    const revealAll=()=>{section.classList.remove('journey-motion-ready');targets.forEach(node=>node.classList.add('is-revealed'))};
    if(!motion||reduced||typeof IntersectionObserver==='undefined'){revealAll();return}
    let observer:IntersectionObserver|undefined;
    let firstCallbackTimer:ReturnType<typeof setTimeout>|undefined;
    try{
      observer=new IntersectionObserver(entries=>{
        if(firstCallbackTimer)clearTimeout(firstCallbackTimer);
        for(const entry of entries){
          entry.target.classList.toggle('is-in-view',entry.isIntersecting);
          if(entry.isIntersecting){entry.target.classList.add('is-revealed');const index=(entry.target as HTMLElement).dataset.journeyChapter;if(index!==undefined)setActiveChapter(Number(index))}
        }
      },{threshold:0.06});
      targets.forEach(node=>observer!.observe(node));
      section.classList.add('journey-motion-ready');
      firstCallbackTimer=setTimeout(()=>{observer?.disconnect();revealAll()},1500);
    }catch{observer?.disconnect();revealAll()}
    return()=>{if(firstCallbackTimer)clearTimeout(firstCallbackTimer);observer?.disconnect();section.classList.remove('journey-motion-ready')};
  },[motion,reduced,chapterIdentity]);
  useEffect(()=>{
    if(!isOpen||!dialogRef.current)return;
    const dialog=dialogRef.current,previousOverflow=document.body.style.overflow;
    dialog.showModal();document.body.style.overflow='hidden';closeRef.current?.focus();
    return()=>{if(dialog.open)dialog.close();document.body.style.overflow=previousOverflow;if(openerRef.current?.isConnected)openerRef.current.focus()};
  },[isOpen]);
  useEffect(()=>{if(selectedIndex!==null&&selectedIndex>=photos.length)setSelectedIndex(null)},[selectedIndex,photos.length]);
  const close=()=>setSelectedIndex(null);
  const move=(direction:number)=>setSelectedIndex(current=>current===null||!photos.length?null:(current+direction+photos.length)%photos.length);
  const jump=(index:number)=>{const chapter=sectionRef.current?.querySelector<HTMLElement>(`[data-journey-chapter="${index}"]`);if(!chapter)return;chapter.classList.add('is-revealed');setActiveChapter(index);chapter.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});chapter.scrollIntoView({behavior:motion&&!reduced?'smooth':'instant',block:'start'})};

  return <section className="journey" ref={sectionRef} aria-label={t('Hành trình cùng nhau')}>
    <div className="journey-opening" data-journey-reveal>
      <span className="journey-opening-kicker">{t('MỘT CHUYỆN TÌNH, NHIỀU TRANG THƯƠNG')}</span>
      <h2>{t('Có nhau, những ngày bình thường cũng hóa dịu dàng.')}</h2>
      <p>{t('Mời bạn đi chậm một chút, cùng lật những trang nhỏ trong hành trình của chúng mình.')}</p>
      <span className="journey-opening-seal" aria-hidden="true">T & H</span>
      {demo&&<small className="journey-opening-note">{t('Bản kể mẫu · đang chờ những kỷ niệm thật của Tiến & Hân.')}</small>}
      <span className="journey-opening-spark spark-a" aria-hidden="true">✧</span><span className="journey-opening-spark spark-b" aria-hidden="true">✦</span>
    </div>
    <div className="journey-chapter-nav" role="group" aria-label={t('Chọn một chương để đọc')}>
      {chapters.map((chapter,index)=><button type="button" key={`${chapter.date}-${index}`} onClick={()=>jump(index)} aria-current={activeChapter===index?'step':undefined} aria-label={`${t('Đọc chương')}: ${t(chapter.title)}`}><span aria-hidden="true">♡</span>{t(chapter.shortTitle||chapter.title)}</button>)}
    </div>
    <div className="journey-preface"><span className="journey-preface-line" aria-hidden="true"/><p><span aria-hidden="true">♡</span> {t('Những khoảnh khắc của chúng mình.')}</p><span className="journey-preface-line" aria-hidden="true"/></div>
    <div className="journey-chapters">
      {chapters.map((chapter,chapterIndex)=><Fragment key={`${chapter.date}-${chapterIndex}`}>
        <article className={`journey-chapter journey-chapter-${chapterIndex%3+1}${chapterIndex%2===1?' journey-chapter-even':''}`} data-journey-reveal data-journey-chapter={chapterIndex}>
          <span className="journey-timeline-dot" aria-hidden="true">{String(chapterIndex+1).padStart(2,'0')}</span>
          <div className="journey-copy"><span className="journey-date">{t(chapter.date)}</span><h2 tabIndex={-1}>{t(chapter.title)}</h2>
            <div className="journey-paragraphs"><p>{t(chapter.text)}</p>{chapter.paragraphs?.map((paragraph,index)=><p key={index}>{t(paragraph)}</p>)}</div>
            {chapter.quote&&<blockquote className="journey-quote"><p>{t(chapter.quote)}</p></blockquote>}
            <JourneyDoodle chapter={chapterIndex}/><span className="journey-copy-star" aria-hidden="true">✦</span>
          </div>
          <div className="journey-collage"><span className="journey-collage-halo" aria-hidden="true"/><span className="journey-stardust" aria-hidden="true">✧</span>
            {chapter.photos.map((photo,photoIndex)=>{const index=chapters.slice(0,chapterIndex).reduce((count,previous)=>count+previous.photos.length,0)+photoIndex;return <button type="button" className={`journey-photo journey-photo-${photoIndex%2+1}`} key={`${photo.url}-${photoIndex}`} aria-label={`${t('Phóng to ')}${t(photo.caption)}`} aria-haspopup="dialog" onClick={event=>{openerRef.current=event.currentTarget;setSelectedIndex(index)}}>
              <span className="journey-tape" aria-hidden="true"/><span className="journey-photo-image"><img src={resolveMediaUrl(photo.url)} alt={t(photo.alt)} loading="lazy" decoding="async" style={{objectPosition:photo.position}}/><span className="journey-zoom" aria-hidden="true"><Expand size={16}/></span></span><span className="journey-photo-caption">{t(photo.caption)}<span aria-hidden="true">♡</span></span>
            </button>})}
            <span className="journey-photo-hint">{t('Chạm vào ảnh để mở kỷ niệm')}</span>
          </div>
        </article>
        {chapterIndex===2&&chapters.length>3&&<aside className="journey-interlude" data-journey-reveal><span className="journey-interlude-spark" aria-hidden="true">✧ ✿ ✧</span><p>{t('Cùng đi một đoạn đường. Cùng lớn lên một chút.')}</p><small>{t('Hành trình đẹp không chỉ ở nơi mình đến, mà ở cách mình học lắng nghe, chờ nhau và cùng trưởng thành.')}</small></aside>}
      </Fragment>)}
    </div>
    <div className="journey-finale" data-journey-reveal><span className="eyebrow">{t('VÀ CÂU CHUYỆN VẪN TIẾP TỤC')}</span><h2>{t('Chương đẹp nhất là chương mình cùng viết.')}</h2><p>{t('Một mái nhà, những ngày có nhau và thật nhiều điều bé xíu để thương. Chúng mình mong bạn sẽ có mặt trong trang đầu của hành trình mới.')}</p><strong className="signature">Tiến & Hân</strong><a href="#invitation" className="button">{t('Mở lời mời của chúng mình')}</a></div>
    {(demo||chapters.some(chapter=>chapter.illustrative))&&<p className="journey-sample-note"><span aria-hidden="true">✧</span>{t('Ảnh minh họa cho phong cách — sẽ được thay bằng album của hai bạn.')}{demo&&<span>{t('Nội dung câu chuyện mẫu — chờ những kỷ niệm thật của Tiến & Hân.')}</span>}</p>}
    <dialog ref={dialogRef} className="journey-lightbox" aria-label={t('Những khoảnh khắc của chúng mình.')} onCancel={event=>{event.preventDefault();close()}} onClose={close} onClick={event=>{if(event.target===event.currentTarget)close()}} onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}if(event.key==='ArrowRight'){event.preventDefault();move(1)}}}>
      {selected&&<div className="journey-lightbox-content"><button ref={closeRef} className="journey-lightbox-close" type="button" onClick={close} aria-label={t('Đóng ảnh')}><X aria-hidden="true" size={24}/></button><div className="journey-lightbox-image"><img src={resolveMediaUrl(selected.url)} alt={t(selected.alt)}/></div><div className="journey-lightbox-footer"><button type="button" onClick={()=>move(-1)} aria-label={t('Ảnh trước')}><ChevronLeft aria-hidden="true" size={24}/></button><div aria-live="polite" aria-atomic="true"><span>{t(selected.chapter)} · {(selectedIndex??0)+1} / {photos.length}</span><p>{t(selected.caption)}</p>{selected.illustrative&&<small>{t('Ảnh minh họa')}</small>}</div><button type="button" onClick={()=>move(1)} aria-label={t('Ảnh tiếp theo')}><ChevronRight aria-hidden="true" size={24}/></button></div></div>}
    </dialog>
  </section>;
}
