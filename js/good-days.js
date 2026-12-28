// A transparent, optional traditional-calendar filter. These categories are
// cultural conventions, not probabilities or predictions of real outcomes.
import { fullDay, validDate, addDays, weekday, MIN_YEAR, MAX_YEAR } from './lunar-engine.js';
import { departure } from './departure.js';
import { GOOD_CONSTRUCTIONS_FOR_ACTIVITY, CHI, get_year_can_chi } from '../libs/vnlunar/index.js';

const define=(label,favor,avoid)=>Object.freeze({label,favor:Object.freeze([...favor]),avoid:Object.freeze([...avoid])});
export const ACTIVITIES=Object.freeze({
 travel:define('Xuất hành / đi xa',GOOD_CONSTRUCTIONS_FOR_ACTIVITY.travel,['Trừ','Bình','Định','Chấp','Phá','Nguy','Thu','Bế']),
 opening:define('Khai trương',GOOD_CONSTRUCTIONS_FOR_ACTIVITY.opening,['Trừ','Bình','Chấp','Phá','Nguy','Thu','Bế']),
 wedding:define('Cưới hỏi / đính hôn',GOOD_CONSTRUCTIONS_FOR_ACTIVITY.wedding,['Trừ','Bình','Phá','Bế']),
 construction:define('Động thổ / khởi công',GOOD_CONSTRUCTIONS_FOR_ACTIVITY.construction,['Kiến','Phá']),
 moving:define('Nhập trạch / chuyển nhà',GOOD_CONSTRUCTIONS_FOR_ACTIVITY.moving,['Chấp']),
 signing:define('Ký kết / giao dịch', ['Định','Thành'],['Trừ','Phá']),
 renovation:define('Sửa chữa nhà cửa', ['Bình','Chấp'],['Phá']),
 study:define('Nhập học / khai giảng',['Định','Thành','Khai'],[])
});
export const MAX_SEARCH_DAYS=366;
export const FILTER_LEVELS=Object.freeze({
 preferred:{label:'Phù hợp',rank:0},
 consider:{label:'Cân nhắc',rank:1},
 other:{label:'Không khớp',rank:2}
});
const TAM_NUONG=new Set([3,7,13,18,22,27]);
const NGUYET_KY=new Set([5,14,23]);
export function tabooDays(lunar){
 const tags=[];
 if(TAM_NUONG.has(lunar.day))tags.push({id:'tam',label:'Tam nương'});
 if(NGUYET_KY.has(lunar.day))tags.push({id:'nguyet',label:'Nguyệt kỵ'});
 return tags;
}
export function yearChi(year){
 if(!Number.isInteger(year)||year<MIN_YEAR-1||year>MAX_YEAR)throw new RangeError('Năm sinh âm lịch phải nằm trong khoảng 1799–2199.');
 return {index:(year+8)%12,chi:CHI[(year+8)%12],canChi:get_year_can_chi(year)};
}
export function validateQuery(query){
 if(!query||!Object.hasOwn(ACTIVITIES,query.activity))throw new RangeError('Vui lòng chọn công việc hợp lệ.');
 if(!validDate(query.start)||!validDate(query.end))throw new RangeError('Chọn ngày dương hợp lệ trong khoảng 1800–2199.');
 if(query.start>query.end)throw new RangeError('Ngày kết thúc không thể trước ngày bắt đầu.');
 const days=Math.round((Date.parse(query.end+'T00:00:00Z')-Date.parse(query.start+'T00:00:00Z'))/86400000)+1;
 if(days>MAX_SEARCH_DAYS)throw new RangeError('Mỗi lần tra cứu tối đa 366 ngày.');
 let birthYear=null;
 if(query.birthYear!==null&&query.birthYear!==undefined&&query.birthYear!==''){
  birthYear=Number(query.birthYear);yearChi(birthYear);
 }
 return Object.freeze({activity:query.activity,start:query.start,end:query.end,days,skipTam:query.skipTam!==false,skipNguyet:query.skipNguyet!==false,weekendOnly:!!query.weekendOnly,birthYear});
}
// Pass validated query to avoid repeated date-range work when iterating.
function evaluate(s,query,age){
 const day=fullDay(s),rule=ACTIVITIES[query.activity],truc=day.constructions_12.short_name;
 const matched=rule.favor.includes(truc),avoid=rule.avoid.includes(truc),hoangDao=day.day_type.good;
 const taboos=tabooDays(day.lunar).map(tag=>({...tag,excluded:tag.id==='tam'?query.skipTam:query.skipNguyet}));
 const dayChi=(day.jd+1)%12;
 const ageConflict=!!age&&((dayChi-age.index+12)%12===6);
 const excluded=avoid||taboos.some(t=>t.excluded)||ageConflict;
 const level=excluded?'other':matched&&hoangDao?'preferred':matched||hoangDao?'consider':'other';
 const positive=[],attention=[];
 if(hoangDao)positive.push('Ngày hoàng đạo');else attention.push('Ngày hắc đạo');
 if(matched)positive.push('Trực '+truc+' phù hợp công việc');else attention.push(avoid?'Trực '+truc+' thuộc nhóm kiêng việc này':'Trực '+truc+' chưa nằm trong nhóm ưu tiên');
 for(const t of taboos)attention.push(t.label+(t.excluded?' (đã chọn loại)':' (không loại)'));
 if(ageConflict)attention.push('Địa chi '+CHI[dayChi]+' lục xung với tuổi '+age.chi);
 const auspiciousHours=day.hours.filter(h=>h.good);
 const departureHours=query.activity==='travel'?departure(day.lunar,day.hours).filter(h=>h.good):[];
 const overlap=departureHours.filter(h=>auspiciousHours.some(a=>a.i===h.i));
 return {s,weekday:weekday(s),lunar:day.lunar,canChi:day.can_chi.day,truc:day.constructions_12.name,matched,avoid,hoangDao,taboos,ageConflict,level,positive,attention,auspiciousHours,departureHours,overlap};
}
export function evaluateDay(s,query){
 const q=validateQuery(query);
 if(!validDate(s)||s<q.start||s>q.end)throw new RangeError('Ngày ngoài khoảng tra cứu.');
 return evaluate(s,q,q.birthYear===null?null:yearChi(q.birthYear));
}
export function searchGoodDays(query){
 const q=validateQuery(query),age=q.birthYear===null?null:yearChi(q.birthYear),rows=[];
 for(let s=q.start;;s=addDays(s,1)){
  const w=weekday(s);
  if(!q.weekendOnly||w===0||w===6)rows.push(evaluate(s,q,age));
  if(s===q.end)break;
 }
 const counts={preferred:0,consider:0,other:0,all:rows.length};
 rows.forEach(r=>counts[r.level]++);
 return {query:q,age,rows,counts};
}
export function visibleResults(result,filter='preferred',sort='date'){
 const rows=result.rows.filter(row=>filter==='all'||row.level===filter);
 return rows.sort((a,b)=>(sort==='level'?FILTER_LEVELS[a.level].rank-FILTER_LEVELS[b.level].rank:0)||a.s.localeCompare(b.s));
}
