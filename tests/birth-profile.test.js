import test from 'node:test';
import assert from 'node:assert/strict';
import {computeProfile,cungPhi,branchRelations,elementRelations,timeBranch,branchPeriod,validateProfile,validateProfiles,dateFromInput,serializeProfiles,parseProfiles,BRANCHES} from '../js/birth-profile.js';
import {createProfileStore,profileKey} from '../js/profile-store.js';
const sample=(over={})=>({id:'test-profile-0001',name:'Biết tuốt',birthDate:'1990-06-01',calendar:'solar',sex:'male',timeMode:'unknown',time:null,branch:null,...over});
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('V1.3: Canh Ngọ 1990, nạp âm năm khác hành Can và cung phi',()=>{
 const r=computeProfile(sample());assert.equal(r.yearCanChi,'Canh Ngọ');assert.equal(r.nayin.name,'Lộ Bàng Thổ');assert.equal(r.nayin.element,'Thổ');assert.equal(r.canElement,'Kim');assert.equal(r.chiElement,'Hỏa');assert.equal(r.palaces[0].name,'Khảm');assert.equal(r.hour,null);
});
test('V1.3: sát Tết, năm âm 2023/2024 không dựa năm dương',()=>{
 const a=computeProfile(sample({birthDate:'2024-02-09'})),b=computeProfile(sample({birthDate:'2024-02-10'}));assert.equal(a.year,2023);assert.equal(a.yearCanChi,'Quý Mão');assert.equal(b.year,2024);assert.equal(b.yearCanChi,'Giáp Thìn');assert.equal(b.nayin.element,'Hỏa');assert.equal(b.palaces[0].name,'Chấn');
});
test('V1.3: âm/dương tháng nhuận và ngày sai',()=>{
 assert.equal(dateFromInput('lunar','',1,2,2023,true),'2023-03-22');
 assert.equal(dateFromInput('lunar','',1,2,2024,true),null);
 assert.equal(dateFromInput('solar','2023-02-29'),null);
 const r=computeProfile(sample({birthDate:'2023-03-22',calendar:'lunar'}));assert.equal(r.lunar.leap,1);assert.match(r.monthCanChi,/nhuận/);
});
test('V1.3: đối chiếu cung phi 1900–2024, 2000 và Trung Cung 5',()=>{
 for(const [y,m,f] of [[1900,'Khảm','Cấn'],[1984,'Đoài','Cấn'],[1986,'Khôn','Khảm'],[1988,'Chấn','Chấn'],[1990,'Khảm','Cấn'],[1991,'Ly','Càn'],[2000,'Ly','Càn'],[2001,'Cấn','Đoài'],[2024,'Chấn','Chấn']]){
  assert.equal(cungPhi(y,'male').name,m,'nam '+y);assert.equal(cungPhi(y,'female').name,f,'nữ '+y);
 }
 assert.equal(cungPhi(1986,'male').rawCode,5);assert.equal(cungPhi(1990,'female').rawCode,5);
 assert.equal(cungPhi(1990,'male').directions[0].direction,'Đông Nam');
 assert.equal(cungPhi(1984,'male').directions[0].direction,'Tây Bắc');
 const table={Khảm:['Đông Nam','Đông','Nam','Bắc'],Ly:['Đông','Đông Nam','Bắc','Nam'],Chấn:['Nam','Bắc','Đông Nam','Đông'],Tốn:['Bắc','Nam','Đông','Đông Nam'],Càn:['Tây','Đông Bắc','Tây Nam','Tây Bắc'],Khôn:['Đông Bắc','Tây','Tây Bắc','Tây Nam'],Cấn:['Tây Nam','Tây Bắc','Tây','Đông Bắc'],Đoài:['Tây Bắc','Tây Nam','Đông Bắc','Tây']};
 for(let y=1990;y<1999;y++)for(const sex of ['male','female']){const p=cungPhi(y,sex);assert.deepEqual(p.directions.map(d=>d.direction),table[p.name])}
});
test('V1.3: 400 năm cung phi và 8 cung có 4 hướng khác nhau',()=>{
 for(let y=1799;y<=2199;y++)for(const sex of ['male','female']){const c=cungPhi(y,sex);assert.ok(c.code!==5);assert.equal(new Set(c.directions.map(d=>d.direction)).size,4);assert.ok(['Đông tứ mệnh','Tây tứ mệnh'].includes(c.group))}
 const p=computeProfile(sample({sex:'unspecified'}));assert.deepEqual(p.palaces.map(x=>x.sex),['male','female']);
});
test('V1.3: 1440 phút giờ địa chi, cả hai đầu giờ Tý',()=>{
 assert.equal(timeBranch('23:00'),0);assert.equal(timeBranch('00:59'),0);assert.equal(timeBranch('01:00'),1);assert.equal(timeBranch('22:59'),11);
 assert.equal(branchPeriod(0),'23:00 – 01:00');
 const counts=Array(12).fill(0);for(let h=0;h<24;h++)for(let m=0;m<60;m++)counts[timeBranch(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))]++;
 assert.deepEqual(counts,Array(12).fill(120));assert.throws(()=>timeBranch('24:00'));assert.throws(()=>timeBranch('9:30'));
 const exact=computeProfile(sample({timeMode:'exact',time:'23:30'})),branch=computeProfile(sample({timeMode:'branch',branch:0}));assert.deepEqual(exact.hour,branch.hour);assert.equal(exact.hour.chi,'Tý');assert.equal(exact.hour.canChi,'Canh Tý');
});
test('V1.3: 12 quan hệ địa chi hợp/xung đối xứng',()=>{
 for(let i=0;i<12;i++){const r=branchRelations(i);assert.equal(r.trine.length,3);assert.equal(r.four.length,4);assert.equal(branchRelations(BRANCHES.indexOf(r.pair)).pair,BRANCHES[i]);assert.equal(branchRelations(BRANCHES.indexOf(r.opposite)).opposite,BRANCHES[i]);assert.notEqual(r.pair,r.opposite)}
 assert.deepEqual(BRANCHES.map((_,i)=>branchRelations(i).pair),['Sửu','Tý','Hợi','Tuất','Dậu','Thân','Mùi','Ngọ','Tỵ','Thìn','Mão','Dần']);
 assert.deepEqual(branchRelations(6),{trine:['Dần','Ngọ','Tuất'],partners:['Dần','Tuất'],pair:'Mùi',opposite:'Tý',four:['Tý','Mão','Ngọ','Dậu']});
});
test('V1.3: ngũ hành sinh/khắc đủ hướng, không nhầm quan hệ',()=>{
 for(const e of ['Mộc','Hỏa','Thổ','Kim','Thủy']){const r=elementRelations(e);assert.equal(elementRelations(r.produces).producedBy,e);assert.equal(elementRelations(r.overcomes).overcomeBy,e);assert.equal(new Set(Object.values(r)).size,5)}
 assert.deepEqual(elementRelations('Thổ'),{same:'Thổ',producedBy:'Hỏa',produces:'Kim',overcomes:'Thủy',overcomeBy:'Mộc'});
});
test('V1.3: biên lịch và schema dữ liệu không hợp lệ',()=>{
 for(const birthDate of ['1800-01-01','2199-12-31'])assert.ok(computeProfile(sample({birthDate})).nayin.name);
 for(const bad of [{birthDate:'1800-02-29'},{name:'x'.repeat(101)},{id:'"<img>'},{sex:'x'},{timeMode:'branch',branch:12},{timeMode:'exact',time:'25:00'},{calendar:'x'}])assert.throws(()=>validateProfile(sample(bad)));
 assert.throws(()=>validateProfiles([sample(),sample()]));assert.throws(()=>validateProfiles(Array.from({length:51},(_,i)=>sample({id:'test-profile-'+String(i).padStart(4,'0')}))));
});
test('V1.3: JSON riêng, Unicode, không nhập nhầm sổ lịch, tệp lỗi',()=>{
 const p=sample({name:'Hồ sơ 🌿 <script>'});assert.deepEqual(parseProfiles(serializeProfiles([p])),[p]);assert.throws(()=>parseProfiles('{"format":"MyLich-Personal-1","events":[]}'));assert.throws(()=>parseProfiles('{'));assert.throws(()=>parseProfiles(' '.repeat(1024*1024+1)));
});
test('V1.3: lưu/xóa, nhiều tab, gộp và thay thế không ảnh hưởng key khác',()=>{
 const storage=mem(),key=profileKey('https://a.github.io/MyLich/index.html#profile');storage.setItem('mylich-personal-v1:other','keep');
 const a=createProfileStore(storage,key),b=createProfileStore(storage,key);a.upsert(sample());b.upsert(sample({id:'test-profile-0002',name:'Người thứ hai'}));a.refresh();assert.equal(a.list().length,2);
 a.restore([sample({name:'Tên khác'})],'merge');assert.equal(a.list()[0].name,'Biết tuốt');a.restore([sample({name:'Tên khác'})],'replace');assert.equal(a.list()[0].name,'Tên khác');a.remove(sample().id);assert.equal(a.list().length,0);assert.equal(storage.getItem('mylich-personal-v1:other'),'keep');
 assert.notEqual(key,profileKey('https://a.github.io/other/'));
});
test('V1.3: lỗi bộ nhớ, JSON hỏng chỉ khôi phục thay thế có chủ ý',()=>{
 const s=mem(),key='profile';s.setItem(key,'invalid');const a=createProfileStore(s,key);assert.ok(a.corrupt);assert.throws(()=>a.upsert(sample()));assert.throws(()=>a.restore([sample()],'merge'));a.restore([sample()],'replace');assert.equal(a.list().length,1);
 const old=s.getItem(key);s.setItem=()=>{throw Error('quota')};assert.throws(()=>a.upsert(sample({name:'new'})));assert.equal(s.getItem(key),old);assert.equal(a.list()[0].name,'Biết tuốt');
});
