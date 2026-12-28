// Tử Vi Đẩu Số: chart rules ported/adapted from lasotuvi 0.1.2 App.py,
// DiaBan.py and AmDuong.py. Copyright (c) 2016 doanguyen, MIT;
// see ../libs/lasotuvi/LICENSE. Uses MyLịch Vietnamese lunar adapter, UTC+7.
import {CAN,CHI} from '../libs/vnlunar/constants.js';
import {get_nayin_by_can_chi} from '../libs/vnlunar/astrology.js';
import {computeProfile,elementRelations} from './birth-profile.js';
import {STAR_DATA,STAR_RATINGS} from '../libs/lasotuvi/star-data.js';
const mod=(n,d)=>((n%d)+d)%d;
const wrap=(n,d=12)=>mod(n-1,d)+1;
const shift=(n,...offsets)=>wrap(n+offsets.reduce((a,b)=>a+b,0));
const distance=(pos,from,dir)=>mod((pos-from)*dir,12);
const fail=m=>{throw new Error(m)};
export const PALACES=['Mệnh','Phụ Mẫu','Phúc Đức','Điền Trạch','Quan Lộc','Nô Bộc','Thiên Di','Tật Ách','Tài Bạch','Tử Tức','Phu Thê','Huynh Đệ'];
export const GRID_ORDER=[6,7,8,9,5,10,4,11,3,2,1,12];
export const RATING_LABEL={M:'Miếu',V:'Vượng','Đ':'Đắc',B:'Bình',H:'Hãm'};
export const CUC_NUM={'Thủy':2,'Mộc':3,'Kim':4,'Thổ':5,'Hỏa':6};
export const CUC_NAME={2:'Thủy nhị cục',3:'Mộc tam cục',4:'Kim tứ cục',5:'Thổ ngũ cục',6:'Hỏa lục cục'};
const CHI_ELEMENT=['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'];
const MENH_CHU=['Tham Lang','Cự Môn','Lộc Tồn','Văn Khúc','Liêm Trinh','Vũ Khúc','Phá Quân','Vũ Khúc','Liêm Trinh','Văn Khúc','Lộc Tồn','Cự Môn'];
const THAN_CHU=['Hỏa Tinh','Thiên Tướng','Thiên Lương','Thiên Đồng','Văn Xương','Thiên Cơ','Hỏa Tinh','Thiên Tướng','Thiên Lương','Thiên Đồng','Văn Xương','Thiên Cơ'];
const LUC_CAT=[57,58,59,60,61,62],LUC_SAT=[51,52,53,54,55,56];
export function starGroup(id){
 if(id<=14)return 'Chính tinh';
 if([92,93,94,95].includes(id))return 'Tứ Hóa';
 if(LUC_CAT.includes(id))return 'Lục cát';
 if(LUC_SAT.includes(id))return 'Lục sát';
 if(id>=39&&id<=50)return 'Tràng Sinh';
 if(id>=15&&id<=26)return 'Thái Tuế';
 if((id>=27&&id<=38)||id===109)return 'Lộc Tồn / Bác Sĩ';
 return 'Phụ tinh';
}
export function palaceStem(yearCan,palace){
 if(!Number.isInteger(yearCan)||yearCan<1||yearCan>10||!Number.isInteger(palace)||palace<1||palace>12)fail('Can hoặc cung sai.');
 return wrap(yearCan*2+1+mod(palace-3,12),10);
}
export function tuviPosition(cuc,day){
 if(![2,3,4,5,6].includes(cuc)||!Number.isInteger(day)||day<1||day>30)fail('Cục hoặc ngày sinh âm không hợp lệ.');
 const q=Math.ceil(day/cuc),diff=q*cuc-day;
 return shift(3,q-1,diff%2?-diff:diff);
}
export function buildTuvi(profile){
 const r=computeProfile(profile),p=r.profile;
 if(!['male','female'].includes(p.sex))fail('Chọn Nam hoặc Nữ theo quy tắc an hạn trước khi lập lá số.');
 if(!r.hour)fail('Cần biết giờ sinh hoặc giờ địa chi để an Mệnh và Thân. Không tự giả định giờ.');
 const {day,month,year,leap}=r.lunar,can=CAN.indexOf(r.can)+1,chi=CHI.indexOf(r.chi)+1,hour=r.hour.index+1,sex=p.sex==='male'?1:-1,polarity=can%2?1:-1,dir=sex*polarity;
 // Same-number leap month, matching upstream's lunar input.
 const menh=shift(3,month-1,1-hour),than=shift(3,month-1,hour-1);
 const cstem=palaceStem(can,menh),cucElement=get_nayin_by_can_chi(cstem-1,menh-1).element,cuc=CUC_NUM[cucElement];
 if(!cuc)fail('Không tìm được ngũ hành cục.');
 const khoi=shift(11,-3*(chi-1)),tyBase=shift(khoi,-sex*(chi-1));
 const palaces=Array.from({length:12},(_,i)=>{
  const pos=i+1,stem=palaceStem(can,pos),age=cuc+10*distance(pos,menh,dir);
  return {pos,branch:CHI[i],stem:CAN[stem-1],element:CHI_ELEMENT[i],name:PALACES[distance(pos,menh,1)],isMenh:pos===menh,isThan:pos===than,daiHanStart:age,daiHanEnd:age+9,tieuHanChi:CHI[distance(pos,tyBase,sex)],tuan:false,triet:false,stars:[]};
 });
 const positions={};
 const put=(pos,...ids)=>{
  for(const id of ids){
   if(positions[id]||!STAR_DATA[id])throw Error('An sao bị trùng hoặc không có dữ liệu: '+id);
   positions[id]=pos;const meta=STAR_DATA[id],rating=STAR_RATINGS[id]?.[pos-1]||null;
   palaces[pos-1].stars.push({id,...meta,rating,group:starGroup(id)});
  }
 };
 const at=id=>positions[id];
 // 14 chính tinh
 const tv=tuviPosition(cuc,day),tp=shift(3,3-tv);
 [[1,0],[2,4],[3,7],[4,8],[5,9],[6,11]].forEach(([id,n])=>put(shift(tv,n),id));
 [[7,0],[8,1],[9,2],[10,3],[11,4],[12,5],[13,6],[14,10]].forEach(([id,n])=>put(shift(tp,n),id));
 // Ba vòng và 109 sao nguyên cục (không phải sao lưu niên).
 const loc=[3,4,6,7,6,7,9,10,12,1][can-1];
 put(loc,27,109);for(let i=1;i<=11;i++)put(shift(loc,dir*i),27+i);
 for(let i=0;i<12;i++)put(shift(chi,i),15+i);
 put(at(16),108);put(at(20),72);put(at(24),71);
 const trang={2:9,3:12,4:6,5:9,6:3}[cuc];
 for(let i=0;i<12;i++)put(shift(trang,dir*i),39+i);
 // Lục sát, Lục cát và sao đôi
 put(shift(loc,-1),51);put(shift(loc,1),52);
 put(shift(11,hour),54);put(shift(12,12-at(54)),53);
 const hl=([3,7,11].includes(chi)?[2,4]:[1,5,9].includes(chi)?[3,11]:[6,10,2].includes(chi)?[11,4]:[10,11]);
 put(shift(hl[0],dir*(hour-1)),56);put(shift(hl[1],-dir*(hour-1)),55);
 put(shift(5,chi-1),63);put(shift(2,2-at(63)),64,83);
 put(shift(5,month-1),61);put(shift(2,2-at(61)),62);
 put(shift(5,hour-1),58);put(shift(2,2-at(58)),57);
 put(shift(5,month+day-2),65);put(shift(2,2-at(65)),66);
 put(shift(at(57),day-2),67);put(shift(2,2-at(67)),68);
 put([2,1,12,10,8,1,8,7,6,4][can-1],59);put(shift(5,5-at(59)),60);
 put(shift(7,chi-1),70);put(shift(7,1-chi),69);
 put(shift(menh,chi-1),86);put(shift(than,chi-1),87);
 put(shift(4,1-chi),79);put(shift(at(79),6),80);
 put([8,5,6,3,4,10,12,10,11,7][can-1],100);
 put([10,9,1,12,4,3,7,6,7,6][can-1],101);
 put(shift(10,month-1),73);put(shift(at(73),4),74,75);
 const co=[12,1,2].includes(chi)?3:[3,4,5].includes(chi)?6:[6,7,8].includes(chi)?9:12;
 put(co,96);put(shift(co,-4),97);
 put(shift(at(52),2),106);put(shift(at(106),2),77);put(shift(at(77),3),76);
 put(shift(at(58),2),84);put(shift(at(58),-2),85);
 put(shift(9,2*month-2),81);put(shift(at(61),3),82);
 put(5,90);put(11,91);put(shift(menh,5),88);put(shift(menh,7),89);
 const ma=[6,3,12,9][chi%4];
 put(ma,98);put(shift(ma,2),105);put(shift(ma,3),104);put(shift(at(104),4),78);
 put([6,10,2][chi%3],99);put(shift(chi,-month+hour),107);
 // Tứ Hóa of the birth stem, per lasotuvi (Thiên Lương table).
 const hoa=[[2,14,4,5],[6,12,1,8],[3,6,57,2],[8,3,6,10],[9,8,62,6],[4,9,12,58],[5,4,3,8],[10,5,58,57],[12,1,7,4],[14,10,8,9]][can-1];
 const transformations=[94,93,92,95].map((id,i)=>{put(at(hoa[i]),id);return {id,name:STAR_DATA[id].name,fromId:hoa[i],from:STAR_DATA[hoa[i]].name,pos:at(id)}});
 put([10,11,8,5,6,7,9,4,12,3][can-1],102);
 put([6,7,1,6,7,9,3,7,10,11][can-1],103);
 const t1=shift(chi,11-can),t2=shift(t1,1),tr1=9-2*((can-1)%5),tr2=tr1+1;
 palaces[t1-1].tuan=palaces[t2-1].tuan=true;
 palaces[tr1-1].triet=palaces[tr2-1].triet=true;
 if(Object.keys(positions).length!==109)fail('Bản đồ sao không đầy đủ.');
 const er=elementRelations(r.nayin.element);
 const relation=cucElement===er.same?'Mệnh và Cục cùng hành':cucElement===er.produces?'Mệnh sinh Cục':cucElement===er.producedBy?'Cục sinh Mệnh':cucElement===er.overcomes?'Mệnh khắc Cục':'Cục khắc Mệnh';
 return {profile:p,lunar:r.lunar,year,yearCanChi:r.yearCanChi,monthCanChi:r.monthCanChi,dayCanChi:r.dayCanChi,hour:r.hour,polarity:r.yinYang+' '+(sex===1?'Nam':'Nữ'),sex,dir,menh,than,cuc,cucElement,cucName:CUC_NAME[cuc],nayin:r.nayin,relation,menhChu:MENH_CHU[menh-1],thanChu:THAN_CHU[chi-1],palaces,positions,transformations,tuan:[t1,t2],triet:[tr1,tr2],starCount:109,leap:!!leap};
}
export function timingForYear(chart,year){
 if(!Number.isInteger(year)||year<chart.year||year>2199)fail('Năm xem phải từ năm sinh âm lịch đến 2199.');
 const age=year-chart.year+1,branch=CHI[mod(year+8,12)],can=CAN[mod(year+6,10)];
 const dai=chart.palaces.find(p=>age>=p.daiHanStart&&age<=p.daiHanEnd)||null;
 const tieu=chart.palaces.find(p=>p.tieuHanChi===branch);
 return {year,age,canChi:can+' '+branch,dai,tieu};
}
export function relatedPalaces(chart,pos){
 if(!Number.isInteger(pos)||pos<1||pos>12)fail('Cung không hợp lệ.');
 return {self:chart.palaces[pos-1],trine:[shift(pos,4),shift(pos,8)].map(p=>chart.palaces[p-1]),opposite:chart.palaces[shift(pos,6)-1]};
}
