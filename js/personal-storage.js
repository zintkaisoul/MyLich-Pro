// Scope-specific storage so other PWA projects on the same host remain separate.
import {EVENT_LIMIT,validateEvent,validateEvents,serializeBackup,parseBackup} from './personal-events.js';
export function personalStorageKey(url){
 const scope=new URL('./',url).pathname;
 return 'mylich-personal-v1:'+encodeURIComponent(scope);
}
export function createPersonalStore(storage,key){
 let events=[],issue='',rawInvalid=false;
 function read(){
  try{
   const raw=storage.getItem(key);
   if(raw===null){events=[];issue='';rawInvalid=false;return;}
   try {
    const o=JSON.parse(raw);
    if(o?.schema!==1)throw new Error('schema');
    events=validateEvents(o.events);issue='';rawInvalid=false;
   } catch {issue='Dữ liệu lưu trên thiết bị không đọc được. Không tự ghi đè; hãy khôi phục từ bản sao lưu bằng chế độ Thay thế.';rawInvalid=true;}
  }catch{issue='Không thể truy cập bộ nhớ thiết bị. Hãy cấp quyền lưu dữ liệu hoặc mở lại ứng dụng.';rawInvalid=false;}
 }
 read();
 function save(next){
  const valid=validateEvents(next);
  try{storage.setItem(key,JSON.stringify({schema:1,events:valid}))}catch{throw new Error('Không lưu được dữ liệu. Bộ nhớ có thể bị chặn hoặc đã đầy; dữ liệu hiện tại không bị thay đổi.')}
  events=valid;issue='';rawInvalid=false;
 }
 const copy=()=>events.map(e=>({...e}));
 return {
  key,list:copy,get issue(){return issue},get corrupt(){return rawInvalid},
  refresh(){read();return copy()},
  upsert(event){
   const e=validateEvent(event);read();if(issue)throw new Error(issue);
   const existing=events.findIndex(x=>x.id===e.id),next=copy();
   if(existing<0){if(next.length>=EVENT_LIMIT)throw new Error('Đã đạt giới hạn '+EVENT_LIMIT+' sự kiện.');next.push(e)}else next[existing]=e;
   save(next);return {...e};
  },
  remove(id){read();if(issue)throw new Error(issue);const next=events.filter(e=>e.id!==id);if(next.length===events.length)return false;save(next);return true},
  exportBackup(){read();if(issue)throw new Error(issue);return serializeBackup(events)},
  parseBackup,
  restore(imported,mode){
   const valid=validateEvents(imported);if(!['merge','replace'].includes(mode))throw new Error('Chọn phương thức khôi phục.');
   read();if(issue&&!(rawInvalid&&mode==='replace'))throw new Error(issue);
   if(mode==='replace'){save(valid);return {added:valid.length,skipped:0,total:valid.length}}
   const ids=new Set(events.map(e=>e.id)),newItems=valid.filter(e=>!ids.has(e.id));const next=[...events,...newItems];
   if(next.length>EVENT_LIMIT)throw new Error('Gộp vượt quá '+EVENT_LIMIT+' sự kiện. Hãy sao lưu rồi xóa bớt hoặc chọn Thay thế.');
   save(next);return {added:newItems.length,skipped:valid.length-newItems.length,total:next.length};
  }
 };
}
export function browserPersonalStore(){
 let storage;try{storage=window.localStorage}catch{storage={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}}}
 return createPersonalStore(storage,personalStorageKey(window.location.href));
}
