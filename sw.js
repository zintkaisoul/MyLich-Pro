// Bump VERSION for every release. Cache names scoped to this PWA (not MyPDF).
const VERSION='2.0.4';
const PREFIX='mylich-pro-'+encodeURIComponent(self.registration.scope)+'-';
const CACHE=PREFIX+VERSION;
const ASSETS=['./','./index.html','./manifest.webmanifest','./css/style.css','./css/interface.css','./assets/daily-notes.webp','./assets/calendar-scenes.webp','./assets/calendar-festivals.webp','./assets/calendar-traditions.webp','./js/daily-note.js','./js/app.js','./js/lunar-engine.js','./js/departure.js','./js/holidays.js','./js/good-days.js','./js/good-days-view.js','./js/personal-events.js','./js/personal-storage.js','./js/personal-view.js','./js/birth-profile.js','./js/profile-store.js','./js/profile-view.js','./js/tuvi-engine.js','./js/tuvi-view.js','./libs/lasotuvi/star-data.js','./libs/lasotuvi/LICENSE','./libs/vnlunar/index.js','./libs/vnlunar/core.js','./libs/vnlunar/constants.js','./libs/vnlunar/calendar.js','./libs/vnlunar/almanac.js','./libs/vnlunar/astrology.js','./libs/vnlunar/direction.js','./libs/vnlunar/types.js','./libs/vnlunar/LICENSE','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'];
async function prepareCache(){const c=await caches.open(CACHE);const missing=[];for(const path of ASSETS)if(!await c.match(path))missing.push(path);if(missing.length)await c.addAll(missing.map(path=>new Request(path,{cache:"reload"})));}
self.addEventListener('install',event=>{event.waitUntil(prepareCache().then(()=>self.skipWaiting()))});
self.addEventListener('message',event=>{if(event.data==='PREPARE_OFFLINE'&&event.ports[0])event.waitUntil(prepareCache().then(()=>event.ports[0].postMessage(true)).catch(()=>event.ports[0].postMessage(false)))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 const allowed=ASSETS.some(path=>new URL(path,self.registration.scope).href===url.href);
 if(event.request.mode==='navigate'&&(url.pathname===new URL('./',self.registration.scope).pathname||url.pathname===new URL('./index.html',self.registration.scope).pathname)){event.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(event.request)));return;}
 if(allowed)event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(r=>r||fetch(event.request)));
});
