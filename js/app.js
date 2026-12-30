import { MIN_YEAR, MAX_YEAR, MIN_DATE, MAX_DATE, iso, validDate, clamp, dateParts, addDays, shiftMonth, weekday, todayVN, lunarDate, lunarShort, lunarLabel, fullDay, monthCells, toSolar } from './lunar-engine.js';
import {departure} from './departure.js';
import {holidays} from './holidays.js';
import {tabooDays} from './good-days.js';
import {dailyNote} from './daily-note.js';
import {renderGoodDays,mountGoodDays,setGoodDaysRange,setGoodDaysBirthYear} from './good-days-view.js';
import {browserPersonalStore} from './personal-storage.js';
import {indexOccurrences,escapeHtml as esc} from './personal-events.js';
import {renderPersonal,mountPersonal,personalCalendarPanel,initPersonalUI} from './personal-view.js';
import {browserProfileStore} from './profile-store.js';
import {renderProfile,mountProfile,getProfileForTuvi} from './profile-view.js';
import {renderTuvi,mountTuvi,setTuviProfile} from './tuvi-view.js';
const $=s=>document.querySelector(s);
const profileStore=browserProfileStore();
const personalStore=browserPersonalStore();
const icons={
 day:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M10 14h4v4h-4z"/>',
 month:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01"/>',
 year:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 good:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5l1.7 1.7L13 9"/>',
 personal:'<path d="M5 4h13a2 2 0 0 1 2 2v14H6a3 3 0 0 1-3-3V7a3 3 0 0 1 2-3Z"><\/path><path d="M7 4v16m4-11h5m-5 4h5"/>',
 tuvi:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
 profile:'<circle cx="12" cy="8" r="3.3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M3 12h2m14 0h2"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 convert:'<path d="M4 7h16m-5-5 5 5-5 5M20 17H4m5-5-5 5 5 5"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3v4l3 2 1 3 3 2h4l3-2 1-3 3-2v-4l-3-3-3-1-1-3z"/>',
 left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',moon:'<path d="M20.9 13.3A9 9 0 1 1 10.7 3.1a7 7 0 0 0 10.2 10.2Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',check:'<path d="m5 12 4 4L19 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 15v5h14v-5"/>',spark:'<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"/>'
};
const icon=n=>`<svg class="svg-icon" aria-hidden="true" viewBox="0 0 24 24">${icons[n]||icons.info}</svg>`;
const navs=[['day','Lịch ngày','Ngày'],['month','Lịch tháng','Tháng'],['year','Lịch năm','Năm'],['good','Tra cứu ngày tốt','Ngày tốt'],['personal','Sổ lịch cá nhân','Sổ lịch'],['profile','Hồ sơ bản mệnh','Bản mệnh'],['tuvi','Tử Vi Đẩu Số','Tử vi'],['convert','Đổi ngày','Đổi ngày'],['settings','Cài đặt','Cài đặt'],['more','Tiện ích','Thêm']];
const names=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const lunarMonths=['','Giêng','Hai','Ba','Tư','Năm','Sáu','Bảy','Tám','Chín','Mười','Mười một','Chạp'];
let selected=clamp(todayVN()), route='day', hoursMode='all', conversion='solar', installPrompt=null, offlineReady=false;
const getPref=()=>{try{return localStorage.getItem('mylich-theme')||'system'}catch{return 'system'}};
let theme=getPref();
// Only the display preference is persisted, scoped to this app path.
const dailyNoteKey='mylich-daily-note-v1:'+encodeURIComponent(new URL('./',location.href).pathname);
const heroArtKey='mylich-hero-art-v1:'+encodeURIComponent(new URL('./',location.href).pathname);
let showDailyNote=true,showHeroArt=true;
const yearScales=[100,150,200,300];
let yearZoom=0;
try{showDailyNote=localStorage.getItem(dailyNoteKey)!=='off';showHeroArt=localStorage.getItem(heroArtKey)!=='off'}catch{}
function setDailyNoteVisible(show){showDailyNote=!!show;try{localStorage.setItem(dailyNoteKey,showDailyNote?'on':'off')}catch{}}
function setHeroArtVisible(show){showHeroArt=!!show;try{localStorage.setItem(heroArtKey,showHeroArt?'on':'off')}catch{}}

