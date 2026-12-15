import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Private snapshots only. Never write guest information into public/ or Git.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const production='https://tien-han-wedding-new-start.tamerowan2.chatgpt.site';
const origin=process.argv[2]||production;
if(![production,'http://127.0.0.1:5173'].includes(origin))throw Error('Chỉ xuất từ website cưới đã cấu hình hoặc bản localhost.');
const output=path.resolve(process.argv[3]||path.join(root,'..','DuLieuKhachMoi'));
if(output===root||output.startsWith(root+path.sep))throw Error('Chọn thư mục ngoài kho mã nguồn để lưu thông tin khách.');

let token=process.env.ADMIN_TOKEN;
if(!token){
 const vars=await fs.readFile(path.join(root,'.dev.vars'),'utf8');
 const match=vars.match(/^\s*ADMIN_TOKEN\s*=\s*(.+?)\s*$/m);
 token=match?.[1]?.replace(/^(["'])(.*)\1$/,'$2');
}
if(!token)throw Error('Chưa có mã quản trị trong biến ADMIN_TOKEN hoặc .dev.vars.');
const targets=[{kind:'responses',file:'tham-gia.csv'},{kind:'wishes',file:'loi-chuc.csv'}];
for(const target of targets){
 try{await fs.access(path.join(output,target.file));throw Error(`File ${target.file} đã tồn tại. Chọn thư mục mới để giữ bản trước.`)}
 catch(error){if(error.code!=='ENOENT')throw error}
}
const records=await Promise.all(targets.map(async target=>{
 const response=await fetch(`${origin}/api/admin?kind=${target.kind}&format=csv`,{
  headers:{Authorization:`Bearer ${token}`,Accept:'text/csv'},redirect:'error',signal:AbortSignal.timeout(20000),
 });
 if(!response.ok)throw Error(`Không xuất được ${target.file} (HTTP ${response.status}).`);
 if(!response.headers.get('content-type')?.includes('text/csv'))throw Error('Máy chủ chưa cung cấp file CSV.');
 return {...target,body:Buffer.from(await response.arrayBuffer())};
}));
await fs.mkdir(output,{recursive:true,mode:0o700});
const written=[];
try{
 for(const record of records){const file=path.join(output,record.file);await fs.writeFile(file,record.body,{flag:'wx',mode:0o600});written.push(file)}
}catch(error){await Promise.all(written.map(file=>fs.unlink(file)));throw error}
console.log(`Đã lưu 2 file riêng vào ${output}.`);
console.log('Đây là bản lưu tại thời điểm xuất. Dữ liệu mới nhất và chức năng xóa nằm ở /admin.');
