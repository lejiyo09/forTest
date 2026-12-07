/* 시험지 허브 서비스워커 */
var CACHE = "hub-v1";
var ASSETS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function(e){ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); })); });
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ if(k!==CACHE) return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET"){ return; }
  var url = new URL(req.url);
  if(url.origin !== location.origin){ return; }  /* 영상·검색 등 외부 요청은 그냥 네트워크 */
  if(req.mode === "navigate"){
    e.respondWith(caches.match("index.html").then(function(r){ return r || fetch(req); }));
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
