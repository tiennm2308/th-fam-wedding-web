'use client';
import {apiFetch} from '../../lib/client-api';
import {createContext,useContext,useLayoutEffect,useRef,useState,ReactNode} from 'react';
import messages from '../../lib/i18n/messages.json';
import {isLocale,LANGUAGE_KEY,readSavedLocale,resolveLocale,saveLocalePreference,Locale} from '../../lib/i18n/locale';

export type Translate=(text:string)=>string;
const dictionary:Record<string,{en:string;ja:string}>=messages;
const LanguageContext=createContext<{locale:Locale;t:Translate;setLocale:(locale:Locale)=>void}>({locale:'vi',t:s=>s,setLocale:()=>{}});
export const useLanguage=()=>useContext(LanguageContext);

export function LanguageProvider({children}:{children:ReactNode}){
 // Keep the first render language-neutral; restore the saved choice before showing children.
 const [locale,update]=useState<Locale|null>(null);
 const manual=useRef(false);
 useLayoutEffect(()=>{
  let alive=true;
  const controller=new AbortController();
  let timer:ReturnType<typeof setTimeout>|undefined;
  const applySaved=(saved:Locale)=>{
   manual.current=true;
   controller.abort();
   saveLocalePreference(saved);
   update(saved);
  };
  const syncSaved=()=>{const saved=readSavedLocale();if(saved)applySaved(saved)};
  const syncStorage=(event:StorageEvent)=>{
   if(event.key===LANGUAGE_KEY&&isLocale(event.newValue))applySaved(event.newValue);
  };
  const onVisible=()=>{if(!document.hidden)syncSaved()};
  window.addEventListener('storage',syncStorage);
  window.addEventListener('pageshow',syncSaved);
  document.addEventListener('visibilitychange',onVisible);
  const saved=readSavedLocale();
  if(saved){applySaved(saved)}else{
   let zone:string|undefined;
   try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
   const languages=navigator.languages?.length?navigator.languages:[navigator.language];
   update(resolveLocale(null,languages,zone));
   timer=setTimeout(()=>controller.abort(),3000);
   apiFetch('/api/locale',{cache:'no-store',signal:controller.signal})
    .then(response=>{if(!response.ok)throw Error();return response.json() as Promise<{country?:string|null}>})
    .then(data=>{
     if(!alive||manual.current||controller.signal.aborted)return;
     const latest=readSavedLocale();
     if(latest)applySaved(latest);else update(resolveLocale(data.country,languages,zone));
    })
    .catch(()=>{})
    .finally(()=>{if(timer)clearTimeout(timer)});
  }
  return()=>{
   alive=false;controller.abort();if(timer)clearTimeout(timer);
   window.removeEventListener('storage',syncStorage);
   window.removeEventListener('pageshow',syncSaved);
   document.removeEventListener('visibilitychange',onVisible);
  };
 },[]);
 useLayoutEffect(()=>{
  if(!locale)return;
  document.documentElement.lang=locale;
  document.title=locale==='vi'?'Lời Hẹn — Một đời, một người':locale==='ja'?'Lời Hẹn — Tiến & Hânの結婚式':'Lời Hẹn — Tiến & Hân’s Wedding';
 },[locale]);
 const setLocale=(next:Locale)=>{
  if(!isLocale(next))return;
  manual.current=true;
  saveLocalePreference(next);
  update(next);
 };
 if(!locale)return <div className="loading" aria-busy="true"><span className="brand">Lời Hẹn</span><span aria-hidden="true">✧</span></div>;
 const t:Translate=text=>locale==='vi'?text:dictionary[text]?.[locale]??text;
 return <LanguageContext.Provider value={{locale,t,setLocale}}>{children}</LanguageContext.Provider>;
}
export function LanguageSelector(){
 const {locale,setLocale}=useLanguage();
 return <label className="language-selector"><span aria-hidden="true">◎</span><select aria-label="Ngôn ngữ / Language / 言語" value={locale} onChange={event=>{if(isLocale(event.target.value))setLocale(event.target.value)}}><option value="vi" lang="vi">Tiếng Việt</option><option value="en" lang="en">English</option><option value="ja" lang="ja">日本語</option></select></label>;
}
