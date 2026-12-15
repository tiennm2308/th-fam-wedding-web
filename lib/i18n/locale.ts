export type Locale = 'vi'|'en'|'ja';
export const isLocale=(value:unknown):value is Locale=>value==='vi'||value==='en'||value==='ja';
export const LANGUAGE_KEY='wedding-language';

// Keep the existing key so choices made on previous site versions still apply.
export function readSavedLocale():Locale|null {
 try{const saved=window.localStorage.getItem(LANGUAGE_KEY);if(isLocale(saved))return saved}catch{}
 try{
  const value=document.cookie.split(';').map(part=>part.trim()).find(part=>part.startsWith(LANGUAGE_KEY+'='))?.slice(LANGUAGE_KEY.length+1);
  const saved=value?decodeURIComponent(value):null;if(isLocale(saved))return saved;
 }catch{}
 try{const saved=window.sessionStorage.getItem(LANGUAGE_KEY);if(isLocale(saved))return saved}catch{}
 return null;
}

export function saveLocalePreference(locale:Locale):void {
 if(!isLocale(locale))return;
 try{window.localStorage.setItem(LANGUAGE_KEY,locale)}catch{
  // A full store can still allow reads. Drop the stale value so the cookie or
  // session fallback can restore the newer choice on the next visit.
  try{window.localStorage.removeItem(LANGUAGE_KEY)}catch{}
 }
 try{window.sessionStorage.setItem(LANGUAGE_KEY,locale)}catch{}
 try{document.cookie=`${LANGUAGE_KEY}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol==='https:'?'; Secure':''}`}catch{}
}
export function resolveLocale(country?:string|null,languages:readonly string[]=[],timeZone?:string):Locale {
 const code=country?.toUpperCase();
 if(code==='VN')return 'vi';if(code==='JP')return 'ja';
 if(code&&/^[A-Z]{2}$/.test(code)&&!['XX','T1'].includes(code))return 'en';
 if(timeZone==='Asia/Tokyo')return 'ja';
 if(timeZone==='Asia/Ho_Chi_Minh'||timeZone==='Asia/Saigon')return 'vi';
 if(timeZone&&timeZone.includes('/')&&!timeZone.startsWith('Etc/'))return 'en';
 for(const language of languages){const base=language.toLowerCase().split(/[-_]/)[0];if(isLocale(base))return base;}
 return 'en';
}
