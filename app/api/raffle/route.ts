import { env } from 'cloudflare:workers';
import { getDb } from '../../../db';
import { raffleResults } from '../../../db/schema';
import { desc, eq } from 'drizzle-orm';
import { trustedMutationOrigin } from '../../../lib/api-request';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{return json(await getDb().select({id:raffleResults.id,name:raffleResults.name,prize:raffleResults.prize,createdAt:raffleResults.createdAt,participantCount:raffleResults.participantCount}).from(raffleResults).orderBy(desc(raffleResults.createdAt)))}catch{return json({error:'Chưa tải được kết quả bốc thăm.'},503)}}
export async function POST(req:Request){
 const token=(env as unknown as Record<string,string>).ADMIN_TOKEN;
 if(!token||req.headers.get('Authorization')!==`Bearer ${token}`)return json({error:'Chỉ ban tổ chức được quay giải.'},401);
 if(!trustedMutationOrigin(req))return json({error:'Nguồn yêu cầu không hợp lệ.'},403);
 try {
  const b=await req.json() as {id?:unknown;prize?:unknown;names?:unknown};
  if(typeof b.id!=='string'||! /^[a-f0-9-]{36}$/i.test(b.id)||typeof b.prize!=='string'||!b.prize.trim()||b.prize.length>120||!Array.isArray(b.names)||b.names.length<1||b.names.length>500||b.names.some(n=>typeof n!=='string'||!n.trim()||n.length>100))return json({error:'Nhập tên giải và 1–500 người tham gia (tối đa 100 ký tự mỗi tên).'},400);
  const db=getDb();const prior=await db.select().from(raffleResults).where(eq(raffleResults.id,b.id));if(prior.length)return json(prior[0]);
  const winners=await db.select({key:raffleResults.winnerKey}).from(raffleResults);const used=new Set(winners.map(w=>w.key));
  const pool=new Map<string,string>();for(const n of b.names as string[]){const name=n.trim().replace(/\s+/g,' '),key=name.normalize('NFC').toLocaleLowerCase('vi');if(!used.has(key))pool.set(key,name)}
  const entries=[...pool];if(!entries.length)return json({error:'Không còn người đủ điều kiện: mọi tên đã trúng quà.'},400);
  const limit=Math.floor(4294967296/entries.length)*entries.length;let value:number;do{value=crypto.getRandomValues(new Uint32Array(1))[0]}while(value>=limit);
  const [winnerKey,name]=entries[value%entries.length];const result={id:b.id,name,winnerKey,prize:b.prize.trim(),participantCount:entries.length,createdAt:new Date().toISOString()};
  const saved=await db.insert(raffleResults).values(result).onConflictDoNothing().returning();
  if(!saved.length){const retry=await db.select().from(raffleResults).where(eq(raffleResults.id,b.id));return retry.length?json(retry[0]):json({error:'Một lượt khác vừa chọn người này. Bấm quay lại để chọn người còn lại.'},409)}
  return json(result,201);
 }catch{return json({error:'Chưa xác nhận được kết quả. Thử lại cùng lượt để tránh quay trùng.'},503)}
}
