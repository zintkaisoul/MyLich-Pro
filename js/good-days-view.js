import { MIN_DATE, MAX_DATE, MIN_YEAR, MAX_YEAR, addDays, dateParts, iso, todayVN, clamp, lunarLabel } from './lunar-engine.js';
import { ACTIVITIES, FILTER_LEVELS, searchGoodDays, visibleResults, yearChi, MAX_SEARCH_DAYS } from './good-days.js';

const DAYS=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const PAGE_SIZE=12;
let state=null;
const fmt=s=>{const p=dateParts(s);return p.day+'/'+p.month+'/'+p.year};
const checked=b=>b?'checked':'';
const selected=b=>b?'selected':'';
function initial(){
 const start=clamp(todayVN());
 const query={activity:'travel',start,end:addDays(start,29),skipTam:true,skipNguyet:true,weekendOnly:false,birthYear:null};
 state={query,result:searchGoodDays(query),filter:'preferred',sort:'date',limit:PAGE_SIZE,advanced:false};
 return state;
}
function getState(){return state||initial()}
function monthRange(s){const p=dateParts(s);return {start:iso(p.year,p.month,1),end:iso(p.year,p.month,new Date(Date.UTC(p.year,p.month,0)).getUTCDate())}}
export function setGoodDaysRange(s,mode='days'){
 const st=getState(),range=mode==='month'?monthRange(s):{start:s,end:addDays(s,29)};
 const query={...st.query,...range};
 st.query=query;st.result=searchGoodDays(query);st.filter='preferred';st.limit=PAGE_SIZE;
}
export function setGoodDaysBirthYear(year){
 const st=getState(),query={...st.query,birthYear:year};
 st.query=query;st.result=searchGoodDays(query);st.filter='preferred';st.limit=PAGE_SIZE;st.advanced=true;
}
function ageText(year){if(year===''||year===null)return 'Tùy chọn. Chỉ xét địa chi lục xung.';try{return 'Tuổi '+yearChi(Number(year)).canChi+' · chỉ xét địa chi lục xung.'}catch{return 'Năm sinh âm lịch không hợp lệ.'}}
function renderRows(st){
 const rows=visibleResults(st.result,st.filter,st.sort);
 if(!rows.length)return '<div class="good-empty"><span class="good-empty-icon">☷</span><strong>Không có ngày trong nhóm này</strong><p>Thử xem tất cả ngày, nới tiêu chí hoặc mở rộng khoảng tra cứu.</p><button type="button" class="btn" data-good-filter="all">Xem tất cả ngày</button></div>';
 return rows.slice(0,st.limit).map(row=>{
  const p=dateParts(row.s),level=FILTER_LEVELS[row.level],hours=st.result.query.activity==='travel'?row.overlap:row.auspiciousHours;
  const label=st.result.query.activity==='travel'?'Giờ trùng hoàng đạo & Lục Nhâm':'Giờ hoàng đạo';
  return `<article class="good-result-card" data-good-result="${row.s}" data-level="${row.level}">
    <div class="good-result-top"><div class="good-date"><span>${String(p.day).padStart(2,'0')}/${String(p.month).padStart(2,'0')}</span><small>${p.year}</small></div><div class="good-date-meta"><strong>${DAYS[row.weekday]} · ${row.canChi}</strong><span>Âm ${lunarLabel(row.lunar)}</span></div><span class="good-level ${row.level}">${level.label}</span></div>
    <div class="good-tags"><span class="good-tag ${row.hoangDao?'good':'bad'}">${row.hoangDao?'Hoàng đạo':'Hắc đạo'}</span><span class="good-tag ${row.matched?'good':row.avoid?'bad':''}">${row.truc}${row.matched?' · hợp việc':''}</span>${row.taboos.map(t=>`<span class="good-tag ${t.excluded?'bad':'neutral'}">${t.label}${t.excluded?' · loại':''}</span>`).join('')}${row.ageConflict?'<span class="good-tag bad">Lục xung tuổi</span>':''}</div>
    <div class="good-reasons">${[...row.positive,...row.attention].map((text,i)=>`<span class="${i<row.positive.length?'positive':'attention'}">${i<row.positive.length?'✓':'•'} ${text}</span>`).join('')}</div>
    <div class="good-hours"><span>${label}</span><strong>${hours.length?hours.map(h=>h.chi).join(', '):'Không có giờ trùng cả hai hệ'}</strong>${st.result.query.activity==='travel'&&hours.length?`<span class="good-hour-periods">${hours.map(h=>h.period).join(' · ')}</span>`:''}</div>
    <button type="button" class="btn good-open" data-date="${row.s}" data-open-day="1">Xem lịch ngày <span aria-hidden="true">→</span></button>
  </article>`
 }).join('')+(rows.length>st.limit?`<button type="button" class="btn good-more" data-good-more="1">Xem thêm ${Math.min(PAGE_SIZE,rows.length-st.limit)} ngày (${rows.length-st.limit} còn lại)</button>`:'');
}
function resultsHtml(st){
 const {query:q,counts,age}=st.result,exclusions=[q.skipTam?'Tam nương':'',q.skipNguyet?'Nguyệt kỵ':''].filter(Boolean),options=[['preferred','Phù hợp'],['consider','Cân nhắc'],['other','Không khớp'],['all','Tất cả']];
 return `<div class="good-results-head"><div><h2>Kết quả tra cứu</h2><p>${ACTIVITIES[q.activity].label} · ${fmt(q.start)} – ${fmt(q.end)}</p>${age?`<p>Tuổi ${age.canChi} · lọc lục xung</p>`:''}<p>${exclusions.length?'Loại '+exclusions.join(', '):'Không loại Tam nương / Nguyệt kỵ'}${q.weekendOnly?' · Chỉ cuối tuần':''}</p></div><span class="good-total">${counts.all} ngày</span></div>
 <div class="good-filter-grid" role="group" aria-label="Lọc kết quả">${options.map(([k,v])=>`<button type="button" data-good-filter="${k}" aria-pressed="${st.filter===k}" class="good-filter ${k} ${st.filter===k?'active':''}"><strong>${counts[k]}</strong><span>${v}</span></button>`).join('')}</div>
 <div class="good-list-head"><span id="good-list-count">${visibleResults(st.result,st.filter,st.sort).length} kết quả</span><div><label for="good-sort" class="visually-hidden">Sắp xếp kết quả</label><select id="good-sort"><option value="date" ${selected(st.sort==='date')}>Ngày tăng dần</option><option value="level" ${selected(st.sort==='level')}>Phù hợp trước</option></select></div></div>
 <div id="good-result-list" class="good-result-list">${renderRows(st)}</div>`;
}
export function renderGoodDays(){
 const st=getState(),q=st.query;
 return `<div class="good-layout">
  <section class="panel good-control">
   <div class="good-form-title"><h2>Chọn công việc</h2><p>Tra cứu theo phong tục lịch Việt</p></div>
   <form id="good-form" novalidate>
    <label for="good-activity">Công việc</label>
    <select id="good-activity" name="activity">${Object.entries(ACTIVITIES).map(([id,a])=>`<option value="${id}" ${selected(q.activity===id)}>${a.label}</option>`).join('')}</select>
    <div class="good-section-label">Khoảng thời gian (dương lịch)</div>
    <div class="good-presets" role="group" aria-label="Khoảng tra cứu nhanh"><button type="button" class="btn" data-good-preset="30">30 ngày tới</button><button type="button" class="btn" data-good-preset="month">Tháng đang xem</button><button type="button" class="btn" data-good-preset="90">90 ngày tới</button></div>
    <div class="good-dates"><div><label for="good-start">Từ ngày</label><input id="good-start" name="start" type="date" min="${MIN_DATE}" max="${MAX_DATE}" value="${q.start}" required></div><div><label for="good-end">Đến ngày</label><input id="good-end" name="end" type="date" min="${MIN_DATE}" max="${MAX_DATE}" value="${q.end}" required></div></div>
    <div class="good-duration" id="good-duration">Tối đa ${MAX_SEARCH_DAYS} ngày/lần.</div>
    <details class="good-advanced" ${st.advanced?'open':''}><summary>Tiêu chí nâng cao</summary>
     <label class="good-check"><input type="checkbox" name="skipTam" ${checked(q.skipTam)}><span>Loại ngày Tam nương</span></label>
     <label class="good-check"><input type="checkbox" name="skipNguyet" ${checked(q.skipNguyet)}><span>Loại ngày Nguyệt kỵ</span></label>
     <label class="good-check"><input type="checkbox" name="weekendOnly" ${checked(q.weekendOnly)}><span>Chỉ thứ Bảy, Chủ nhật</span></label>
     <label for="good-birth">Năm sinh âm lịch (không bắt buộc)</label>
     <input id="good-birth" name="birthYear" type="number" inputmode="numeric" min="${MIN_YEAR-1}" max="${MAX_YEAR}" step="1" placeholder="Ví dụ: 1990" value="${q.birthYear??''}"><p id="good-age-note" class="note">${ageText(q.birthYear)}</p>
    </details>
    <p class="good-rule-hint" id="good-rule-hint"></p>
    <button type="submit" class="btn primary good-submit">Tra cứu ngày <span aria-hidden="true">→</span></button>
    <p id="good-error" class="error" role="alert"></p>
    <p id="good-pending" class="note" hidden>Tiêu chí đã thay đổi. Nhấn Tra cứu ngày để cập nhật kết quả.</p>
   </form>
   <details class="good-method"><summary>Cách đánh giá ngày</summary><p><b>Phù hợp:</b> hoàng đạo và trực nằm trong nhóm ưu tiên, không vướng tiêu chí loại.</p><p><b>Cân nhắc:</b> chỉ khớp một trong hai tiêu chí chính, không vướng tiêu chí loại.</p><p><b>Không khớp:</b> không khớp cả hai, hoặc vướng trực kiêng, ngày kiêng đã chọn hay lục xung tuổi.</p><p>Chỉ áp dụng quy ước dân gian, không phải dự đoán hay xác suất thành công. Các trường phái khác có thể khác; không phải phép xem ngày theo đầy đủ tuổi, giờ và hoàn cảnh.</p></details>
  </section>
  <section class="panel good-results" aria-label="Kết quả tra cứu" id="good-results">${resultsHtml(st)}</section>
 </div>`;
}
export function mountGoodDays(root,calendarSelection){
 const st=getState(),form=root.querySelector('#good-form'),results=root.querySelector('#good-results');
 const control=name=>form.elements.namedItem(name);
 const hint=()=>{const rule=ACTIVITIES[control('activity').value];root.querySelector('#good-rule-hint').textContent='Trực ưu tiên: '+rule.favor.join(', ')+'.'+(rule.avoid.length?' Trực kiêng: '+rule.avoid.join(', ')+'.':'');};
 const duration=()=>{const a=control('start').value,b=control('end').value;const n=Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)+1;root.querySelector('#good-duration').textContent=Number.isFinite(n)&&n>0?n+' ngày · tối đa '+MAX_SEARCH_DAYS+' ngày/lần.':'Tối đa '+MAX_SEARCH_DAYS+' ngày/lần.';};
 const pending=()=>{root.querySelector('#good-pending').hidden=false;root.querySelector('#good-error').textContent='';hint();duration();root.querySelector('#good-age-note').textContent=ageText(control('birthYear').value)};
 const renderResults=()=>{results.innerHTML=resultsHtml(st)};
 const updateList=()=>{results.querySelector('#good-result-list').innerHTML=renderRows(st)};
 form.addEventListener('input',pending);
 form.querySelector('.good-advanced').addEventListener('toggle',e=>{st.advanced=e.target.open});
 form.addEventListener('click',e=>{const b=e.target.closest('[data-good-preset]');if(!b)return;const k=b.dataset.goodPreset;const today=clamp(todayVN());const range=k==='month'?monthRange(calendarSelection):{start:today,end:addDays(today,+k-1)};control('start').value=range.start;control('end').value=range.end;pending()});
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const query={activity:control('activity').value,start:control('start').value,end:control('end').value,skipTam:control('skipTam').checked,skipNguyet:control('skipNguyet').checked,weekendOnly:control('weekendOnly').checked,birthYear:control('birthYear').value};
  try{
   if(control('birthYear').validity.badInput)throw new RangeError('Năm sinh âm lịch không hợp lệ.');
   const next=searchGoodDays(query);st.query=next.query;st.result=next;st.filter='preferred';st.limit=PAGE_SIZE;
   root.querySelector('#good-error').textContent='';root.querySelector('#good-pending').hidden=true;renderResults();
   if(matchMedia('(max-width: 800px)').matches)results.scrollIntoView({block:'start',behavior:'smooth'});
  }catch(err){root.querySelector('#good-error').textContent=err.message||'Không thể tra cứu.';}
 });
 results.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.goodFilter){st.filter=b.dataset.goodFilter;st.limit=PAGE_SIZE;renderResults();}
  if(b.dataset.goodMore){st.limit+=PAGE_SIZE;updateList();}
 });
 results.addEventListener('change',e=>{if(e.target.id==='good-sort'){st.sort=e.target.value;st.limit=PAGE_SIZE;updateList();}});
 hint();duration();
}
