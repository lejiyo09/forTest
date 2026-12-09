/* 시험지 허브 서비스워커 v1.2.4 */
var CACHE = "hub-1.2.4";
var ASSETS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function(e){ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); })); });
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ if(k!==CACHE) return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("message", function(e){ if(e.data === "skipWaiting") self.skipWaiting(); });
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET"){ return; }
  var url = new URL(req.url);
  if(url.origin !== location.origin){ return; }  /* 영상·검색 등 외부 요청은 그냥 네트워크 */
  if(req.mode === "navigate"){
    /* 온라인이면 항상 최신 index.html, 오프라인이면 캐시 */
    e.respondWith(fetch(req).then(function(resp){
      var copy = resp.clone(); caches.open(CACHE).then(function(c){ try{ c.put("index.html", copy); }catch(e){} });
      return resp;
    }).catch(function(){ return caches.match("index.html").then(function(r){ return r || caches.match("./"); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(r){
    return r || fetch(req).then(function(resp){
      var copy = resp.clone();
      caches.open(CACHE).then(function(c){ try{ c.put(req, copy); }catch(e){} });
      return resp;
    }).catch(function(){ return r; });
  }));
});
