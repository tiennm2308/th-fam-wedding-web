import { getDb } from '../../../db';
import { responses } from '../../../db/schema';
import { trustedMutationOrigin } from '../../../lib/api-request';
export async function POST(req:Request){
 if(!trustedMutationOrigin(req))return new Response(null,{status:403});
 try{let b:Record<string,unknown>;try{const raw:unknown=await req.json();if(!raw||typeof raw!=='object'||Array.isArray(raw))throw 0;b=raw as Record<string,unknown>}catch{return Response.json({error:'Dữ liệu gửi lên không hợp lệ.'},{status:400})}if(b.website)return new Response(null,{status:400});const name=typeof b.name==='string'?b.name.trim():'';const contact=typeof b.contact==='string'?b.contact.trim():'';const note=typeof b.note==='string'?b.note.trim():'';const guests=Number(b.guests);
 if(!name||name.length>80||!contact||contact.length>150||note.length>1000||(typeof b.attendance!=='string'||!['yes','no'].includes(b.attendance))||!Number.isInteger(guests)||guests<1||guests>10)return Response.json({error:'Vui lòng kiểm tra tên, liên hệ và số người (1–10).'},{status:400});
 await getDb().insert(responses).values({id:crypto.randomUUID(),name,contact,note,attendance:b.attendance,guests:b.attendance==='no'?0:guests,createdAt:new Date().toISOString()});return Response.json({ok:true},{status:201});
 }catch{return Response.json({error:'Chưa lưu được phản hồi. Bạn thử lại nhé.'},{status:503})}
}
