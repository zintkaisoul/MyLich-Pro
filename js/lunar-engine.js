// Calendar adapter: uses the MIT-licensed Vietnamese calendar table (UTC+7).
import * as vn from '../libs/vnlunar/index.js';
export const MIN_YEAR=1800, MAX_YEAR=2199, TIME_ZONE='Asia/Ho_Chi_Minh';
export const MIN_DATE='1800-01-01', MAX_DATE='2199-12-31';
export const pad=n=>String(n).padStart(2,'0');
export const iso=(y,m,d)=>`${y}-${pad(m)}-${pad(d)}`;
export const dateParts=s=>{const [year,month,day]=s.split('-').map(Number);return {year,month,day}};
export function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<MIN_DATE||s>MAX_DATE)return false;
 const {year,month,day}=dateParts(s);const d=new Date(Date.UTC(year,month-1,day));
 return d.getUTCFullYear()===year&&d.getUTCMonth()===month-1&&d.getUTCDate()===day;
}
export function todayVN(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
 return iso(+p.year,+p.month,+p.day);
}
export const clamp=s=>s<MIN_DATE?MIN_DATE:s>MAX_DATE?MAX_DATE:s;
export function addDays(s,n){const {year,month,day}=dateParts(s);const d=new Date(Date.UTC(year,month-1,day+n));return clamp(d.toISOString().slice(0,10))}
export function shiftMonth(s,n){const {year,month,day}=dateParts(s);const m=new Date(Date.UTC(year,month-1+n,1));return clamp(iso(m.getUTCFullYear(),m.getUTCMonth()+1,Math.min(day,new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,0)).getUTCDate())))}
export const weekday=s=>new Date(s+'T00:00:00Z').getUTCDay();
export function lunarDate(s){if(!validDate(s))throw new RangeError('Ngày ngoài phạm vi');const {year,month,day}=dateParts(s);return vn.get_lunar_date(day,month,year)}
export function toSolar(day,month,year,leap=false){
 if(![day,month,year].every(Number.isInteger)||day<1||day>30||month<1||month>12||year<MIN_YEAR-1||year>MAX_YEAR)return null;
 const r=vn.convert_lunar_to_solar(day,month,year,Number(leap));if(!r)return null;
 const s=iso(r[2],r[1],r[0]);if(!validDate(s))return null;
 const l=lunarDate(s);return l.day===day&&l.month===month&&l.year===year&&l.leap===Number(leap)?s:null;
}
export const lunarShort=l=>l.day===1?`1/${l.month}${l.leap?'N':''}`:`${l.day}`;
export const lunarLabel=l=>`${l.day}/${l.month}${l.leap?' nhuận':''}/${l.year}`;
export const dayType=s=>vn.get_day_type(lunarDate(s).jd);
export function fullDay(s){
 const {day,month,year}=dateParts(s);if(!validDate(s))throw new RangeError('Ngày ngoài phạm vi');
 const info=vn.getFullInfo(day,month,year,{timeZone:7,trucBasis:'solar_term',godBasis:'lunar'});
 const mask=vn.AUSPICIOUS_HOURS[(info.jd+1)%12];
 const hours=vn.get_hours_can_chi(info.jd).map((h,i)=>({...h,i,good:mask[i]==='1',period:`${pad((i*2+23)%24)}:00 – ${pad((i*2+1)%24)}:00`}));
 return {...info,hours};
}
export function monthCells(year,month){
 const first=iso(year,month,1), offset=(weekday(first)+6)%7;
 const count=new Date(Date.UTC(year,month,0)).getUTCDate();
 return Array.from({length:Math.ceil((offset+count)/7)*7},(_,i)=>{
   const d=new Date(Date.UTC(year,month-1,i-offset+1)), s=d.toISOString().slice(0,10);
   if(!validDate(s))return {s,blank:true};
   const lunar=lunarDate(s);return {s,day:d.getUTCDate(),inMonth:d.getUTCMonth()+1===month,lunar,good:vn.get_day_type(lunar.jd).good};
 });
}
