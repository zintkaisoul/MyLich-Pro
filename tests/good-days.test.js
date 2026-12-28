import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTIVITIES,MAX_SEARCH_DAYS,tabooDays,yearChi,validateQuery,evaluateDay,searchGoodDays,visibleResults} from '../js/good-days.js';
import {fullDay,addDays,weekday} from '../js/lunar-engine.js';
import {departure} from '../js/departure.js';
const Q={activity:'travel',start:'2026-12-28',end:'2027-01-26',skipTam:true,skipNguyet:true,birthYear:null,weekendOnly:false};
test('V1.1: 8 công việc đều có quy tắc rõ ràng, không tự mâu thuẫn',()=>{
 assert.equal(Object.keys(ACTIVITIES).length,8);
 for(const [key,a] of Object.entries(ACTIVITIES)){
  assert.ok(a.favor.length>0,key);assert.equal(a.favor.some(x=>a.avoid.includes(x)),false,key);
  const r=searchGoodDays({...Q,activity:key});assert.equal(r.rows.length,30,key);assert.equal(r.counts.preferred+r.counts.consider+r.counts.other,30,key);
 }
});
test('V1.1: ngày 28/12/2026 phù hợp xuất hành; 29/12 trực kiêng',()=>{
 const a=evaluateDay('2026-12-28',Q);assert.equal(a.lunar.day,20);assert.equal(a.canChi,'Bính Tý');assert.equal(a.truc,'Trực Kiến');assert.equal(a.hoangDao,true);assert.equal(a.matched,true);assert.equal(a.level,'preferred');
 const b=evaluateDay('2026-12-29',Q);assert.equal(b.hoangDao,true);assert.equal(b.truc,'Trực Trừ');assert.equal(b.avoid,true);assert.equal(b.level,'other');
 assert.equal(evaluateDay('2026-12-28',{...Q,activity:'construction'}).level,'other');
});
test('V1.1: phân biệt hai hệ giờ, hiển thị giao chính xác',()=>{
 const a=evaluateDay('2026-12-28',Q), f=fullDay(a.s);
 assert.deepEqual(a.auspiciousHours.map(h=>h.chi),f.hours.filter(h=>h.good).map(h=>h.chi));
 assert.deepEqual(a.overlap.map(h=>h.chi),['Sửu','Thân']);
 for(const h of a.overlap){assert.ok(f.hours[h.i].good);assert.ok(departure(f.lunar,f.hours)[h.i].good)}
 assert.equal(evaluateDay('2026-12-28',{...Q,activity:'opening'}).overlap.length,0);
});
test('V1.1: Tam nương, Nguyệt kỵ, tháng nhuận và bật/tắt lọc',()=>{
 for(let d=1;d<=30;d++){const tags=tabooDays({day:d,month:6,year:2025,leap:1});assert.equal(tags.some(t=>t.id==='tam'),[3,7,13,18,22,27].includes(d));assert.equal(tags.some(t=>t.id==='nguyet'),[5,14,23].includes(d))}
 const all=searchGoodDays({...Q,start:'2026-01-01',end:'2026-12-31',skipTam:false,skipNguyet:false});
 const tam=all.rows.find(r=>r.level==='preferred'&&r.taboos.some(t=>t.id==='tam'));
 const nguyet=all.rows.find(r=>r.level==='preferred'&&r.taboos.some(t=>t.id==='nguyet'));
 assert.ok(tam);assert.ok(nguyet);
 assert.equal(evaluateDay(tam.s,{...Q,start:tam.s,end:tam.s,skipTam:true,skipNguyet:false}).level,'other');
 assert.equal(evaluateDay(tam.s,{...Q,start:tam.s,end:tam.s,skipTam:false,skipNguyet:false}).level,'preferred');
 assert.equal(evaluateDay(nguyet.s,{...Q,start:nguyet.s,end:nguyet.s,skipTam:false,skipNguyet:true}).level,'other');
});
test('V1.1: tuổi âm lịch chỉ lọc địa chi lục xung, không bắt buộc',()=>{
 assert.deepEqual(yearChi(1990),{index:6,chi:'Ngọ',canChi:'Canh Ngọ'});
 const a=evaluateDay('2026-12-28',{...Q,birthYear:1990});assert.equal(a.ageConflict,true);assert.equal(a.level,'other');assert.ok(a.attention.some(x=>x.includes('lục xung')));
 assert.equal(evaluateDay('2026-12-28',{...Q,birthYear:1991}).ageConflict,false);
 assert.throws(()=>yearChi(1990.5),RangeError);
});
test('V1.1: bộ lọc cuối tuần, phân nhóm, sắp xếp không đổi nguồn',()=>{
 const r=searchGoodDays({...Q,weekendOnly:true});assert.equal(r.rows.length,8);assert.ok(r.rows.every(d=>[0,6].includes(weekday(d.s))));
 const all=searchGoodDays(Q);assert.deepEqual(all.counts,{preferred:4,consider:2,other:24,all:30});
 assert.deepEqual(visibleResults(all,'preferred').map(d=>d.s),['2026-12-28','2027-01-06','2027-01-08','2027-01-24']);
 const ranked=visibleResults(all,'all','level');assert.ok(ranked.slice(0,4).every(d=>d.level==='preferred'));assert.equal(ranked.length,30);assert.equal(all.rows[1].s,'2026-12-29');
});
test('V1.1: ranh giới 1800/2199, ngày nhuận, khoảng 366 ngày',()=>{
 const last=searchGoodDays({...Q,start:'2199-12-31',end:'2199-12-31'});assert.equal(last.rows.length,1);assert.equal(last.rows[0].s,'2199-12-31');
 assert.equal(searchGoodDays({...Q,start:'1800-01-01',end:'1800-01-02'}).rows.length,2);
 assert.equal(searchGoodDays({...Q,start:'2024-01-01',end:'2024-12-31'}).rows.length,366);
 assert.equal(searchGoodDays({...Q,start:'2026-12-28',end:'2026-12-28',weekendOnly:true}).counts.all,0);
 assert.equal(evaluateDay('2025-07-25',{...Q,start:'2025-07-25',end:'2025-07-25'}).lunar.leap,1);
});
test('V1.1: ngày sai, khoảng ngược, quá dài, công việc sai và năm sinh sai',()=>{
 for(const query of [{...Q,start:'2026-02-30'},{...Q,end:'2026-12-27'},{...Q,start:'2025-01-01',end:'2026-01-02'},{...Q,activity:'__proto__'},{...Q,birthYear:'abc'},{...Q,birthYear:1990.5},{...Q,birthYear:2200}])assert.throws(()=>validateQuery(query),RangeError);
 assert.equal(validateQuery({...Q,birthYear:''}).birthYear,null);
});
test('V1.1: toàn bộ các nhóm và ngày trong một năm không có phân loại mâu thuẫn',()=>{
 for(const activity of Object.keys(ACTIVITIES)){
  const r=searchGoodDays({...Q,activity,start:'2026-01-01',end:'2026-12-31',birthYear:1990});
  assert.equal(r.rows.length,365);
  for(const row of r.rows){
   if(row.level==='preferred')assert.ok(row.hoangDao&&row.matched&&!row.avoid&&!row.ageConflict&&!row.taboos.some(t=>t.excluded));
   if(row.level==='consider')assert.ok((row.hoangDao!==row.matched)&&!row.avoid&&!row.ageConflict&&!row.taboos.some(t=>t.excluded));
   if(row.ageConflict||row.avoid||row.taboos.some(t=>t.excluded))assert.equal(row.level,'other');
  }
 }
});
