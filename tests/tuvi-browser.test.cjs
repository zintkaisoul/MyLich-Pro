const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const BASE=process.env.BASE_URL||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'light'}),p=await ctx.newPage(),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(new URL(BASE).origin+'/'))external.push(r.url())});
 await p.goto(BASE);await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
 await p.locator('#side-nav [data-nav=tuvi]').click();await p.locator('#tuvi-form').waitFor();
 await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('#tuvi-error').textContent(),/Ngày sinh/);
 await p.locator('#tuvi-name').fill('Biết tuốt <img src=x onerror=alert(1)>');await p.locator('#tuvi-date').fill('1990-06-01');await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('#tuvi-error').textContent(),/Chọn giờ/);
 await p.locator('#tuvi-branch').selectOption('0');await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('#tuvi-error').textContent(),/Nam hoặc Nữ/);
 await p.locator('#tuvi-sex').selectOption('male');await p.locator('#tuvi-form button[type=submit]').click();
 await p.locator('.tv-screen-chart .tv-cell').first().waitFor();assert.equal(await p.locator('.tv-screen-chart .tv-cell').count(),12);assert.equal(await p.locator('.tv-screen-chart .tv-cell.menh .tv-main-stars').textContent(),'Thất Sát (M)');assert.match(await p.locator('.tv-overview').textContent(),/Mộc tam cục/);assert.equal(await p.locator('.tv-screen-chart img').count(),0);assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('mylich-birth-profile'))),false);
 await p.locator('#tuvi-year').fill('2026');await p.locator('#tuvi-year-form button[type=submit]').click();assert.match(await p.locator('.tv-year-summary').textContent(),/37 tuổi mụ/);assert.match(await p.locator('.tv-year-summary').textContent(),/Điền Trạch/);
 await p.locator('#tuvi-year').fill('1989');await p.locator('#tuvi-year-form button[type=submit]').click();assert.match(await p.locator('#tuvi-year-error').textContent(),/Năm xem/);
 await p.locator('#tuvi-year').fill('2026');await p.locator('#tuvi-year-form button[type=submit]').click();
 await p.locator('.tv-screen-chart [data-tuvi-palace="1"]').click();assert.match(await p.locator('#tuvi-detail h2').textContent(),/Thiên Di/);assert.equal(await p.locator('#tuvi-detail .tv-star').count(),10);
 await p.locator('[data-tuvi-mode=list]').click();assert.equal(await p.locator('.tv-screen-chart .tv-list-card').count(),12);assert.equal(await p.locator('.tv-screen-chart .tv-main-stars span:not(.tv-void)').count()+await p.locator('.tv-screen-chart .tv-sub-stars >span').count(),109);
 await p.locator('[data-tuvi-mode=grid]').click();if(process.env.PREVIEW_DIR){await p.locator('#tuvi-result').scrollIntoViewIfNeeded();await p.screenshot({path:process.env.PREVIEW_DIR+'/tuvi-desktop.png'});await p.pdf({path:process.env.PREVIEW_DIR+'/tuvi-print.pdf',printBackground:true,preferCSSPageSize:true});}
 // Print action really calls window.print (system dialog mocked only for test).
 await p.evaluate(()=>{window.__didPrint=false;window.print=()=>{window.__didPrint=true}});await p.locator('[data-tuvi-print]').click();assert.equal(await p.evaluate(()=>window.__didPrint),true);
 console.log('PASS V2.0 form validation, 12 cung/109 sao, năm xem, chọn cung, list, print, tên an toàn, tra cứu không lưu');
 // Date changes invalidate chart, lunar mode & leap handling.
 await p.locator('#tuvi-calendar').selectOption('lunar');assert.equal(await p.locator('#tuvi-l-year').inputValue(),'1990');assert.equal(await p.locator('.tv-screen-chart').count(),0);
 await p.locator('#tuvi-l-day').fill('1');await p.locator('#tuvi-l-month').fill('2');await p.locator('#tuvi-l-year').fill('2024');await p.locator('#tuvi-leap').check();await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('#tuvi-error').textContent(),/Ngày sinh không tồn tại/);
 await p.locator('#tuvi-l-year').fill('2023');await p.locator('#tuvi-calendar').selectOption('solar');assert.equal(await p.locator('#tuvi-date').inputValue(),'2023-03-22');await p.locator('#tuvi-time-mode').selectOption('exact');await p.locator('#tuvi-time').fill('23:30');await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('.tv-leap-note').textContent(),/tháng nhuận/);
 // Profile V1.3 interoperability, no write-on-chart.
 await p.locator('#side-nav [data-nav=profile]').click();await p.locator('#birth-name').fill('Hồ sơ dùng lại');await p.locator('#birth-solar').fill('2000-02-29');await p.locator('#birth-sex').selectOption('female');await p.locator('#birth-time-mode').selectOption('branch');await p.locator('#birth-branch').selectOption('4');await p.locator('#birth-form button[value=save]').click();await p.locator('.birth-saved-row').waitFor();
 const storeBefore=await p.evaluate(()=>Object.entries(localStorage).find(([k])=>k.startsWith('mylich-birth-profile'))[1]);
 await p.locator('[data-action=profile-tuvi]').click();await p.locator('#tuvi-form').waitFor();assert.equal(await p.locator('#tuvi-name').inputValue(),'Hồ sơ dùng lại');assert.equal(await p.locator('#tuvi-sex').inputValue(),'female');assert.equal(await p.locator('#tuvi-branch').inputValue(),'4');await p.locator('#tuvi-form button[type=submit]').click();assert.match(await p.locator('.tv-screen-chart .tv-center').textContent(),/Hồ sơ dùng lại/);
 assert.equal(await p.evaluate(()=>Object.entries(localStorage).find(([k])=>k.startsWith('mylich-birth-profile'))[1]),storeBefore);
 await p.locator('#theme-toggle').click();await ctx.setOffline(true);await p.reload();await p.locator('#tuvi-form').waitFor();assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
 const saved=await p.locator('#tuvi-profile option').nth(1).getAttribute('value');await p.locator('#tuvi-profile').selectOption(saved);await p.locator('#tuvi-form button[type=submit]').click();assert.equal(await p.locator('.tv-screen-chart .tv-cell').count(),12);assert.match(await p.locator('.tv-screen-chart .tv-center').textContent(),/Hồ sơ dùng lại/);
 if(process.env.PREVIEW_DIR){await p.locator('#tuvi-result').scrollIntoViewIfNeeded();await p.screenshot({path:process.env.PREVIEW_DIR+'/tuvi-dark.png'})}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await ctx.close();console.log('PASS V2.0 tháng nhuận, nhập lại hồ sơ V1.3, không đổi hồ sơ, reload và lập mới offline, dark mode, không request ngoài');
 for(const width of [320,390]){
  const m=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'light'}),mp=await m.newPage();
  await mp.goto(BASE);await mp.locator('#bottom-nav [data-nav=more]').click();await mp.locator('.more-links [data-nav=tuvi]').click();await mp.locator('#tuvi-form').waitFor();
  await mp.locator('#tuvi-name').fill('Lá số mẫu');await mp.locator('#tuvi-date').fill('1990-06-01');await mp.locator('#tuvi-sex').selectOption('male');await mp.locator('#tuvi-branch').selectOption('0');await mp.locator('#tuvi-form button[type=submit]').click();await mp.locator('.tv-screen-chart .tv-cell').first().waitFor();
  assert.equal(await mp.locator('.tv-screen-chart .tv-cell').count(),12);assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(process.env.PREVIEW_DIR&&width===390){await mp.locator('.tv-screen-chart').scrollIntoViewIfNeeded();await mp.screenshot({path:process.env.PREVIEW_DIR+'/tuvi-mobile.png'})}
  await mp.locator('.tv-screen-chart [data-tuvi-palace="7"]').click();assert.match(await mp.locator('#tuvi-detail h2').textContent(),/Mệnh/);await mp.locator('[data-tuvi-mode=list]').click();assert.equal(await mp.locator('.tv-screen-chart .tv-list-card').count(),12);assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await m.close();
 }
 console.log('PASS V2.0 mobile 320/390, lưới, danh sách, chọn cung và không tràn ngang');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
