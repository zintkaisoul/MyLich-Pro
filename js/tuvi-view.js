import {MIN_DATE,MAX_DATE,MIN_YEAR,MAX_YEAR,validDate,lunarDate,lunarLabel,todayVN} from './lunar-engine.js';
import {BRANCHES,branchPeriod,dateFromInput,validateProfile,NAME_LIMIT} from './birth-profile.js';
import {buildTuvi,timingForYear,relatedPalaces,GRID_ORDER,RATING_LABEL} from './tuvi-engine.js';
import {escapeHtml as esc} from './personal-events.js';

const empty=()=>({id:'tuvi-draft-00000001',name:'',birthDate:'',calendar:'solar',sex:'unspecified',timeMode:'branch',time:null,branch:null});
let draft=empty(),source='',chart=null,selected=null,viewMode='grid',yearView=null;
const fmt=s=>s.split('-').reverse().join('/');
const opt=(id,label,val)=>'<option value="'+id+'" '+(String(id)===String(val)?'selected':'')+'>'+label+'</option>';
const sexText={male:'Nam',female:'Nữ'};
const keyStars=new Set([27,51,52,53,54,55,56,57,58,59,60,61,62,92,93,94,95,98]);
export function setTuviProfile(p){draft=p?{...p}:empty();source=p?.id||'';chart=null;selected=null;yearView=null;viewMode='grid'}
function setDraftFromSaved(p){setTuviProfile(p)}
const dateSummary=r=>fmt(r.profile.birthDate)+' · Âm '+lunarLabel(r.lunar);
function formHtml(store){
 const p=draft,l=validDate(p.birthDate)?lunarDate(p.birthDate):null,list=store.list();
 const src=list.some(x=>x.id===source)?source:'';
 return `<details class="panel tuvi-form-panel" ${chart?'':'open'}><summary><strong>Thông tin lập lá số</strong><span>${chart?esc(chart.profile.name||'Lá số đang xem')+' · '+fmt(chart.profile.birthDate):'Nhập ngày và giờ sinh'}</span></summary>
 <form id="tuvi-form" novalidate>
 <div class="tuvi-form-grid"><div class="tuvi-field"><label for="tuvi-profile">Dùng hồ sơ đã lưu</label><select id="tuvi-profile">${opt('','Nhập thông tin mới',src)}${list.map(x=>opt(x.id,esc(x.name||'Không tên')+' · '+fmt(x.birthDate),src)).join('')}</select></div>
 <div class="tuvi-field"><label for="tuvi-name">Tên / biệt danh (tùy chọn)</label><input name="name" id="tuvi-name" maxlength="${NAME_LIMIT}" value="${esc(p.name)}" placeholder="Ví dụ: Hồ sơ của tôi" autocomplete="off"></div>
 <div class="tuvi-field"><label for="tuvi-sex">Giới tính theo phép an hạn</label><select name="sex" id="tuvi-sex">${opt('unspecified','Chọn Nam hoặc Nữ',p.sex)}${opt('male','Nam',p.sex)}${opt('female','Nữ',p.sex)}</select></div>
 <div class="tuvi-field"><label for="tuvi-calendar">Loại lịch</label><select id="tuvi-calendar" name="calendar">${opt('solar','Dương lịch',p.calendar)}${opt('lunar','Âm lịch',p.calendar)}</select></div>
 <div id="tuvi-solar-wrap" class="tuvi-field" ${p.calendar==='lunar'?'hidden':''}><label for="tuvi-date">Ngày sinh dương lịch</label><input type="date" id="tuvi-date" name="solar" min="${MIN_DATE}" max="${MAX_DATE}" value="${p.birthDate}"></div>
 <div id="tuvi-lunar-wrap" class="tuvi-field tuvi-lunar-wrap" ${p.calendar==='solar'?'hidden':''}><label>Ngày sinh âm lịch</label><div class="tuvi-lunar-grid"><div><label for="tuvi-l-day">Ngày</label><input id="tuvi-l-day" name="day" type="number" inputmode="numeric" min="1" max="30" value="${l?.day||''}"></div><div><label for="tuvi-l-month">Tháng</label><input id="tuvi-l-month" name="month" type="number" inputmode="numeric" min="1" max="12" value="${l?.month||''}"></div><div><label for="tuvi-l-year">Năm</label><input id="tuvi-l-year" name="year" type="number" inputmode="numeric" min="${MIN_YEAR-1}" max="${MAX_YEAR}" value="${l?.year||''}"></div></div><label class="birth-check"><input type="checkbox" id="tuvi-leap" name="leap" ${l?.leap?'checked':''}> Tháng nhuận</label></div>
 <div class="tuvi-field"><label for="tuvi-time-mode">Loại giờ sinh (UTC+7)</label><select name="timeMode" id="tuvi-time-mode">${opt('branch','Giờ địa chi',p.timeMode)}${opt('exact','Giờ và phút',p.timeMode)}${opt('unknown','Chưa biết',p.timeMode)}</select></div>
 <div id="tuvi-branch-wrap" class="tuvi-field" ${p.timeMode!=='branch'?'hidden':''}><label for="tuvi-branch">Khung giờ sinh</label><select name="branch" id="tuvi-branch">${opt('','Chọn giờ sinh',p.branch??'')}${BRANCHES.map((x,i)=>opt(i,x+' · '+branchPeriod(i),p.branch)).join('')}</select></div>
 <div id="tuvi-exact-wrap" class="tuvi-field" ${p.timeMode!=='exact'?'hidden':''}><label for="tuvi-time">Giờ và phút</label><input name="time" type="time" id="tuvi-time" value="${p.time||''}"></div>
 </div>
 <p id="tuvi-date-note" class="birth-date-note" aria-live="polite"></p>
 <p class="note">Bắt buộc có giờ sinh và lựa chọn Nam/Nữ. Hồ sơ đã lưu chỉ được đọc; lập lá số không tự ghi vào thiết bị.</p>
 <p id="tuvi-error" class="error" role="alert"></p>
 <div class="tuvi-form-actions"><button type="submit" class="btn primary">Lập lá số</button><button type="button" class="btn" data-tuvi-reset="1">Xóa thông tin đang nhập</button><button type="button" class="btn" data-nav="profile">Quản lý hồ sơ →</button></div>
 </form></details>`;
}
const badge=(text,cls='')=>'<span class="tv-chip '+cls+'">'+text+'</span>';
const starLabel=s=>esc(s.name)+(s.rating?' <small class="tv-rating" title="'+RATING_LABEL[s.rating]+'">('+s.rating+')</small>':'');
function cellContent(p,timing,full=false){
 const main=p.stars.filter(s=>s.id<=14),secondary=p.stars.filter(s=>s.id>14),sub=full?secondary:secondary.filter(s=>keyStars.has(s.id)).slice(0,3);
 return `<div class="tv-cell-head"><span>${p.stem} ${p.branch}</span><span>${p.daiHanStart}</span></div><strong class="tv-palace-name">${p.name}</strong><div class="tv-markers">${p.isThan?badge('Thân','than'):''}${p.tuan?badge('Tuần','blocker'):''}${p.triet?badge('Triệt','blocker'):''}${timing.dai?.pos===p.pos?badge('ĐH','dai'):''}${timing.tieu?.pos===p.pos?badge('TH','tieu'):''}</div>
 <div class="tv-main-stars">${main.length?main.map(s=>'<span>'+starLabel(s)+'</span>').join(''):'<span class="tv-void">Vô chính diệu</span>'}</div>
 <div class="tv-sub-stars">${sub.map(s=>'<span>'+starLabel(s)+'</span>').join('')}</div>
 <div class="tv-cell-foot">${full?'Tiểu hạn: '+p.tieuHanChi:(secondary.length-sub.length>0?'+'+(secondary.length-sub.length)+' sao':'')}${!full&&secondary.length-sub.length<=0?' '+p.tieuHanChi:''}</div>`;
}
function centerHtml(r,t){
 return `<div class="tv-center"><span class="tv-center-kicker">Tử Vi Đẩu Số</span><h2>${esc(r.profile.name)||'Lá số'}</h2><p>${dateSummary(r)}</p><p>${r.profile.timeMode==='exact'?esc(r.profile.time)+' · ':''}${r.hour.canChi} · ${r.polarity}</p><div class="tv-center-rule"></div><div class="tv-center-facts"><div><small>Mệnh nạp âm</small><strong>${r.nayin.name}</strong></div><div><small>Ngũ hành cục</small><strong>${r.cucName}</strong></div></div><p class="tv-center-relation">${r.relation}</p><div class="tv-center-rule"></div><p class="tv-center-time">Năm ${t.year} · ${t.age} tuổi mụ</p><p class="tv-center-timing">${t.dai?'Đại hạn '+t.dai.name:'Chưa/ngoài đại hạn'} · Tiểu hạn ${t.tieu.name}</p><p class="tv-center-note">109 sao nguyên cục · UTC+7</p></div>`;
}
function chartGrid(r,t,full=false,print=false){
 const rel=relatedPalaces(r,selected||r.menh),trine=rel.trine.map(p=>p.pos);
 return `<div class="tv-grid ${full?'tv-grid-full':''}" aria-label="Lưới 12 cung">${GRID_ORDER.map(pos=>{const p=r.palaces[pos-1],i=GRID_ORDER.indexOf(pos);const [row,col]=[[1,1],[1,2],[1,3],[1,4],[2,1],[2,4],[3,1],[3,4],[4,1],[4,2],[4,3],[4,4]][i];const cls='tv-cell '+(p.isMenh?'menh ':'')+(pos===selected?'chosen ':'')+(trine.includes(pos)?'trine ':'')+(rel.opposite.pos===pos?'opposite ':'');const content=cellContent(p,t,full);return print?`<div class="${cls}" style="grid-row:${row};grid-column:${col}">${content}</div>`:`<button type="button" class="${cls}" style="grid-row:${row};grid-column:${col}" data-tuvi-palace="${pos}" aria-pressed="${pos===selected}" aria-label="Xem cung ${p.name}, ${p.branch}">${content}</button>`}).join('')}${centerHtml(r,t)}</div>`;
}
function detailHtml(r,t){
 const rel=relatedPalaces(r,selected||r.menh),p=rel.self,groups=['Chính tinh','Tứ Hóa','Lục cát','Lục sát','Tràng Sinh','Thái Tuế','Lộc Tồn / Bác Sĩ','Phụ tinh'];
 const groupList=groups.map(g=>{const list=p.stars.filter(s=>s.group===g);return list.length?`<div class="tv-detail-group"><h3>${g}</h3><div class="tv-star-list">${list.map(s=>`<span class="tv-star"><strong>${starLabel(s)}</strong><small>${s.element}${s.rating?' · '+RATING_LABEL[s.rating]:''}</small></span>`).join('')}</div></div>`:g==='Chính tinh'?'<div class="tv-detail-group"><h3>Chính tinh</h3><p class="note">Vô chính diệu – không có chính tinh tọa cung.</p></div>':''}).join('');
 return `<section class="panel tv-detail" id="tuvi-detail"><div class="tv-detail-head"><div><small>${p.stem} ${p.branch} · Hành ${p.element}</small><h2>Cung ${p.name}</h2></div><div class="tv-markers">${p.isThan?badge('Thân cư','than'):''}${p.tuan?badge('Tuần','blocker'):''}${p.triet?badge('Triệt','blocker'):''}</div></div>
 <div class="tv-detail-facts"><div><small>Đại hạn (tuổi mụ)</small><strong>${p.daiHanStart}–${p.daiHanEnd}</strong></div><div><small>Tiểu hạn năm chi</small><strong>${p.tieuHanChi}</strong></div><div><small>Số sao</small><strong>${p.stars.length}</strong></div></div>
 <div class="tv-related"><span>Tam hợp:</span>${rel.trine.map(q=>`<button class="btn" type="button" data-tuvi-palace="${q.pos}">${q.name} · ${q.branch}</button>`).join('')}<span>Xung chiếu:</span><button class="btn" type="button" data-tuvi-palace="${rel.opposite.pos}">${rel.opposite.name} · ${rel.opposite.branch}</button></div>
 ${groupList}<button type="button" class="btn tv-back-chart" data-tuvi-back-chart="1">↑ Trở về lá số</button></section>`;
}
function resultHtml(r){
 if(!r)return '<section class="panel birth-empty"><h2>Lập lá số Tử Vi</h2><p>Chọn hồ sơ hoặc nhập ngày, giờ sinh. Bản đồ 12 cung sẽ hiển thị sao nguyên cục và đại hạn, tiểu hạn theo năm âm lịch.</p><p class="note">Tất cả tính toán tại máy. Không có luận đoán tự động.</p></section>';
 const t=timingForYear(r,yearView),menh=r.palaces[r.menh-1],than=r.palaces[r.than-1];
 const fullList=()=>`<div class="tv-list-grid">${GRID_ORDER.map(pos=>{const p=r.palaces[pos-1];return `<button type="button" data-tuvi-palace="${pos}" class="tv-list-card ${p.isMenh?'menh':''} ${selected===pos?'chosen':''}">${cellContent(p,t,true)}</button>`}).join('')}</div>`;
 return `<div class="tuvi-result-head"><div><h2>Lá số nguyên cục</h2><p class="note">Chọn cung để xem tất cả sao và tam phương tứ chính.</p></div><button type="button" class="btn" data-tuvi-print="1">In / lưu PDF</button></div>
 <section class="panel tv-overview"><div><small>Mệnh tại</small><strong>${menh.branch}</strong><span>Mệnh chủ: ${r.menhChu}</span></div><div><small>Thân cư</small><strong>${than.name}</strong><span>${than.branch} · Thân chủ: ${r.thanChu}</span></div><div><small>Ngũ hành cục</small><strong>${r.cucName}</strong><span>${r.dir===1?'Đại hạn thuận':'Đại hạn nghịch'}</span></div></section>
 <section class="panel tv-year-panel"><form id="tuvi-year-form" novalidate><label for="tuvi-year">Năm xem (âm lịch)</label><div class="tv-year-input"><button type="button" class="btn" data-tuvi-year-step="-1" ${yearView<=r.year?'disabled':''} aria-label="Năm trước">−</button><input id="tuvi-year" type="number" inputmode="numeric" min="${r.year}" max="2199" step="1" value="${yearView}" required><button type="button" class="btn" data-tuvi-year-step="1" ${yearView>=2199?'disabled':''} aria-label="Năm sau">+</button><button type="submit" class="btn primary">Xem</button></div><p id="tuvi-year-error" class="error" role="alert"></p></form><div class="tv-year-summary"><strong>${t.canChi} · ${t.age} tuổi mụ</strong><span>${t.dai?'Đại hạn '+t.dai.name+' ('+t.dai.daiHanStart+'–'+t.dai.daiHanEnd+')':'Chưa đến hoặc ngoài 12 đại hạn'}</span><span>Tiểu hạn ${t.tieu.name} · ${t.tieu.branch}</span></div></section>
 ${r.leap?'<p class="tv-leap-note">Sinh tháng nhuận: an sao theo số tháng âm ghi trên hồ sơ, giống tháng thường cùng số; không chuyển nửa cuối tháng sang tháng sau.</p>':''}
 <div class="tv-controls"><div class="segmented"><button type="button" class="${viewMode==='grid'?'active':''}" data-tuvi-mode="grid" aria-pressed="${viewMode==='grid'}">Lưới 12 cung</button><button type="button" class="${viewMode==='list'?'active':''}" data-tuvi-mode="list" aria-pressed="${viewMode==='list'}">Danh sách đủ sao</button></div><div class="tv-legend">${badge('ĐH: Đại hạn','dai')}${badge('TH: Tiểu hạn','tieu')}<span>M/V/Đ/B/H: độ sáng theo bảng nguồn</span></div></div>
 <section class="tv-screen-chart">${viewMode==='grid'?chartGrid(r,t):fullList()}</section>
 <div class="tv-analysis"><div id="tuvi-detail-wrap">${detailHtml(r,t)}</div><div class="tv-side-info"><section class="panel"><h2>Tứ Hóa năm sinh</h2><div class="tv-hoa-list">${r.transformations.map(h=>`<button type="button" data-tuvi-palace="${h.pos}"><strong>${h.name}</strong><span>${h.from} · ${r.palaces[h.pos-1].name}</span></button>`).join('')}</div></section>
 <section class="panel"><h2>Đại hạn 12 cung</h2><div class="tv-dai-list">${r.palaces.slice().sort((a,b)=>a.daiHanStart-b.daiHanStart).map(p=>`<button type="button" data-tuvi-palace="${p.pos}" class="${t.dai?.pos===p.pos?'active':''}"><span>${p.daiHanStart}–${p.daiHanEnd} tuổi</span><strong>${p.name}</strong></button>`).join('')}</div></section>
 <section class="panel"><h2>Quy ước & nguồn</h2><p class="note">109 sao nguyên cục theo lasotuvi 0.1.2 (MIT), 14 chính tinh, vòng Tràng Sinh theo thứ tự Thai rồi Dưỡng. Năm sinh theo Tết âm, giờ dân sự UTC+7, giờ Tý theo ngày đã nhập. Tuổi mụ tính theo năm âm. Độ sáng bỏ trống khi nguồn không có dữ liệu.</p><p class="note">Năm xem chỉ đổi chỉ dấu đại/tiểu hạn, không an sao lưu niên. Lá số là thông tin theo quy tắc văn hóa truyền thống, không dự báo khoa học, không dùng thay tư vấn chuyên môn.</p><a class="text-link" href="./libs/lasotuvi/LICENSE" target="_blank" rel="noopener">Giấy phép mã nguồn MIT</a></section></div></div>
 <div class="tv-print-only"><h1>MyLịch Pro · Lá số Tử Vi</h1>${chartGrid(r,t,true,true)}<p>109 sao nguyên cục · M/V/Đ/B/H: Miếu/Vượng/Đắc/Bình/Hãm · UTC+7 · lasotuvi 0.1.2 (MIT) · Cách an tháng nhuận theo tháng cùng số. Dữ liệu văn hóa tham khảo, không phải dự báo khoa học.</p></div>`;
}
export function renderTuvi(store){store.refresh();return `<div class="tuvi-layout">${formHtml(store)}<div id="tuvi-result">${resultHtml(chart)}</div></div>`}
export function mountTuvi(container,store,rerender){
 const root=container.querySelector('.tuvi-layout'),$=s=>root.querySelector(s),f=$('#tuvi-form'),c=n=>f.elements.namedItem(n);
 let previous=c('calendar').value;
 const date=()=>dateFromInput(c('calendar').value,c('solar').value,Number(c('day').value),Number(c('month').value),Number(c('year').value),c('leap').checked);
 const sync=(convert=false)=>{
  const mode=c('calendar').value;
  if(convert&&mode!==previous){
   if(mode==='lunar'){const s=c('solar').value,l=validDate(s)?lunarDate(s):null;c('day').value=l?.day||'';c('month').value=l?.month||'';c('year').value=l?.year||'';c('leap').checked=!!l?.leap}
   else c('solar').value=dateFromInput('lunar','',Number(c('day').value),Number(c('month').value),Number(c('year').value),c('leap').checked)||'';
  }
  previous=mode;$('#tuvi-solar-wrap').hidden=mode==='lunar';$('#tuvi-lunar-wrap').hidden=mode==='solar';$('#tuvi-branch-wrap').hidden=c('timeMode').value!=='branch';$('#tuvi-exact-wrap').hidden=c('timeMode').value!=='exact';
  const s=date();$('#tuvi-date-note').textContent=s?(mode==='solar'?'Ngày âm: '+lunarLabel(lunarDate(s)):'Ngày dương: '+fmt(s)):'Nhập ngày sinh hợp lệ.';
  $('#tuvi-date-note').classList.toggle('invalid',!s);
 };
 sync();
 const updateResult=()=>{$('#tuvi-result').innerHTML=resultHtml(chart)};
 function clearResult(){
  if(chart){chart=null;selected=null;yearView=null;$('#tuvi-result').innerHTML='<section class="panel birth-empty"><h2>Thông tin đã thay đổi</h2><p>Nhấn Lập lá số để tính lại.</p></section>'}
 }
 f.addEventListener('input',e=>{if(e.target.id==='tuvi-profile')return;clearResult();$('#tuvi-error').textContent='';if(e.target!==c('calendar'))sync()});
 f.addEventListener('change',e=>{if(e.target.id==='tuvi-profile')return;clearResult();sync(e.target===c('calendar'))});
 $('#tuvi-profile').addEventListener('change',e=>{store.refresh();setDraftFromSaved(store.list().find(p=>p.id===e.target.value)||null);rerender()});
 f.addEventListener('submit',e=>{
  e.preventDefault();
  try{
   const s=date();if(!s)throw Error('Ngày sinh không tồn tại hoặc ngoài phạm vi. Kiểm tra tháng nhuận.');
   if(c('timeMode').value==='branch'&&c('branch').value==='')throw Error('Chọn giờ địa chi sinh.');
   const p=validateProfile({id:draft.id||empty().id,name:c('name').value,birthDate:s,calendar:c('calendar').value,sex:c('sex').value,timeMode:c('timeMode').value,time:c('time').value,branch:Number(c('branch').value)});
   const next=buildTuvi(p);draft=p;chart=next;selected=next.menh;yearView=Math.max(next.year,lunarDate(todayVN()).year);viewMode='grid';updateResult();$('#tuvi-error').textContent='';
   if(innerWidth<=800){root.querySelector('details').open=false;$('#tuvi-result').scrollIntoView({block:'start',behavior:'smooth'})}
  }catch(e){$('#tuvi-error').textContent=e.message}
 });
 root.addEventListener('submit',e=>{
  if(e.target.id!=='tuvi-year-form')return;e.preventDefault();const next=Number($('#tuvi-year').value);
  try{timingForYear(chart,next);yearView=next;updateResult()}catch(err){$('#tuvi-year-error').textContent=err.message}
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tuviReset){setTuviProfile(null);rerender();return}
  if(!chart)return;
  if(b.dataset.tuviPalace){selected=Number(b.dataset.tuviPalace);updateResult();$('#tuvi-detail').scrollIntoView({block:'start',behavior:'smooth'});return}
  if(b.dataset.tuviBackChart){$('.tv-controls').scrollIntoView({block:'start'});return}
  if(b.dataset.tuviMode){viewMode=b.dataset.tuviMode;updateResult();return}
  if(b.dataset.tuviYearStep){const n=yearView+Number(b.dataset.tuviYearStep);timingForYear(chart,n);yearView=n;updateResult();return}
  if(b.dataset.tuviPrint){window.print()}
 });
}
