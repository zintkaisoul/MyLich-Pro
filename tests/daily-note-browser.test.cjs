const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const BASE=process.env.BASE_URL||'http://127.0.0.1:8080/';

(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  for(const width of [320,393,1440]){
   const mobile=width<800;
   const ctx=await browser.newContext({viewport:{width,height:mobile?852:1000},isMobile:mobile,hasTouch:mobile,colorScheme:'light'});
   const p=await ctx.newPage(),errors=[],external=[];
   p.on('pageerror',error=>errors.push(error.message));
   p.on('request',req=>{if(new URL(req.url()).origin!==new URL(BASE).origin)external.push(req.url())});
   const nav=mobile?'#bottom-nav':'#side-nav';
   const day=async()=>{await p.locator(nav+' [data-nav=day]').click();await p.locator('.calendar-leaf').waitFor()};
   const settings=async()=>{
    if(mobile){await p.locator(nav+' [data-nav=more]').click();await p.locator('.more-links [data-nav=settings]').click()}
    else await p.locator(nav+' [data-nav=settings]').click();
    await p.locator('#daily-note-toggle').waitFor();
   };
   const pick=async date=>{
    await p.locator('.hero-controls [data-action=pick-date]').click();
    await p.locator('#jump-date').fill(date);
    await p.locator('#date-form button[type=submit]').click();
   };
   const quote=()=>p.locator('.daily-note').getAttribute('data-note-id');
   const art=()=>p.locator('.hero-art').getAttribute('data-art');
   const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
   await p.goto(BASE);await p.locator('.calendar-leaf .daily-note').waitFor();
   await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
   await pick('2026-12-28');
   const original=await quote(),originalArt=await art();
   assert.equal(await p.locator('.daily-note-next').count(),0);
   assert.equal(await p.locator('.day-details').isVisible(),false);
   await p.locator('.day-disclosure summary').click();
   assert.equal(await p.locator('.day-details').isVisible(),true);
   await p.locator('.day-disclosure summary').click();
   assert.equal(await p.locator('.day-details').isVisible(),false);
   await p.locator('[data-action=next-day]').click();
   assert.notEqual(await quote(),original);
   assert.notEqual(await art(),originalArt);
   await p.locator('[data-action=prev-day]').click();
   assert.equal(await quote(),original);
   assert.equal(await art(),originalArt);
   await pick('2026-02-17');
   assert.match(await p.locator('.leaf-holiday').textContent(),/Tết Nguyên đán/);
   assert.equal(await p.locator('.hero-art').getAttribute('data-sheet'),'festivals');
   if(process.env.NOTE_PREVIEW_DIR&&width===393){
    await p.screenshot({path:path.join(process.env.NOTE_PREVIEW_DIR,'mylich-2.0.4-tet.png')});
   }
   await settings();await p.locator('#hero-art-toggle').uncheck();await day();
   assert.equal(await p.locator('.hero-art').count(),0);
   assert.ok(await quote());
   await settings();await p.locator('#hero-art-toggle').check();await p.locator('#daily-note-toggle').uncheck();await day();
   assert.equal(await p.locator('.daily-note').count(),0);
   assert.equal(await p.locator('.hero-art').count(),1);
   await ctx.setOffline(true);await p.reload();await p.locator('.calendar-leaf').waitFor();
   assert.equal(await p.locator('.daily-note').count(),0);
   await settings();
   assert.equal(await p.locator('#daily-note-toggle').isChecked(),false);
   assert.equal(await p.locator('#hero-art-toggle').isChecked(),true);
   await p.locator('#daily-note-toggle').check();await p.locator('#theme-select').selectOption('dark');
   await day();await pick('2026-12-25');
   assert.match(await p.locator('.leaf-holiday').textContent(),/Giáng sinh/);
   assert.equal(await p.locator('.hero-art').getAttribute('data-sheet'),'traditions');
   const bitmapChecks=await p.evaluate(async()=>Promise.all(
    ['daily-notes','calendar-scenes','calendar-festivals','calendar-traditions'].map(async name=>{
     const src=new URL('assets/'+name+'.webp',location.href);
     const image=new Image();image.src=src;await image.decode();
     return [Boolean(await caches.match(src.href)),image.naturalWidth,image.naturalHeight];
    })
   ));
   assert.deepEqual(bitmapChecks,Array.from({length:4},()=>[true,1050,1050]));
   assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
   assert.ok(await fit());
   assert.ok(await p.locator('.solar-num').isVisible());
   assert.ok(await p.locator('.lunar-num').isVisible());
   if(process.env.NOTE_PREVIEW_DIR&&width===393){
    await p.screenshot({path:path.join(process.env.NOTE_PREVIEW_DIR,'mylich-2.0.4-giang-sinh.png')});
    await p.locator(nav+' [data-nav=year]').click();await p.locator('.year-grid').waitFor();
    await p.screenshot({path:path.join(process.env.NOTE_PREVIEW_DIR,'mylich-2.0.4-lich-nam.png'),fullPage:true});
   }
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await ctx.close();
   console.log('PASS V2.0.4 '+width+'px — tờ lịch, chi tiết thu gọn, câu tự chọn, tranh lễ, cài đặt độc lập và 4 tệp WebP ngoại tuyến');
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
