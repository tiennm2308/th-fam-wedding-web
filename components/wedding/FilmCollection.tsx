'use client';

import {useEffect, useRef, useState} from 'react';
import {Play, Download, Flower2} from 'lucide-react';
import {useLanguage} from './Language';
import {resolveMediaUrl as safeUrl, driveFilmEmbedUrl, driveFilmPageUrl} from '../../lib/media-url.mjs';

type Chapter = {start:number;label:string;outfit:string;image:string};
export type WeddingFilm = {id:string;url:string;title:string;poster?:string;description?:string;category?:string;chapters?:Chapter[]};

function FilmCard({film,featured}:{film:WeddingFilm;featured:boolean}){
 const {t}=useLanguage();
 const video=useRef<HTMLVideoElement>(null);
 const pendingSeek=useRef<number|null>(null);
 const [time,setTime]=useState(0),[error,setError]=useState('');
 const [origin,setOrigin]=useState('');
 useEffect(()=>setOrigin(window.location.origin),[]);
 const embedUrl=driveFilmEmbedUrl(film.url);
 const [embedOpen,setEmbedOpen]=useState(false);
 const screen=useRef<HTMLDivElement>(null);
 const filmUrl=embedUrl?driveFilmPageUrl(film.url):safeUrl(film.url);
 const externalFilm=filmUrl.startsWith('https://')&&(!origin||new URL(filmUrl).origin!==origin);
 const openEmbed=()=>{setEmbedOpen(true);setError('');const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;screen.current?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'})};
 const playChapter=(start:number)=>{
  if(embedUrl){openEmbed();setError(`${t('Bấm phát rồi tua đến')} ${Math.floor(start/60)}:${String(Math.floor(start%60)).padStart(2,'0')}`);return}
  const player=video.current;if(!player)return;
  setError('');
  const play=()=>{
   player.currentTime=start;
   player.focus({preventScroll:true});
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches||!!player.closest('.motion-paused');
   player.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'});
   void player.play().catch(()=>setError('Nhấn nút phát trên video để bắt đầu nhé.'));
  };
  if(player.readyState>=1)play();
  else{pendingSeek.current=start;player.load()}
 };
 return <article className={featured?'cinema-card cinema-feature':'cinema-card'}>
  <div className="cinema-screen" ref={screen}>{embedUrl?(embedOpen?<iframe className="cinema-embed" src={embedUrl} title={t(film.title)} allow="autoplay; fullscreen; encrypted-media" allowFullScreen referrerPolicy="no-referrer"/>:<button type="button" className="cinema-facade" onClick={openEmbed} aria-label={`${t('Phát phim')}: ${t(film.title)}`}>{film.poster?<img src={safeUrl(film.poster)} alt=""/>:null}<span className="cinema-facade-play"><Play size={30} fill="currentColor" aria-hidden="true"/></span></button>):<video ref={video} tabIndex={0} controls playsInline preload="metadata" poster={safeUrl(film.poster||'')} src={safeUrl(film.url)} aria-label={t(film.title)} onPlay={e=>{const player=e.currentTarget;document.querySelectorAll('video').forEach(other=>{if(other!==player)other.pause()})}} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onLoadedMetadata={()=>{if(pendingSeek.current!==null){const start=pendingSeek.current;pendingSeek.current=null;playChapter(start)}}} onError={()=>setError('Chưa tải được phim. Bạn thử tải lại trang nhé.')}>
   {t('Trình duyệt chưa hỗ trợ video.')}
  </video>}</div>
  <div className="cinema-copy">
   <span className="film-category">{film.category||'WEDDING FILM'}</span>
   <h2>{t(film.title)}</h2>
   <p className="cinema-description">{t(film.description||'Thước phim của chúng mình.')}</p>
  </div>
  {film.chapters?.length?<div className="film-chapters">
   <div className="film-chapter-heading"><Flower2 size={22} strokeWidth={1.3} aria-hidden="true"/><div><h3>{t('Một chuyện tình, ba sắc thái.')}</h3><p>{t('Chạm vào một khung hình để xem chương bạn thích.')}</p></div></div>
   <div className="film-chapter-grid">{film.chapters.map((chapter,i)=>{
    const active=time>=chapter.start&&(i===film.chapters!.length-1||time<film.chapters![i+1].start);
    return <button type="button" className={`film-chapter${active?' is-current':''}`} key={chapter.start} onClick={()=>playChapter(chapter.start)} aria-label={`${t('Xem chương')}: ${t(chapter.label)}`}>
     <span className="film-chapter-image"><img src={safeUrl(chapter.image)} alt="" loading="lazy"/><span className="chapter-play"><Play size={16} fill="currentColor" aria-hidden="true"/></span><time>{Math.floor(chapter.start/60)}:{String(Math.floor(chapter.start%60)).padStart(2,'0')}</time></span>
     <strong>{t(chapter.label)}</strong><span className="chapter-outfit">{t(chapter.outfit)}</span>
    </button>
   })}</div>
  </div>:null}
  {error&&<p className="film-status" role="status">{t(error)}</p>}
  {featured&&filmUrl&&<a className="cinema-download" href={filmUrl} download={externalFilm?undefined:true} target={externalFilm?'_blank':undefined} rel={externalFilm?'noopener noreferrer':undefined}>{externalFilm?<Play size={17} aria-hidden="true"/>:<Download size={17} aria-hidden="true"/>}{t(embedUrl?'Mở trên Google Drive':externalFilm?'Mở video gốc':'Tải phim mẫu để tham khảo')}</a>}
 </article>
}

export default function FilmCollection({films}:{films:WeddingFilm[]}){
 return <section className="films">{films.map((film,index)=><FilmCard key={film.id} film={film} featured={index===0}/>)}</section>
}
