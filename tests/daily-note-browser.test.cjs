const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const BASE=process.env.BASE_URL||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 for(const width of [320,390,1440]){
  const mobile=width<800,ctx=await browser.newContext({viewport:{width,height:mobile?844:1000},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',colorScheme:'light',timezoneId:'America/Los_Angeles'});
  const p=await ctx.newPage(),errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(new URL(BASE).origin+'/'))external.push(r.url())});
  const settings=async()=>{if(mobile){await p.locator('#bottom-nav [data-nav=more]').click();await p.locator('.more-links [data-nav=settings]').click()}else await p.locator('#side-nav [data-nav=settings]').click();await p.locator('#daily-note-toggle').waitFor()};
  const day=async()=>{await p.locator((mobile?'#bottom-nav':'#side-nav')+' [data-nav=day]').click();await p.locator('.day-hero').waitFor()};
  const pick=async(date)=>{await p.locator('.hero-controls [data-action=pick-date]').click();await p.locator('#jump-date').fill(date);await p.locator('#date-form button[type=submit]').click()};
  const current=()=>p.locator('.daily-note').getAttribute('data-note-id');
  const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  await p.goto(BASE);await p.locator('.daily-note').waitFor();await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
  await pick('2026-12-28');assert.equal(await p.locator('.day-hero .hero-art').count(),1);assert.equal(await p.locator('.daily-note .daily-note-art').count(),0);const base=await current(),baseArt=await p.locator('.hero-art').getAttribute('data-art');
  const img=await p.evaluate(async()=>{const im=new Image;im.src=new URL('assets/daily-notes.webp',location.href);await im.decode();return [im.naturalWidth,im.naturalHeight]});assert.deepEqual(img,[1050,1050]);
  assert.ok((await p.locator('.hero-art').evaluate(e=>getComputedStyle(e).backgroundImage)).includes('daily-notes.webp'));
  assert.ok(await fit());assert.ok(await p.locator('.hero-art').evaluate(e=>Math.abs(e.clientWidth-e.clientHeight)<=1));assert.ok(await p.locator('.solar-num').isVisible());assert.ok(await p.locator('.lunar-num').isVisible());
  if(process.env.NOTE_PREVIEW_DIR&&width!==320){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(process.env.NOTE_PREVIEW_DIR,'daily-note-'+width+'.png')})}
  const noWrites=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  await p.locator('.daily-note-next').click();assert.notEqual(await current(),base);assert.notEqual(await p.locator('.hero-art').getAttribute('data-art'),baseArt);
  assert.equal(await p.locator('.solar-num').textContent(),'28');assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),noWrites);
  await p.locator('.hero-controls [data-action=next-day]').click();const tomorrow=await current();assert.notEqual(tomorrow,base);
  await p.locator('.hero-controls [data-action=prev-day]').click();assert.equal(await current(),base);
  // Every quote, including the longest ones, must fit without horizontal overflow.
  const all=await p.evaluate(()=>{const ids=new Set(),art=new Set();let maxH=0,overflow=false;for(let i=0;i<160;i++){const el=document.querySelector('.daily-note');ids.add(el.dataset.noteId);art.add(document.querySelector('.hero-art').dataset.art);maxH=Math.max(maxH,el.getBoundingClientRect().height);overflow||=document.documentElement.scrollWidth>innerWidth;el.querySelector('.daily-note-next').click()}return {count:ids.size,art:art.size,maxH,overflow}});
  assert.equal(all.count,160);assert.equal(all.art,9);assert.equal(all.overflow,false);assert.ok(all.maxH<210,JSON.stringify(all));
  await settings();assert.equal(await p.locator('#daily-note-toggle').isChecked(),true);assert.equal(await p.locator('#hero-art-toggle').isChecked(),true);await p.locator('#hero-art-toggle').uncheck();await day();assert.equal(await p.locator('.hero-art').count(),0);assert.equal(await p.locator('.daily-note .daily-note-art').count(),1);await p.locator('.daily-note-next').click();assert.ok(await fit());await ctx.setOffline(true);await p.reload();await p.locator('.daily-note-art').waitFor();assert.equal(await p.locator('.hero-art').count(),0);await settings();assert.equal(await p.locator('#hero-art-toggle').isChecked(),false);await p.locator('#hero-art-toggle').check();
  await p.locator('#daily-note-toggle').uncheck();await day();assert.equal(await p.locator('.daily-note').count(),0);assert.equal(await p.locator('.hero-art').count(),1);
  await ctx.setOffline(true);await p.reload();await p.locator('.day-hero').waitFor();assert.equal(await p.locator('.daily-note').count(),0);assert.equal(await p.locator('.hero-art').count(),1);
  await settings();assert.equal(await p.locator('#daily-note-toggle').isChecked(),false);assert.equal(await p.locator('#hero-art-toggle').isChecked(),true);await p.locator('#daily-note-toggle').check();await p.locator('#theme-select').selectOption('dark');await day();await pick('2026-12-28');assert.equal(await current(),base);
  const offlineImg=await p.evaluate(async()=>{const url=new URL('assets/daily-notes.webp',location.href);const r=await caches.match(url.href);const im=new Image;im.src=url;await im.decode();return [r?.ok,im.naturalWidth,im.naturalHeight]});assert.deepEqual(offlineImg,[true,1050,1050]);
  await p.locator('.daily-note-next').click();assert.notEqual(await current(),base);assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');assert.ok(await fit());assert.ok(await p.locator('.hero-art').evaluate(e=>Math.abs(e.clientWidth-e.clientHeight)<=1));assert.ok(await p.locator('.solar-num').isVisible());assert.ok(await p.locator('.lunar-num').isVisible());
  if(process.env.NOTE_PREVIEW_DIR&&width===390){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(process.env.NOTE_PREVIEW_DIR,'daily-note-dark-390.png')})}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await ctx.close();
  console.log('PASS V2.0.3 '+width+'px — minh họa nền lớn, 160 câu/9 ảnh, đổi theo ngày và đổi tay, bật/tắt nền riêng và lời hay riêng, offline/dark, không tràn');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
