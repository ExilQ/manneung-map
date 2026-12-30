// 만능지도 오프라인: 사용자가 지역을 저장했을 때만 등록된다(offline.js). 인터넷이 되면 늘 인터넷 것을 먼저 쓴다.
// 인터넷이 없거나 너무 느릴 때만 저장해 둔 것을 꺼내고, 그때는 x-mmap-saved 머리말에 저장한 시각을 적는다.
self.window=self;importScripts('config.js');
const C=self.MAP_CONFIG,ROOT=new URL('./',self.location).href,LIVE='mmap-live',DAY=864e5;
const base=u=>u?u.replace(/\/+$/,'')+'/':null,STREET=base(C.street),FEEDS=[C.weather,C.events].filter(Boolean).map(base);
// 거리 타일 주소에는 자료 날짜가 들어 있어 날마다 바뀐다. 저장할 때와 꺼낼 때 같은 이름을 쓴다(offline.js의 keyOf와 같아야 한다)
const keyOf=u=>{const m=STREET&&u.startsWith(STREET)&&u.match(/\/planet\/[^/]+\/(\d+)\/(\d+)\/(\d+)\.pbf/);return m?`${ROOT}__street/${m[1]}/${m[2]}/${m[3]}`:u.split('#')[0]};
// 저장하지 않은 길 조각 대신 주는 빈 조각(길 0개). 저장한 지역 안에서는 인터넷 없이도 길찾기가 이어진다
const NOROAD=Uint8Array.from(atob('H4sIAAAAAAACA03QOw6DMBBFUdjK1C6o2YrlAmMTEYwjYYgCUZaXfaWJ5ro7Gj3N79s2zVuK9FbEGRmlt1byLKYznTNWchoqP/AFJ5jhpvQLJOvJ+l05ByWDvWpU0WitSDJRTVTzqtwI7BXJhqK8c0xh13Aw4oTcdav4gmQvAvwzUowMizwmPuG/rfv8AHCFXOjJAQAA'),c=>c.charCodeAt(0));
const down=new Map(),hostOf=u=>new URL(u).host,isDown=u=>down.get(hostOf(u))>Date.now();let said='';   // 끊긴 곳은 15초 동안 다시 묻지 않는다(호스트마다 따로)
const tell=async s=>{if(s===said)return;said=s;for(const c of await self.clients.matchAll())c.postMessage({mmap:s})};
const lost=u=>{down.set(hostOf(u),Date.now()+15e3);if(u.startsWith(ROOT)||!self.navigator.onLine)tell('down')},back=u=>{down.delete(hostOf(u));if(u.startsWith(ROOT)){down.clear();tell('up')}};
const wait=ms=>new Promise(r=>setTimeout(r,ms,0)),find=k=>caches.match(k,{ignoreVary:true});
const stamp=async r=>new Response(await r.arrayBuffer(),{headers:{'content-type':r.headers.get('content-type')||'','x-mmap-saved':new Date().toISOString()}});
async function net(req,kind,ev){const r=await fetch(req);
 if(kind==='feed'&&r.ok&&await caches.has(LIVE)){const c=r.clone();ev.waitUntil(stamp(c).then(async x=>(await caches.open(LIVE)).put(keyOf(req.url),x)).catch(()=>{}))}
 return r}
async function answer(req,kind,ev){const url=req.url,hit=await find(kind==='page'?ROOT:keyOf(url));
 const saved=()=>kind==='page'?page(url,hit):hit,age=hit&&Date.now()-Date.parse(hit.headers.get('x-mmap-saved'));
 if(hit){if(/[?&]v=[0-9a-f]{8}$/.test(url)&&kind==='own')return hit;      // 내용으로 만든 번호가 붙은 파일은 바뀌지 않는다
  if(kind==='tile'&&age<30*DAY)return hit;                               // 저장한 거리 지도는 30일까지 다시 받지 않는다
  if(isDown(url)&&(kind!=='page'||!self.navigator.onLine))return saved()}
 let quit=false;const go=net(req,kind,ev).catch(e=>{if(req.signal?.aborted||e.name==='AbortError')quit=true;throw e});
 if(!hit){try{const r=await go;back(url);return r}catch(e){if(quit)throw e;lost(url);
   if(kind==='tile')return new Response(null,{status:404});              // 지도가 바깥 단계의 그림을 늘려 보여 준다
   if(kind==='font')return new Response(new Uint8Array(0),{headers:{'content-type':'application/x-protobuf'}});
   if(/\/data\/nav\/\d\/.*\.bin/.test(url)&&await find(ROOT+'data/nav/index.json'))return new Response(NOROAD);
   throw e}}
 const r=await Promise.race([go.catch(()=>null),wait(kind==='feed'?6e3:4e3)]);
 if(r&&(r.ok||r.type==='opaqueredirect')){back(url);return r}
 if(!r&&!quit)lost(url);return saved()}
// 예전 버전 주소(/v1.0/)는 저장하지 않으므로 첫 주소로 보낸다
const page=(url,hit)=>url.split(/[?#]/)[0]===ROOT||url.split(/[?#]/)[0]===ROOT+'index.html'?hit:Response.redirect(ROOT);
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='state'){said='';tell(isDown(ROOT)?'down':'up')}});
self.addEventListener('fetch',e=>{const r=e.request,u=r.url;if(r.method!=='GET'||r.headers.has('range')||r.cache==='reload'&&r.mode!=='navigate')return;   // reload는 저장 기능이 새로 받는 중이라는 뜻
 const kind=r.mode==='navigate'?(u.startsWith(ROOT)?'page':0):STREET&&u.startsWith(STREET)?(/\.pbf/.test(u)?(/\/fonts\//.test(u)?'font':'tile'):'own'):FEEDS.some(f=>u.startsWith(f))?'feed':u.startsWith(ROOT)&&!/vworld-key/.test(u)?'own':0;
 if(kind)e.respondWith(answer(r,kind,e))});
