// V1.3: Vietnamese lunar-year birth profiles, not a Ba Zi / Tu Vi chart.
import {validDate,lunarDate,toSolar,fullDay} from './lunar-engine.js';
import {CAN,CHI,CHI_ANIMALS} from '../libs/vnlunar/constants.js';
import {get_nayin_by_can_chi} from '../libs/vnlunar/astrology.js';
export const PROFILE_LIMIT=50, NAME_LIMIT=100, PROFILE_BACKUP_LIMIT=1024*1024;
export const BRANCHES=Object.freeze([...CHI]);
const mod=(n,d)=>((n%d)+d)%d;
const pad=n=>String(n).padStart(2,'0');
const root9=n=>mod(n-1,9)+1;
const ELEMENTS=['Mộc','Hỏa','Thổ','Kim','Thủy'];
const CAN_ELEMENTS=['Mộc','Mộc','Hỏa','Hỏa','Thổ','Thổ','Kim','Kim','Thủy','Thủy'];
const CHI_ELEMENTS=['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'];
const HEX={
 1:['Khảm','Thủy','Đông','Đông Nam','Đông','Nam','Bắc'],
 2:['Khôn','Thổ','Tây','Đông Bắc','Tây','Tây Bắc','Tây Nam'],
 3:['Chấn','Mộc','Đông','Nam','Bắc','Đông Nam','Đông'],
 4:['Tốn','Mộc','Đông','Bắc','Nam','Đông','Đông Nam'],
 6:['Càn','Kim','Tây','Tây','Đông Bắc','Tây Nam','Tây Bắc'],
 7:['Đoài','Kim','Tây','Tây Bắc','Tây Nam','Đông Bắc','Tây'],
 8:['Cấn','Thổ','Tây','Tây Nam','Tây Bắc','Tây','Đông Bắc'],
 9:['Ly','Hỏa','Đông','Đông','Đông Nam','Bắc','Nam']
};
const fail=m=>{throw new Error(m)};
export function cungPhi(year,sex){
 if(!Number.isInteger(year)||year<1799||year>2199||!['male','female'].includes(sex))fail('Năm hoặc lựa chọn cung phi không hợp lệ.');
 const sum=root9(year),rawCode=root9(sex==='male'?11-sum:sum+4),code=rawCode===5?(sex==='male'?2:8):rawCode;
 const [name,element,group,...dirs]=HEX[code];
 return {code,rawCode,name,element,group:group+' tứ mệnh',directions:['Sinh Khí','Thiên Y','Diên Niên','Phục Vị'].map((label,i)=>({label,direction:dirs[i]}))};
}
export function branchRelations(i){
 if(!Number.isInteger(i)||i<0||i>11)fail('Địa chi không hợp lệ.');
 const trine=[0,4,8].map(n=>mod(i+n,12)).sort((a,b)=>a-b);
 const group=[0,1,2,3].map(n=>mod(i+3*n,12)).sort((a,b)=>a-b);
 return {trine:trine.map(n=>CHI[n]),partners:trine.filter(n=>n!==i).map(n=>CHI[n]),pair:CHI[mod(1-i,12)],opposite:CHI[mod(i+6,12)],four:group.map(n=>CHI[n])};
}
export function elementRelations(element){
 const i=ELEMENTS.indexOf(element);if(i<0)fail('Ngũ hành không hợp lệ.');
 return {same:element,producedBy:ELEMENTS[mod(i-1,5)],produces:ELEMENTS[mod(i+1,5)],overcomes:ELEMENTS[mod(i+2,5)],overcomeBy:ELEMENTS[mod(i-2,5)]};
}
export function timeBranch(time){
 if(typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))fail('Giờ sinh phải theo dạng 00:00–23:59.');
 return Math.floor((Number(time.slice(0,2))+1)/2)%12;
}
export function branchPeriod(i){return pad(mod(2*i-1,24))+':00 – '+pad(mod(2*i+1,24))+':00'}
export function validateProfile(p){
 if(!p||typeof p!=='object'||Array.isArray(p))fail('Hồ sơ không hợp lệ.');
 const {id,name,birthDate,calendar,sex,timeMode,time,branch}=p;
 if(typeof id!=='string'||! /^[a-zA-Z0-9_-]{16,64}$/.test(id))fail('Mã hồ sơ không hợp lệ.');
 if(typeof name!=='string'||name.trim().length>NAME_LIMIT)fail('Tên hoặc biệt danh tối đa 100 ký tự.');
 if(!validDate(birthDate))fail('Ngày sinh không tồn tại hoặc ngoài phạm vi 1800–2199.');
 if(!['solar','lunar'].includes(calendar)||!['male','female','unspecified'].includes(sex))fail('Loại lịch hoặc lựa chọn cung phi không hợp lệ.');
 if(!['unknown','exact','branch'].includes(timeMode))fail('Kiểu giờ sinh không hợp lệ.');
 if(timeMode==='exact')timeBranch(time);
 if(timeMode==='branch'&&(!Number.isInteger(branch)||branch<0||branch>11))fail('Giờ địa chi không hợp lệ.');
 return {id,name:name.trim(),birthDate,calendar,sex,timeMode,time:timeMode==='exact'?time:null,branch:timeMode==='branch'?branch:null};
}
export function dateFromInput(calendar,solar,day,month,year,leap){
 return calendar==='solar'?(validDate(solar)?solar:null):calendar==='lunar'?toSolar(day,month,year,leap):null;
}
export function computeProfile(raw){
 const p=validateProfile(raw),lunar=lunarDate(p.birthDate),year=lunar.year,ci=mod(year+6,10),bi=mod(year+8,12);
 const info=fullDay(p.birthDate),nayin=get_nayin_by_can_chi(ci,bi),hourIndex=p.timeMode==='exact'?timeBranch(p.time):p.timeMode==='branch'?p.branch:null;
 return {profile:p,lunar,year,can:CAN[ci],chi:CHI[bi],animal:CHI_ANIMALS[bi],yearCanChi:CAN[ci]+' '+CHI[bi],canElement:CAN_ELEMENTS[ci],chiElement:CHI_ELEMENTS[bi],yinYang:ci%2?'Âm':'Dương',monthCanChi:info.can_chi.month,dayCanChi:info.can_chi.day,hour:hourIndex===null?null:{index:hourIndex,chi:CHI[hourIndex],canChi:info.hours[hourIndex].can_chi,period:branchPeriod(hourIndex)},nayin,relations:branchRelations(bi),elements:elementRelations(nayin.element),palaces:p.sex==='unspecified'?['male','female'].map(sex=>({sex,...cungPhi(year,sex)})):[{sex:p.sex,...cungPhi(year,p.sex)}]};
}
export function validateProfiles(list){
 if(!Array.isArray(list)||list.length>PROFILE_LIMIT)fail('Tối đa '+PROFILE_LIMIT+' hồ sơ.');
 const seen=new Set();return list.map(p=>{const x=validateProfile(p);if(seen.has(x.id))fail('Tệp chứa mã hồ sơ trùng nhau.');seen.add(x.id);return x});
}
export function serializeProfiles(list){return JSON.stringify({format:'MyLich-BirthProfiles-1',profiles:validateProfiles(list)},null,2)}
export function parseProfiles(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>PROFILE_BACKUP_LIMIT)fail('Tệp sao lưu vượt quá 1 MB.');
 let x;try{x=JSON.parse(text)}catch{fail('Tệp JSON không đọc được.')}
 if(x?.format!=='MyLich-BirthProfiles-1')fail('Không đúng định dạng sao lưu hồ sơ bản mệnh.');
 return validateProfiles(x.profiles);
}
