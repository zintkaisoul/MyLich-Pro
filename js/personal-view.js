import {MIN_DATE,MAX_DATE,MIN_YEAR,MAX_YEAR,iso,dateParts,validDate,lunarDate,lunarLabel,toSolar,todayVN,clamp,weekday} from './lunar-engine.js';
import { EVENT_TYPES,EVENT_LIMIT,TITLE_LIMIT,NOTE_LIMIT,BACKUP_LIMIT,escapeHtml,dayDistance,newEventId,validateEvent,originalDate,nextOccurrence,occurrencesInRange } from './personal-events.js';

const esc=escapeHtml;
const days=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const fmt=s=>{const p=dateParts(s);return p.day+'/'+p.month+'/'+p.year};
const shortDate=s=>{const p=dateParts(s);return String(p.day).padStart(2,'0')+'/'+String(p.month).padStart(2,'0')};
const eventType=e=>EVENT_TYPES[e.type];
const originLabel=e=>e.day+'/'+e.month+(e.leap?' nhuận':'')+'/'+e.year+' '+(e.calendar==='lunar'?'âm':'dương');
const repeatLabel=e=>e.repeat==='yearly'?'Hằng năm · '+(e.calendar==='lunar'?'âm lịch':'dương lịch'):'Một lần';
let state={filter:'all',query:'',category:'all',limit:20}, backup=null, toastTimer;
const typeOptions=(which='other',all=false)=>(all?'<option value="all">Tất cả loại</option>':'')+Object.entries(EVENT_TYPES).map(([id,label])=>`<option value="${id}" ${which===id?'selected':''}>${label}</option>`).join('');
function countdown(date,today){
 const n=dayDistance(today,date);
 return n===0?{label:'Hôm nay',className:'now'}:n>0?{label:'Còn '+n+' ngày',className:'upcoming'}:{label:'Đã qua '+(-n)+' ngày',className:'past'};
}
function getRows(store){
 const today=clamp(todayVN()),events=store.list();
 const rows=events.map(event=>{
  const next=nextOccurrence(event,today),fallback=event.repeat==='once'?originalDate(event):null;
  return {event,next,date:next?.date||fallback,kind:next?.date===today?'today':next?'upcoming':fallback?'past':'none'};
 });
 rows.sort((a,b)=>{
  const ar=a.next?0:a.kind==='past'?1:2,br=b.next?0:b.kind==='past'?1:2;
  return ar-br||(ar===0?a.date.localeCompare(b.date):ar===1?b.date.localeCompare(a.date):0)||a.event.title.localeCompare(b.event.title,'vi');
 });
 return {today,rows,counts:{all:rows.length,today:rows.filter(r=>r.kind==='today').length,upcoming:rows.filter(r=>r.kind==='upcoming').length,past:rows.filter(r=>!r.next).length}};
}
function filtered(rows){
 const q=state.query.trim().toLocaleLowerCase('vi');
 return rows.filter(r=>(state.filter==='all'||state.filter==='today'&&r.kind==='today'||state.filter==='upcoming'&&r.kind==='upcoming'||state.filter==='past'&&!r.next)&&(state.category==='all'||state.category===r.event.type)&&(!q||(r.event.title+' '+r.event.note+' '+eventType(r.event)).toLocaleLowerCase('vi').includes(q)));
}
function card(r,today){
 const e=r.event, c=r.date?countdown(r.date,today):{label:'Không có lần tiếp theo',className:'past'};
 return `<article class="personal-card" data-event-id="${e.id}"><div class="personal-card-top">
  <div class="personal-date-tile">${r.date?`<strong>${shortDate(r.date)}</strong><span>${dateParts(r.date).year}</span>`:'<strong>—</strong><span>ngày</span>'}</div>
  <div class="personal-card-title"><div class="personal-type ${e.type}">${eventType(e)}</div><h3>${esc(e.title)}</h3><p>${r.date?days[weekday(r.date)]+' · Âm '+lunarLabel(lunarDate(r.date)):'Vượt phạm vi lịch hỗ trợ'}</p></div>
  <span class="personal-countdown ${c.className}">${c.label}</span></div>
  <div class="personal-card-meta"><span>${repeatLabel(e)}</span><span>Ngày gốc: ${originLabel(e)}</span></div>
  ${r.next?.adjusted?`<p class="personal-adjusted">Quy ước: ${r.next.adjustment}</p>`:''}
  ${e.note?`<p class="personal-note">${esc(e.note)}</p>`:''}
  <div class="personal-card-actions">${r.date?`<button type="button" class="btn" data-date="${r.date}" data-open-day="1">Xem ngày →</button>`:''}<button class="btn" type="button" data-personal-edit="${e.id}">Sửa</button><button class="btn personal-delete" type="button" data-personal-delete="${e.id}">Xóa</button></div>
 </article>`
}
function renderList(store){
 const {today,rows}=getRows(store),list=filtered(rows);
 return `<div class="personal-list-count">${list.length} sự kiện</div>${list.length?list.slice(0,state.limit).map(r=>card(r,today)).join('')+(list.length>state.limit?`<button type="button" class="btn personal-more" data-personal-more="1">Xem thêm (${list.length-state.limit})</button>`:''):`<div class="personal-empty"><div class="personal-empty-icon">▤</div><strong>${rows.length?'Không có sự kiện khớp bộ lọc':'Sổ lịch của bạn chưa có sự kiện'}</strong><p>${rows.length?'Đổi bộ lọc hoặc tìm kiếm để xem các sự kiện khác.':'Thêm ngày giỗ, sinh nhật, lịch hẹn hoặc ghi chú đầu tiên.'}</p>${rows.length?'<button type="button" class="btn" data-personal-reset="1">Xóa bộ lọc</button>':`<button type="button" class="btn primary" data-personal-new="${today}">+ Thêm sự kiện</button>`}</div>`}`;
}
export function renderPersonal(store){
 const {today,rows,counts}=getRows(store);
 const soon=rows.find(r=>r.next);
 const filters=[['all','Tất cả'],['today','Hôm nay'],['upcoming','Sắp tới'],['past','Đã qua']];
 return `<div class="personal-layout"><section class="panel personal-summary">
   <div class="personal-summary-top"><div><h2>Sổ lịch cá nhân</h2><p>${fmt(today)} · UTC+7</p></div><span class="personal-local">Lưu trên máy</span></div>
   <button class="btn primary personal-add" type="button" data-personal-new="${today}">+ Thêm sự kiện</button>
   <div class="personal-stats"><div><strong>${counts.all}</strong><small>Tất cả</small></div><div><strong>${counts.today}</strong><small>Hôm nay</small></div><div><strong>${counts.upcoming}</strong><small>Sắp tới</small></div></div>
   ${soon?`<div class="personal-next"><small>Sự kiện gần nhất</small><strong>${esc(soon.event.title)}</strong><span>${fmt(soon.date)} · ${countdown(soon.date,today).label}</span></div>`:'<p class="note">Lịch âm/dương, sự kiện một lần hoặc hằng năm.</p>'}
   ${store.issue?`<p class="error personal-storage-warning" role="alert">${esc(store.issue)}</p>`:''}
 </section>
 <section class="panel personal-list-panel">
  <div class="personal-list-head"><h2>Sự kiện và ghi chú</h2><span class="muted">${rows.length}/${EVENT_LIMIT}</span></div>
  <div class="personal-filters" role="group" aria-label="Lọc sự kiện">${filters.map(([k,v])=>`<button type="button" data-personal-filter="${k}" aria-pressed="${state.filter===k}" class="${state.filter===k?'active':''}">${v}</button>`).join('')}</div>
  <div class="personal-search"><label for="personal-search" class="visually-hidden">Tìm sự kiện</label><input id="personal-search" type="search" value="${esc(state.query)}" placeholder="Tìm tên hoặc ghi chú..."><label for="personal-category" class="visually-hidden">Loại sự kiện</label><select id="personal-category">${typeOptions(state.category,true).replace('<option value="all">','<option value="all" '+(state.category==='all'?'selected':'')+'>')}</select></div>
  <div id="personal-list" class="personal-list">${renderList(store)}</div>
 </section>
 <section class="panel personal-backup"><h2>Sao lưu & khôi phục</h2><p>Xuất tệp JSON để cất giữ hoặc chuyển sang thiết bị khác. Không có đồng bộ đám mây.</p>
  <button class="btn personal-export" type="button" data-personal-export="1">↓ Xuất bản sao lưu</button>
  <label class="personal-file-label" for="personal-import">↑ Chọn tệp sao lưu JSON</label><input id="personal-import" type="file" accept=".json,application/json" class="visually-hidden">
  <div id="personal-import-preview" class="personal-import-preview" hidden></div>
  <p id="personal-backup-error" class="error" role="alert"></p>
  <p class="note">Tệp JSON chứa dữ liệu đọc được, hãy giữ riêng. Sao lưu trước khi xóa dữ liệu Safari hoặc đổi thiết bị. Đếm ngược chỉ hiển thị trong ứng dụng, không tự gửi thông báo khi đóng app.</p>
 </section></div>`;
}
export function mountPersonal(root,store){
 root=root.querySelector('.personal-layout');backup=null;
 const list=root.querySelector('#personal-list'),search=root.querySelector('#personal-search'),category=root.querySelector('#personal-category');
 const update=()=>{list.innerHTML=renderList(store);for(const b of root.querySelectorAll('[data-personal-filter]')){const on=b.dataset.personalFilter===state.filter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}};
 search.addEventListener('input',()=>{state.query=search.value;state.limit=20;update()});
 category.addEventListener('change',()=>{state.category=category.value;state.limit=20;update()});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.personalFilter){state.filter=b.dataset.personalFilter;state.limit=20;update()}
  if(b.dataset.personalMore){state.limit+=20;update()}
  if(b.dataset.personalReset){state={filter:'all',query:'',category:'all',limit:20};search.value='';category.value='all';update()}
 });
 const input=root.querySelector('#personal-import');
 input.addEventListener('change',async()=>{
  const error=root.querySelector('#personal-backup-error'),preview=root.querySelector('#personal-import-preview');error.textContent='';preview.hidden=true;backup=null;
  const file=input.files?.[0];if(!file)return;
  try{
   if(file.size>BACKUP_LIMIT)throw new Error('Tệp sao lưu vượt quá 8 MB.');
   const parsed=store.parseBackup(await file.text());
   if(!root.isConnected)return;
   backup=parsed;const current=store.list(),ids=new Set(current.map(e=>e.id)),duplicate=parsed.filter(e=>ids.has(e.id)).length;
   preview.innerHTML=`<strong>${parsed.length} sự kiện hợp lệ</strong><p>${duplicate} mã trùng với dữ liệu hiện tại.</p><label for="restore-mode">Phương thức</label><select id="restore-mode"><option value="merge" ${store.corrupt?'disabled':''}>Gộp (giữ bản hiện có)</option><option value="replace" ${store.corrupt?'selected':''}>Thay thế toàn bộ</option></select><button type="button" class="btn primary" data-personal-restore="1">Khôi phục</button><button type="button" class="btn" data-personal-cancel-import="1">Hủy</button>`;
   preview.hidden=false;
  }catch(err){if(root.isConnected)error.textContent=err.message}finally{input.value=''}
 });
}
function miniRow(item){
 return `<div class="personal-mini-row"><button type="button" class="personal-mini-open" data-date="${item.date}" data-open-day="1"><span class="personal-mini-date">${shortDate(item.date)}</span><span><strong>${esc(item.event.title)}</strong><small>${eventType(item.event)} · ${repeatLabel(item.event)}${item.adjusted?' · '+item.adjustment:''}</small></span></button><button type="button" class="icon-btn personal-mini-edit" data-personal-edit="${item.event.id}" aria-label="Sửa sự kiện" title="Sửa sự kiện">✎</button></div>`
}
export function personalCalendarPanel(store,start,end,selected,dayOnly=false){
 const list=occurrencesInRange(store.list(),start,end),max=dayOnly?6:8;
 return `<section class="panel personal-calendar-panel ${dayOnly?'personal-day-panel':'personal-month-panel'}"><div class="personal-mini-head"><div><h2>Sự kiện cá nhân</h2><small>${dayOnly?'Trong ngày đang xem':'Trong tháng đang xem'} · ${list.length} sự kiện</small></div><button class="btn" type="button" data-personal-new="${selected}">+ Thêm</button></div>
 ${list.length?list.slice(0,max).map(miniRow).join('')+(list.length>max?`<p class="note">Còn ${list.length-max} sự kiện.</p>`:''):'<p class="empty">Chưa có sự kiện cá nhân.</p>'}
 <button class="btn personal-mini-link" type="button" data-nav="personal">Mở sổ lịch →</button></section>`
}
function dialogHtml(){
 return `<dialog id="personal-dialog" aria-labelledby="personal-dialog-title"><form id="personal-form" novalidate>
 <div class="dialog-head"><h2 id="personal-dialog-title">Thêm sự kiện</h2><button type="button" class="icon-btn" data-personal-close="1" aria-label="Đóng">×</button></div>
 <div class="personal-form-grid">
 <div class="personal-field full"><label for="event-title">Tên sự kiện</label><input id="event-title" name="title" maxlength="${TITLE_LIMIT}" required placeholder="Ví dụ: Giỗ ông nội"></div>
 <div class="personal-field"><label for="event-type">Loại sự kiện</label><select id="event-type" name="type">${typeOptions('other')}</select></div>
 <div class="personal-field"><label for="event-calendar">Loại lịch</label><select id="event-calendar" name="calendar"><option value="solar">Dương lịch</option><option value="lunar">Âm lịch</option></select></div>
 <div class="personal-field full" id="event-solar-wrap"><label for="event-solar">Ngày dương lịch gốc</label><input id="event-solar" name="solar" type="date" min="${MIN_DATE}" max="${MAX_DATE}" required></div>
 <div class="personal-field full" id="event-lunar-wrap" hidden><label>Ngày âm lịch gốc</label><div class="personal-lunar-fields"><div><label for="event-l-day">Ngày</label><input id="event-l-day" name="lDay" type="number" min="1" max="30" inputmode="numeric"></div><div><label for="event-l-month">Tháng</label><input id="event-l-month" name="lMonth" type="number" min="1" max="12" inputmode="numeric"></div><div><label for="event-l-year">Năm</label><input id="event-l-year" name="lYear" type="number" min="${MIN_YEAR-1}" max="${MAX_YEAR}" inputmode="numeric"></div></div><label class="personal-check"><input type="checkbox" id="event-leap" name="leap"> Tháng nhuận</label></div>
 <div id="event-date-preview" class="personal-date-preview full"></div>
 <div class="personal-field full"><label for="event-repeat">Lặp lại</label><select id="event-repeat" name="repeat"><option value="once">Một lần</option><option value="yearly">Hằng năm theo loại lịch đã chọn</option></select></div>
 <div class="personal-field full" id="event-missing-wrap" hidden><label for="event-missing">Năm không có ngày gốc (âm lịch thiếu ngày 30 / dương lịch thiếu 29-2)</label><select id="event-missing" name="missingDay"><option value="last">Dùng ngày cuối tháng</option><option value="skip">Bỏ qua năm đó</option></select></div>
 <div class="personal-field full" id="event-leap-wrap" hidden><label for="event-leap-fallback">Năm không có đúng tháng nhuận</label><select id="event-leap-fallback" name="leapFallback"><option value="regular">Dùng tháng âm thường cùng số</option><option value="skip">Chỉ lặp trong năm có đúng tháng nhuận</option></select></div>
 <div class="personal-field full"><label for="event-note">Ghi chú (không bắt buộc)</label><textarea id="event-note" name="note" rows="3" maxlength="${NOTE_LIMIT}" placeholder="Nội dung cần ghi nhớ..."></textarea></div>
 </div><p class="error" id="personal-form-error" role="alert"></p>
 <div class="personal-form-actions"><button type="button" class="btn" data-personal-close="1">Hủy</button><button type="submit" class="btn primary">Lưu sự kiện</button></div>
 </form></dialog><div id="personal-toast" role="status" class="personal-toast" hidden></div>`
}
export function initPersonalUI(store,{onChange,getSelected}){
 document.body.insertAdjacentHTML('beforeend',dialogHtml());
 const dialog=document.querySelector('#personal-dialog'), form=document.querySelector('#personal-form'), ctrl=n=>form.elements.namedItem(n);
 let editing=null,lastMode='solar';
 const toast=(message,bad=false)=>{
  const el=document.querySelector('#personal-toast');el.textContent=message;el.classList.toggle('bad',bad);el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},4500);
 };
 const setDates=s=>{
  ctrl('solar').value=s;const l=lunarDate(s);ctrl('lDay').value=l.day;ctrl('lMonth').value=l.month;ctrl('lYear').value=l.year;ctrl('leap').checked=!!l.leap;
 };
 const solarOfFields=()=>ctrl('calendar').value==='solar'?(validDate(ctrl('solar').value)?ctrl('solar').value:null):toSolar(Number(ctrl('lDay').value),Number(ctrl('lMonth').value),Number(ctrl('lYear').value),ctrl('leap').checked);
 function sync(convert=false){
  const mode=ctrl('calendar').value;
  if(convert&&mode!==lastMode){
   if(mode==='lunar'&&validDate(ctrl('solar').value)){const l=lunarDate(ctrl('solar').value);ctrl('lDay').value=l.day;ctrl('lMonth').value=l.month;ctrl('lYear').value=l.year;ctrl('leap').checked=!!l.leap}
   if(mode==='solar'){const s=toSolar(Number(ctrl('lDay').value),Number(ctrl('lMonth').value),Number(ctrl('lYear').value),ctrl('leap').checked);if(s)ctrl('solar').value=s}
  }
  lastMode=mode;const isLunar=mode==='lunar',yearly=ctrl('repeat').value==='yearly';
  document.querySelector('#event-solar-wrap').hidden=isLunar;document.querySelector('#event-lunar-wrap').hidden=!isLunar;
  document.querySelector('#event-missing-wrap').hidden=!yearly;
  document.querySelector('#event-leap-wrap').hidden=!(yearly&&isLunar&&ctrl('leap').checked);
  const s=solarOfFields(),preview=document.querySelector('#event-date-preview');preview.textContent=s?(isLunar?'Tương ứng dương lịch: '+fmt(s):'Tương ứng âm lịch: '+lunarLabel(lunarDate(s))):'Ngày chưa hợp lệ hoặc không tồn tại.';preview.classList.toggle('invalid',!s);
 }
 function open(event,date){
  if(store.issue){toast(store.issue,true);return}
  editing=event?.id||null;form.reset();document.querySelector('#personal-form-error').textContent='';
  document.querySelector('#personal-dialog-title').textContent=editing?'Sửa sự kiện':'Thêm sự kiện';
  const s=event?originalDate(event):validDate(date)?date:clamp(todayVN());setDates(s);
  ctrl('type').value=event?.type||'other';ctrl('calendar').value=event?.calendar||'solar';ctrl('repeat').value=event?.repeat||'once';ctrl('missingDay').value=event?.missingDay||'last';ctrl('leapFallback').value=event?.leapFallback||'regular';ctrl('title').value=event?.title||'';ctrl('note').value=event?.note||'';
  lastMode=ctrl('calendar').value;sync();dialog.showModal();
 }
 form.addEventListener('change',e=>{
  if(e.target===ctrl('type')&&!editing){
   if(['memorial','birthday','anniversary'].includes(ctrl('type').value))ctrl('repeat').value='yearly';
   else ctrl('repeat').value='once';
   if(ctrl('type').value==='memorial'){ctrl('calendar').value='lunar';sync(true);return}
  }
  sync(e.target===ctrl('calendar'));
 });
 form.addEventListener('input',e=>{if(['solar','lDay','lMonth','lYear','leap'].includes(e.target.name))sync();document.querySelector('#personal-form-error').textContent=''});
 form.addEventListener('submit',e=>{
  e.preventDefault();
  try{
   let day,month,year,leap=false;
   if(ctrl('calendar').value==='solar'){if(!validDate(ctrl('solar').value))throw new Error('Ngày dương lịch không hợp lệ.');({day,month,year}=dateParts(ctrl('solar').value));}
   else{day=Number(ctrl('lDay').value);month=Number(ctrl('lMonth').value);year=Number(ctrl('lYear').value);leap=ctrl('leap').checked}
   const event=validateEvent({id:editing||newEventId(),type:ctrl('type').value,title:ctrl('title').value,note:ctrl('note').value,calendar:ctrl('calendar').value,year,month,day,leap,repeat:ctrl('repeat').value,missingDay:ctrl('missingDay').value,leapFallback:ctrl('leapFallback').value});
   store.upsert(event);dialog.close();onChange();toast(editing?'Đã cập nhật sự kiện.':'Đã lưu sự kiện trên thiết bị.');
  }catch(err){document.querySelector('#personal-form-error').textContent=err.message}
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.personalNew){open(null,b.dataset.personalNew||getSelected());return}
  if(b.dataset.personalEdit){const event=store.list().find(x=>x.id===b.dataset.personalEdit);if(event)open(event);return}
  if(b.dataset.personalClose){dialog.close();return}
  if(b.dataset.personalDelete){const event=store.list().find(x=>x.id===b.dataset.personalDelete);if(!event)return;
   if(!confirm('Xóa sự kiện “'+event.title+'”? Các lần lặp trong tương lai cũng sẽ bị xóa.'))return;
   try{store.remove(event.id);onChange();toast('Đã xóa sự kiện.')}catch(err){toast(err.message,true)}return;
  }
  if(b.dataset.personalExport){
   try{
    const blob=new Blob([store.exportBackup()],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MyLich_SaoLuu_'+todayVN()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Đã chuẩn bị tệp sao lưu. Kiểm tra thư mục tải xuống.');
   }catch(err){toast(err.message,true)}return;
  }
  if(b.dataset.personalCancelImport){backup=null;const p=document.querySelector('#personal-import-preview');if(p){p.hidden=true;p.innerHTML=''}return}
  if(b.dataset.personalRestore){
   if(!backup)return;const mode=document.querySelector('#restore-mode').value;
   if(mode==='replace'&&!confirm('Thay thế toàn bộ sự kiện đang lưu bằng tệp này? Dữ liệu hiện tại sẽ bị ghi đè.'))return;
   try{const r=store.restore(backup,mode);backup=null;onChange();toast(mode==='replace'?'Đã khôi phục '+r.total+' sự kiện.':'Đã gộp '+r.added+' sự kiện, giữ '+r.skipped+' mã trùng.')}catch(err){document.querySelector('#personal-backup-error').textContent=err.message}
  }
 });
 window.addEventListener('storage',e=>{if(e.key===store.key||e.key===null){store.refresh();if(!dialog.open)onChange()}});
}
