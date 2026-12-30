// 지역 저장: 지도에서 고른 네모 안의 거리 지도, 동네 경계, 산 음영, 길안내 자료를 이 기기에 담는다. 쓰는 법은 README.md
// 담지 않는 것: 위성사진과 그림 거리 지도(OSM 타일). 제공하는 곳이 오프라인 저장을 허락하지 않았거나 조건이 없다.
window.MapOffline=(()=>{
const LIVE='mmap-live',SHELL='mmap-shell',AREA='mmap-area-',MAXN=3000,MAXB=45e6,MB=1048576,D2=Math.PI/180;   // OpenFreeMap 약관: 저장 한 번에 3,000장, 50MB, 동시에 4개까지
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const can=()=>'serviceWorker'in navigator&&'caches'in window&&window.isSecureContext;
const day=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(t)).replace(/\.\s*(?=\d+:)/,'일 ').replace(/\.\s*/,'월 ');
const mb=b=>b<MB/10?'0.1MB보다 작음':b<10*MB?(b/MB).toFixed(1)+'MB':Math.round(b/MB)+'MB';
const xy=(la,lo,z)=>{const n=2**z,c=v=>Math.max(0,Math.min(n-1,Math.floor(v)));return[c((lo+180)/360*n),c((1-Math.asinh(Math.tan(la*D2))/Math.PI)/2*n)]};
const cover=(b,z)=>{const[x0,y0]=xy(b[3],b[0],z),[x1,y1]=xy(b[1],b[2],z);return[x0,y0,x1,y1]};
const tilesIn=(b,z0,z1)=>{const o=[];for(let z=z0;z<=z1;z++){const[a,c,d,e]=cover(b,z),mx=(a+d)/2,my=(c+e)/2,q=[];for(let x=a;x<=d;x++)for(let y=c;y<=e;y++)q.push([z,x,y]);q.sort((p,r)=>Math.hypot(p[1]-mx,p[2]-my)-Math.hypot(r[1]-mx,r[2]-my));o.push(...q)}return o};
const count=(b,z0,z1)=>{let n=0;for(let z=z0;z<=z1;z++){const[a,c,d,e]=cover(b,z);n+=(d-a+1)*(e-c+1)}return n};
const cross=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const bbox=g=>{const b=[180,90,-180,-90],f=c=>{if(typeof c[0]==='number'){if(c[0]<b[0])b[0]=c[0];if(c[1]<b[1])b[1]=c[1];if(c[0]>b[2])b[2]=c[0];if(c[1]>b[3])b[3]=c[1]}else c.forEach(f)};f(g.coordinates);return b};
const FONTS=['Noto Sans Regular','Noto Sans Bold'],RANGES=['0-255','256-511','8192-8447','12288-12543','65280-65535']; // 한글은 기기의 글꼴로 그린다(street.js의 localIdeographFontFamily)
function core(C,root){
 const cc=C.countries[0],strip=u=>u.replace(/\/+$/,''),street=C.street&&strip(C.street),abs=p=>new URL(p,root).href;
 const keyOf=u=>{const m=street&&u.startsWith(street+'/')&&u.match(/\/planet\/[^/]+\/(\d+)\/(\d+)\/(\d+)\.pbf/);return m?`${root}__street/${m[1]}/${m[2]}/${m[3]}`:u.split('#')[0]};
 const get=async(u,sig)=>{for(let t=0;;t++)try{const a=new AbortController(),tm=setTimeout(()=>a.abort(),30000),on=()=>a.abort();sig?.addEventListener('abort',on);
   try{const r=await fetch(u,{signal:a.signal,cache:'reload'});if(!r.ok){const e=Error('HTTP '+r.status);e.code=r.status;throw e}return{type:r.headers.get('content-type')||'',body:await r.arrayBuffer()}}finally{clearTimeout(tm);sig?.removeEventListener('abort',on)}}
  catch(e){if(sig?.aborted)throw e;if(e.code===404||t>1)throw e;await new Promise(r=>setTimeout(r,700*(t+1)))}};
 const pack=x=>new Response(x.body,{headers:{'content-type':x.type,'x-mmap-saved':new Date().toISOString()}});
 const json=x=>JSON.parse(new TextDecoder().decode(x.body));
 const pool=async(list,n,fn)=>{let i=0,bad=null;await Promise.all(Array.from({length:n},async()=>{while(i<list.length&&!bad){const k=i++;try{await fn(list[k],k)}catch(e){bad??=e}}}));if(bad)throw bad};
 const meta=async k=>{const r=await(await caches.open(k)).match(root+'__area');return r?{key:k,...await r.json()}:null};
 const list=async()=>(await Promise.all((await caches.keys()).filter(k=>k.startsWith(AREA)).map(meta))).filter(Boolean).sort((a,b)=>b.at-a.at);
 const putMeta=(c,m)=>c.put(root+'__area',new Response(JSON.stringify(m)));
 // 화면을 여는 데 필요한 파일: 첫 주소의 index.html이 부르는 것과, 나중에 불러오는 것
 const EXTRA=['vendor/maplibre-gl.js','vendor/maplibre-gl.css','vendor/leaflet-maplibre-gl.js','versions.json'],
  DATA=['data/world.json',`data/units/${cc}/meta.json`,`data/units/${cc}/sido.geojson`,`data/units/${cc}/sgg.geojson`,'data/subway.json',`data/terrain-${cc}.json`,`data/roads-${cc}.json`,`data/roads2-${cc}.json`,'data/search/core.json'];
 const shell=async(sig,force)=>{const c=await caches.open(SHELL),idx=await get(root,sig),html=new TextDecoder().decode(idx.body),old=await c.match(root);
  if(old&&!force&&await old.text()===html)return 0;
  const files=[...html.matchAll(/(?:src|href)="((?!data:|https?:|#)[^"]+)"/g)].map(m=>m[1]).concat(EXTRA,DATA);const got=[];let n=0;
  await pool([...new Set(files)],6,async f=>{const u=abs(f),x=await get(u,sig);n+=x.body.byteLength;got.push([u,x])});
  for(const[u,x]of got)await c.put(u,pack(x));await c.put(root,pack(idx));   // 다 받은 뒤에 한꺼번에 바꾼다: 새 화면과 옛 파일이 섞이지 않게
  const keep=new Set([root,...got.map(g=>g[0])]);for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r);return n+idx.body.byteLength};
 // 날씨와 특이사항: 저장한 뒤로는 sw.js가 인터넷이 될 때마다 새 값으로 바꿔 둔다
 const feeds=async(sidos,sig)=>{const c=await caches.open(LIVE),w=C.weather&&`${strip(C.weather)}/v1/${cc}/`,miss=[];let n=0;const L=[];
  if(w)for(const f of['stations.json','units/sido.json','units/sgg.json','latest.json','forecast.json',...sidos.map(s=>`units/emd/${s}.json`)])L.push([w+f,'날씨']);
  if(C.events)L.push([`${strip(C.events)}/v1/${cc}/events.json`,'특이사항']);
  await pool(L,4,async([u,k])=>{try{const x=await get(u,sig);n+=x.body.byteLength;await c.put(u,pack(x))}catch(e){if(sig?.aborted)throw e;if(e.code!==404&&!miss.includes(k))miss.push(k)}});return{n,miss}};
 const sggs=async()=>json(await get(abs(`data/units/${cc}/sgg.geojson`))).features.map(f=>({c:String(f.properties.code),n:f.properties.name,b:bbox(f.geometry)}));
 const navList=(idx,b)=>{const o=[];idx.size.forEach((s,l)=>{const m=[.25,.13,.05][l]??.05;s/=1e5;for(let x=Math.floor((b[0]-m)/s);x<=Math.floor((b[2]+m)/s);x++)for(let y=Math.floor((b[1]-m)/s);y<=Math.floor((b[3]+m)/s);y++){const k=`${l}/${x}_${y}`;if(k in idx.tiles)o.push(`data/nav/${k}.bin`)}});return o};
 async function save(o,{signal,progress=()=>{},fresh=false}={}){
  const b=o.b,id=o.id||crypto.randomUUID().slice(0,8),c=await caches.open(AREA+id);let bytes=0,done=0;
  const G=(await sggs()).filter(u=>cross(u.b,b)),sidos=[...new Set(G.map(u=>u.c.slice(0,2)))];
  const own=G.map(u=>`data/units/${cc}/emd/${u.c}.geojson`);
  if(C.reliefPack!==true)for(const[z,x,y]of[...tilesIn([124.5,33,131.95,38.8],5,7),...tilesIn(b,8,C.reliefMax||10)])own.push(`data/relief/${z}/${x}/${y}.webp`);
  if(o.nav!==false){const i=await get(abs('data/nav/index.json'),signal);bytes+=i.body.byteLength;await c.put(abs('data/nav/index.json'),pack(i));own.push(...navList(json(i),b))}
  if(o.search)for(const k of['p','a'])for(let i=0;i<1024;i++)own.push(`data/search/${k}/${i}.json`);
  const vec=street&&o.street!==false?tilesIn(b,11,14):[],total=own.length+vec.length+12;
  if(vec.length+FONTS.length*RANGES.length>MAXN)throw Object.assign(Error('너무 넓음'),{code:'wide'});
  const M={id,name:o.name,b,at:Date.now(),done:false,nav:o.nav!==false,search:!!o.search,street:!!vec.length,bytes:0,n:0,part:false,miss:[]};await putMeta(c,M);
  const step=n=>{bytes+=n;done++;progress(Math.min(.99,done/total),bytes)};
  // 이미 저장한 조각은 다시 받지 않는다(겹치는 지역, 이어서 받기)
  const have=async k=>{if(fresh)return null;const r=await caches.match(k,{ignoreVary:true}),at=r&&Date.parse(r.headers.get('x-mmap-saved'));return at&&Date.now()-at<7*864e5?r:null};
  const one=async(u,opt)=>{const k=keyOf(u),h=await have(k);if(h){const a=await h.clone().arrayBuffer();await c.put(k,h);step(a.byteLength);return a.byteLength}
   try{const x=await get(u,signal);await c.put(k,pack(x));step(x.body.byteLength);return x.body.byteLength}catch(e){if(e.code===404&&opt){step(0);return 0}throw e}};
  try{
   bytes+=await shell(signal,fresh);const f=await feeds(sidos,signal);bytes+=f.n;M.miss=f.miss;progress(.02,bytes);
   await pool(own,6,p=>one(abs(p),true));
   if(vec.length){const tj=await get(street+'/planet',signal),T=json(tj);await c.put(street+'/planet',pack(tj));let sb=0;
    await pool(FONTS.flatMap(n=>RANGES.map(r=>`${street}/fonts/${encodeURIComponent(n)}/${r}.pbf`)),4,async u=>{const n=await one(u,true);sb+=n});
    const tpl=T.tiles[0];await pool(vec,4,async([z,x,y])=>{if(sb>=MAXB){M.part=true;done++;return}const n=await one(tpl.replace('{z}',z).replace('{x}',x).replace('{y}',y),true);sb+=n;M.n++})}
   M.done=true}catch(e){if(signal?.aborted&&!o.id){await caches.delete(AREA+id);throw e}M.err=e.name==='QuotaExceededError'?'full':'net';M.bytes=bytes;await putMeta(c,M).catch(()=>{});throw Object.assign(e,{area:id,kind:M.err})}
  M.bytes=bytes;M.at=Date.now();await putMeta(c,M);progress(1,bytes);return M}
 const remove=async id=>{await caches.delete(AREA+id);if(!(await list()).length){await caches.delete(SHELL);await caches.delete(LIVE);const r=await navigator.serviceWorker.getRegistration(root);await r?.unregister()}};
 const on=async()=>{await navigator.serviceWorker.register(root+'sw.js',{scope:root,updateViaCache:'none'});await navigator.serviceWorker.ready;for(let i=0;!navigator.serviceWorker.controller&&i<40;i++)await new Promise(r=>setTimeout(r,50))};
 const savedAt=async()=>{const c=await caches.has(LIVE)&&await caches.open(LIVE);if(!c)return{};const o={};for(const r of await c.keys()){const k=/events\.json/.test(r.url)?'ev':/units\/sgg\.json/.test(r.url)?'wx':0;if(k)o[k]=Date.parse((await c.match(r)).headers.get('x-mmap-saved'))}return o};
 return{save,remove,list,on,shell,savedAt,keyOf,sggs}}