function setTheme(t){theme=['light','dark','system'].includes(t)?t:'system';try{localStorage.setItem('mylich-theme',theme)}catch{}applyTheme()}
function applyTheme(){const effective=theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;document.documentElement.dataset.theme=effective;$('#theme-toggle').innerHTML=icon(effective==='dark'?'sun':'moon');document.querySelector('meta[name=theme-color]').content=effective==='dark'?'#151d1b':'#f5f5ef'}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
function renderNav(){for(const [id,short] of [['#side-nav',false],['#bottom-nav',true]])$(id).innerHTML=navs.filter(([key])=>short?!['profile','tuvi','convert','settings'].includes(key):key!=='more').map(([key,label,mobile])=>{const active=route===key||(key==='more'&&['profile','tuvi','convert','settings'].includes(route));return `<a class="nav-link ${active?'active':''}" ${active?'aria-current="page"':''} href="#${key}" data-nav="${key}">${icon(key)}<span>${short?mobile:label}</span></a>`}).join('')}
const title=(name,i,extra='')=>`<div class="panel-head"><div class="section-icon">${icon(i)}<h2>${name}</h2></div>${extra}</div>`;
const button=(label,act,cls='btn',rest='')=>`<button type="button" class="${cls}" data-action="${act}" ${rest}>${label}</button>`;
const arrow=(dir,act,disabled=false)=>button(icon(dir),act,'icon-btn',`aria-label="${dir==='left'?'Trước':'Sau'}" ${disabled?'disabled':''}`);
const fmt=s=>{const p=dateParts(s);return `${p.day}/${p.month}/${p.year}`};
function calendar(y,m,large=false,miniYear=false){
 const today=todayVN(),cells=monthCells(y,m),dates=cells.filter(c=>!c.blank),personal=indexOccurrences(personalStore.list(),dates[0].s,dates[dates.length-1].s);
 const header=miniYear?`<button class="btn" data-month="${y}-${m}" style="width:100%;margin-bottom:9px">Tháng ${m}</button>`:`<div class="month-header">${arrow('left','prev-month',y===MIN_YEAR&&m===1)}<button class="btn" data-action="pick-date" style="border:0;background:transparent;padding:5px"><strong>Tháng ${m}/${y}</strong></button>${arrow('right','next-month',y===MAX_YEAR&&m===12)}</div>`;
 return header+`<div class="calendar-grid">${['T2','T3','T4','T5','T6','T7','CN'].map((w,i)=>`<div class="weekday-cell ${i>4?'weekend':''}">${w}</div>`).join('')}${cells.map((c,i)=>{
 if(c.blank)return '<div></div>';
 const ev=holidays(c.s,c.lunar),mine=personal.get(c.s)||[],classes=['day-cell',!c.inMonth?'out':'',c.s===selected?'selected':'',c.s===today?'today':'',i%7>=5?'weekend':''].join(' ');
 return `<button class="${classes}" data-date="${c.s}" aria-label="${fmt(c.s)}, âm lịch ${lunarLabel(c.lunar)}, ${c.good?'Hoàng đạo':'Hắc đạo'}${ev.length?', '+ev.map(e=>e.name).join(', '):''}${mine.length?', '+mine.length+' sự kiện cá nhân':''}" ${c.s===selected?'aria-pressed="true"':'aria-pressed="false"'}><span class="dayn">${c.day}</span><span class="lunarn">${lunarShort(c.lunar)}</span><span class="marker-row"><i class="marker ${c.good?'':'bad'}"></i>${ev.length?'<i class="marker holiday"></i>':''}${mine.length?'<i class="marker personal-marker"></i>':''}</span></button>`
 }).join('')}</div>`;
}
function eventsPanel(y,m){const evs=monthCells(y,m).filter(c=>!c.blank&&c.inMonth).flatMap(c=>holidays(c.s,c.lunar).map(h=>({...h,s:c.s,day:c.day})));
 return `<section class="panel day-events">${title('Ngày lễ trong tháng','spark')}<div class="events">${evs.length?evs.map(e=>`<button class="event" data-date="${e.s}" data-open-day="1"><span class="event-day">${e.day}</span><span><strong>${e.name}</strong><small>${e.kind}</small></span></button>`).join(''):'<p class="empty">Không có ngày lễ trong danh sách tháng này.</p>'}</div></section>`
}
function hero(info){
 const l=info.lunar,sol=info.solar,events=holidays(selected,l),note=dailyNote(selected,events);
 return `<section class="day-hero calendar-leaf">
  <div class="hero-controls">${arrow('left','prev-day',selected===MIN_DATE)}
   ${button('Tháng '+sol.month+' · '+sol.year,'pick-date','btn','aria-label="Chọn ngày, '+fmt(selected)+'"')}
   ${arrow('right','next-day',selected===MAX_DATE)}</div>
  <div class="leaf-solar">
   ${showHeroArt?`<div class="hero-art-wrap" aria-hidden="true"><div class="hero-art" data-art="${note.art}" data-sheet="${note.sheet}" style="--art-x:${note.x}%;--art-y:${note.y}%"></div></div>`:''}
   <div class="solar-num" aria-label="Ngày dương lịch ${sol.day}">${sol.day}</div>
  </div>
  ${showDailyNote?`<blockquote class="daily-note" aria-label="Lời hay mỗi ngày" data-note-id="${note.id}"><p>“${esc(note.text)}”</p><footer>${esc(note.source)}</footer></blockquote>`:''}
  <div class="leaf-weekday">${names[weekday(selected)]}</div>
  ${events.length?`<p class="leaf-holiday">${events.map(event=>esc(event.name)).join(' · ')}</p>`:''}
  <div class="leaf-lunar">
   <div><div class="lunar-tag">Âm lịch</div><div class="lunar-num">${l.day}/${l.month}${l.leap?'N':''}</div>
    <p>Tháng ${lunarMonths[l.month]}${l.leap?' nhuận':''}</p></div>
   <div class="leaf-canchi"><p>Ngày <strong>${info.can_chi.day}</strong></p><p>Tháng <strong>${info.can_chi.month}</strong></p><p>Năm <strong>${info.can_chi.year}</strong></p></div>
  </div>
  <div class="hero-foot"><span>${info.solar_term} · ${info.gods_12.name}</span>
   <span class="hero-badge ${info.day_type.good?'auspicious':'inauspicious'}">${info.day_type.type}</span></div>
 </section>`;
}
function dayShortcuts(){
 return `<div class="day-shortcuts" aria-label="Thao tác nhanh"><button type="button" data-jump-section="hours">${icon('clock')}<span>Giờ hoàng đạo</span></button><button type="button" data-jump-section="departure">${icon('compass')}<span>Xuất hành</span></button><button type="button" data-personal-new="${selected}">${icon('plus')}<span>Thêm sự kiện</span></button></div>`;
}
function details(info){const taboo=tabooDays(info.lunar);const cells=[['Ngày',info.can_chi.day],['Tháng',info.can_chi.month],['Năm',info.can_chi.year],['Tiết khí',info.solar_term],['12 trực',info.constructions_12.name],['Nạp âm ngày',info.nayin.name]];return `<section class="panel day-details">${title('Thông tin ngày','day')}<div class="detail-grid">${cells.map(([n,v])=>`<div class="detail-cell"><small>${n}</small><strong>${v}</strong></div>`).join('')}</div><div class="good-quick-row">${taboo.length?`<span class="good-tag bad">${taboo.map(t=>t.label).join(' · ')}</span>`:''}${button(icon('good')+' Tra ngày tốt từ ngày này','good-from-day','btn good-quick')}</div></section>`}
function hoursPanel(info){
 const h=info.hours.filter(h=>hoursMode==='all'||(hoursMode==='good'?h.good:!h.good));
 return `<section class="panel day-hours">${title('Giờ hoàng đạo','clock','<div class="hour-key"><span><i class="key-dot"></i>Tốt</span><span><i class="key-dot bad"></i>Xấu</span></div>')}<div class="segmented" style="margin-bottom:13px">${[['all','Tất cả'],['good','Hoàng đạo'],['bad','Hắc đạo']].map(([k,v])=>`<button data-hour-mode="${k}" class="${hoursMode===k?'active':''}" aria-pressed="${hoursMode===k}">${v}</button>`).join('')}</div><div class="hour-grid">${h.map(h=>`<div class="hour ${h.good?'good':'bad'}"><strong>${h.can_chi}</strong><span>${h.period}</span></div>`).join('')}</div><p class="note">Giờ Tý: 23:00 – 01:00 qua nửa đêm. Bảng dùng Can Chi của ngày đang xem.</p></section>`
}
function departurePanel(info){return `<section class="panel day-departure">${title('Giờ xuất hành','compass','<span class="sub">Lý Thuần Phong</span>')}<div class="hour-grid">${departure(info.lunar,info.hours).map(h=>`<div class="hour ${h.good?'good':'bad'}" title="${h.desc}"><strong>${h.chi}</strong><span>${h.period}</span><span class="hour-name">${h.name}</span></div>`).join('')}</div><p class="note">Theo phương pháp Lục Nhâm (ngày, tháng âm và khắc giờ); không đồng nhất với giờ hoàng đạo. Chỉ tham khảo văn hóa dân gian.</p></section>`}
function directionsPanel(info){return `<section class="panel day-directions">${title('Hướng xuất hành','compass')}<div class="direction-grid">${[['Hỷ thần',info.god_directions.joy_god],['Tài thần',info.god_directions.wealth_god]].map(([n,d])=>`<div class="direction">${icon('compass')}<span><small>${n}</small><strong>${d}</strong></span></div>`).join('')}</div><p class="note">Theo Can ngày, dùng bảng hướng của vnLunar.</p></section>`}
function activitiesPanel(info){const c=info.constructions_12;const safe=a=>a.filter(x=>!(/chữa bệnh|giải hạn|cầu khỏi/i.test(x)));return `<section class="panel day-activities">${title('Việc nên làm và nên tránh','check','<span class="sub">'+c.name+'</span>')}<div class="activities"><div><h3>✓ Nên làm</h3><ul>${safe(c.good_for).map(v=>'<li>'+v+'</li>').join('')}</ul></div><div class="avoid"><h3>× Nên tránh</h3><ul>${safe(c.bad_for).map(v=>'<li>'+v+'</li>').join('')}</ul></div></div><p class="note">Gợi ý theo 12 trực, không phải tư vấn thực tế hay dự đoán khoa học.</p></section>`}
function renderDay(){
 const info=fullDay(selected),{year,month}=dateParts(selected);
 const previous=$('.day-disclosure');
 const open=previous?.dataset.day===selected&&previous.open;
 return `<div class="day-page">
 ${hero(info)}
 ${dayShortcuts()}
 <details class="day-disclosure" data-day="${selected}" ${open?'open':''}>
  <summary>Xem chi tiết ngày</summary>
  <div class="layout day-detail-grid">
   <div class="col">${details(info)}${hoursPanel(info)}${departurePanel(info)}${activitiesPanel(info)}</div>
   <div class="col"><section class="panel day-mini-month">${calendar(year,month)}<div class="date-actions">${button('Xem lịch tháng '+icon('right'),'go-month')}</div></section>
    ${personalCalendarPanel(personalStore,selected,selected,selected,true)}
    ${directionsPanel(info)}${eventsPanel(year,month)}
    <section class="panel day-conflict">${title('Tuổi xung','info')}
     <p>${info.conflicting_ages.conflicting_ages.map(a=>a.can_chi.replace('*','')).join(' · ')||info.conflicting_ages.conflict_chi}</p>
     <p class="note">Theo cách tính Can Chi và nạp âm của thư viện. Chỉ tham khảo.</p>
    </section>
   </div>
  </div>
 </details>
 </div>`;
}
function renderMonth(){const {year,month}=dateParts(selected),info=fullDay(selected);
 return `<div class="layout month-layout"><section class="panel month-large">${calendar(year,month,true)}<div class="hour-key" style="margin-top:17px;flex-wrap:wrap"><span><i class="key-dot"></i>Hoàng đạo</span><span><i class="key-dot bad"></i>Hắc đạo</span><span><i class="key-dot" style="background:var(--gold)"></i>Ngày lễ</span><span><i class="key-dot personal-key"></i>Cá nhân</span><span>N = tháng nhuận</span></div></section><div class="col"><section class="panel selected-preview"><div class="section-icon">${icon('day')}<h2>Ngày đã chọn</h2></div><strong class="big">${fmt(selected)}</strong><p>${names[weekday(selected)]} · Âm ${lunarLabel(info.lunar)}</p><div class="detail-cell"><small>${info.day_type.type} · ${info.solar_term}</small><strong>${info.can_chi.day}</strong></div>${button('Xem chi tiết ngày '+icon('right'),'go-day','btn primary')}${button(icon('good')+' Tra ngày tốt trong tháng','good-from-month','btn')}</section>${personalCalendarPanel(personalStore,iso(year,month,1),iso(year,month,new Date(Date.UTC(year,month,0)).getUTCDate()),selected)}${eventsPanel(year,month)}</div></div>`
}
function renderYear(){
 const {year}=dateParts(selected);
 return `<div class="year-controls">${arrow('left','prev-year',year===MIN_YEAR)}${button('Năm '+year,'pick-date')}${arrow('right','next-year',year===MAX_YEAR)}</div>
 <div class="year-zoom" role="group" aria-label="Thu phóng lịch năm">
  ${button('−','year-zoom-out','icon-btn','aria-label="Thu nhỏ lịch năm" '+(yearZoom===0?'disabled':''))}
  <output id="year-scale" aria-label="Mức thu phóng">${yearScales[yearZoom]}%</output>
  ${button('+','year-zoom-in','icon-btn','aria-label="Phóng to lịch năm" '+(yearZoom===yearScales.length-1?'disabled':''))}
 </div>
 <div class="year-viewport" role="region" aria-label="Lịch năm, 3 cột 4 hàng" tabindex="0">
  <div class="year-grid" style="--year-scale:${yearScales[yearZoom]}%">${Array.from({length:12},(_,i)=>`<section class="panel year-month">${calendar(year,i+1,false,true)}</section>`).join('')}</div>
 </div>`;
}
function zoomYear(change){
 const next=yearZoom+change;
 if(next<0||next>=yearScales.length)return;
 yearZoom=next;
 const scale=yearScales[yearZoom]+'%';
 $('.year-grid').style.setProperty('--year-scale',scale);
 $('#year-scale').textContent=scale;
 const out=$('[data-action=year-zoom-out]'),plus=$('[data-action=year-zoom-in]');
 out.disabled=yearZoom===0;
 plus.disabled=yearZoom===yearScales.length-1;
 if(document.activeElement===out&&out.disabled)plus.focus();
 if(document.activeElement===plus&&plus.disabled)out.focus();
}
function renderConvert(){const l=lunarDate(selected),d=dateParts(selected);
return `<div class="settings-wrap"><section class="panel">${title('Chuyển đổi âm – dương','convert')}<div class="segmented" style="margin-bottom:20px"><button class="${conversion==='solar'?'active':''}" data-conversion="solar">Dương → Âm</button><button class="${conversion==='lunar'?'active':''}" data-conversion="lunar">Âm → Dương</button></div><form id="convert-form">${conversion==='solar'?`<label for="convert-date">Ngày dương lịch</label><input id="convert-date" type="date" min="${MIN_DATE}" max="${MAX_DATE}" value="${selected}" required>`:`<div class="form-grid"><div><label for="l-day">Ngày</label><input id="l-day" type="number" min="1" max="30" value="${l.day}" required></div><div><label for="l-month">Tháng</label><input id="l-month" type="number" min="1" max="12" value="${l.month}" required></div><div><label for="l-year">Năm</label><input id="l-year" type="number" min="1799" max="2199" value="${l.year}" required></div></div><div class="checkline"><input id="l-leap" type="checkbox" ${l.leap?'checked':''}><label for="l-leap">Tháng nhuận</label></div>`}<button class="btn primary" type="submit" style="margin-top:15px;width:100%">Chuyển đổi</button></form><div class="result" id="convert-result" aria-live="polite"></div><p class="note">Lịch Việt Nam UTC+7. Ngày âm không tồn tại sẽ được báo lỗi.</p></section></div>`;}
function renderSettings(){return `<div class="settings-wrap"><section class="panel">${title('Giao diện & ứng dụng','settings')}<div class="setting-row"><div><strong>Giao diện</strong><p class="note" style="margin-top:3px">Sáng, tối hoặc theo thiết bị</p></div><select id="theme-select" aria-label="Giao diện">${[['system','Tự động'],['light','Sáng'],['dark','Tối']].map(([k,v])=>`<option value="${k}" ${theme===k?'selected':''}>${v}</option>`).join('')}</select></div><label class="setting-row daily-note-setting"><span><strong>Lời hay mỗi ngày</strong><span class="note">Hiện câu nói trong lịch ngày</span></span><input type="checkbox" role="switch" id="daily-note-toggle" ${showDailyNote?'checked':''}></label><label class="setting-row daily-note-setting"><span><strong>Nền tranh lịch ngày</strong><span class="note">Hiện minh họa chìm sau số ngày</span></span><input type="checkbox" role="switch" id="hero-art-toggle" ${showHeroArt?'checked':''}></label><div class="setting-row"><div><strong>Cài lên màn hình chính</strong><p class="note" style="margin-top:3px">iPhone, Android, máy tính</p></div>${button(icon('download')+' Cài đặt','install')}</div><div class="setting-row"><div><strong>Dùng ngoại tuyến</strong><p class="note" style="margin-top:3px" id="offline-detail">${offlineReady?'Bộ nhớ đệm đã sẵn sàng.':'Chờ tải bộ nhớ đệm; cần HTTPS hoặc localhost.'}</p></div><span class="key-dot ${offlineReady?'':'bad'}"></span></div></section><section class="panel">${title('Cài đặt trên iPhone','download')}<ol style="padding-left:20px;margin-bottom:0"><li>Mở ứng dụng bằng Safari.</li><li>Chạm nút Chia sẻ.</li><li>Chọn <strong>Thêm vào MH chính</strong> (Add to Home Screen).</li><li>Bật Mở dưới dạng ứng dụng web nếu có, chạm Thêm rồi mở app và chờ offline sẵn sàng.</li></ol><p class="note">iOS có thể xóa dữ liệu web khi thiếu dung lượng. Khi đó cần mở lại bằng Internet.</p></section><section class="panel">${title('Nguồn & phương pháp','info')}<p>MyLịch Pro V2.0.4 · Lịch âm dương Việt Nam 1800–2199.</p><p style="margin-top:10px">Lõi lịch: <a class="text-link" href="https://www.npmjs.com/package/@min98/vnlunar" target="_blank" rel="noopener noreferrer">vnLunar 1.0.7</a> (MIT), dựa trên công trình Hồ Ngọc Đức. <a href="./libs/vnlunar/LICENSE" class="text-link" target="_blank" rel="noopener">Giấy phép</a>.</p><p class="note">Phần hoàng đạo dùng Can Chi và bảng tháng âm; 12 trực theo tiết khí; Lục Nhâm tính theo ngày/tháng âm và khắc giờ. Mỗi trường phái có thể khác nhau. Giờ tốt xấu, hướng và tuổi xung là quan niệm dân gian; không thay cho đánh giá an toàn, sức khỏe hay quyết định quan trọng.</p><p class="note">Tra ngày tốt V1.1: kết hợp trực ưu tiên, ngày hoàng đạo, tùy chọn Tam nương, Nguyệt kỵ và lục xung địa chi tuổi. Không phải phép xem ngày cá nhân toàn diện. Sổ lịch cá nhân V1.2 lưu trên thiết bị theo thư mục ứng dụng, hỗ trợ sao lưu JSON. Không đồng bộ hoặc nhắc lịch nền. Hồ sơ bản mệnh V1.3 tính theo năm âm lịch, lưu riêng trên máy khi người dùng chọn Lưu. Tử Vi V2.0 lập 12 cung và 109 sao theo lasotuvi 0.1.2 (MIT); chỉ nguyên cục và chỉ dấu đại/tiểu hạn, không luận đoán. Không tài khoản, quảng cáo, phân tích hành vi hay yêu cầu API. Múi giờ ngày hôm nay: Asia/Ho_Chi_Minh.</p></section></div>`;}
function renderMore(){return `<div class="more-layout more-links"><section class="more-group"><h2>Bản mệnh & Tử vi</h2><div class="more-grid"><button class="more-link more-tuvi" data-nav="tuvi"><span class="more-icon">${icon('tuvi')}</span><span><strong>Tử Vi Đẩu Số</strong><small>Lá số 12 cung, 109 sao</small></span>${icon('right')}</button><button class="more-link more-profile" data-nav="profile"><span class="more-icon">${icon('profile')}</span><span><strong>Hồ sơ bản mệnh</strong><small>Can Chi, nạp âm, cung phi</small></span>${icon('right')}</button></div></section><section class="more-group"><h2>Công cụ & Cài đặt</h2><div class="more-grid"><button class="more-link" data-nav="convert"><span class="more-icon">${icon('convert')}</span><span><strong>Đổi ngày âm – dương</strong><small>Chuyển đổi ngày, tháng nhuận</small></span>${icon('right')}</button><button class="more-link" data-nav="settings"><span class="more-icon">${icon('settings')}</span><span><strong>Cài đặt</strong><small>Giao diện, offline, cài ứng dụng</small></span>${icon('right')}</button></div></section></div>`}
function render(){document.body.dataset.route=route;renderNav(); const nav=navs.find(n=>n[0]===route);$('#page-title').textContent=nav[1];$('#page-subtitle').textContent=route==='settings'?'Tùy chỉnh và thông tin ứng dụng':route==='convert'?'Tra cứu theo lịch Việt Nam':route==='good'?'Chọn ngày theo công việc và tiêu chí dân gian':route==='personal'?'Ngày giỗ, sinh nhật, lịch hẹn và ghi chú':route==='profile'?'Thông tin năm sinh theo lịch Việt Nam':route==='tuvi'?'Lập lá số theo quy tắc truyền thống · Offline':route==='more'?'Tử vi, bản mệnh, đổi ngày và cài đặt':'Lịch âm dương Việt Nam · UTC+7';$('#view').innerHTML=({day:renderDay,month:renderMonth,year:renderYear,good:renderGoodDays,personal:()=>renderPersonal(personalStore),profile:()=>renderProfile(profileStore),tuvi:()=>renderTuvi(profileStore),convert:renderConvert,settings:renderSettings,more:renderMore})[route]();if(route==='good')mountGoodDays($('#view'),selected);if(route==='personal')mountPersonal($('#view'),personalStore);if(route==='profile')mountProfile($('#view'),profileStore,render);if(route==='tuvi')mountTuvi($('#view'),profileStore,render);applyTheme()}
function syncRoute(){const r=location.hash.slice(1);route=navs.some(n=>n[0]===r)?r:'day';render();window.scrollTo(0,0)}
function go(r){if(location.hash==='#'+r){route=r;render()}else location.hash=r}
window.addEventListener('hashchange',syncRoute);
function choose(s){if(validDate(s)){selected=s;render()}}
function monthMove(n){choose(shiftMonth(selected,n))}
function updateOffline(){ $('#offline-status').textContent=offlineReady?'Offline sẵn sàng':'Ngoại tuyến chưa sẵn sàng';const mobile=$('#mobile-offline-status');mobile.textContent=offlineReady?'Offline sẵn sàng':'Chưa sẵn sàng offline';mobile.classList.toggle('ready',offlineReady);const el=$('#offline-detail');if(el)el.textContent=offlineReady?'Bộ nhớ đệm đã sẵn sàng.':'Cần tải ứng dụng qua HTTPS/localhost.'; }
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,[data-nav]');if(!b)return;
 if(b.dataset.jumpSection){
  const section=({hours:'.day-hours',departure:'.day-departure'})[b.dataset.jumpSection];
  if(section){$('.day-disclosure').open=true;$(section).scrollIntoView({block:'start'})}
  return;
 }
 if(b.dataset.nav){e.preventDefault();go(b.dataset.nav);return}
 if(b.dataset.date){selected=b.dataset.date;if(b.dataset.openDay||route==='year'){go('day')}else render();return}
 if(b.dataset.month){const [y,m]=b.dataset.month.split('-').map(Number);selected=iso(y,m,1);go('month');return}
 if(b.dataset.hourMode){hoursMode=b.dataset.hourMode;const section=b.closest('section'),top=section.getBoundingClientRect().top;render();const newSection=$('[data-hour-mode]').closest('section');window.scrollBy(0,newSection.getBoundingClientRect().top-top);return}
 if(b.dataset.conversion){conversion=b.dataset.conversion;render();return}
 const a=b.dataset.action;
 const actions={'year-zoom-out':()=>zoomYear(-1),'year-zoom-in':()=>zoomYear(1),'prev-day':()=>choose(addDays(selected,-1)),'next-day':()=>choose(addDays(selected,1)),'prev-month':()=>monthMove(-1),'next-month':()=>monthMove(1),'prev-year':()=>monthMove(-12),'next-year':()=>monthMove(12),'go-month':()=>go('month'),'go-day':()=>go('day'),'profile-tuvi':()=>{setTuviProfile(getProfileForTuvi());go('tuvi')},'profile-good':()=>{setGoodDaysBirthYear(Number(b.dataset.birthYear));go('good')},'good-from-day':()=>{setGoodDaysRange(selected);go('good')},'good-from-month':()=>{setGoodDaysRange(selected,'month');go('good')},'pick-date':()=>{$('#jump-date').value=selected;$('#date-error').textContent='';$('#date-dialog').showModal()},'install':async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}else{alert('iPhone: Safari → Chia sẻ → Thêm vào MH chính. Android/PC: dùng mục Cài đặt ứng dụng trong menu trình duyệt, nếu có.')}}};
 if(a&&actions[a])actions[a]();
 if(b.id==='today'){selected=clamp(todayVN());go('day');window.scrollTo(0,0)}
 if(b.id==='theme-toggle'){setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');const sel=$('#theme-select');if(sel)sel.value=theme}
 if(b.id==='close-date')$('#date-dialog').close();
});
document.addEventListener('change',e=>{if(e.target.id==='theme-select')setTheme(e.target.value);if(e.target.id==='daily-note-toggle')setDailyNoteVisible(e.target.checked);if(e.target.id==='hero-art-toggle')setHeroArtVisible(e.target.checked)});
$('#date-form').addEventListener('submit',e=>{e.preventDefault();const s=$('#jump-date').value;if(!validDate(s)){$('#date-error').textContent='Ngày không hợp lệ hoặc ngoài phạm vi.';return}selected=s;$('#date-dialog').close();if(route==='convert'||route==='settings')go('day');else render()});
document.addEventListener('submit',e=>{if(e.target.id!=='convert-form')return;e.preventDefault();const out=$('#convert-result');let s,l;
 if(conversion==='solar'){s=$('#convert-date').value;if(validDate(s))l=lunarDate(s)}else{s=toSolar(+$('#l-day').value,+$('#l-month').value,+$('#l-year').value,$('#l-leap').checked);if(s)l=lunarDate(s)}
 if(!s||!l){out.innerHTML='<p class="error">Ngày không tồn tại hoặc nằm ngoài phạm vi hỗ trợ. Kiểm tra tháng nhuận.</p>';return}
 out.innerHTML=`<small>Dương lịch</small><h2>${fmt(s)}</h2><small>Âm lịch</small><h2>${lunarLabel(l)}</h2><p>${names[weekday(s)]} · ${fullDay(s).can_chi.day}</p><button class="btn primary" data-date="${s}" data-open-day="1" style="margin-top:12px">Xem chi tiết ngày</button>`;
});
let swipe=null;
$('#view').addEventListener('touchstart',e=>{if(['day','month'].includes(route)&&e.touches.length===1&&!e.target.closest('input,select,button,a,summary'))swipe={x:e.touches[0].clientX,y:e.touches[0].clientY};else swipe=null},{passive:true});
$('#view').addEventListener('touchend',e=>{if(!swipe||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-swipe.x,dy=e.changedTouches[0].clientY-swipe.y;swipe=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8){const n=dx<0?1:-1;route==='day'?choose(addDays(selected,n)):monthMove(n)}},{passive:true});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>new Promise(resolve=>{const channel=new MessageChannel();const timer=setTimeout(()=>resolve(false),8000);channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data===true)};reg.active.postMessage('PREPARE_OFFLINE',[channel.port2])})).then(ready=>{offlineReady=ready;updateOffline()}).catch(()=>updateOffline())}else updateOffline();
syncRoute();
initPersonalUI(personalStore,{onChange:render,getSelected:()=>selected});
