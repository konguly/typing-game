// 英打驅怪屋 service worker：HTML/JS/CSS/JSON 先抓網路，圖片先用快取
var CACHE='tg-v2';
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var req=e.request; if(req.method!=='GET') return;
  var url=new URL(req.url); if(url.origin!==location.origin) return;
  if(/version\.txt$/.test(url.pathname)) return;
  var isAsset=/\.(png|ico|svg|jpg|webp|mp3|m4a|wav)$/.test(url.pathname);
  if(isAsset){
    e.respondWith(caches.open(CACHE).then(function(c){return c.match(req).then(function(hit){return hit||fetch(req).then(function(r){if(r.ok)c.put(req,r.clone());return r;});});}));
  }else{
    e.respondWith(fetch(req).then(function(r){if(r.ok){var cl=r.clone();caches.open(CACHE).then(function(c){c.put(req,cl);});}return r;}).catch(function(){return caches.match(req);}));
  }
});
