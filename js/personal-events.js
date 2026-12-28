// Pure calendar and recurrence logic. All dates are civil dates in Vietnam.
import {MIN_YEAR,MAX_YEAR,MIN_DATE,MAX_DATE,iso,dateParts,validDate,toSolar,lunarDate} from './lunar-engine.js';
export const EVENT_TYPES=Object.freeze({anniversary:'Kỷ niệm',memorial:'Ngày giỗ',birthday:'Sinh nhật',appointment:'Lịch hẹn',note:'Ghi chú',other:'Khác'});
export const EVENT_LIMIT=500, TITLE_LIMIT=120, NOTE_LIMIT=2000, BACKUP_LIMIT=8*1024*1024;
export const BACKUP_FORMAT='MyLich-Personal-1';
const idPattern=/^[A-Za-z0-9_-]{1,80}$/;
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function newEventId(){
 if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();
 if(!globalThis.crypto?.getRandomValues)throw new Error('Trình duyệt không hỗ trợ tạo mã sự kiện an toàn.');
 return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
}
const allowed=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function originalDate(event){
 return event.calendar==='solar'?(validDate(iso(event.year,event.month,event.day))?iso(event.year,event.month,event.day):null):toSolar(event.day,event.month,event.year,event.leap);
}
export function validateEvent(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Sự kiện không hợp lệ.');
 if(typeof input.id!=='string'||!idPattern.test(input.id))throw new Error('Mã sự kiện không hợp lệ.');
 if(!allowed(EVENT_TYPES,input.type))throw new Error('Loại sự kiện không hợp lệ.');
 if(typeof input.title!=='string'||!input.title.trim()||input.title.length>TITLE_LIMIT)throw new Error('Nhập tên sự kiện, tối đa '+TITLE_LIMIT+' ký tự.');
 if(typeof input.note!=='string'||input.note.length>NOTE_LIMIT)throw new Error('Ghi chú tối đa '+NOTE_LIMIT+' ký tự.');
 if(!['solar','lunar'].includes(input.calendar)||!['once','yearly'].includes(input.repeat))throw new Error('Lịch hoặc quy tắc lặp không hợp lệ.');
 if(![input.year,input.month,input.day].every(Number.isInteger)||input.year<MIN_YEAR-1||input.year>MAX_YEAR||input.month<1||input.month>12||input.day<1||input.day>31)throw new Error('Ngày không hợp lệ hoặc ngoài phạm vi 1800–2199.');
 if(typeof input.leap!=='boolean'||!['last','skip'].includes(input.missingDay)||!['regular','skip'].includes(input.leapFallback))throw new Error('Quy tắc tháng thiếu/tháng nhuận không hợp lệ.');
 if(input.calendar==='solar'&&input.leap)throw new Error('Lịch dương không có tháng nhuận.');
 const event={id:input.id,type:input.type,title:input.title.trim(),note:input.note,calendar:input.calendar,year:input.year,month:input.month,day:input.day,leap:input.leap,repeat:input.repeat,missingDay:input.missingDay,leapFallback:input.leapFallback};
 if(!originalDate(event))throw new Error('Ngày gốc không tồn tại trong lịch đã chọn. Kiểm tra ngày và tháng nhuận.');
 return event;
}
export function validateEvents(input){
 if(!Array.isArray(input)||input.length>EVENT_LIMIT)throw new Error('Tệp không hợp lệ hoặc vượt quá '+EVENT_LIMIT+' sự kiện.');
 const ids=new Set();
 return input.map((item,i)=>{let event;try{event=validateEvent(item)}catch(err){throw new Error('Sự kiện '+(i+1)+': '+err.message)}if(ids.has(event.id))throw new Error('Tệp có mã sự kiện trùng lặp.');ids.add(event.id);return event});
}
export function serializeBackup(events,now=new Date()){
 return JSON.stringify({format:BACKUP_FORMAT,exportedAt:now.toISOString(),events:validateEvents(events)},null,2);
}
export function parseBackup(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>BACKUP_LIMIT)throw new Error('Tệp sao lưu vượt quá 8 MB.');
 let obj;try{obj=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw new Error('Tệp không phải JSON hợp lệ.')}
 if(!obj||obj.format!==BACKUP_FORMAT)throw new Error('Không phải tệp sao lưu MyLịch Pro tương thích.');
 return validateEvents(obj.events);
}
export function dayDistance(from,to){
 if(!validDate(from)||!validDate(to))throw new RangeError('Ngày ngoài phạm vi.');
 return Math.round((Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000);
}
function boundaryYear(s,calendar){return calendar==='lunar'?lunarDate(s).year:dateParts(s).year;}
// Year means the year of the event's own calendar; never recur before origin.
// A short-month fallback never rolls into the following month.
export function occurrenceInYear(event,year){
 if(!Number.isInteger(year)||year<event.year||year>MAX_YEAR)return null;
 if(event.repeat==='once'){
  if(year!==event.year)return null;
  const date=originalDate(event);return date?{date,adjusted:false,adjustment:''}:null;
 }
 if(event.calendar==='solar'){
  const monthEnd=new Date(Date.UTC(year,event.month,0)).getUTCDate();
  const day=event.day>monthEnd?(event.missingDay==='last'?monthEnd:null):event.day;
  if(day===null)return null;const date=iso(year,event.month,day);
  return validDate(date)?{date,adjusted:day!==event.day,adjustment:day!==event.day?'Dùng ngày cuối tháng dương':''}:null;
 }
 let leap=event.leap;
 let date=toSolar(event.day,event.month,year,leap);
 const changes=[];
 if(!date&&leap){
  // Check if the leap month itself exists, not merely whether day 30 exists.
  const first=toSolar(1,event.month,year,true);
  if(!first){
   if(event.leapFallback!=='regular')return null;
   leap=false;changes.push('Dùng tháng âm thường');date=toSolar(event.day,event.month,year,false);
  }
 }
 if(!date&&event.day===30&&event.missingDay==='last'){
  date=toSolar(29,event.month,year,leap);
  if(date)changes.push('Dùng ngày 29 âm');
 }
 // Some edge dates are outside the supported solar range. Do not move them
 // into the range merely to produce an occurrence.
 if(!date||!validDate(date))return null;
 return {date,adjusted:changes.length>0,adjustment:changes.join(' · ')};
}
export function occurrencesInRange(events,start,end){
 if(!validDate(start)||!validDate(end)||start>end)throw new RangeError('Khoảng ngày không hợp lệ.');
 const ranges={solar:[boundaryYear(start,'solar'),boundaryYear(end,'solar')],lunar:[boundaryYear(start,'lunar'),boundaryYear(end,'lunar')]};
 const out=[];
 for(const event of events){
  const [first,last]=ranges[event.calendar];
  for(let year=Math.max(first,event.year);year<=last;year++){
   const item=occurrenceInYear(event,year);
   if(item&&item.date>=start&&item.date<=end)out.push({...item,event});
  }
 }
 return out.sort((a,b)=>a.date.localeCompare(b.date)||a.event.title.localeCompare(b.event.title,'vi')||a.event.id.localeCompare(b.event.id));
}
export function nextOccurrence(event,from){
 if(!validDate(from))throw new RangeError('Ngày ngoài phạm vi.');
 if(event.repeat==='once'){
  const item=occurrenceInYear(event,event.year);return item&&item.date>=from?item:null;
 }
 for(let year=Math.max(boundaryYear(from,event.calendar),event.year);year<=MAX_YEAR;year++){
  const item=occurrenceInYear(event,year);if(item&&item.date>=from)return item;
 }
 return null;
}
export function indexOccurrences(events,start,end){
 const index=new Map();
 for(const item of occurrencesInRange(events,start,end)){
  if(!index.has(item.date))index.set(item.date,[]);
  index.get(item.date).push(item);
 }
 return index;
}
