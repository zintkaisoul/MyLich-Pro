const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
if(!process.env.V11_PATH){console.error('Đặt V11_PATH tới thư mục mã nguồn V1.1 đã giải nén (chứa index.html).');process.exit(2)}
const baseline=path.resolve(process.env.V11_PATH),next=path.resolve(__dirname,'..');let root=baseline;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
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
 assert.match(await p.locator('.side-bottom').textContent(),/V1\.1/);
 assert.ok((await p.evaluate(()=>caches.keys())).some(k=>k.endsWith('1.1.0')));
 await p.evaluate(async()=>{await caches.open('mypdf-unrelated-v2');localStorage.setItem('mypdf-unrelated-test','keep');localStorage.setItem('mylich-theme','dark')});
 root=next;
 await p.evaluate(async()=>{window.__updated=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{window.__updated=true},{once:true});const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await p.waitForFunction(()=>window.__updated===true);
 await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return r.active?.state==='activated'});
 await p.reload();await p.locator('#side-nav [data-nav=good]').waitFor();assert.match(await p.locator('.side-bottom').textContent(),/V1\.2/);
 await p.waitForFunction(()=>document.querySelector('#offline-status').textContent==='Offline sẵn sàng');
 const final=await p.evaluate(()=>caches.keys());
 assert.ok(final.includes('mypdf-unrelated-v2'));assert.ok(final.some(k=>k.endsWith('1.2.0')));assert.ok(!final.some(k=>k.endsWith('1.1.0')));
 await ctx.setOffline(true);await p.locator('#side-nav [data-nav=good]').click();await p.locator('#good-form').waitFor();
 await p.locator('#good-start').fill('2026-12-28');await p.locator('#good-end').fill('2027-01-26');await p.locator('.good-submit').click();
 assert.equal(await p.locator('[data-good-filter=preferred] strong').textContent(),'4');
 assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
 assert.equal(await p.evaluate(()=>localStorage.getItem('mypdf-unrelated-test')),'keep');
 await p.locator('#side-nav [data-nav=personal]').click();await p.locator('.personal-summary [data-personal-new]').click();
 await p.locator('#event-title').fill('Sự kiện sau nâng cấp');await p.locator('#personal-form button[type=submit]').click();await p.locator('#personal-dialog').waitFor({state:'hidden'});await p.reload();await p.locator('.personal-card').filter({hasText:'Sự kiện sau nâng cấp'}).waitFor();
 assert.deepEqual(errors,[]);console.log('PASS V1.1 → V1.2 service worker, cache và storage khác giữ nguyên, theme cũ, tra cứu và lưu sự kiện offline');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