// ── 화면 ──
function mount(o){
 if(!can())return null;
 const map=o.map,C=o.config||window.MAP_CONFIG,root=o.root||new URL(window.MAP_ROOT||'./',location.href.split(/[?#]/)[0]).href,K=core(C,root),host=o.host||map.getContainer().parentElement;
 const btn=document.createElement('button');btn.className='t';btn.id='save';btn.textContent='저장';btn.setAttribute('aria-label','지역을 저장해 인터넷 없이 보기');(o.bar||host).append(btn);
 const el=document.createElement('div');el.className='so';el.innerHTML='<div class="so-frame" hidden><i></i></div><section class="so-panel" hidden aria-live="polite"></section>';host.append(el);
 const note=document.createElement('div');note.className='so-note';note.hidden=true;note.setAttribute('role','status');host.append(note);
 const F=el.children[0],Pn=el.children[1],box=F.firstChild,$=s=>Pn.querySelector(s);let mode='',job=null,areas=[],G=null,opt={nav:true,search:false},ses=[];
 const glOK=(()=>{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))})();
 const show=h=>{Pn.hidden=false;Pn.innerHTML=`<button class="so-x" aria-label="닫기">×</button>${h}`;$('.so-x').onclick=close};
 const close=()=>{if(job&&mode==='busy'){mode='hid';Pn.hidden=true;F.hidden=true;document.body.classList.remove('so-on');o.onClose?.();return}mode='';Pn.hidden=true;F.hidden=true;document.body.classList.remove('so-on');o.onClose?.()};
 const open=async()=>{if(!mode||mode==='hid')o.onOpen?.();document.body.classList.add('so-on');if(job)return busy();areas=await K.list();areas.length?lists():pick()};
 // 저장할 네모는 화면 가운데에 고정하고 지도를 움직여 고른다
 const frame=()=>{const r=map.getContainer().getBoundingClientRect(),wide=innerWidth>=800,t=wide?40:22,l=wide?40:18,R=wide?innerWidth-430:r.width-18,B=wide?r.height-40:Pn.getBoundingClientRect().top-r.top-16;
  Object.assign(box.style,{left:l+'px',top:t+'px',width:Math.max(80,R-l)+'px',height:Math.max(80,B-t)+'px'});const a=map.containerPointToLatLng([l,B]),c=map.containerPointToLatLng([R,t]);return[a.lng,a.lat,c.lng,c.lat].map(v=>+v.toFixed(5))};
 const nameOf=b=>{const la=(b[1]+b[3])/2,lo=(b[0]+b[2])/2;return(o.nameAt?.(la,lo)||'고른 지역')};
 const km=b=>[(b[2]-b[0])*111.3*Math.cos((b[1]+b[3])/2*D2),(b[3]-b[1])*111.3].map(v=>v<10?v.toFixed(1):Math.round(v));
 const pick=()=>{mode='pick';F.hidden=false;
  show(`<h2>인터넷 없이 볼 지역 고르기</h2><p class="so-info"></p>
  <label class="so-c"><input type="checkbox" data-o="nav" ${opt.nav?'checked':''}><span>길안내 자료<small>저장한 지역 안의 길을 인터넷 없이 찾아요</small></span></label>
  <label class="so-c"><input type="checkbox" data-o="search" ${opt.search?'checked':''}><span>전국 가게와 주소 검색<small>약 32MB를 더 받아요. 한 번만 받으면 돼요</small></span></label>
  <button class="so-go">이 네모 저장하기</button>`);
  Pn.querySelectorAll('[data-o]').forEach(i=>i.onchange=()=>opt[i.dataset.o]=i.checked);$('.so-go').onclick=()=>start();size()};
 const size=()=>{if(mode!=='pick')return;const b=frame(),n=count(b,11,14),[w,h]=km(b),big=n>MAXN-10,go=$('.so-go');go.disabled=big;
  $('.so-info').textContent=big?`지금 네모는 ${w}×${h}km예요. 한 번에 저장하기엔 넓으니 조금 더 확대해 주세요.`:`지도를 움직여 네모 안에 넣어 주세요. ${nameOf(b)} 주변 ${w}×${h}km예요.${glOK?'':' 이 기기에서는 거리 지도를 저장할 수 없어 날씨와 길만 담아요.'}`;frame()};
 map.on('move',size);addEventListener('resize',size);
 const start=async(a,fresh)=>{const b=a?.b||frame(),name=a?.name||nameOf(b);F.hidden=true;job={ac:new AbortController(),p:0,n:0,name};busy();
  try{await K.on();navigator.storage?.persist?.().catch(()=>{});const m=await K.save({...(a||opt),b,name,id:a?.id,street:glOK},{signal:job.ac.signal,fresh,progress:(p,n)=>{if(job){job.p=p;job.n=n;paint()}}});job=null;areas=await K.list();watch();
   if(mode==='busy')lists(`${esc(m.name)}, 저장했어요.${m.part?' 한 번에 받을 수 있는 50MB를 채워서 바깥쪽 골목은 덜 자세해요. 나눠서 저장하면 모두 담겨요.':''}${m.miss.length?` ${m.miss.join(', ')} 자료는 지금 못 받았어요. 인터넷이 될 때 지도를 열면 저절로 담겨요.`:''}`);else say(`${m.name} 저장을 마쳤어요`,4000)}
  catch(e){const stop=job?.ac.signal.aborted;job=null;areas=await K.list();if(!stop)console.warn('지역 저장',e);watch();const t=stop?'저장을 멈췄어요.':e.kind==='full'?'이 기기에 남은 공간이 모자라요. 저장한 지역을 지우고 다시 해 주세요.':'인터넷이 끊겨 다 받지 못했어요. 연결되면 이어서 받을 수 있어요.';if(mode==='busy')areas.length?lists(t):(pick(),$('.so-info').textContent=t);else if(!stop)say(t,6000)}};
 const busy=()=>{mode='busy';F.hidden=true;show(`<h2>${esc(job.name)} 저장하는 중</h2><progress max="1" value="${job.p}"></progress><p class="so-info"></p><div class="so-b"><button data-s>그만 받기</button></div>`);$('[data-s]').onclick=()=>job?.ac.abort();paint()};
 const paint=()=>{if(mode!=='busy'||!job)return;$('progress').value=job.p;$('.so-info').textContent=`${Math.round(job.p*100)}% · ${mb(job.n)}. 끝날 때까지 이 화면을 켜 두세요.`};
 const lists=t=>{mode='list';F.hidden=true;show(`<h2>저장한 지역</h2>${t?`<p>${t}</p>`:''}${areas.map(a=>`<div class="so-a" data-id="${a.id}"><b>${esc(a.name)}</b><small>${km(a.b).join('×')}km · ${mb(a.bytes)} · ${a.done?day(a.at)+' 저장':'다 못 받았어요'}</small><div class="so-b"><button data-v>보기</button><button data-r>${a.done?'새로 받기':'이어서 받기'}</button><button data-d>지우기</button></div></div>`).join('')}
  <button class="so-go">다른 지역 저장하기</button><p class="so-sub">날씨와 특이사항은 인터넷이 될 때 마지막으로 받은 값이 남고, 그 시각이 함께 보여요. 위성사진은 저장되지 않아요. 오래 열지 않으면 휴대폰이 저장한 지도를 지울 수 있어요.</p>`);
  Pn.querySelectorAll('.so-a').forEach(d=>{const a=areas.find(x=>x.id===d.dataset.id);d.querySelector('[data-v]').onclick=()=>{close();map.fitBounds([[a.b[1],a.b[0]],[a.b[3],a.b[2]]])};d.querySelector('[data-r]').onclick=()=>start(a,a.done);
   const x=d.querySelector('[data-d]');x.onclick=async()=>{if(x.dataset.y){await K.remove(a.id);areas=await K.list();watch();lists(`${esc(a.name)}, 지웠어요.`)}else{x.dataset.y=1;x.textContent='정말 지우기';setTimeout(()=>{delete x.dataset.y;x.textContent='지우기'},4000)}}});
  $('.so-go').onclick=pick};
 btn.onclick=open;
 // ── 인터넷이 끊겼을 때 알림 ──
 let off=false,tm;const say=(t,ms)=>{note.textContent=t;note.hidden=false;clearTimeout(tm);if(ms)tm=setTimeout(()=>{note.hidden=true;state()},ms)};
 const state=async()=>{if(!areas.length||!off){if(!tm||note.hidden)note.hidden=true;else note.hidden=!off;return}
  const c=map.getCenter(),z=map.getZoom(),inn=areas.some(a=>c.lng>=a.b[0]&&c.lng<=a.b[2]&&c.lat>=a.b[1]&&c.lat<=a.b[3]),s=await K.savedAt(),t=s.wx||s.ev;if(!off)return;
  say(z>=12&&o.isSat?.()?'인터넷 없음 · 위성사진은 저장되지 않아요':z>=12&&!inn?'인터넷 없음 · 여기는 저장하지 않은 곳이에요':`인터넷 없음 · ${t?day(t)+'에 저장한 자료':'저장한 자료'}`)};
 let pt;const ping=()=>{clearTimeout(pt);if(!off)return;if(!document.hidden)fetch(root+'versions.json?'+Date.now(),{cache:'no-store'}).catch(()=>{});pt=setTimeout(ping,20000)};   // 다시 연결됐는지 가끔 물어본다. 되면 sw.js가 'up'을 알린다
 const set=v=>{if(off===v)return;off=v;document.body.classList.toggle('so-off',v);clearTimeout(tm);tm=0;state();clearTimeout(pt);if(v)pt=setTimeout(ping,3000);o.onNet?.(!v)};
 const watch=()=>{if(!areas.length)set(false)};
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.mmap)set(e.data.mmap==='down')});
 addEventListener('offline',()=>set(true));addEventListener('online',()=>{if(off)ping()});map.on('moveend',()=>off&&state());
 K.list().then(async a=>{areas=a;if(!a.length)return;await K.on().catch(()=>{});navigator.serviceWorker.controller?.postMessage('state');if(!navigator.onLine)set(true);else setTimeout(()=>K.shell().catch(()=>{}),8000)}); // 새 버전이 나오면 저장한 화면도 조용히 바꿔 둔다
 return{open,close,get isOpen(){return!!mode&&mode!=='hid'},core:K,get areas(){return areas},get off(){return off},_:{start,frame,pick}}}
return{mount,core,can}})();
