'use client';
import {useEffect,useEffectEvent,useRef,useState,type CSSProperties,type FormEvent,type ReactNode} from 'react';
import {useLanguage} from './Language';
import {Volume2,VolumeX} from 'lucide-react';
import FortuneShare from './FortuneShare';
import {playFortuneSound} from '../../lib/fortune-sound';
import {validateBirthday,getBirthdayReading,drawOmikuji,getCoupleMatch,isCoupleName,shareCaption,streakMessage,COUPLE_LEVEL,OMIKUJI_TWIST_MESSAGE,SHAKE_LINES,type Birthday,type OmikujiDraw} from '../../lib/fortune';

type Phase='form'|'shaking'|'stick'|'reveal';
const ERRORS={
 required:'Bạn nhập đủ ngày, tháng, năm sinh nhé.',
 invalid:'Ngày sinh này có vẻ chưa đúng. Bạn kiểm tra lại giúp mình nhé.',
 future:'Bạn đến từ tương lai à? Chọn một ngày đã qua nhé.',
} as const;
const SHAKE_MS=2100,STICK_MS=1300,TWIST_MS=2000;
const CONFETTI_COLORS=['#9c4f50','#efb8c2','#e2c68f','#b4a4d6','#a8c4a2','#f4b48f','#fffaf0'];
const PARTY_EMOJI=['🎉','💖','🌸','✨','🥂','💐'];
const SOUND_KEY='wedding-fortune-sound';
type MotionPermission={requestPermission?:()=>Promise<'granted'|'denied'>};

function cryptoRandom(){const value=new Uint32Array(1);crypto.getRandomValues(value);return value[0]/4294967296}
const digitsOnly=(value:string,max:number)=>value.replace(/\D/g,'').slice(0,max);

