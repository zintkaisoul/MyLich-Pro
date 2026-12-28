import test from 'node:test';
import assert from 'node:assert/strict';
import {validDate,addDays,shiftMonth,todayVN,lunarDate,toSolar,fullDay,monthCells,MIN_DATE,MAX_DATE} from '../js/lunar-engine.js';
import {departure} from '../js/departure.js';
import {holidays} from '../js/holidays.js';
const check=(s,expected)=>{const l=lunarDate(s);assert.deepEqual([l.day,l.month,l.year,l.leap],expected)};
test('Ngày chuẩn độc lập: 28/12/2026 (BNEWS, Báo Hà Tĩnh)',()=>{
 check('2026-12-28',[20,11,2026,0]);const f=fullDay('2026-12-28');assert.equal(f.can_chi.day,'Bính Tý');assert.equal(f.can_chi.month,'Canh Tý');assert.equal(f.can_chi.year,'Bính Ngọ');assert.equal(f.solar_term,'Đông chí');assert.equal(f.constructions_12.name,'Trực Kiến');assert.equal(f.day_type.good,true);assert.deepEqual(f.hours.filter(h=>h.good).map(h=>h.chi),['Tý','Sửu','Mão','Ngọ','Thân','Dậu']);
});
test('Mốc Tết và tháng nhuận',()=>{
 check('2024-02-10',[1,1,2024,0]);check('2025-01-29',[1,1,2025,0]);check('2026-02-17',[1,1,2026,0]);check('2027-02-06',[1,1,2027,0]);check('2025-07-25',[1,6,2025,1]);check('2023-03-22',[1,2,2023,1]);assert.equal(toSolar(1,6,2025,true),'2025-07-25');assert.equal(toSolar(1,2,2023,true),'2023-03-22');assert.equal(toSolar(1,1,2025,true),null)
});
test('Lịch tháng 10/11-2026 đối chiếu bảng Hồ Ngọc Đức',()=>{check('2026-10-01',[21,8,2026,0]);check('2026-10-10',[1,9,2026,0]);check('2026-11-01',[23,9,2026,0]);check('2026-11-09',[1,10,2026,0]);check('2026-11-30',[22,10,2026,0])});
test('Ngày không hợp lệ và giới hạn',()=>{for(const s of ['2026-02-29','2026-13-01','2026-00-01','2024-04-31','1799-12-31','2200-01-01','abc'])assert.equal(validDate(s),false);assert.equal(validDate('2024-02-29'),true);assert.equal(toSolar(0,1,2026),null);assert.equal(toSolar(31,1,2026),null);assert.equal(toSolar(1,13,2026),null);assert.equal(toSolar(1,1,2026,true),null);assert.equal(toSolar(1.3,1,2026),null);assert.equal(addDays(MIN_DATE,-1),MIN_DATE);assert.equal(addDays(MAX_DATE,1),MAX_DATE);assert.equal(shiftMonth('2024-01-31',1),'2024-02-29');assert.equal(shiftMonth('2025-01-31',1),'2025-02-28')});
test('Giờ Việt Nam vượt nửa đêm',()=>{assert.equal(todayVN(new Date('2026-12-27T17:00:00Z')),'2026-12-28');assert.equal(todayVN(new Date('2026-12-27T16:59:59Z')),'2026-12-27')});
test('Lục Nhâm: ví dụ 21/4 âm, giờ Thìn (khắc 5) = Xích Khẩu',()=>{const hours=fullDay('2026-12-28').hours;const dep=departure({day:21,month:4},hours);assert.equal(dep[4].name,'Xích Khẩu');assert.equal(dep[5].name,'Tiểu Cát');assert.equal(dep[10].name,dep[4].name);assert.equal(dep.filter(x=>x.good).length,6);assert.equal(dep.length,12)});
test('Lịch tháng, ngày lễ và loại ngày',()=>{const cells=monthCells(2026,12);assert.equal(cells.length%7,0);assert.equal(cells.filter(x=>x.inMonth).length,31);assert.equal(monthCells(2024,2).filter(x=>x.inMonth).length,29);assert.equal(holidays('2026-02-17',lunarDate('2026-02-17'))[0].name,'Tết Nguyên đán');assert.equal(holidays('2025-07-25',lunarDate('2025-07-25')).length,0)});
test('Toàn bộ 400 năm: đổi đi-về, ngày/tháng hợp lệ, liên tục',()=>{
 let last=null,total=0;
 for(let s=MIN_DATE;;s=addDays(s,1)){
  const l=lunarDate(s);assert.ok(l.day>=1&&l.day<=30&&l.month>=1&&l.month<=12,s);
  assert.equal(toSolar(l.day,l.month,l.year,!!l.leap),s,s);
  if(last)assert.equal(l.day===1?29<=last.day&&last.day<=30:l.day===last.day+1,true,s);
  last=l;total++;if(s===MAX_DATE)break;
 }
 assert.equal(total,146097);
});
