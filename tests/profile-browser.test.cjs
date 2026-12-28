const {chromium}=require('playwright');const assert=require('node:assert/strict'),fs=require('node:fs');
const BASE=process.env.BASE_URL||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'light',acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(new URL(BASE).origin+'/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await p.goto(BASE);await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
 await p.locator('#side-nav [data-nav=profile]').click();await p.locator('#birth-form').waitFor();
 await p.locator('#birth-name').fill('Biết tuốt <img src=x onerror=alert(1)>');await p.locator('#birth-solar').fill('2024-02-09');await p.locator('#birth-time-mode').selectOption('exact');await p.locator('#birth-time').fill('23:30');
 await p.locator('#birth-form button[value=preview]').click();
 assert.match(await p.locator('.birth-hero').textContent(),/Quý Mão/);assert.equal(await p.locator('.birth-palace').count(),2);assert.equal(await p.locator('.birth-hero img').count(),0);assert.match(await p.locator('.birth-card').first().textContent(),/23:30/);
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('mylich-birth-profile'))),false);
 await p.locator('#birth-calendar').selectOption('lunar');assert.equal(await p.locator('#birth-l-year').inputValue(),'2023');await p.locator('#birth-calendar').selectOption('solar');assert.equal(await p.locator('#birth-solar').inputValue(),'2024-02-09');
 await p.locator('#birth-name').fill('Hồ sơ Biết tuốt');await p.locator('#birth-sex').selectOption('male');await p.locator('#birth-form button[value=save]').click();await p.locator('.birth-saved-row').waitFor();
 assert.equal(await p.locator('.birth-palace').count(),1);assert.match(await p.locator('.birth-hero').textContent(),/Hồ sơ Biết tuốt/);
 if(process.env.PREVIEW_DIR)await p.screenshot({path:process.env.PREVIEW_DIR+'/birth-desktop.png'});
 await p.locator('[data-action=profile-good]').click();await p.locator('#good-birth').waitFor();assert.equal(await p.locator('#good-birth').inputValue(),'2023');assert.match(await p.locator('.good-results-head').textContent(),/Quý Mão/);
 await p.locator('#side-nav [data-nav=profile]').click();await p.locator('[data-birth-new]').click();await p.locator('#birth-name').fill('Hồ sơ tháng nhuận');await p.locator('#birth-calendar').selectOption('lunar');await p.locator('#birth-l-day').fill('1');await p.locator('#birth-l-month').fill('2');await p.locator('#birth-l-year').fill('2024');await p.locator('#birth-leap').check();await p.locator('#birth-form button[value=preview]').click();assert.match(await p.locator('#birth-error').textContent(),/Ngày sinh không tồn tại/);
 await p.locator('#birth-l-year').fill('2023');await p.locator('#birth-time-mode').selectOption('branch');await p.locator('#birth-branch').selectOption('1');await p.locator('#birth-form button[value=save]').click();assert.equal(await p.locator('.birth-saved-row').count(),2);assert.match(await p.locator('.birth-hero').textContent(),/22\/03\/2023/);assert.match(await p.locator('.birth-card').first().textContent(),/01:00 – 03:00/);
 console.log('PASS V1.3 preview không lưu, sát Tết, tháng nhuận, đổi âm-dương, giờ sinh, cung phi, liên kết ngày tốt, tên an toàn');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('[data-birth-export]').click()]);assert.match(dl.suggestedFilename(),/^MyLich_BanMenh_.*\.json$/);const backup=fs.readFileSync(await dl.path(),'utf8');assert.equal(JSON.parse(backup).profiles.length,2);
 await p.locator('[data-birth-open]').first().click();await p.locator('#birth-name').fill('Đã sửa tên');await p.locator('#birth-form button[value=save]').click();assert.match(await p.locator('.birth-saved-list').textContent(),/Đã sửa tên/);
 await p.locator('#birth-import').setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{"format":"MyLich-Personal-1","events":[]}')});await p.waitForFunction(()=>document.querySelector('#birth-backup-status').textContent.includes('Không đúng'));assert.equal(await p.locator('.birth-saved-row').count(),2);
 await p.locator('#birth-import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});await p.locator('#birth-import-preview').waitFor({state:'visible'});assert.match(await p.locator('#birth-import-preview').textContent(),/2 mã trùng/);await p.locator('[data-birth-restore]').click();assert.match(await p.locator('.birth-saved-list').textContent(),/Đã sửa tên/);
 await p.locator('#birth-import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});await p.locator('#birth-import-preview').waitFor({state:'visible'});await p.locator('#birth-restore-mode').selectOption('replace');p.once('dialog',d=>d.accept());await p.locator('[data-birth-restore]').click();assert.match(await p.locator('.birth-saved-list').textContent(),/Hồ sơ Biết tuốt/);
 p.once('dialog',d=>d.dismiss());await p.locator('[data-birth-delete]').first().click();assert.equal(await p.locator('.birth-saved-row').count(),2);p.once('dialog',d=>d.accept());await p.locator('[data-birth-delete]').first().click();assert.equal(await p.locator('.birth-saved-row').count(),1);
 console.log('PASS V1.3 tải JSON, nhập sai định dạng, merge/replace, sửa/xóa và hủy xóa');
 await p.locator('#theme-toggle').click();await ctx.setOffline(true);await p.reload();await p.locator('.birth-saved-row').waitFor();assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
 await p.locator('[data-birth-new]').click();await p.locator('#birth-name').fill('Offline 1990');await p.locator('#birth-solar').fill('1990-06-01');await p.locator('#birth-sex').selectOption('female');await p.locator('#birth-form button[value=save]').click();assert.match(await p.locator('.birth-palace').textContent(),/Cấn/);await p.reload();await p.locator('.birth-saved-row').filter({hasText:'Offline 1990'}).waitFor();await p.locator('.birth-saved-row').filter({hasText:'Offline 1990'}).locator('[data-birth-open]').click();
 if(process.env.PREVIEW_DIR)await p.screenshot({path:process.env.PREVIEW_DIR+'/birth-dark.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await ctx.close();console.log('PASS V1.3 offline lưu và reload, dark mode, không request ngoài và không lỗi JS');
 for(const width of [320,390]){
  const mobile=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'light'}),mp=await mobile.newPage();await mp.goto(BASE);
  await mp.locator('#bottom-nav [data-nav=more]').click();await mp.locator('.more-links [data-nav=profile]').click();await mp.locator('#birth-form').waitFor();assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await mp.locator('#birth-name').fill('Hồ sơ mẫu');await mp.locator('#birth-solar').fill('2000-02-29');await mp.locator('#birth-form button[value=save]').click();assert.match(await mp.locator('.birth-hero').textContent(),/Canh Thìn/);await mp.locator('[data-birth-new]').click();const savedId=await mp.locator('[data-birth-open]').first().getAttribute('data-birth-open');await mp.locator('#birth-pick-saved').selectOption(savedId);assert.equal(await mp.locator('#birth-name').inputValue(),'Hồ sơ mẫu');assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(process.env.PREVIEW_DIR&&width===390){await mp.screenshot({path:process.env.PREVIEW_DIR+'/birth-mobile-form.png'});await mp.locator('.birth-hero').scrollIntoViewIfNeeded();await mp.screenshot({path:process.env.PREVIEW_DIR+'/birth-mobile-result.png'});}
  await mobile.close();
 }
 console.log('PASS V1.3 mobile 320/390, menu Thêm, lưu và render hồ sơ không tràn ngang');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