export default function FortuneTeller({motion}:{motion:boolean}){
 const {t,locale}=useLanguage();
 const [name,setName]=useState(''),[day,setDay]=useState(''),[month,setMonth]=useState(''),[year,setYear]=useState('');
 const [error,setError]=useState<keyof typeof ERRORS|null>(null);
 const [phase,setPhase]=useState<Phase>('form');
 const [birthday,setBirthday]=useState<Birthday|null>(null);
 const [draw,setDraw]=useState<OmikujiDraw|null>(null);
 const [twistDone,setTwistDone]=useState(true);
 const [meter,setMeter]=useState(0);
 const [sound,setSound]=useState(true);
 const [draws,setDraws]=useState(0);
 const [shakeLine,setShakeLine]=useState(0);
 const [canShakePhone,setCanShakePhone]=useState(false);
 const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
 const frame=useRef(0);
 const canvas=useRef<HTMLCanvasElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const firstInput=useRef<HTMLInputElement>(null);

 const animated=()=>motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clearTimers=()=>{timers.current.forEach(clearTimeout);timers.current=[]};
 const later=(run:()=>void,ms:number)=>{timers.current.push(setTimeout(run,ms))};
 useEffect(()=>()=>{clearTimers();cancelAnimationFrame(frame.current)},[]);
 useEffect(()=>{const timer=setTimeout(()=>{try{setSound(localStorage.getItem(SOUND_KEY)!=='off')}catch{}setCanShakePhone('DeviceMotionEvent' in window&&window.matchMedia('(pointer: coarse)').matches)},0);return()=>clearTimeout(timer)},[]);
 const sfx=(kind:Parameters<typeof playFortuneSound>[0])=>{if(sound)try{playFortuneSound(kind)}catch{}};
 function toggleSound(){const next=!sound;setSound(next);try{localStorage.setItem(SOUND_KEY,next?'on':'off')}catch{}if(next)playFortuneSound('chime')}

 useEffect(()=>{
  if(phase!=='shaking')return;
  const timer=setInterval(()=>setShakeLine(value=>(value+1)%SHAKE_LINES.length),650);
  return()=>clearInterval(timer);
 },[phase]);

 const onPhoneShake=useEffectEvent(()=>{
  if(phase==='reveal'&&twistDone&&birthday)shake(birthday);
  else if(phase==='form'){const result=validateBirthday(day,month,year);if(result.ok){setError(null);shake(result.date)}}
 });
 useEffect(()=>{
  if(!canShakePhone||(phase!=='form'&&phase!=='reveal'))return;
  let last=0;
  const listen=(event:DeviceMotionEvent)=>{
   const a=event.accelerationIncludingGravity;if(!a)return;
   const force=Math.hypot(a.x??0,a.y??0,a.z??0);
   const now=Date.now();
   if(force>24&&now-last>1800){last=now;onPhoneShake()}
  };
  window.addEventListener('devicemotion',listen);
  return()=>window.removeEventListener('devicemotion',listen);
 },[canShakePhone,phase]);
 function askMotionPermission(){
  const request=(window.DeviceMotionEvent as unknown as MotionPermission|undefined)?.requestPermission;
  if(canShakePhone&&request)void request().catch(()=>{});
 }

 const reading=birthday?getBirthdayReading(birthday):null;
 const match=birthday?getCoupleMatch(birthday):null;

 const target=match?.percent??0;
 useEffect(()=>{
  if(phase!=='reveal'||!twistDone||!target)return;
  const duration=motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches?1500:0;
  let start=0;
  const step=(now:number)=>{if(!start)start=now;const p=duration?Math.min(1,(now-start)/duration):1;setMeter(Math.round(target*(1-Math.pow(1-p,3))));if(p<1)frame.current=requestAnimationFrame(step)};
  frame.current=requestAnimationFrame(step);
  return()=>cancelAnimationFrame(frame.current);
 },[phase,twistDone,target,motion]);

 useEffect(()=>{if(phase==='reveal')heading.current?.focus({preventScroll:true})},[phase]);

 function burst(count:number,party=false){
  const el=canvas.current;if(!el||!animated())return;
  const box=el.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);
  el.width=box.width*ratio;el.height=box.height*ratio;
  const ctx=el.getContext('2d');if(!ctx)return;
  ctx.scale(ratio,ratio);
  const originY=Math.min(box.height*0.3,320);
  const bits=Array.from({length:count},()=>{
   const angle=-Math.PI/2+(Math.random()-0.5)*Math.PI*1.1,speed=6+Math.random()*9;
   return {x:box.width/2+(Math.random()-0.5)*80,y:originY,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,spin:(Math.random()-0.5)*0.35,rot:Math.random()*6,size:5+Math.random()*7,
    color:CONFETTI_COLORS[Math.floor(Math.random()*CONFETTI_COLORS.length)],shape:Math.floor(Math.random()*(party?5:4)),emoji:PARTY_EMOJI[Math.floor(Math.random()*PARTY_EMOJI.length)]};
  });
  cancelAnimationFrame(frame.current);
  let start=0;
  const tick=(now:number)=>{
   if(!start)start=now;const age=now-start;
   ctx.clearRect(0,0,box.width,box.height);
   ctx.globalAlpha=Math.max(0,1-Math.max(0,age-2200)/900);
   for(const b of bits){
    b.vy+=0.22;b.vx*=0.985;b.vy*=0.985;b.x+=b.vx;b.y+=b.vy;b.rot+=b.spin;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle=b.color;
    if(b.shape===0)ctx.fillRect(-b.size/2,-b.size/4,b.size,b.size/2);
    else if(b.shape===1){ctx.beginPath();ctx.arc(0,0,b.size/2.6,0,Math.PI*2);ctx.fill()}
    else if(b.shape===2){ctx.beginPath();ctx.ellipse(0,0,b.size/2.2,b.size/1.1,0,0,Math.PI*2);ctx.fill()}
    else if(b.shape===3){ctx.font=`${b.size*2}px serif`;ctx.textAlign='center';ctx.fillText('♡',0,b.size/2)}
    else{ctx.font=`${b.size*3}px serif`;ctx.textAlign='center';ctx.fillText(b.emoji,0,b.size)}
    ctx.restore();
   }
   if(age<3100)frame.current=requestAnimationFrame(tick);else ctx.clearRect(0,0,box.width,box.height);
  };
  frame.current=requestAnimationFrame(tick);
 }

 function shake(date:Birthday){
  clearTimers();setMeter(0);setShakeLine(Math.floor(Math.random()*SHAKE_LINES.length));
  let next=drawOmikuji(cryptoRandom);
  const couple=isCoupleName(name);
  if(couple)next={...next,level:COUPLE_LEVEL,twist:false};
  const special=next.level.id==='super';
  setBirthday(date);setDraw(next);setDraws(value=>value+1);
  if(!animated()){setTwistDone(true);setPhase('reveal');sfx(special?'fanfare':'chime');return}
  setTwistDone(!next.twist);setPhase('shaking');sfx('rattle');
  later(()=>{setPhase('stick');sfx('pop')},SHAKE_MS);
  later(()=>{setPhase('reveal');sfx('stamp');burst(special?280:next.twist?40:170,special);if(!next.twist)later(()=>sfx(special?'fanfare':'chime'),350)},SHAKE_MS+STICK_MS);
  if(next.twist){later(()=>sfx('wobble'),SHAKE_MS+STICK_MS+1100);later(()=>{setTwistDone(true);sfx('stamp');burst(240,true);later(()=>sfx('fanfare'),300)},SHAKE_MS+STICK_MS+TWIST_MS)}
  document.querySelector('.fortune-teller')?.scrollIntoView({behavior:'smooth',block:'start'});
 }

 function submit(event:FormEvent){
  event.preventDefault();
  askMotionPermission();
  const result=validateBirthday(day,month,year);
  if(!result.ok){setError(result.error);return}
  setError(null);shake(result.date);
 }

 function reset(){clearTimers();setPhase('form');setDraw(null);setTimeout(()=>firstInput.current?.focus(),0)}

 const stickLabel=(n:number)=>locale==='ja'?`第${n}番`:locale==='en'?`Fortune stick No. ${n}`:`Quẻ số ${n}`;
 const who=name.trim();
 const greeting=locale==='ja'?(who?`${who}さんのおみくじ`:'あなたのおみくじ'):locale==='en'?(who?`${who}, here is your fortune`:'Here is your fortune'):(who?`${who} ơi, quẻ của bạn đây!`:'Quẻ của bạn đây!');


 const pageUrl=typeof window==='undefined'?'':window.location.origin+window.location.pathname+'#funnygame';
 const streak=streakMessage(draws);
 const dateFields:Record<'day'|'month'|'year',ReactNode>={
  day:<label key="day"><span>{t('Ngày')}</span><input ref={locale==='ja'?undefined:firstInput} inputMode="numeric" autoComplete="bday-day" placeholder={locale==='ja'?'日':'DD'} value={day} onChange={e=>setDay(digitsOnly(e.target.value,2))} aria-invalid={!!error}/></label>,
  month:<label key="month"><span>{t('Tháng')}</span><input inputMode="numeric" autoComplete="bday-month" placeholder={locale==='ja'?'月':'MM'} value={month} onChange={e=>setMonth(digitsOnly(e.target.value,2))} aria-invalid={!!error}/></label>,
  year:<label key="year" className="fortune-year"><span>{t('Năm')}</span><input ref={locale==='ja'?firstInput:undefined} inputMode="numeric" autoComplete="bday-year" placeholder={locale==='ja'?'年':'YYYY'} value={year} onChange={e=>setYear(digitsOnly(e.target.value,4))} aria-invalid={!!error}/></label>,
 };
 const order:('day'|'month'|'year')[]=locale==='ja'?['year','month','day']:['day','month','year'];
 const showBad=!!draw?.twist&&!twistDone;

 return <section className={`fortune-teller phase-${phase}${draw?' level-'+draw.level.id:''}${draw?.level===COUPLE_LEVEL?' is-couple':''}${showBad?' is-twisting':''}${draws>=5?' is-dizzy':''}`}>
  <canvas ref={canvas} className="fortune-confetti" aria-hidden="true"/>
  <button type="button" className="fortune-sound-toggle" onClick={toggleSound} aria-pressed={sound} aria-label={t(sound?'Tắt âm thanh':'Bật âm thanh')} title={t(sound?'Tắt âm thanh':'Bật âm thanh')}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
  {phase==='reveal'&&<div className="fortune-sakura" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${-(i*0.9)%7}s`,animationDuration:`${6+(i%5)}s`}}/>)}</div>}

  {phase==='form'&&<form className="fortune-form" onSubmit={submit} noValidate>
   <svg className="fortune-torii" viewBox="0 0 120 80" aria-hidden="true"><path d="M8 16C40 22 80 22 112 16L109 25C80 29 40 29 11 25Z"/><path d="M20 32H100V38H20Z"/><path d="M30 26H38V78H30ZM82 26H90V78H82Z"/><path d="M56 30H64V38H56Z"/></svg>
   <span className="eyebrow">{t('QUẺ THẦN ĐẠO · CUNG HOÀNG ĐẠO')}</span>
   <h2>{t('Gieo một quẻ cho ngày vui')}</h2>
   <p className="fortune-intro">{t('Nhập ngày sinh, lắc ống quẻ và xem các vì sao (cùng Tiến & Hân) nhắn gì cho bạn hôm nay.')}</p>
   <label className="fortune-name">{t('Tên của bạn (không bắt buộc)')}<input value={name} maxLength={30} autoComplete="nickname" onChange={e=>setName(e.target.value)} placeholder={t('Để quẻ gọi tên bạn')}/></label>
   <fieldset className="fortune-date"><legend>{t('Ngày sinh')}</legend>{order.map(key=>dateFields[key])}</fieldset>
   {error&&<p className="fortune-error" role="alert">{t(ERRORS[error])}</p>}
   <button className="button fortune-go">{t('Lắc ống quẻ')} <span aria-hidden="true">⛩</span></button>
   {canShakePhone&&<p className="fortune-phone-hint">{t('📱 Mẹo: nhập ngày sinh xong, lắc mạnh điện thoại cũng gieo được quẻ!')}</p>}
   <small className="fortune-privacy">{t('Ngày sinh chỉ dùng để bói ngay trên máy của bạn: không lưu lại, không gửi đi đâu cả.')}</small>
  </form>}

  {(phase==='shaking'||phase==='stick')&&draw&&<div className="omikuji-stage" role="status" aria-live="polite">
   <div className="omikuji-box" aria-hidden="true">
    <span className="omikuji-stick"><b>{draw.number}</b></span>
    <span className="omikuji-body"><span lang="ja">御神籤</span></span>
   </div>
   <span className="omikuji-sound s1" aria-hidden="true">カラ</span><span className="omikuji-sound s2" aria-hidden="true">カラ</span><span className="omikuji-sound s3" aria-hidden="true">✦</span>
   <p>{phase==='shaking'?<span key={shakeLine} className="omikuji-joke">{SHAKE_LINES[shakeLine][locale]}</span>:<><b>{stickLabel(draw.number)}</b> {t('đã rơi ra!')}</>}</p>
  </div>}

  {phase==='reveal'&&draw&&reading&&match&&<div className="fortune-result">
   <article className="omikuji-paper">
    <header className="omikuji-paper-head"><span>{stickLabel(draw.number)}</span><span lang="ja">御神籤 · OMIKUJI</span></header>
    <div key={showBad?'bad':'good'} className={`fortune-stamp ${showBad?'is-bad':'is-good'}`}>
     <b lang="ja">{showBad?'凶':draw.level.kanji}</b>
     <span>{showBad?t('Hung…?'):draw.level.name[locale]}</span>
    </div>
    <h2 ref={heading} tabIndex={-1}>{greeting}</h2>
    <p className="fortune-level-message" role="status" aria-live="polite">{showBad?t('Khoan đã, hình như có gì đó sai sai…'):draw.twist?OMIKUJI_TWIST_MESSAGE[locale]:draw.level.message[locale]}</p>
    {twistDone&&<dl className="omikuji-lines">{draw.lines.map((line,i)=><div key={line.category.id} style={{'--i':i} as CSSProperties}><dt><b lang="ja">{line.category.kanji}</b><small>{line.category.name[locale]}</small></dt><dd>{line.text[locale]}</dd></div>)}</dl>}
   </article>

   {twistDone&&<>
    <div className="fortune-cards">
     <article className="fortune-card" style={{'--i':0} as CSSProperties}><span className="fortune-card-icon" aria-hidden="true">{reading.zodiac.symbol}</span><span className="eyebrow">{t('CUNG HOÀNG ĐẠO')}</span><h3>{reading.zodiac.name[locale]}</h3><p>{reading.zodiac.trait[locale]}</p></article>
     <article className="fortune-card" style={{'--i':1} as CSSProperties}><span className={`fortune-card-icon fortune-number${reading.number.label.length>2?' is-long':''}`} aria-hidden="true">{reading.number.label}</span><span className="eyebrow">{t('SỐ CHỦ ĐẠO · THẦN SỐ HỌC')}</span><h3>{reading.number.title[locale]}</h3><p className="fortune-keywords">{reading.number.keywords[locale]}</p><p>{reading.number.description[locale]}</p><p className="fortune-advice"><b>{t('Gợi ý tại tiệc')}:</b> {reading.number.advice[locale]}</p><small className="fortune-calc">{reading.calculation}</small></article>
     <article className="fortune-card" style={{'--i':2} as CSSProperties}><span className="fortune-card-icon" aria-hidden="true">🧧</span><span className="eyebrow">{t('BÙA MAY MẮN THEO THẦN SỐ HỌC')}</span><ul className="fortune-lucky">
      <li><small>{t('Số may mắn')}</small><span className="fortune-lucky-numbers">{reading.number.luckyNumbers.map(n=><b key={n}>{n}</b>)}</span></li>
      <li><small>{t('Màu may mắn')}</small><span className="fortune-swatch" style={{background:reading.number.color.hex}} aria-hidden="true"/>{reading.number.color.name[locale]}</li>
      <li><small>{t('Vật may mắn')}</small>{reading.number.item[locale]}</li>
      <li><small>{t('Hướng')}</small>{draw.lucky.direction[locale]}</li>
     </ul></article>
     <article className="fortune-card fortune-quest" style={{'--i':3} as CSSProperties}><span className="fortune-card-icon" aria-hidden="true">{draw.quest.icon}</span><span className="eyebrow">{t('NHIỆM VỤ TẠI TIỆC')}</span><h3>{draw.quest.title[locale]}</h3><p>{draw.quest.message[locale]}</p><strong>{draw.quest.mission[locale]}</strong></article>
    </div>
    <div className="fortune-meter">
     <span className="eyebrow">{t('Độ hợp vía với Tiến & Hân')}</span>
     <div className="fortune-meter-value"><b>{meter}</b>%</div>
     <div className="fortune-meter-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={match.percent} aria-label={t('Độ hợp vía với Tiến & Hân')}><span style={{width:`${meter}%`}}/></div>
     <p>{match.title[locale]}</p>
    </div>
    <div className="fortune-actions">
     <button type="button" className="button" onClick={()=>birthday&&shake(birthday)}>{t('Lắc thêm quẻ nữa')} <span aria-hidden="true">↻</span></button>
     <button type="button" className="text-link" onClick={reset}>{t('Đổi ngày sinh')}</button>
    </div>
    {streak&&<p className="fortune-streak" key={draws}>{streak[locale]}</p>}
    {canShakePhone&&<p className="fortune-phone-hint">{t('📱 Lắc điện thoại để gieo quẻ khác!')}</p>}
    <FortuneShare
     caption={shareCaption({locale,stick:draw.number,kanji:draw.level.kanji,levelName:draw.level.name[locale],levelId:draw.level.id,twist:draw.twist,couple:draw.level===COUPLE_LEVEL,loveLine:draw.lines.find(line=>line.category.id==='love')?.text[locale],zodiacSymbol:reading.zodiac.symbol,zodiacName:reading.zodiac.name[locale],lifeNumber:reading.number.label,luckyNumbers:reading.number.luckyNumbers,luckyColor:reading.number.color.name[locale],mission:draw.quest.mission[locale],match:match.percent,url:pageUrl,name:who})}
     url={pageUrl}
     fileName={`que-${draw.number}-${draw.level.id}.png`}
     card={{stickLabel:stickLabel(draw.number),kanji:draw.level.kanji,levelName:draw.level.name[locale],greeting,message:draw.twist?OMIKUJI_TWIST_MESSAGE[locale]:draw.level.message[locale],
      zodiac:`${reading.zodiac.symbol} ${reading.zodiac.name[locale]} · ${t('Số chủ đạo')} ${reading.number.label}`,number:`${t('Số may mắn')} ${reading.number.luckyNumbers.join(' · ')} · ${reading.number.color.name[locale]}`,
      mission:`${draw.quest.icon} ${draw.quest.mission[locale]}`,matchLabel:t('Độ hợp vía với Tiến & Hân'),match:match.percent,footer:'Tiến & Hân · Lời Hẹn',url:pageUrl}}/>
   </>}
  </div>}
  <p className="gift-demo-note">{t('Trò chơi cho vui, không phải lời tiên tri thật. Ở đám cưới thì quẻ nào cũng là quẻ tốt!')}</p>
 </section>;
}
