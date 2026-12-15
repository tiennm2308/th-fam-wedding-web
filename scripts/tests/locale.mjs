import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../../lib/i18n/locale.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {resolveLocale,LANGUAGE_KEY,readSavedLocale,saveLocalePreference}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
assert.equal(resolveLocale('VN',['ja-JP']),'vi');
assert.equal(resolveLocale('JP',['vi-VN']),'ja');
assert.equal(resolveLocale('GB',['vi-VN']),'en');
assert.equal(resolveLocale(null,['fr-FR','ja-JP']),'ja');
assert.equal(resolveLocale('XX',['vi-VN']),'vi');
assert.equal(resolveLocale(undefined,['fr-FR']),'en');
assert.equal(resolveLocale(null,['en-US'],'Asia/Tokyo'),'ja');
assert.equal(resolveLocale(null,['en-US'],'Asia/Ho_Chi_Minh'),'vi');
assert.equal(resolveLocale(null,['vi-VN'],'Europe/Paris'),'en');
assert.equal(resolveLocale('VN',['en-US'],'Asia/Tokyo'),'vi');

// Exercise persistence with isolated browser storage adapters, without touching real preferences.
const unavailable=()=>{throw new Error('Storage unavailable')};
function memoryStorage(initial={}){
 const values=new Map(Object.entries(initial));
 return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function withPreferences(options,check){
 const oldWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 const oldDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
 const local=options.local??memoryStorage(),session=options.session??memoryStorage();
 let cookie=options.cookie??'',lastCookie='';
 const windowMock={location:{protocol:options.protocol??'https:'}};
 Object.defineProperties(windowMock,{
  localStorage:{get:options.localThrows?unavailable:()=>local},
  sessionStorage:{get:options.sessionThrows?unavailable:()=>session},
 });
 const documentMock={};
 Object.defineProperty(documentMock,'cookie',{
  get:options.cookieThrows?unavailable:()=>cookie,
  set:options.cookieThrows?unavailable:value=>{lastCookie=value;cookie=value.split(';')[0]},
 });
 Object.defineProperty(globalThis,'window',{configurable:true,value:windowMock});
 Object.defineProperty(globalThis,'document',{configurable:true,value:documentMock});
 try{check({local,session,cookieWrite:()=>lastCookie})}finally{
  if(oldWindow)Object.defineProperty(globalThis,'window',oldWindow);else delete globalThis.window;
  if(oldDocument)Object.defineProperty(globalThis,'document',oldDocument);else delete globalThis.document;
 }
}
assert.equal(LANGUAGE_KEY,'wedding-language','Choices made on older site versions must remain valid');
withPreferences({local:memoryStorage({'wedding-language':'ja'}),cookie:'wedding-language=en',session:memoryStorage({'wedding-language':'vi'})},()=>{
 assert.equal(readSavedLocale(),'ja','Existing local preference wins over fallbacks');
});
withPreferences({local:memoryStorage({'wedding-language':'invalid'}),cookie:'unrelated=1; wedding-language=en'},()=>{
 assert.equal(readSavedLocale(),'en','Ignore corrupt local value and use cookie');
});
withPreferences({cookie:'wedding-language-other=vi; wedding-language=%E0%A4%A',session:memoryStorage({'wedding-language':'ja'})},()=>{
 assert.equal(readSavedLocale(),'ja','Malformed or similarly named cookies do not prevent session fallback');
});
withPreferences({localThrows:true,cookie:'wedding-language=vi'},()=>assert.equal(readSavedLocale(),'vi'));
withPreferences({localThrows:true,cookieThrows:true,session:memoryStorage({'wedding-language':'en'})},()=>assert.equal(readSavedLocale(),'en'));
withPreferences({localThrows:true,cookieThrows:true,sessionThrows:true},()=>{
 assert.equal(readSavedLocale(),null);
 assert.doesNotThrow(()=>saveLocalePreference('ja'),'Blocked storage must not interrupt language selection');
});
withPreferences({local:memoryStorage({'wedding-language':'ja'})},({local,session,cookieWrite})=>{
 saveLocalePreference('en');
 assert.equal(local.getItem(LANGUAGE_KEY),'en');
 assert.equal(session.getItem(LANGUAGE_KEY),'en');
 assert.equal(readSavedLocale(),'en','New manual choice replaces the prior selection');
 assert.match(cookieWrite(),/^wedding-language=en;/);
 assert.match(cookieWrite(),/Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/);
});
withPreferences({localThrows:true},({session,cookieWrite})=>{
 saveLocalePreference('ja');
 assert.equal(readSavedLocale(),'ja','Cookie preserves selection when local storage is inaccessible');
 assert.equal(session.getItem(LANGUAGE_KEY),'ja');
 assert.match(cookieWrite(),/^wedding-language=ja;/);
});
const quotaLimited=memoryStorage({'wedding-language':'ja'});
quotaLimited.setItem=unavailable;
withPreferences({local:quotaLimited},({local})=>{
 saveLocalePreference('en');
 assert.equal(local.getItem(LANGUAGE_KEY),null,'A stale readable preference is removed when writes fail');
 assert.equal(readSavedLocale(),'en','Cookie/session retains the new choice after a quota failure');
});
withPreferences({protocol:'http:'},({local,cookieWrite})=>{
 saveLocalePreference('vi');
 assert.equal(readSavedLocale(),'vi');
 assert.doesNotMatch(cookieWrite(),/Secure/,'Local HTTP preview must retain its cookie');
 saveLocalePreference('fr');
 assert.equal(local.getItem(LANGUAGE_KEY),'vi','Unsupported values never replace a valid preference');
});
const messages=JSON.parse(fs.readFileSync(new URL('../../lib/i18n/messages.json',import.meta.url)));
for(const [key,value]of Object.entries(messages)){assert.ok(value.en&&value.ja,`Incomplete: ${key}`)}
console.log('PASS: saved-choice precedence, storage/cookie fallbacks, manual persistence, country/device detection, complete English/Japanese dictionary.');
