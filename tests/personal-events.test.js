import test from 'node:test';
import assert from 'node:assert/strict';
import {EVENT_LIMIT,escapeHtml,validateEvent,validateEvents,originalDate,occurrenceInYear,occurrencesInRange,indexOccurrences,nextOccurrence,dayDistance,serializeBackup,parseBackup} from '../js/personal-events.js';
import {createPersonalStore,personalStorageKey} from '../js/personal-storage.js';
import {toSolar,lunarDate} from '../js/lunar-engine.js';
const E={id:'test-1',type:'birthday',title:'Sinh nhật',note:'Ghi chú',calendar:'solar',year:2024,month:2,day:29,leap:false,repeat:'yearly',missingDay:'last',leapFallback:'regular'};
const L={...E,id:'test-l',type:'memorial',title:'Ngày giỗ',calendar:'lunar',year:2025,month:6,day:1,leap:true};
function mem(raw=null){const data=new Map();if(raw!==null)data.set('mylich',raw);return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v),get raw(){return data.get('mylich')},data}}
test('V1.2: 29/2 lặp dương, ngày cuối tháng và bỏ qua',()=>{
 const event=validateEvent(E);assert.equal(originalDate(event),'2024-02-29');
 assert.deepEqual(occurrenceInYear(event,2025),{date:'2025-02-28',adjusted:true,adjustment:'Dùng ngày cuối tháng dương'});
 assert.equal(occurrenceInYear(event,2028).date,'2028-02-29');
 assert.equal(occurrenceInYear({...event,missingDay:'skip'},2025),null);
 assert.equal(nextOccurrence({...event,missingDay:'skip'},'2025-01-01').date,'2028-02-29');
 assert.equal(occurrenceInYear(event,2023),null);
});
test('V1.2: âm lịch thường và tháng nhuận không nhầm lẫn',()=>{
 const event=validateEvent(L);assert.equal(originalDate(event),'2025-07-25');assert.equal(occurrenceInYear(event,2025).date,'2025-07-25');
 assert.equal(occurrenceInYear(event,2026).date,toSolar(1,6,2026,false));assert.equal(occurrenceInYear(event,2026).adjusted,true);
 assert.equal(occurrenceInYear({...event,leapFallback:'skip'},2026),null);
 const regular=validateEvent({...L,id:'normal',leap:false});assert.equal(occurrencesInRange([regular,event],'2025-06-01','2025-08-31').length,2);
 assert.ok(occurrenceInYear(regular,2025).date!==occurrenceInYear(event,2025).date);
});
test('V1.2: ngày 30 âm gặp tháng thiếu không tràn sang tháng tiếp',()=>{
 let sample;
 for(let m=1;m<=12;m++)if(toSolar(30,m,2025,false)&&!toSolar(30,m,2026,false)&&toSolar(29,m,2026,false)){sample=m;break}
 assert.ok(sample);
 const event=validateEvent({...L,month:sample,day:30,leap:false});let r=occurrenceInYear(event,2026);
 assert.equal(r.date,toSolar(29,sample,2026,false));assert.equal(lunarDate(r.date).month,sample);assert.equal(r.adjusted,true);
 assert.equal(occurrenceInYear({...event,missingDay:'skip'},2026),null);
});
test('V1.2: sự kiện một lần, năm gốc, qua năm mới và đếm ngược',()=>{
 const once=validateEvent({...E,repeat:'once'});
 assert.equal(nextOccurrence(once,'2024-02-29').date,'2024-02-29');assert.equal(nextOccurrence(once,'2024-03-01'),null);
 assert.equal(occurrencesInRange([once],'2025-01-01','2025-12-31').length,0);
 const tet=validateEvent({...L,year:2025,month:1,day:1,leap:false});
 assert.equal(nextOccurrence(tet,'2026-01-01').date,'2026-02-17');
 assert.equal(occurrencesInRange([tet],'2026-01-01','2026-12-31').length,1);
 assert.equal(dayDistance('2026-12-31','2027-01-01'),1);assert.equal(dayDistance('2027-01-01','2026-12-31'),-1);assert.equal(dayDistance('2026-12-28','2026-12-28'),0);
});
test('V1.2: index sự kiện nhiều bản ghi, tận biên 1800/2199',()=>{
 const two=validateEvents([{...E,id:'one',year:2199,month:12,day:31,repeat:'once'},{...E,id:'two',year:2199,month:12,day:31,repeat:'once',title:'Khác'}]);
 assert.equal(indexOccurrences(two,'2199-12-01','2199-12-31').get('2199-12-31').length,2);
 assert.equal(nextOccurrence(two[0],'2199-12-31').date,'2199-12-31');
 const min=validateEvent({...E,year:1800,month:1,day:1,repeat:'once'});
 assert.equal(occurrencesInRange([min],'1800-01-01','1800-01-01').length,1);
});
test('V1.2: xác thực ngày gốc sai, loại sai, trường không an toàn',()=>{
 for(const e of [{...E,title:''},{...E,title:'a'.repeat(121)},{...E,note:'x'.repeat(2001)},{...E,year:2025},{...E,leap:true},{...L,year:2026},{...E,id:'a"><script>'},{...E,type:'__proto__'},{...E,day:'29'},{...E,repeat:'weekly'},{...E,month:13}]){
  assert.throws(()=>validateEvent(e),Error);
 }
 assert.equal(escapeHtml('<script>"&\''),'&lt;script&gt;&quot;&amp;&#39;');
 assert.throws(()=>validateEvents([E,E]),/trùng/);
 assert.throws(()=>validateEvents(Array(EVENT_LIMIT+1).fill(E)),/500/);
});
test('V1.2: sao lưu JSON roundtrip Unicode và từ chối tệp lỗi',()=>{
 const event=validateEvent({...L,title:'Giỗ ông & bà ❤️',note:'Nhắc chuẩn bị\n<ghi chú>'});
 const text=serializeBackup([event],new Date('2026-12-28T00:00:00Z'));assert.deepEqual(parseBackup(text),[event]);assert.deepEqual(parseBackup('\uFEFF'+text),[event]);
 assert.throws(()=>parseBackup('not json'),/JSON/);assert.throws(()=>parseBackup('{"events":[]}'),/tương thích/);
 assert.throws(()=>parseBackup(JSON.stringify({format:'MyLich-Personal-1',events:[{...E,year:2025}]})),/Ngày gốc/);
});
test('V1.2: CRUD lưu cục bộ qua nhiều phiên, xóa và giữ key app khác',()=>{
 const storage=mem();storage.setItem('mypdf','remain');
 let store=createPersonalStore(storage,'mylich');store.upsert(E);assert.equal(store.list().length,1);
 store=createPersonalStore(storage,'mylich');assert.equal(store.list()[0].title,'Sinh nhật');store.upsert({...E,title:'Đã sửa'});
 assert.equal(createPersonalStore(storage,'mylich').list()[0].title,'Đã sửa');
 const copy=store.list();copy[0].title='Tamper';assert.equal(store.list()[0].title,'Đã sửa');
 store.remove(E.id);assert.equal(createPersonalStore(storage,'mylich').list().length,0);assert.equal(storage.getItem('mypdf'),'remain');
});
test('V1.2: gộp trùng mã giữ bản hiện tại và thay thế chính xác',()=>{
 const storage=mem(),store=createPersonalStore(storage,'mylich');store.upsert(E);
 const result=store.restore([{...E,title:'Import khác'},L],'merge');assert.deepEqual(result,{added:1,skipped:1,total:2});assert.equal(store.list()[0].title,E.title);
 store.restore([L],'replace');assert.deepEqual(store.list(),[validateEvent(L)]);
 const before=storage.raw;assert.throws(()=>store.restore([{...E,year:2025}],'replace'));assert.equal(storage.raw,before);
});
test('V1.2: quota/ dữ liệu hỏng không ghi đè; chỉ khôi phục thay thế có chủ ý',()=>{
 const storage=mem('invalid'),store=createPersonalStore(storage,'mylich');assert.ok(store.issue);assert.equal(store.corrupt,true);assert.throws(()=>store.upsert(E));assert.equal(storage.raw,'invalid');assert.throws(()=>store.restore([E],'merge'));store.restore([E],'replace');assert.equal(store.issue,'');assert.equal(store.list().length,1);
 const old=storage.raw;storage.setItem=()=>{throw new Error('quota')};
 assert.throws(()=>store.upsert({...E,title:'fail'}),/Không lưu được/);assert.equal(storage.raw,old);assert.equal(store.list()[0].title,E.title);
});
test('V1.2: bộ nhớ theo scope và nhiều tab đọc bản mới trước khi ghi',()=>{
 assert.equal(personalStorageKey('https://example.com/MyLich/#personal'),personalStorageKey('https://example.com/MyLich/index.html#day'));
 assert.notEqual(personalStorageKey('https://example.com/MyLich/'),personalStorageKey('https://example.com/MyPDF/'));
 const storage=mem(),one=createPersonalStore(storage,'mylich'),two=createPersonalStore(storage,'mylich');
 one.upsert(E);two.upsert(L);assert.equal(one.refresh().length,2);
});
