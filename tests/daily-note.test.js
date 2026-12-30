import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyNote,QUOTE_COUNT} from '../js/daily-note.js';
import {addDays,lunarDate} from '../js/lunar-engine.js';
import {holidays} from '../js/holidays.js';

test('V2.0.4: 200 câu, gồm 120 câu dân gian và 80 lời vui',()=>{
 const start='2026-01-01';
 const notes=Array.from({length:QUOTE_COUNT},(_,i)=>dailyNote(addDays(start,i)));
 assert.equal(QUOTE_COUNT,200);
 assert.equal(new Set(notes.map(n=>n.id)).size,QUOTE_COUNT);
 assert.equal(new Set(notes.map(n=>n.text)).size,QUOTE_COUNT);
 assert.equal(notes.filter(n=>n.source==='Dân gian Việt Nam').length,120);
 assert.equal(notes.filter(n=>n.source==='MyLịch · Lời vui').length,80);
 for(const n of notes){
  assert.ok(n.text.length>=10&&n.text.length<=120,n.text);
  assert.ok(Object.isFrozen(n));
 }
 assert.deepEqual(dailyNote(start),notes[0]);
 assert.equal(dailyNote(addDays(start,QUOTE_COUNT)).id,notes[0].id);
});
test('V2.0.4: đủ 18 tranh thường trong một vòng, ổn định tại các ngày biên',()=>{
 const arts=Array.from({length:18},(_,i)=>dailyNote(addDays('2026-12-01',i)).art);
 assert.equal(new Set(arts).size,18);
 for(const date of ['1800-01-01','1899-12-31','1969-12-31','1970-01-01','2000-02-29','2199-12-31'])assert.ok(dailyNote(date).id);
});
test('V2.0.4: ngày lễ chọn tranh theo chủ đề, đủ 36 tranh và ưu tiên lễ âm khi trùng',()=>{
 const seen=new Map(),artworks=new Set(Array.from({length:18},(_,i)=>dailyNote(addDays('2026-01-01',i)).art));
 for(let date='2026-01-01';date<'2027-01-01';date=addDays(date,1)){
  const events=holidays(date,lunarDate(date));
  for(const event of events){
   const note=dailyNote(date,[event]);seen.set(event.name,note.art);artworks.add(note.art);
   assert.ok([0,50,100].includes(note.x)&&[0,50,100].includes(note.y));
  }
 }
 assert.equal(seen.size,27);
 assert.equal(artworks.size,36);
 assert.equal(seen.get('Giáng sinh'),seen.get('Đêm Giáng sinh'));
 assert.notEqual(seen.get('Giáng sinh'),seen.get('Tết Nguyên đán'));
 const date='2026-12-25';
 const solar={name:'Giáng sinh',kind:'Dương lịch'},lunar={name:'Tết Trung thu',kind:'Âm lịch'};
 assert.equal(dailyNote(date,[solar,lunar]).art,seen.get('Tết Trung thu'));
});
test('V2.0.4: từ chối ngày sai hoặc ngoài phạm vi',()=>{
 for(const date of [null,'','2026-02-30','2023-02-29','1799-12-31','2200-01-01','28/12/2026'])assert.throws(()=>dailyNote(date));
});
