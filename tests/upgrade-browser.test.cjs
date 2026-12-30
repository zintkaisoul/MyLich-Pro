const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const oldVersion=process.env.V203_PATH?'2.0.3':process.env.V202_PATH?'2.0.2':process.env.V201_PATH?'2.0.1':process.env.V20_PATH?'2.0.0':'1.3.0', oldPath=process.env.V203_PATH||process.env.V202_PATH||process.env.V201_PATH||process.env.V20_PATH||process.env.V13_PATH;
if(!oldPath){console.error('Đặt V203_PATH (ưu tiên), V202_PATH, V201_PATH, V20_PATH hoặc V13_PATH tới thư mục mã nguồn cũ đã giải nén (chứa index.html).');process.exit(2)}
const baseline=path.resolve(oldPath),next=path.resolve(__dirname,'..');let root=baseline;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/MyLich\//,'');
 const file=path.resolve(root,rel||'index.html');
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain','Cache-Control':'no-cache'});fs.createReadStream(file).pipe(res)
});
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({colorScheme:'light'}),p=await ctx.newPage();
 try{
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/MyLich/');
 await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent==='Offline sẵn sàng');
 assert.ok((await p.locator('.side-bottom').textContent()).includes('V'+oldVersion.slice(0,3)));
 assert.ok((await p.evaluate(()=>caches.keys())).some(k=>k.endsWith(oldVersion)));
 await p.evaluate(async()=>{await caches.open('mypdf-unrelated-v2');localStorage.setItem('mypdf-unrelated-test','keep');localStorage.setItem('mylich-theme','dark')});
 await p.locator('#side-nav [data-nav=personal]').click();await p.locator('.personal-summary [data-personal-new]').click();await p.locator('#event-title').fill('Ngày giỗ trước nâng cấp');await p.locator('#event-type').selectOption('memorial');await p.locator('#personal-form button[type=submit]').click();await p.locator('#personal-dialog').waitFor({state:'hidden'});await p.locator('.personal-card').filter({hasText:'Ngày giỗ trước nâng cấp'}).waitFor();
 await p.locator('#side-nav [data-nav=profile]').click();await p.locator('#birth-name').fill('Hồ sơ trước nâng cấp');await p.locator('#birth-solar').fill('1990-06-01');await p.locator('#birth-sex').selectOption('male');await p.locator('#birth-time-mode').selectOption('branch');await p.locator('#birth-branch').selectOption('0');await p.locator('#birth-form button[value=save]').click();await p.locator('.birth-saved-row').waitFor();
 if(oldVersion==='2.0.2'){await p.locator('#side-nav [data-nav=settings]').click();await p.locator('#daily-note-toggle').uncheck()}
 if(oldVersion==='2.0.3'){
  await p.locator('#side-nav [data-nav=settings]').click();
  await p.locator('#daily-note-toggle').uncheck();
  await p.locator('#hero-art-toggle').uncheck();
 }
 const savedBefore=await p.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.startsWith('mylich-birth-profile')||k.startsWith('mylich-personal')).sort());
 root=next;
 await p.evaluate(async()=>{window.__updated=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{window.__updated=true},{once:true});const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await p.waitForFunction(()=>window.__updated===true);
 await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return r.active?.state==='activated'});
 await p.reload();await p.locator('#side-nav [data-nav=tuvi]').waitFor();assert.match(await p.locator('.side-bottom').textContent(),/V2\.0\.4/);
 await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
 const final=await p.evaluate(()=>caches.keys());
 assert.ok(final.includes('mypdf-unrelated-v2'));assert.ok(final.some(k=>k.endsWith('2.0.4')));assert.ok(!final.some(k=>k.endsWith(oldVersion)));
 await ctx.setOffline(true);await p.locator('#side-nav [data-nav=good]').click();await p.locator('#good-form').waitFor();
 await p.locator('#good-start').fill('2026-12-28');await p.locator('#good-end').fill('2027-01-26');await p.locator('.good-submit').click();
 assert.equal(await p.locator('[data-good-filter=preferred] strong').textContent(),'4');
 assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
 assert.equal(await p.evaluate(()=>localStorage.getItem('mypdf-unrelated-test')),'keep');
 await p.locator('#side-nav [data-nav=personal]').click();await p.locator('.personal-card').filter({hasText:'Ngày giỗ trước nâng cấp'}).waitFor();
 await p.locator('#side-nav [data-nav=profile]').click();await p.locator('.birth-saved-row').filter({hasText:'Hồ sơ trước nâng cấp'}).waitFor();
 await p.locator('#side-nav [data-nav=tuvi]').click();const saved=await p.locator('#tuvi-profile option').nth(1).getAttribute('value');await p.locator('#tuvi-profile').selectOption(saved);await p.locator('#tuvi-form button[type=submit]').click();assert.equal(await p.locator('.tv-screen-chart .tv-cell').count(),12);assert.match(await p.locator('.tv-overview').textContent(),/Mộc tam cục/);assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.startsWith('mylich-birth-profile')||k.startsWith('mylich-personal')).sort()),savedBefore);assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()),'#83c9a8');

 await p.locator('#side-nav [data-nav=day]').click();
 await p.locator('.day-hero').waitFor();
 if(['2.0.2','2.0.3'].includes(oldVersion)){
  assert.equal(await p.locator('.daily-note').count(),0);
  assert.equal(await p.locator('.hero-art').count(),oldVersion==='2.0.3'?0:1);
  await p.locator('#side-nav [data-nav=settings]').click();
  assert.equal(await p.locator('#daily-note-toggle').isChecked(),false);
  await p.locator('#daily-note-toggle').check();
  if(oldVersion==='2.0.3'){
   assert.equal(await p.locator('#hero-art-toggle').isChecked(),false);
   await p.locator('#hero-art-toggle').check();
  }
  await p.locator('#side-nav [data-nav=day]').click();
 }
 await p.locator('.daily-note').waitFor();
 await p.locator('.hero-controls [data-action=pick-date]').click();
 await p.locator('#jump-date').fill('2026-12-25');
 await p.locator('#date-form button[type=submit]').click();
 assert.equal(await p.locator('.hero-art').getAttribute('data-sheet'),'traditions');
 assert.ok(await p.evaluate(async()=>{const img=new Image;img.src=new URL('assets/calendar-traditions.webp',location.href);await img.decode();return img.naturalWidth===1050}));
 assert.equal(await p.locator('.daily-note-next').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS '+oldVersion+' → 2.0.4 service worker, dữ liệu và thiết lập cũ, lá số và tranh theo ngày lễ offline');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
