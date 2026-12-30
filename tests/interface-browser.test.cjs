const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const BASE=process.env.BASE_URL||'http://127.0.0.1:8080/';
const preview=process.env.INTERFACE_PREVIEW_DIR;
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try {
  if(preview)fs.mkdirSync(preview,{recursive:true});
  for(const width of [320,390,430,768,1440]){
   const mobile=width<=800,ctx=await browser.newContext({viewport:{width,height:mobile?844:1000},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,colorScheme:'light',reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[],external=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(new URL(BASE).origin+'/'))external.push(r.url())});
   await p.goto(BASE);await p.locator('.day-hero').waitFor();await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
   const fits=async(name)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+'px overflow: '+name);
   const snap=async(name)=>{if(preview&&[390,1440].includes(width)){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(preview,name+'-'+width+'.png')})}};
   const nav=async(k,selector)=>{await p.locator((mobile?'#bottom-nav':'#side-nav')+' [data-nav='+k+']').click();await p.locator(selector).waitFor();await fits(k)};
   if(mobile){
    assert.equal(await p.locator('#mobile-offline-status').textContent(),'Offline sẵn sàng');
    assert.equal(await p.locator('#bottom-nav a').count(),6);
    const buttons=await p.locator('#bottom-nav a').evaluateAll(es=>es.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})));
    assert.ok(buttons.every(b=>b.w>=44&&b.h>=44),JSON.stringify(buttons));
   }
   await p.locator('.hero-controls [data-action=pick-date]').click();
   await p.locator('#jump-date').fill('2026-12-28');await p.locator('#date-form button[type=submit]').click();
   assert.equal(await p.locator('.solar-num').textContent(),'28');assert.equal(await p.locator('.lunar-num').textContent(),'20/11');
   assert.equal(await p.locator('.day-disclosure').evaluate(el=>el.open),false);
   await fits('day');await snap('day');
   for(const [k,section] of [['hours','.day-hours'],['departure','.day-departure']]){
    await p.locator('.day-shortcuts [data-jump-section='+k+']').click();
    assert.ok(await p.locator(section).evaluate(e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().top<innerHeight/2),width+' jump '+k);
   }
   await p.locator('.day-shortcuts [data-personal-new]').click();await p.locator('#personal-dialog').waitFor({state:'visible'});
   assert.equal(await p.locator('#event-solar').inputValue(),'2026-12-28');await fits('event dialog');
   await p.locator('#personal-dialog [data-personal-close]').first().click();await p.locator('#personal-dialog').waitFor({state:'hidden'});
   await nav('month','.month-large');await snap('month');
   await p.locator('.month-large [data-date="2026-12-25"]').click();assert.match(await p.locator('.selected-preview').textContent(),/25\/12\/2026/);
   await nav('year','.year-grid');assert.equal(await p.locator('.year-grid .panel').count(),12);await snap('year');
   assert.equal(await p.locator('.year-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),3);
   assert.equal(await p.locator('.year-grid').evaluate(el=>getComputedStyle(el).gridTemplateRows.split(' ').length),4);
   const initialWidth=await p.locator('.year-grid').evaluate(el=>el.clientWidth);
   await p.getByRole('button',{name:'Phóng to lịch năm'}).click();
   assert.equal(await p.locator('#year-scale').textContent(),'150%');
   assert.ok(await p.locator('.year-grid').evaluate(el=>el.clientWidth)>initialWidth);
   await fits('year zoom');
   await p.getByRole('button',{name:'Thu nhỏ lịch năm'}).click();
   assert.equal(await p.locator('.year-grid').evaluate(el=>el.clientWidth),initialWidth);
   await nav('good','#good-form');await snap('good');
   await nav('personal','.personal-layout');await snap('personal');
   if(mobile){await nav('more','.more-layout');await snap('more');await p.locator('.more-link[data-nav=profile]').click()}else await p.locator('#side-nav [data-nav=profile]').click();
   await p.locator('#birth-form').waitFor();await fits('profile');
   await snap('profile');
   await p.locator('#birth-name').fill('Lá số mẫu');
   await p.locator('#birth-solar').fill('1990-06-01');await p.locator('#birth-sex').selectOption('male');await p.locator('#birth-time-mode').selectOption('branch');await p.locator('#birth-branch').selectOption('0');
   await p.locator('#birth-form button[value=preview]').click();await p.locator('.birth-hero').waitFor();await fits('profile result');
   if(mobile){await nav('more','.more-layout');await p.locator('.more-link[data-nav=tuvi]').click()}else await p.locator('#side-nav [data-nav=tuvi]').click();
   await p.locator('#tuvi-form').waitFor();await fits('tuvi form');
   await p.locator('#tuvi-name').fill('Lá số mẫu');await p.locator('#tuvi-date').fill('1990-06-01');await p.locator('#tuvi-sex').selectOption('male');await p.locator('#tuvi-branch').selectOption('0');
   await p.locator('#tuvi-form button[type=submit]').click();await p.locator('.tv-screen-chart .tv-cell').first().waitFor();await fits('tuvi result');
   if(preview&&[390,1440].includes(width)){await p.locator('.tv-screen-chart').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(preview,'tuvi-grid-'+width+'.png')})}
   await p.locator('.tv-screen-chart .tv-cell').first().click();await p.locator('.tv-back-chart').click();
   assert.ok(await p.locator('.tv-controls').evaluate(e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().top<innerHeight/2));
   await p.locator('[data-tuvi-mode=list]').click();assert.equal(await p.locator('.tv-screen-chart .tv-list-card').count(),12);await fits('tuvi list');
   if(preview&&[390,1440].includes(width)){await p.locator('.tv-screen-chart').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(preview,'tuvi-list-'+width+'.png')})}
   for(const [k,selector] of [['convert','#convert-form'],['settings','#theme-select']]){
    if(mobile){await nav('more','.more-layout');await p.locator('.more-link[data-nav='+k+']').click()}else await p.locator('#side-nav [data-nav='+k+']').click();
    await p.locator(selector).waitFor();await fits(k)
   }
   await p.locator('#theme-select').selectOption('dark');await p.locator('#today').click();
   await p.locator('.day-hero').waitFor();await fits('dark day');await snap('day-dark');
   await ctx.setOffline(true);await p.reload();await p.locator('.day-hero').waitFor();await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
   assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');assert.equal(await p.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--brand').trim()),'#83c9a8');await fits('offline');
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await ctx.close();console.log('PASS V2.0.1 '+width+'px — điều hướng, giờ, xuất hành, ghi sự kiện, năm/tháng, hồ sơ, Tử Vi, quay lại lá số, dark/offline, không tràn ngang');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
