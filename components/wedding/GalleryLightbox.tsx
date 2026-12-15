'use client';

import {useEffect,useRef} from 'react';
import {useLanguage} from './Language';
import {resolveMediaUrl as safeUrl} from '../../lib/media-url.mjs';

type Photo={url:string;caption:string};

export default function GalleryLightbox({photo,onClose}:{photo:Photo|null;onClose:()=>void}){
 const {t}=useLanguage();
 const dialogRef=useRef<HTMLDialogElement>(null);
 const closeRef=useRef<HTMLButtonElement>(null);
 const onCloseRef=useRef(onClose);
 onCloseRef.current=onClose;
 const isOpen=photo!==null;

 useEffect(()=>{
  const dialog=dialogRef.current;
  if(!isOpen||!dialog)return;
  const opener=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const previousOverflow=document.body.style.overflow;
  if(!dialog.open)dialog.showModal();
  document.body.style.overflow='hidden';
  closeRef.current?.focus({preventScroll:true});
  return()=>{
   if(dialog.open)dialog.close();
   document.body.style.overflow=previousOverflow;
   if(opener?.isConnected)opener.focus({preventScroll:true});
  };
 },[isOpen]);

 return <dialog ref={dialogRef} className="lightbox" aria-label={t(photo?.caption||'Những khoảnh khắc của chúng mình.')}
  onCancel={event=>{event.preventDefault();onCloseRef.current()}}
  onClose={()=>{if(!dialogRef.current?.open)onCloseRef.current()}}
  onClick={event=>{if(event.target===event.currentTarget)onCloseRef.current()}}>
  {photo&&<><button ref={closeRef} type="button" onClick={()=>onCloseRef.current()} aria-label={t('Đóng ảnh')}>×</button><img src={safeUrl(photo.url)} alt={t(photo.caption)}/><p>{t(photo.caption)}</p></>}
 </dialog>;
}
