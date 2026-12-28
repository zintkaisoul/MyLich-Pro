import {MIN_DATE,MAX_DATE,MIN_YEAR,MAX_YEAR,validDate,lunarDate,lunarLabel,todayVN} from './lunar-engine.js';
import {computeProfile,validateProfile,dateFromInput,BRANCHES,branchPeriod,PROFILE_LIMIT,NAME_LIMIT,PROFILE_BACKUP_LIMIT} from './birth-profile.js';
import {escapeHtml as esc,newEventId} from './personal-events.js';
let active=null,preview=null,backup=null;
export const getProfileForTuvi=()=>preview?.profile||null;
const sexLabel={male:'Nam',female:'Nữ',unspecified:'Không chọn'};
const fmt=s=>s.split('-').reverse().join('/');
const opt=(id,text,val)=>'<option value="'+id+'" '+(String(val)===String(id)?'selected':'')+'>'+text+'</option>';
const field=(label,value)=>'<div class="birth-fact"><small>'+label+'</small><strong>'+value+'</strong></div>';
function resultHtml(r){
 if(!r)return '<section class="panel birth-empty"><div class="birth-emblem">☷</div><h2>Khám phá bản mệnh</h2><p>Nhập ngày sinh và nhấn Tra cứu để xem Can Chi, nạp âm, cung phi và các quan hệ ngũ hành.</p><p class="note">Không bắt buộc nhập tên, giới tính hoặc giờ sinh. Kết quả chỉ mang tính tham khảo theo quan niệm truyền thống.</p></section>';
 const p=r.profile,rel=r.relations,e=r.elements;
 return `<section class="birth-hero">
 <div class="birth-hero-top"><div><span class="birth-kicker">Năm sinh âm lịch · ${r.year}</span><h2>${esc(p.name)||'Hồ sơ chưa đặt tên'}</h2><p>${fmt(p.birthDate)} dương · ${lunarLabel(r.lunar)} âm</p></div><div class="birth-animal"><strong>${r.chi}</strong><span>${r.animal}</span></div></div>
 <div class="birth-hero-bottom"><div><small>Tuổi Can Chi</small><strong>${r.yearCanChi}</strong><span>${r.yinYang}</span></div><div><small>Mệnh nạp âm năm</small><strong>${r.nayin.name}</strong><span>Hành ${r.nayin.element}</span></div></div>
 </section><button type="button" class="btn primary" data-action="profile-tuvi">Lập lá số Tử Vi →</button>
 <section class="panel birth-card"><h2>Can Chi ngày sinh</h2><div class="birth-facts">${field('Năm âm lịch',r.yearCanChi)}${field('Tháng âm lịch',r.monthCanChi)}${field('Ngày',r.dayCanChi)}${field('Giờ',r.hour?r.hour.canChi:'Chưa biết')}${field('Hành của Thiên Can',r.canElement)}${field('Hành của Địa Chi',r.chiElement)}</div>
 <p class="note">${r.hour?(p.timeMode==='exact'?'Giờ sinh '+p.time+' · ':'Giờ địa chi · ')+r.hour.period+' (UTC+7).':'Không xác định giờ sinh.'} Can Chi tháng tính theo tháng âm, giờ Tý dùng Can của ngày đang nhập, kể cả 23:00. Đây không phải tứ trụ Bát tự tính theo tiết khí.</p></section>
 <section class="panel birth-card"><h2>Cung phi Bát Trạch</h2><p class="note">Khác với mệnh nạp âm; tính theo năm âm lịch và lựa chọn Nam/Nữ trong hệ quy tắc.</p>
 <div class="birth-palaces">${r.palaces.map(x=>`<div class="birth-palace"><div class="birth-palace-head"><div><small>${sexLabel[x.sex]} · ${x.group}</small><strong>Cung ${x.name}</strong></div><span>Hành ${x.element}</span></div><div class="birth-directions">${x.directions.map(d=>field(d.label,d.direction)).join('')}</div>${x.rawCode===5?'<p class="note">Số 5 quy về '+x.name+' theo quy ước.</p>':''}</div>`).join('')}</div>
 <p class="note">Các hướng là tên gọi truyền thống Bát Trạch, không đảm bảo kết quả thực tế.</p></section>
 <section class="panel birth-card"><h2>Ngũ hành nạp âm</h2><div class="birth-facts">${field('Hành bản mệnh',e.same)}${field('Hành sinh bản mệnh',e.producedBy)}${field('Bản mệnh sinh',e.produces)}${field('Bản mệnh khắc',e.overcomes)}${field('Hành khắc bản mệnh',e.overcomeBy)}</div><p class="note">Quan hệ sinh/khắc theo vòng ngũ hành, không phải kết luận hợp tính cách hay hôn nhân.</p></section>
 <section class="panel birth-card"><h2>Quan hệ địa chi theo tuổi</h2><div class="birth-relations"><div><small>Tam hợp</small><strong>${rel.trine.join(' · ')}</strong></div><div><small>Lục hợp</small><strong>${r.chi} – ${rel.pair}</strong></div><div><small>Lục xung trực tiếp</small><strong>${r.chi} – ${rel.opposite}</strong></div><div><small>Nhóm tứ hành xung</small><strong>${rel.four.join(' · ')}</strong></div></div><p class="note">Không phải mọi cặp trong nhóm tứ hành xung đều xung trực tiếp. Chỉ xét chi năm sinh, không đánh giá toàn bộ lá số hay mức độ hợp nhau.</p><button type="button" class="btn birth-good" data-action="profile-good" data-birth-year="${r.year}">Tra ngày tốt theo năm sinh →</button></section>
 <section class="panel birth-card birth-method"><h2>Quy ước tính</h2><p class="note">Năm đổi vào Tết âm lịch (không dùng Lập Xuân); lịch Việt Nam UTC+7. Nạp âm theo năm sinh, Can Chi theo vnLunar 1.0.7; cung phi tính đủ bốn chữ số năm âm theo cửu cung. Tất cả là thông tin lịch và quy tắc văn hóa, không phải dự báo khoa học. Không dùng để quyết định sức khỏe, tài chính hoặc quan hệ cá nhân.</p></section>`;
}
function savedHtml(store){
 const list=store.list();
 return `<section class="panel birth-saved"><div class="birth-section-head"><h2>Hồ sơ đã lưu</h2><small>${list.length}/${PROFILE_LIMIT}</small></div>
 ${list.length?'<div class="birth-saved-list">'+list.map(p=>`<div class="birth-saved-row ${active===p.id?'active':''}"><button type="button" data-birth-open="${p.id}"><strong>${esc(p.name)||'Hồ sơ không tên'}</strong><small>${fmt(p.birthDate)} · ${sexLabel[p.sex]}</small></button><button type="button" class="icon-btn birth-delete" data-birth-delete="${p.id}" aria-label="Xóa hồ sơ" title="Xóa hồ sơ">×</button></div>`).join('')+'</div>':'<p class="note">Chưa lưu hồ sơ nào. Có thể lưu nhiều người hoặc tra cứu mà không lưu.</p>'}
 ${store.issue?'<p class="error">'+esc(store.issue)+'</p>':''}</section>`;
}
function formHtml(store){
 const saved=store.list().find(p=>p.id===active),p=preview?.profile||saved||null,s=p?.birthDate||'';
 const l=s?lunarDate(s):null,mode=p?.calendar||'solar',tm=p?.timeMode||'unknown';
 return `<section class="panel birth-form-wrap"><div class="birth-section-head"><h2>${saved?'Sửa hồ sơ':'Tra cứu bản mệnh'}</h2><button type="button" class="btn birth-new" data-birth-new="1">+ Hồ sơ mới</button></div>
 ${store.list().length?`<div class="birth-quick-pick"><label for="birth-pick-saved">Mở nhanh hồ sơ đã lưu</label><select id="birth-pick-saved">${opt('','Chọn hồ sơ',active||'')}${store.list().map(x=>opt(x.id,esc(x.name||'Không tên')+' · '+fmt(x.birthDate),active)).join('')}</select></div>`:''}
 <form id="birth-form" novalidate>
 <label for="birth-name">Tên hoặc biệt danh (không bắt buộc)</label><input id="birth-name" name="name" type="text" maxlength="${NAME_LIMIT}" autocomplete="off" placeholder="Ví dụ: Hồ sơ của tôi" value="${esc(p?.name||'')}">
 <div class="birth-field-grid"><div><label for="birth-calendar">Loại lịch ngày sinh</label><select id="birth-calendar" name="calendar">${opt('solar','Dương lịch',mode)}${opt('lunar','Âm lịch',mode)}</select></div><div><label for="birth-sex">Cung phi theo</label><select id="birth-sex" name="sex">${opt('unspecified','Cả Nam/Nữ',p?.sex||'unspecified')}${opt('male','Nam',p?.sex)}${opt('female','Nữ',p?.sex)}</select></div></div>
 <div id="birth-solar-wrap" ${mode==='lunar'?'hidden':''}><label for="birth-solar">Ngày sinh dương lịch</label><input type="date" id="birth-solar" name="solar" min="${MIN_DATE}" max="${MAX_DATE}" value="${s}"></div>
 <div id="birth-lunar-wrap" ${mode==='solar'?'hidden':''}><label>Ngày sinh âm lịch</label><div class="birth-lunar-grid"><div><label for="birth-l-day">Ngày</label><input id="birth-l-day" name="day" type="number" inputmode="numeric" min="1" max="30" value="${l?.day||''}"></div><div><label for="birth-l-month">Tháng</label><input id="birth-l-month" name="month" type="number" inputmode="numeric" min="1" max="12" value="${l?.month||''}"></div><div><label for="birth-l-year">Năm</label><input id="birth-l-year" name="year" type="number" inputmode="numeric" min="${MIN_YEAR-1}" max="${MAX_YEAR}" value="${l?.year||''}"></div></div><label class="birth-check"><input name="leap" id="birth-leap" type="checkbox" ${l?.leap?'checked':''}> Tháng nhuận</label></div>
 <p id="birth-date-note" class="birth-date-note" aria-live="polite"></p>
 <label for="birth-time-mode">Giờ sinh (UTC+7)</label><select id="birth-time-mode" name="timeMode">${opt('unknown','Không nhớ / không biết',tm)}${opt('exact','Biết giờ và phút',tm)}${opt('branch','Chỉ nhớ giờ địa chi',tm)}</select>
 <div id="birth-exact-wrap" ${tm!=='exact'?'hidden':''}><label for="birth-time">Giờ và phút</label><input type="time" id="birth-time" name="time" value="${p?.time||''}"></div>
 <div id="birth-branch-wrap" ${tm!=='branch'?'hidden':''}><label for="birth-branch">Khung giờ địa chi</label><select id="birth-branch" name="branch">${BRANCHES.map((b,i)=>opt(i,b+' · '+branchPeriod(i),p?.branch??0)).join('')}</select></div>
 <p class="note">Ngày sinh tại Việt Nam theo UTC+7. Không bắt buộc giờ sinh. Chỉ nhấn Lưu khi muốn giữ dữ liệu trên máy.</p>
 <p id="birth-error" class="error" role="alert"></p>
 <div class="birth-actions"><button class="btn primary" type="submit" value="preview">Tra cứu</button><button class="btn" type="submit" value="save" ${store.issue?'disabled':''}>${saved?'Lưu thay đổi':'Lưu hồ sơ'}</button></div>
 <p id="birth-status" class="note" role="status">${saved?'Đang mở hồ sơ đã lưu.':preview?'Kết quả tra cứu chưa lưu.':''}</p>
 </form></section>`;
}
function backupHtml(){return `<section class="panel birth-backup"><h2>Sao lưu hồ sơ</h2><p class="note">JSON riêng cho hồ sơ bản mệnh, không chứa sổ lịch V1.2. Dữ liệu không mã hóa.</p><button type="button" class="btn" data-birth-export="1">↓ Xuất bản sao lưu</button><label for="birth-import" class="personal-file-label">↑ Chọn tệp JSON</label><input class="visually-hidden" id="birth-import" type="file" accept=".json,application/json"><div id="birth-import-preview" hidden></div><p id="birth-backup-status" role="status" class="note"></p></section>`}
export function renderProfile(store){
 store.refresh();
 if(active&&!store.list().some(p=>p.id===active)){active=null;preview=null}
 if(active&&!preview)preview=computeProfile(store.list().find(p=>p.id===active));
 return `<div class="birth-layout"><div class="birth-controls">${formHtml(store)}<div class="birth-desktop-saved">${savedHtml(store)}${backupHtml()}</div></div><div id="birth-result" class="birth-result">${resultHtml(preview)}</div></div>`;
}
export function mountProfile(root,store,rerender){
 root=root.querySelector('.birth-layout');backup=null;
 const $=s=>root.querySelector(s),f=$('#birth-form'),c=n=>f.elements.namedItem(n),status=$('#birth-status'),err=$('#birth-error');
 let previous=c('calendar').value;
 const date=()=>dateFromInput(c('calendar').value,c('solar').value,Number(c('day').value),Number(c('month').value),Number(c('year').value),c('leap').checked);
 function sync(convert=false){
  const mode=c('calendar').value;
  if(convert&&previous!==mode){
   if(mode==='lunar'){if(validDate(c('solar').value)){const l=lunarDate(c('solar').value);c('day').value=l.day;c('month').value=l.month;c('year').value=l.year;c('leap').checked=!!l.leap}else{c('day').value='';c('month').value='';c('year').value='';c('leap').checked=false}}
   else{c('solar').value=dateFromInput('lunar','',Number(c('day').value),Number(c('month').value),Number(c('year').value),c('leap').checked)||''}
  }
  previous=mode;
  $('#birth-solar-wrap').hidden=mode==='lunar';$('#birth-lunar-wrap').hidden=mode==='solar';
  $('#birth-exact-wrap').hidden=c('timeMode').value!=='exact';$('#birth-branch-wrap').hidden=c('timeMode').value!=='branch';
  const s=date(),note=$('#birth-date-note');note.textContent=s?mode==='solar'?'Tương ứng âm lịch: '+lunarLabel(lunarDate(s)):'Tương ứng dương lịch: '+fmt(s):'Chọn ngày sinh hợp lệ (1800–2199).';note.classList.toggle('invalid',!s);
 }
 sync();
 $('#birth-pick-saved')?.addEventListener('change',e=>{store.refresh();const p=store.list().find(p=>p.id===e.target.value);if(p){active=p.id;preview=computeProfile(p);rerender()}else{active=null;preview=null;rerender()}});
 f.addEventListener('input',()=>{err.textContent='';status.textContent='Dữ liệu đã thay đổi, hãy tra cứu hoặc lưu để cập nhật.';if(preview)$('#birth-result').innerHTML='<section class="panel birth-empty"><h2>Chờ tra cứu</h2><p>Nhấn Tra cứu để cập nhật kết quả theo dữ liệu mới.</p></section>';preview=null});
 f.addEventListener('change',e=>sync(e.target===c('calendar')));
 f.addEventListener('input',e=>{if(e.target!==c('calendar'))sync()});
 f.addEventListener('submit',e=>{
  e.preventDefault();
  try{
   const s=date();if(!s)throw Error('Ngày sinh không tồn tại hoặc ngoài phạm vi. Kiểm tra tháng nhuận.');
   const p=validateProfile({id:active||newEventId(),name:c('name').value,birthDate:s,calendar:c('calendar').value,sex:c('sex').value,timeMode:c('timeMode').value,time:c('time').value,branch:Number(c('branch').value)});
   if(e.submitter?.value==='save'){
    store.upsert(p);active=p.id;preview=computeProfile(p);rerender();document.querySelector('#birth-status').textContent='Đã lưu hồ sơ trên thiết bị.';
   }else{preview=computeProfile(p);$('#birth-result').innerHTML=resultHtml(preview);status.textContent='Đã tra cứu, chưa lưu thay đổi vào thiết bị.';if(innerWidth<=800)$('#birth-result').scrollIntoView({block:'start',behavior:'smooth'})}
   err.textContent='';
  }catch(e){err.textContent=e.message}
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.birthNew){active=null;preview=null;rerender();return}
  if(b.dataset.birthOpen){store.refresh();const p=store.list().find(p=>p.id===b.dataset.birthOpen);if(p){active=p.id;preview=computeProfile(p);rerender();if(innerWidth<=800)document.querySelector('#birth-result').scrollIntoView({block:'start',behavior:'smooth'})}return}
  if(b.dataset.birthDelete){const p=store.list().find(x=>x.id===b.dataset.birthDelete);if(!p||!confirm('Xóa hồ sơ “'+(p.name||'không tên')+'”?'))return;try{store.remove(p.id);if(active===p.id){active=null;preview=null}rerender()}catch(e){err.textContent=e.message}return}
  if(b.dataset.birthExport){try{const blob=new Blob([store.export()],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MyLich_BanMenh_'+todayVN()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#birth-backup-status').textContent='Đã chuẩn bị tệp JSON; giữ tệp ở nơi riêng tư.'}catch(e){$('#birth-backup-status').textContent=e.message}return}
  if(b.dataset.birthCancel){backup=null;$('#birth-import-preview').hidden=true;return}
  if(b.dataset.birthRestore){if(!backup)return;const mode=$('#birth-restore-mode').value;if(mode==='replace'&&!confirm('Thay thế toàn bộ hồ sơ đã lưu? Sổ lịch cá nhân không bị thay đổi.'))return;try{const r=store.restore(backup,mode);active=null;preview=null;backup=null;rerender();document.querySelector('#birth-backup-status').textContent='Khôi phục thành công. '+r.total+' hồ sơ; '+r.skipped+' mã trùng được giữ.'}catch(e){$('#birth-backup-status').textContent=e.message}}
 });
 const input=$('#birth-import');let importSeq=0;
 input.addEventListener('change',async()=>{
  const seq=++importSeq,box=$('#birth-import-preview'),msg=$('#birth-backup-status');box.hidden=true;msg.textContent='';backup=null;
  const file=input.files?.[0];input.value='';if(!file)return;
  try{if(file.size>PROFILE_BACKUP_LIMIT)throw Error('Tệp quá 1 MB.');const list=store.parse(await file.text());if(seq!==importSeq||!root.isConnected)return;store.refresh();backup=list;const ids=new Set(store.list().map(p=>p.id));box.innerHTML=`<strong>${list.length} hồ sơ hợp lệ · ${list.filter(p=>ids.has(p.id)).length} mã trùng</strong><label for="birth-restore-mode">Cách khôi phục</label><select id="birth-restore-mode"><option value="merge" ${store.corrupt?'disabled':''}>Gộp (giữ bản đang có)</option><option value="replace" ${store.corrupt?'selected':''}>Thay thế toàn bộ</option></select><button type="button" class="btn primary" data-birth-restore="1">Khôi phục</button><button type="button" class="btn" data-birth-cancel="1">Hủy</button>`;box.hidden=false}catch(e){if(seq===importSeq&&root.isConnected)msg.textContent=e.message}
 });
}
// Only in-memory draft/result survives navigation; no automatic storage.
