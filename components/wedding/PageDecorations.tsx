'use client';
import {useId} from 'react';

const pages=['story','gallery','films','invitation','wishes','funnygame','rsvp'];

/** Decorative chapter illustrations. No labels or controls are hidden inside them. */
export default function PageDecorations({page}:{page:string}){
 const id=useId().replace(/:/g,'');
 if(!pages.includes(page))return null;
 const paint=`url(#${id}-paint)`,light=`url(#${id}-light)`;
 return <div className={'page-decoration page-decoration-'+page} aria-hidden="true">
  <span className="page-decoration-wash"/>
  <svg className="page-decoration-art" viewBox="0 0 160 116" fill="none" strokeLinecap="round" strokeLinejoin="round">
   <defs>
    <linearGradient id={`${id}-paint`} x1="20" y1="10" x2="130" y2="110" gradientUnits="userSpaceOnUse"><stop stopColor="var(--chapter-bright)"/><stop offset="1" stopColor="var(--chapter-deep)"/></linearGradient>
    <linearGradient id={`${id}-light`} x1="50" y1="20" x2="110" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#fff9ed"/><stop offset="1" stopColor="var(--chapter-soft)"/></linearGradient>
   </defs>
   <ellipse cx="80" cy="103" rx="37" ry="5" fill="var(--chapter-deep)" opacity=".1"/>
   {page==='story'&&<g className="page-decoration-bouquet">
    <path d="m67 59 12 40 16-42M81 91 53 67m29 20 23-14" stroke="#7d976f" strokeWidth="3"/>
    <path d="M68 78Q45 79 45 61Q63 59 68 78M87 83q0-22 22-22q2 20-22 22" fill="#a3b78c" stroke="#839b76"/>
    <g className="page-decoration-bloom"><path d="M65 26c-13-12-23 5-15 14-16 1-14 21 0 24-2 16 19 21 26 8 11 11 27-3 21-15 14-7 7-26-7-25-2-17-24-21-25-6Z" fill={paint} stroke="#b2696e" strokeWidth="1.4"/><circle cx="72" cy="48" r="12" fill="#f2d38b"/><circle cx="72" cy="48" r="5" fill="#b68754"/></g>
    <path d="m77 87-16-5q-5 17 15 10m6-5 17-5q5 17-14 10M78 91l-5 15m11-15 6 13" stroke="#bb8c58" strokeWidth="3"/>
   </g>}
   {page==='gallery'&&<g className="page-decoration-camera">
    <path d="m35 29 44-10 13 57-44 10Z" fill="#fbf2df" stroke="#bdad93" strokeWidth="1.4"/><path d="m41 33 33-8 8 35-33 8Z" fill="#b4c8bb"/><path d="m102 22 29 12-19 49-29-12Z" fill="#fff7e7" stroke="#bdad93" strokeWidth="1.4"/>
    <rect x="40" y="43" width="82" height="50" rx="10" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.8"/><path d="m63 43 5-9h26l6 9" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.8"/>
    <circle cx="81" cy="68" r="21" fill={light} stroke="var(--chapter-deep)" strokeWidth="2"/><circle cx="81" cy="68" r="13" fill="#6c8587"/><path d="M74 65a8 8 0 0 1 9-6" stroke="#e3f3ec" strokeWidth="3"/><rect x="105" y="51" width="9" height="6" rx="2" fill="#f8df9d"/>
    <path className="page-decoration-flash" d="m132 24-5 11 12-3-7 12" stroke="#c79642" strokeWidth="2"/>
   </g>}
   {page==='films'&&<g>
    <g className="page-decoration-reel"><circle cx="70" cy="53" r="33" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.8"/><circle cx="70" cy="53" r="5" fill="#f5deb5"/>{[0,72,144,216,288].map(angle=><circle key={angle} cx="70" cy="32" r="7" fill="#f6e6ca" transform={`rotate(${angle} 70 53)`}/>)}</g>
    <path d="M97 76h24q13 0 12 12t-13 11H65" stroke="#9f754d" strokeWidth="7"/><path d="M101 75h25m-25 4h22m-4 18H68" stroke="#edcf9b" strokeWidth="1" strokeDasharray="3 5"/>
    <path d="m35 82 53-11 3 20-53 11Z" fill="#384d56" stroke="#647a7b"/><path d="m33 73 51-17 4 15-53 11Z" fill="#f8edd7" stroke="#647a7b"/><path d="m43 70 8 8m9-14 9 9m8-15 8 8" stroke="#647a7b" strokeWidth="5"/>
   </g>}
   {page==='invitation'&&<g className="page-decoration-envelope">
    <path d="M34 51 80 20l46 31v45H34Z" fill="var(--chapter-soft)" stroke="var(--chapter-deep)" strokeWidth="1.5"/>
    <g className="page-decoration-note"><rect x="48" y="27" width="64" height="60" rx="3" fill={light} stroke="#c7ad8b"/><path d="M65 42h30M62 49h36M68 56h24" stroke="#c8a47c" strokeWidth="2"/><path d="M80 74c-18-9-10-22 0-12 10-10 18 3 0 12Z" fill="var(--chapter-bright)"/></g>
    <path d="m34 51 46 28 46-28v45H34Z" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.5"/><path d="m34 95 30-28m62 28L96 67" stroke="var(--chapter-deep)" strokeWidth="1.2" opacity=".5"/><circle cx="80" cy="79" r="12" fill="#ab6268" stroke="#e7b8a7" strokeWidth="3"/><path d="m74 79 5 4 7-8" stroke="#fff1d5" strokeWidth="1.6"/>
   </g>}
   {page==='wishes'&&<g className="page-decoration-wishes">
    <path d="M39 45q22-7 41 0 22-7 41 0v52q-21-7-41 0-20-7-41 0Z" fill={light} stroke="#b6a287" strokeWidth="1.6"/><path d="M80 46v50M49 62h21M49 70h18M49 78h21M90 73h20M90 81h16" stroke="#bba586" strokeWidth="1.3"/>
    <path className="page-decoration-heart" d="M80 44C41 24 61 2 80 22 99 2 119 24 80 44Z" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.4"/>
    <path className="page-decoration-heart-small" d="M122 55c-18-9-9-20 0-11 9-9 18 2 0 11Z" fill="#c5a1b4"/>
    <path d="m43 88-6 18 15-11 28-41-9-6Z" fill="#869e80" stroke="#6d8868"/><path d="m38 104 4-11 6 4Z" fill="#b78d60"/>
   </g>}
   {page==='funnygame'&&<g className="page-decoration-omikuji">
    <path d="M28 30q52 9 104 0l-3 9q-49 7-98 0Z" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.5"/><path d="M38 46h84v6H38Z" fill="var(--chapter-bright)" stroke="var(--chapter-deep)"/><path d="M45 38h8v62h-8Zm62 0h8v62h-8Z" fill={paint} stroke="var(--chapter-deep)" strokeWidth="1.2"/>
    <g className="page-decoration-bow"><path d="M70 60h20v38H70Z" fill="#c4544a" stroke="#8e3030" strokeWidth="1.5"/><path d="M76 66h8v18h-8Z" fill="#fff8ea"/><path d="M78 40h4v20h-4Z" fill="#f3d79e" stroke="#bd955c"/></g>
    <path className="page-decoration-flash" d="m92 30 2-7m4 9 6-4m-4 10 7 1" stroke="#c39345" strokeWidth="2"/>
   </g>}
   {page==='rsvp'&&<g className="page-decoration-toast">
    <g className="page-decoration-glass-left"><path d="m39 25 28-6 7 29q3 18-12 21-14 3-18-14Z" fill={light} stroke="#ba9c73" strokeWidth="1.6"/><path d="m45 40 25-5 4 15q1 15-12 18-12 2-16-13Z" fill="#e7b978" opacity=".8"/><path d="m62 69 5 25m-10 3 22-5" stroke="#ba9c73" strokeWidth="2.3"/><circle cx="57" cy="49" r="2" fill="#fff6df"/><circle cx="65" cy="56" r="2" fill="#fff6df"/></g>
    <g className="page-decoration-glass-right"><path d="m92 19 28 6-5 30q-3 17-18 14-14-3-11-21Z" fill={light} stroke="#ba9c73" strokeWidth="1.6"/><path d="m88 36 28 6-3 16q-5 14-16 11-13-3-10-18Z" fill="#d89a9d" opacity=".75"/><path d="m98 69-5 25m-11-2 22 5" stroke="#ba9c73" strokeWidth="2.3"/><circle cx="101" cy="47" r="2" fill="#fff6df"/><circle cx="105" cy="57" r="2" fill="#fff6df"/></g>
    <path className="page-decoration-flash" d="m79 7 1 9m-7-4 4 5m9-6-4 6" stroke="#c39345" strokeWidth="2"/>
   </g>}
  </svg>
  <span className="page-decoration-spark spark-one">✦</span><span className="page-decoration-spark spark-two">✧</span><span className="page-decoration-spark spark-three">♡</span>
 </div>
}
