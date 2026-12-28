import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildTuvi,timingForYear,relatedPalaces,tuviPosition,palaceStem,PALACES,GRID_ORDER} from '../js/tuvi-engine.js';
import {STAR_DATA,STAR_RATINGS} from '../libs/lasotuvi/star-data.js';
import {toSolar} from '../js/lunar-engine.js';
const example=(over={})=>({id:'test-profile-0001',name:'Hồ sơ mẫu',birthDate:'1990-06-01',calendar:'solar',sex:'male',timeMode:'branch',time:null,branch:0,...over});
const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/lasotuvi-0.1.2.json',import.meta.url),'utf8'));
const sorted=a=>[...a].sort((x,y)=>x-y);
const stars=p=>sorted(p.stars.map(s=>s.id));
test('V2.0: 136 lá số tham chiếu Python gốc, ngày âm, Mệnh–Thân, Cục, hạn, Tuần/Triệt, 107 sao + sửa thứ tự Thai/Dưỡng',()=>{
 assert.equal(fixture.cases.length,136);
 for(const c of fixture.cases){
  const r=buildTuvi(example({birthDate:c.date,sex:c.sex,branch:c.hour})),msg=c.date+' '+c.sex+' '+c.hour;
  assert.deepEqual([r.lunar.day,r.lunar.month,r.lunar.year,r.lunar.leap],c.lunar,msg);
  assert.deepEqual([r.menh,r.than,r.cuc],[c.menh,c.than,c.cuc],msg);
  assert.deepEqual(r.palaces.map(p=>p.daiHanStart),c.dai,msg);assert.deepEqual(r.palaces.map(p=>p.tieuHanChi),c.tieu,msg);
  assert.deepEqual(sorted(r.tuan),c.tuan,msg);assert.deepEqual(sorted(r.triet),c.triet,msg);
  // Upstream places Thai after Dưỡng. Conventional order: Tuyệt, Thai, Dưỡng.
  const corrected=c.stars.map(a=>sorted(a.map(id=>id===49?50:id===50?49:id)));
  assert.deepEqual(r.palaces.map(stars),corrected,msg);
 }
});
test('V2.0: 109 sao duy nhất, 14 chính tinh, 12 cung, vòng Tràng Sinh đúng thứ tự',()=>{
 const r=buildTuvi(example()),ids=r.palaces.flatMap(stars);assert.equal(ids.length,109);assert.deepEqual(sorted(ids),Array.from({length:109},(_,i)=>i+1));
 assert.equal(r.palaces.flatMap(p=>p.stars).filter(s=>s.id<=14).length,14);
 assert.equal(new Set(r.palaces.map(p=>p.name)).size,12);
 assert.equal(r.palaces.filter(p=>p.isMenh).length,1);assert.equal(r.palaces.filter(p=>p.isThan).length,1);
 for(let i=40;i<=50;i++)assert.equal((r.positions[i]-r.positions[i-1]+12)%12,r.dir===1?1:11);
 assert.equal(r.palaces.filter(p=>p.tuan).length,2);assert.equal(r.palaces.filter(p=>p.triet).length,2);
 assert.deepEqual(sorted(GRID_ORDER),Array.from({length:12},(_,i)=>i+1));assert.equal(PALACES.length,12);
});
test('V2.0: mẫu Canh Ngọ 1990 ngày 9/5 âm giờ Tý, Mệnh/Thân Ngọ, Mộc tam cục',()=>{
 const r=buildTuvi(example());assert.equal(r.menh,7);assert.equal(r.than,7);assert.equal(r.cuc,3);assert.equal(r.positions[1],5);assert.equal(r.positions[7],1);assert.equal(r.positions[13],7);
 assert.equal(r.menhChu,'Phá Quân');assert.equal(r.thanChu,'Hỏa Tinh');assert.equal(r.relation,'Cục khắc Mệnh');
 assert.deepEqual(r.transformations.map(x=>x.fromId),[5,4,3,8]);for(const h of r.transformations)assert.equal(r.positions[h.id],r.positions[h.fromId]);
});
test('V2.0: toàn bộ 150 ngày/cục và Can 12 cung hợp lệ',()=>{
 for(let c=2;c<=6;c++)for(let d=1;d<=30;d++)assert.ok(tuviPosition(c,d)>=1&&tuviPosition(c,d)<=12);
 for(let can=1;can<=10;can++)for(let p=1;p<=12;p++)assert.equal(palaceStem(can,p)%2,p%2);
 assert.throws(()=>tuviPosition(1,1));assert.throws(()=>tuviPosition(2,31));assert.throws(()=>palaceStem(11,1));
});
test('V2.0: bốn trường hợp âm dương nam nữ, đảo chiều đại hạn và vòng sao',()=>{
 for(const [birthDate,sex,dir] of [['1990-06-01','male',1],['1990-06-01','female',-1],['1991-06-01','male',-1],['1991-06-01','female',1]]){
  const r=buildTuvi(example({birthDate,sex}));assert.equal(r.dir,dir);assert.equal(r.palaces[r.menh-1].daiHanStart,r.cuc);
  const neighbor=(r.menh-1+dir+12)%12;assert.equal(r.palaces[neighbor].daiHanStart,r.cuc+10);
  const next=(r.positions[49]-r.positions[48]+12)%12;assert.equal(next,dir===1?1:11);
 }
});
test('V2.0: ranh giới Tết, ngày nhuận, giờ Tý cuối ngày và giờ địa chi cùng kết quả',()=>{
 const a=buildTuvi(example({birthDate:'2024-02-09'})),b=buildTuvi(example({birthDate:'2024-02-10'}));
 assert.equal(a.year,2023);assert.equal(b.year,2024);
 assert.equal(toSolar(1,2,2023,true),'2023-03-22');
 const leap=buildTuvi(example({birthDate:'2023-03-22'})),regular=buildTuvi(example({birthDate:toSolar(1,2,2023,false)}));
 assert.equal(leap.leap,true);assert.equal(regular.leap,false);assert.deepEqual(leap.positions,regular.positions);
 for(const time of ['00:00','23:00','23:59'])assert.deepEqual(buildTuvi(example({timeMode:'exact',time})).positions,buildTuvi(example()).positions);
});
test('V2.0: đại hạn/tiểu hạn chọn năm, tuổi mụ, chưa tới đại hạn và biên',()=>{
 const r=buildTuvi(example()),t=timingForYear(r,2026);assert.equal(t.age,37);assert.equal(t.dai.name,'Điền Trạch');assert.equal(t.tieu.tieuHanChi,'Ngọ');
 assert.equal(timingForYear(r,1990).dai,null);assert.equal(timingForYear(r,1990).tieu.name,'Phu Thê');
 assert.equal(timingForYear(r,1992).dai.name,'Mệnh');assert.equal(timingForYear(r,2002).dai.name,'Phụ Mẫu');
 assert.equal(timingForYear(r,2199).dai,null);assert.throws(()=>timingForYear(r,1989));assert.throws(()=>timingForYear(r,2026.5));
});
test('V2.0: tam hợp/xung chiếu đúng, mọi cung có quan hệ và không trùng',()=>{
 const r=buildTuvi(example());for(let i=1;i<=12;i++){const x=relatedPalaces(r,i);assert.equal(x.self.pos,i);assert.equal(new Set([x.self.pos,x.opposite.pos,...x.trine.map(p=>p.pos)]).size,4);assert.equal((x.opposite.pos-i+12)%12,6);assert.deepEqual(sorted(x.trine.map(p=>(p.pos-i+12)%12)),[4,8])}
 assert.throws(()=>relatedPalaces(r,0));
});
test('V2.0: độ sáng theo bảng, không tự tạo Miếu/Vượng và không rò trạng thái giữa lá số',()=>{
 const r=buildTuvi(example());assert.equal(Object.keys(STAR_DATA).length,109);
 for(const p of r.palaces)for(const s of p.stars)assert.equal(s.rating,STAR_RATINGS[s.id]?.[p.pos-1]||null);
 assert.equal(r.palaces.flatMap(p=>p.stars).find(s=>s.id===7).rating,null);
 const snap=JSON.stringify(r);buildTuvi(example({birthDate:'2000-02-29',sex:'female',branch:9}));assert.equal(JSON.stringify(r),snap);
});
test('V2.0: thiếu giờ/giới tính bị từ chối; ngày sai, biên lịch, không tự sửa hồ sơ',()=>{
 for(const bad of [{sex:'unspecified'},{timeMode:'unknown'},{birthDate:'2023-02-29'},{timeMode:'exact',time:'24:00'},{branch:12}])assert.throws(()=>buildTuvi(example(bad)));
 for(const birthDate of ['1800-01-01','2199-12-31'])assert.equal(buildTuvi(example({birthDate})).starCount,109);
 const p=example();const snap=JSON.stringify(p);buildTuvi(p);assert.equal(JSON.stringify(p),snap);
});
