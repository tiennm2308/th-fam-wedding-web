'use client';
import {useEffect,useRef,useState} from 'react';
import {Copy,Download,Share2} from 'lucide-react';
import {useLanguage} from './Language';
import {renderFortuneCard,type FortuneCardData} from '../../lib/fortune-card';

type Props={caption:string;url:string;card:FortuneCardData;fileName:string};

async function copyText(value:string){
 try{await navigator.clipboard.writeText(value);return true}catch{}
 const area=document.createElement('textarea');
 area.value=value;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';
 document.body.appendChild(area);area.select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}
 area.remove();return ok;
}

function download(blob:Blob,fileName:string){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(blob);link.download=fileName;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}

export default function FortuneShare({caption,url,card,fileName}:Props){
 const {t}=useLanguage();
 const [status,setStatus]=useState('');
 const [image,setImage]=useState<Blob|null>(null);
 const [canNativeShare,setCanNativeShare]=useState(false);
 const cardKey=JSON.stringify(card);
 const latest=useRef(cardKey);

 useEffect(()=>{
  latest.current=cardKey;
  let cancelled=false;
  void renderFortuneCard(JSON.parse(cardKey) as FortuneCardData).then(blob=>{if(!cancelled&&latest.current===cardKey)setImage(blob)}).catch(()=>{});
  return()=>{cancelled=true};
 },[cardKey]);

 useEffect(()=>{
  const timer=setTimeout(()=>setCanNativeShare(typeof navigator.share==='function'),0);
  return()=>clearTimeout(timer);
 },[]);

 const imageFile=()=>image?new File([image],fileName,{type:'image/png'}):null;
 const say=(message:string)=>setStatus(t(message));

 async function facebook(){
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,'_blank','noopener,noreferrer,width=640,height=640');
  say(await copyText(caption)?'Đã chép lời quẻ. Dán vào bài đăng Facebook nhé!':'Facebook đã mở. Bạn chép lời quẻ ở ô bên dưới nhé.');
 }

 async function tiktok(){
  const file=imageFile();
  if(file&&navigator.canShare?.({files:[file]})){
   await copyText(caption);
   try{await navigator.share({files:[file],text:caption});say('Chọn TikTok trong bảng chia sẻ, lời quẻ đã được chép sẵn để dán.')}catch{}
   return;
  }
  window.open('https://www.tiktok.com/upload','_blank','noopener,noreferrer');
  if(image)download(image,fileName);
  await copyText(caption);
  say(image?'Đã lưu ảnh quẻ và chép lời quẻ. Tải ảnh lên TikTok rồi dán lời nhé!':'Đã chép lời quẻ. Ảnh quẻ đang được chuẩn bị, bạn bấm “Lưu ảnh quẻ” sau giây lát nhé.');
 }

 async function more(){
  const file=imageFile();
  try{
   if(file&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file],text:caption});
   else await navigator.share({text:caption,url});
  }catch{}
 }

 async function copy(){say(await copyText(caption)?'Đã chép lời quẻ ✓':'Chưa chép được. Bạn chọn chữ trong ô rồi chép tay nhé.')}
 function save(){if(image){download(image,fileName);say('Đã lưu ảnh quẻ ✓')}}

 return <div className="fortune-share">
  <span className="eyebrow">{t('KHOE QUẺ VỚI BẠN BÈ')}</span>
  <div className="fortune-share-buttons">
   <button type="button" className="fortune-share-btn is-facebook" onClick={()=>void facebook()}><span className="fortune-share-mark" aria-hidden="true">f</span>Facebook</button>
   <button type="button" className="fortune-share-btn is-tiktok" onClick={()=>void tiktok()}><span className="fortune-share-mark" aria-hidden="true">♪</span>TikTok</button>
   {canNativeShare&&<button type="button" className="fortune-share-btn" onClick={()=>void more()}><Share2 size={17} aria-hidden="true"/>{t('Ứng dụng khác')}</button>}
   <button type="button" className="fortune-share-btn" onClick={()=>void copy()}><Copy size={17} aria-hidden="true"/>{t('Chép lời quẻ')}</button>
   <button type="button" className="fortune-share-btn" onClick={save} disabled={!image}><Download size={17} aria-hidden="true"/>{t('Lưu ảnh quẻ')}</button>
  </div>
  <label className="fortune-share-caption"><span>{t('Lời quẻ để dán')}</span><textarea readOnly rows={7} value={caption} onFocus={e=>e.currentTarget.select()}/></label>
  <p className="fortune-share-status" role="status" aria-live="polite">{status}</p>
 </div>;
}
