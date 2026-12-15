'use client';

import {useEffect,useRef} from 'react';
import {useLanguage} from './Language';
import '../../app/together-theme.css';

// Decorative motion is opt-in. Text and artwork remain readable without an observer.
function useTogetherMotion<T extends HTMLElement>(){
 const root=useRef<T>(null);
 useEffect(()=>{
  const element=root.current;
  if(!element)return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer:IntersectionObserver|undefined;
  let timer:ReturnType<typeof setTimeout>|undefined;
  const reveal=()=>{
   element.classList.remove('together-motion-ready');
   element.classList.add('together-seen');
  };
  const setup=()=>{
   observer?.disconnect();
   if(timer)clearTimeout(timer);
   if(preference.matches||typeof IntersectionObserver==='undefined'){reveal();return}
   try{
    observer=new IntersectionObserver(entries=>{
     if(timer)clearTimeout(timer);
     for(const entry of entries){
      element.classList.toggle('together-in-view',entry.isIntersecting);
      if(entry.isIntersecting)element.classList.add('together-seen');
     }
    },{threshold:.12});
    observer.observe(element);
    element.classList.add('together-motion-ready');
    timer=setTimeout(()=>{observer?.disconnect();reveal()},1500);
   }catch{observer?.disconnect();reveal()}
  };
  setup();
  preference.addEventListener('change',setup);
  return()=>{observer?.disconnect();if(timer)clearTimeout(timer);preference.removeEventListener('change',setup)};
 },[]);
 return root;
}

export function TogetherEmblem(){
 const root=useTogetherMotion<HTMLDivElement>();
 return <div ref={root} className="together-emblem" aria-hidden="true">
  <svg viewBox="0 0 190 78" fill="none" strokeLinecap="round" strokeLinejoin="round">
   <path className="together-draw together-trail" pathLength="1" d="M9 64c30-1 49-19 46-32-3-12-18-11-19-1-2 18 44 28 68 18 17-7 22-27 44-30"/>
   <path className="together-draw together-stem" pathLength="1" d="M105 62c12-14 26-29 43-43m-20 20-4-17m15 6 19 1"/>
   <path className="together-leaf together-leaf-one" d="M125 27c-14-2-18-13-14-22 13 4 19 10 14 22Z"/>
   <path className="together-leaf together-leaf-two" d="M139 30c7-13 21-13 30-7-9 11-18 15-30 7Z"/>
   <path className="together-leaf together-leaf-three" d="M148 20c-3-12 5-20 15-20 3 12-3 19-15 20Z" transform="translate(0 3)"/>
   <circle className="together-companion companion-one" cx="70" cy="44" r="4.5"/>
   <circle className="together-companion companion-two" cx="80" cy="48" r="4.5"/>
   <path className="together-tiny-spark" d="M177 44v8m-4-4h8M14 24v6m-3-3h6"/>
  </svg>
 </div>;
}

function GoIllustration(){
 return <svg className="together-promise-art" viewBox="0 0 76 92" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path className="together-draw together-trail" pathLength="1" d="M16 83c29-7 43-20 36-33-6-11-31-5-26-20 3-8 15-14 30-16"/>
  <path className="together-draw together-stem" pathLength="1" d="m45 19 8-7 9 5"/>
  <circle className="together-companion companion-one" cx="33" cy="67" r="4.5"/>
  <circle className="together-companion companion-two" cx="43" cy="62" r="4.5"/>
  <path className="together-tiny-spark" d="M13 38v8m-4-4h8"/>
 </svg>;
}

function GrowIllustration(){
 return <svg className="together-promise-art" viewBox="0 0 76 92" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path className="together-draw together-stem" pathLength="1" d="M38 80V36m0 21L23 43m15 5 15-18M20 81c13-5 25-5 38 0"/>
  <path className="together-leaf together-leaf-one" d="M36 54C16 56 9 43 12 28c17 2 26 10 24 26Z"/>
  <path className="together-leaf together-leaf-two" d="M39 44c-1-19 12-29 28-28-1 19-11 29-28 28Z"/>
  <path className="together-draw together-stem" pathLength="1" d="m17 35 19 19m9-17 14-13"/>
  <circle className="together-companion companion-one" cx="33" cy="84" r="3"/>
  <circle className="together-companion companion-two" cx="43" cy="84" r="3"/>
  <path className="together-tiny-spark" d="M25 9v8m-4-4h8"/>
 </svg>;
}

export function TogetherPromise(){
 const {t}=useLanguage();
 const root=useTogetherMotion<HTMLElement>();
 return <section ref={root} className="together-promise" aria-label={t('Cùng nhau đi, cùng nhau lớn lên.')}>
  <article className="together-promise-part together-go">
   <GoIllustration/>
   <div className="together-promise-copy"><h2 aria-label={t('Cùng nhau đi.')}><span lang="en" aria-hidden="true">Together we go.</span></h2><p>{t('Cùng bước về phía những điều mới, từ một chuyến đi xa đến những ngày bình thường.')}</p></div>
  </article>
  <span className="together-promise-knot" aria-hidden="true">&</span>
  <article className="together-promise-part together-grow">
   <GrowIllustration/>
   <div className="together-promise-copy"><h2 aria-label={t('Cùng nhau lớn lên.')}><span lang="en" aria-hidden="true">Together we grow.</span></h2><p>{t('Cùng học cách lắng nghe, sẻ chia và dành cho nhau khoảng rộng để lớn lên.')}</p></div>
  </article>
 </section>;
}
