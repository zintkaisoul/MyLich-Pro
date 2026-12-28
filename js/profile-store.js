import {validateProfile,validateProfiles,serializeProfiles,parseProfiles,PROFILE_LIMIT} from './birth-profile.js';
export const profileKey=url=>'mylich-birth-profile-v1:'+encodeURIComponent(new URL('./',url).pathname);
export function createProfileStore(storage,key){
 let records=[],issue='',corrupt=false;
 function refresh(){
  try{
   const text=storage.getItem(key);
   if(text===null){records=[];issue='';corrupt=false;return}
   try{const data=JSON.parse(text);if(data?.schema!==1)throw Error();records=validateProfiles(data.profiles);issue='';corrupt=false}
   catch{issue='Dữ liệu hồ sơ không đọc được; không tự ghi đè. Hãy dùng bản sao lưu để Thay thế.';corrupt=true;records=[]}
  }catch{issue='Không truy cập được bộ nhớ thiết bị. Vẫn có thể tra cứu không lưu.';corrupt=false;records=[]}
 }
 function save(list){
  const valid=validateProfiles(list);
  try{storage.setItem(key,JSON.stringify({schema:1,profiles:valid}))}catch{throw Error('Không lưu được hồ sơ. Bộ nhớ bị chặn hoặc đã đầy; dữ liệu cũ không bị thay đổi.')}
  records=valid;issue='';corrupt=false;
 }
 const list=()=>records.map(p=>({...p}));
 refresh();
 return {key,list,refresh,get issue(){return issue},get corrupt(){return corrupt},
  upsert(p){const x=validateProfile(p);refresh();if(issue)throw Error(issue);const next=list(),i=next.findIndex(r=>r.id===x.id);if(i<0){if(next.length>=PROFILE_LIMIT)throw Error('Đã đạt giới hạn '+PROFILE_LIMIT+' hồ sơ.');next.push(x)}else next[i]=x;save(next);return x},
  remove(id){refresh();if(issue)throw Error(issue);save(records.filter(p=>p.id!==id))},
  export(){refresh();if(issue)throw Error(issue);return serializeProfiles(records)},
  parse:parseProfiles,
  restore(items,mode){const v=validateProfiles(items);refresh();if(issue&&!(corrupt&&mode==='replace'))throw Error(issue);if(mode==='replace'){save(v);return {total:v.length,added:v.length,skipped:0}}if(mode!=='merge')throw Error('Phương thức khôi phục không hợp lệ.');const ids=new Set(records.map(p=>p.id)),added=v.filter(r=>!ids.has(r.id));save([...records,...added]);return {total:records.length,added:added.length,skipped:v.length-added.length}}
 };
}
export function browserProfileStore(){let storage;try{storage=window.localStorage}catch{storage={getItem(){throw Error()},setItem(){throw Error()}}}return createProfileStore(storage,profileKey(location.href))}
