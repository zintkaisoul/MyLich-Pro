import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyNote,QUOTE_COUNT,ART_COUNT} from '../js/daily-note.js';
import {addDays} from '../js/lunar-engine.js';

test('V2.0.2: 160 câu, 80 dân gian và 80 lời vui khác nhau trong một chu kỳ',()=>{
 assert.equal(QUOTE_COUNT,160);assert.equal(ART_COUNT,9);
 const notes=Array.from({length:QUOTE_COUNT},(_,i)=>dailyNote(addDays('2026-01-01',i)));
 assert.equal(new Set(notes.map(n=>n.id)).size,QUOTE_COUNT);
 assert.equal(new Set(notes.map(n=>n.text)).size,QUOTE_COUNT);
 assert.equal(notes.filter(n=>n.source==='Dân gian Việt Nam').length,80);
 assert.equal(notes.filter(n=>n.source==='MyLịch · Lời vui').length,80);
 for(const n of notes){assert.ok(n.text.length>=10&&n.text.length<=120,n.text);assert.ok(n.art>=0&&n.art<ART_COUNT);assert.ok(Object.isFrozen(n))}
 assert.equal(dailyNote(addDays('2026-01-01',QUOTE_COUNT)).id,notes[0].id);
});
test('V2.0.2: cùng ngày ổn định, đổi ngày thay câu và đủ 9 tranh trong 9 ngày',()=>{
 const base='2026-12-28',notes=Array.from({length:9},(_,i)=>dailyNote(addDays(base,i)));
 assert.deepEqual(dailyNote(base),dailyNote(base));
 assert.equal(new Set(notes.map(n=>n.art)).size,ART_COUNT);
 assert.equal(new Set(notes.map(n=>n.id)).size,notes.length);
 for(const date of ['1800-01-01','1899-12-31','1969-12-31','1970-01-01','2000-02-29','2199-12-31'])assert.ok(dailyNote(date).id);
});
test('V2.0.2: Đổi câu có đủ 160 lựa chọn, không lặp ngay, ngày mai mặc định khác',()=>{
 const date='2026-12-28',notes=Array.from({length:QUOTE_COUNT},(_,i)=>dailyNote(date,i));
 assert.equal(new Set(notes.map(n=>n.id)).size,QUOTE_COUNT);
 assert.notEqual(notes[1].id,dailyNote(addDays(date,1)).id);
 assert.notEqual(notes[0].art,notes[1].art);
 assert.deepEqual(dailyNote(date,QUOTE_COUNT),notes[0]);
 assert.deepEqual(dailyNote(date,-1),notes.at(-1));
});
test('V2.0.2: từ chối ngày sai hoặc ngoài phạm vi, offset không nguyên',()=>{
 for(const date of [null,'','2026-02-30','2023-02-29','1799-12-31','2200-01-01','28/12/2026'])assert.throws(()=>dailyNote(date));
 for(const off of [null,NaN,Infinity,1.5,'1'])assert.throws(()=>dailyNote('2026-12-28',off));
});
