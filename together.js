// 친구와 위치 나누기: 초대 링크를 받은 사람끼리만 서로의 위치를 본다. 쓰는 법은 README.md
// 초대의 비밀은 주소의 # 뒤에만 있어 서버로 가지 않는다. 위치와 이름은 이 기기에서 잠근 뒤(AES-GCM) 보낸다.
window.MapTogether=(()=>{
const HASH=/^#t=([\w-]{22})$/;
// 지도(app.js)가 # 뒤를 보는 자리로 바꾸기 전에 초대를 꺼내고 주소에서 지운다
const grab=()=>{const m=location.hash.match(HASH);if(!m)return null;history.replaceState(null,'',location.pathname+location.search);return m[1]};
let invite=grab();
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rnd=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const E=new TextEncoder,Dc=new TextDecoder,SIZE=256;
async function keys(secret){const k=await crypto.subtle.importKey('raw',un(secret),'HKDF',false,['deriveBits','deriveKey']),p=i=>({name:'HKDF',hash:'SHA-256',salt:E.encode('manneung-map together v1'),info:E.encode(i)});
 return{room:b64(await crypto.subtle.deriveBits(p('room'),k,128)),key:await crypto.subtle.deriveKey(p('enc'),k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
// 늘 같은 길이로 채워 보내므로 길이로 내용을 짐작할 수 없다
const lock=async(K,id,o)=>{const t=E.encode(JSON.stringify(o));if(t.length>SIZE)throw Error('너무 긴 내용');const a=new Uint8Array(SIZE).fill(32);a.set(t);const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:E.encode(K.room+id)},K.key,a)),o2=new Uint8Array(12+c.length);o2.set(iv);o2.set(c,12);return b64(o2)};
const open_=async(K,id,d)=>{const a=un(d);return JSON.parse(Dc.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12),additionalData:E.encode(K.room+id)},K.key,a.subarray(12))))};
const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b?v:null;
const dist=(a,b)=>{const R=Math.PI/180,k=Math.cos((a.la+b.la)/2*R);return Math.hypot((a.la-b.la)*111195,(a.lo-b.lo)*111195*k)};
const KEEP=10*6e4;                                    // 연결이 끊긴 사람의 마지막 위치는 10분 뒤 지운다
// ── 연결 ── 화면과 떨어져 있어 시험할 때도 그대로 쓴다
function session({relay,S,on,WS=window.WebSocket}){       // S:{secret,id,rt,name,ht?,hours?,key?,end}
 let K,ws,dead=false,tries=0,seq=Date.now(),tm,pt,chain=Promise.resolve(),mine={s:'off'},byeMsg='';const P=new Map(),st={on:false,lock:false,host:null,end:S.end||0};
 const say=o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))};
 const push=()=>chain=chain.then(async()=>{if(dead||!st.on)return;say({k:'m',d:await lock(K,S.id,{q:++seq,t:Date.now(),n:S.name,...mine})})}).catch(()=>{});
 const stop=why=>{if(dead)return;dead=true;clearTimeout(tm);clearInterval(pt);P.clear();st.on=false;on('end',why)};
 const conn=()=>{if(dead)return;ws=new WS(`${relay.replace(/\/+$/,'')}/r/${K.room}`);const w=ws;let ok=false;
  w.onopen=()=>{const a={id:S.id,rt:S.rt};say(S.ht?{k:'open',...a,ht:S.ht,key:S.key,hours:S.hours,...(S.end?{end:S.end}:{})}:{k:'join',...a})};
  w.onmessage=e=>{if(w!==ws||dead||e.data==='p')return;let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.k==='ok'){ok=true;tries=0;Object.assign(st,{on:true,lock:m.lock,host:m.host,end:m.end});S.end=m.end;for(const id of m.ids)if(!P.has(id))P.set(id,{id,on:true});for(const p of P.values())if(!m.ids.includes(p.id))gone(p);push();on('ok')}
   else if(m.k==='in'){const p=P.get(m.id)||{id:m.id};p.on=true;delete p.lost;P.set(m.id,p);setTimeout(push,Math.random()*700);on('in',p)}
   else if(m.k==='out'){const p=P.get(m.id);if(!p)return;if(m.bye){P.delete(m.id);on('bye',p)}else{gone(p);on('change')}}
   else if(m.k==='lock'){st.lock=m.v;on('change')}
   else if(m.k==='end')stop(m.why);
   else if(m.k==='no'){if(m.why==='none'&&S.end>Date.now()&&!S.ht){retry();return}stop(m.why)}
   else if(m.k==='m')open_(K,m.id,m.d).then(o=>take(m.id,o)).catch(()=>{})};
  w.onclose=()=>{if(w!==ws||dead)return;st.on=false;on('change');retry()};w.onerror=()=>{}};
 const retry=()=>{clearTimeout(tm);if(dead)return;if(S.end&&S.end<Date.now())return stop('time');tm=setTimeout(conn,Math.min(20000,800*2**tries++)+Math.random()*500);if(tries>3&&!S.end)stop('net')};
 const gone=p=>{p.on=false;p.lost=Date.now()};
 // 받은 내용은 모두 의심하고 고른다. 순서가 지난 것(다시 튼 것)은 버린다
 const take=(id,o)=>{const p=P.get(id);if(!p||!(o.q>(p.q||0))||Math.abs(o.t-Date.now())>12*36e5)return;p.q=o.q;p.n=String(o.n||'').slice(0,12)||'이름 없음';p.s=['on','away','off','bye'].includes(o.s)?o.s:'off';const la=num(o.la,-90,90),lo=num(o.lo,-180,180);
  if(p.s==='off'||p.s==='bye'||la==null||lo==null)p.at=null;else p.at={la,lo,a:num(o.a,0,1e5)||0,t:num(o.p,0,Date.now()+6e4)||Date.now(),z:!!o.z};if(p.s==='bye'){P.delete(id);on('bye',p);return}on('change')};
 (async()=>{try{K=await keys(S.secret);byeMsg=await lock(K,S.id,{q:9e15,t:Date.now(),n:S.name,s:'bye'});conn();pt=setInterval(()=>{if(ws?.readyState===1)ws.send('p');for(const p of P.values())if(p.at&&Date.now()-p.at.t>KEEP){p.at=null}for(const p of P.values())if(!p.on&&Date.now()-p.lost>KEEP)P.delete(p.id);if(st.end&&st.end<Date.now()-5000)stop('time');on('change')},20000)}catch(e){console.warn(e);stop('net')}})();
 return{st,people:P,S,set(m){mine=m;push()},get mine(){return mine},cmd:say,wake(){if(!dead&&ws?.readyState!==1&&ws?.readyState!==0){tries=0;clearTimeout(tm);conn()}},
  bye(){if(dead)return;if(ws?.readyState===1){ws.send(JSON.stringify({k:'m',d:byeMsg}));ws.send('{"k":"bye"}')}stop('me')},
  drop(){ws?.close()}}}
// ── 화면 ──
const COL=['#ff7a59','#3ec6a8','#ffcf4a','#7aa7ff','#ff86c8','#a4e05a','#c79bff','#5fd3ff','#ffa94d','#e8e36a','#8ce0c0','#ff9aa2'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const ago=t=>{const s=(Date.now()-t)/1000;return s<45?'방금':s<3600?Math.max(1,Math.round(s/60))+'분 전':'1시간 넘음'};
const left=t=>{const m=Math.max(0,Math.ceil((t-Date.now())/6e4));return m>=60?`${Math.floor(m/60)}시간${m%60?` ${m%60}분`:''}`:m+'분'};
const far=m=>m<950?Math.round(m/10)*10+'m':(m/1000).toFixed(m<9500?1:0)+'km';
const WHY={time:'정한 시간이 지나 위치 나누기가 끝났어요.',host:'방을 만든 사람이 위치 나누기를 끝냈어요.',kick:'방을 만든 사람이 내보냈어요.',gone:'이 방에는 다시 들어갈 수 없어요.',locked:'새 사람을 받지 않는 방이에요. 방을 만든 사람에게 물어보세요.',full:'12명이 모두 차서 들어갈 수 없어요.',none:'끝났거나 없는 방이에요. 새 초대를 받아 주세요.',net:'연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.',taken:'방을 만들지 못했어요. 다시 해 주세요.',key:'방 만들기 열쇠가 맞지 않거나, 서버에 아직 열쇠가 없어요.'};
function mount(o){
 const C=o.config||window.MAP_CONFIG,relay=C.together;if(!relay||!window.isSecureContext||!crypto?.subtle)return null;
 const map=o.map,host=o.host||map.getContainer().parentElement,LS={get(k){try{return JSON.parse(localStorage[k]||'null')}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage[k]=JSON.stringify(v)}catch{}}};
 const btn=document.createElement('button');btn.className='t';btn.id='with';btn.textContent='함께';btn.setAttribute('aria-label','친구와 위치 나누기');(o.bar||host).append(btn);
 const Bar=document.createElement('div');Bar.className='tg-bar';Bar.hidden=true;Bar.setAttribute('role','status');host.append(Bar);
 const Pn=document.createElement('section');Pn.className='so-panel tg-panel';Pn.hidden=true;host.append(Pn);
 if(!map.getPane('friends'))map.createPane('friends').style.zIndex=640;const G=L.layerGroup().addTo(map);
 const $=s=>Pn.querySelector(s);let R=null,view='',me=null,watch=null,wl=null,pick=LS.get('mmapTg')||{name:'',coarse:false,awake:true},sent={t:0},geoErr='',hours=3,noKey=!LS.get('mmapHostKey'),wasTitle=document.title;
 const save=()=>LS.set('mmapTg',pick);
 const show=(v,h)=>{view=v;Pn.hidden=false;Pn.innerHTML=`<button class="so-x" aria-label="닫기">×</button>${h}`;$('.so-x').onclick=close;document.body.classList.add('so-on');o.onOpen?.()};
 const close=()=>{if(Pn.hidden)return;view='';Pn.hidden=true;document.body.classList.remove('so-on');o.onClose?.()};
 // ── 내 위치 ── 나누는 동안에만 읽는다
 const mineNow=()=>{if(!R||!R.share)return{s:'off'};if(!me)return{s:'off'};const g=pick.coarse?{la:+(Math.round(me.la/.01)*.01).toFixed(2),lo:+(Math.round(me.lo/.0125)*.0125).toFixed(4),a:900,z:1}:{la:+me.la.toFixed(5),lo:+me.lo.toFixed(5),a:Math.round(me.a)};return{s:document.hidden?'away':'on',p:me.t,...g}};
 const send=f=>{if(!R)return;const n=Date.now(),moved=me&&sent.at?dist(me,sent.at):1e9;if(!f&&(n-sent.t<3000||moved<10&&n-sent.t<15000))return;sent={t:n,at:me};R.x.set(mineNow())};
 const geo=v=>{if(v&&watch==null&&navigator.geolocation){geoErr='';watch=navigator.geolocation.watchPosition(p=>{me={la:p.coords.latitude,lo:p.coords.longitude,a:p.coords.accuracy,t:Math.min(Date.now(),p.timestamp||Date.now())};geoErr='';send();draw()},e=>{geoErr=e.code===1?'위치 사용이 꺼져 있어요. 브라우저의 사이트 설정에서 위치를 허용해 주세요.':me?'':'아직 위치를 찾지 못했어요. 하늘이 보이는 곳이면 더 빨라요.';if(e.code===1){share(false);if(view)room()}bar()},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
  else if(!v&&watch!=null){navigator.geolocation.clearWatch(watch);watch=null;me=null}};
 const awake=v=>{if(v&&pick.awake&&R?.share&&!document.hidden)navigator.wakeLock?.request('screen').then(l=>{if(R?.share){wl?.release();wl=l}else l.release()}).catch(()=>{});else if(!v){wl?.release?.();wl=null}};
 const share=v=>{if(!R)return;R.share=v;geo(v);awake(v);sent={t:0};R.x.set(mineNow());bar();draw()};
 // ── 방 ──
 const start=(S,sh)=>{R?.x.bye();noKey=false;const r=R={S,share:false,fit:false,x:session({relay,S,on:(k,p)=>{if(R!==r)return;
   if(k==='end')return over(p);if(k==='ok')LS.set('mmapRoom',{...S,key:undefined});if(k==='bye'&&p.n)toast(`${p.n} 님이 나갔어요`);bar();draw();if(view==='room')people()}})};if(sh)share(true);bar();room()};
 const over=why=>{const r=R;R=null;geo(false);awake(false);G.clearLayers();bar();if(why!=='net'||!r.S.end)LS.set('mmapRoom',null);if(why==='key'){LS.set('mmapHostKey',null);noKey=true;return make(WHY.key)}if(why==='me')return close();show('end',`<h2>위치 나누기</h2><p>${WHY[why]||WHY.net}</p><p class="so-sub">친구에게 내 위치가 더 보이지 않아요.</p><button class="so-go">확인</button>`);$('.so-go').onclick=close};
 let tt;const toast=t=>{const e=Bar.querySelector('.tg-t');if(!e)return;R.toast=t;bar();clearTimeout(tt);tt=setTimeout(()=>{if(R){R.toast='';bar()}},4000)};
 const bar=()=>{document.body.classList.toggle('tg-on',!!R);Bar.hidden=!R;document.title=R?.share?'● 위치 나누는 중 · '+wasTitle:wasTitle;btn.setAttribute('aria-pressed',!!R);if(!R)return;const n=[...R.x.people.values()].filter(p=>p.on).length,on=R.share,st=R.x.st;Bar.className='tg-bar'+(on?' on':'');
  const t=R.toast||(!st.on?'다시 연결하는 중':on?(me?`내 위치 나누는 중${pick.coarse?'(대략)':''}`:'내 위치를 찾는 중'):'내 위치는 안 보여요')+` · ${n?`친구 ${n}명`:'친구를 기다려요'}`;
  if(!Bar.firstChild){Bar.innerHTML='<button class="tg-t"></button><button class="tg-p"></button>';Bar.children[0].onclick=()=>view==='room'?close():room();Bar.children[1].onclick=()=>{share(!R.share);if(view==='room')room()}}
  Bar.children[0].textContent=t;Bar.children[1].textContent=on?'멈추기':'나누기'};
 const draw=()=>{G.clearLayers();btn.setAttribute('aria-pressed',!!R);if(!R)return;let i=0;const put=(a,html,name)=>L.marker([a.la,a.lo],{pane:'friends',icon:L.divIcon({html,className:'',iconSize:[0,0]}),title:name,alt:name,zIndexOffset:100});
  if(me&&R.share){if(me.a>30)L.circle([me.la,me.lo],{pane:'friends',radius:me.a,color:'#fff',weight:1,fillOpacity:.08,interactive:false}).addTo(G);put(me,'<div class="tg-me"></div>','내 위치').addTo(G)}
  for(const p of R.x.people.values()){p.c??=COL[(R.ci=(R.ci??-1)+1)%COL.length];if(!p.at)continue;const old=!p.on||p.s==='away'||Date.now()-p.at.t>6e4;if(p.at.z||p.at.a>60)L.circle([p.at.la,p.at.lo],{pane:'friends',radius:p.at.a||900,color:p.c,weight:1.5,fillOpacity:.1,interactive:false}).addTo(G);
   put(p.at,`<div class="tg-f${old?' old':''}" style="--c:${p.c}"><b>${esc(p.n)}</b><small>${old?ago(p.at.t):''}</small><i></i></div>`,p.n).on('click',()=>{map.setView([p.at.la,p.at.lo],Math.max(map.getZoom(),15))}).addTo(G)}};
 const fit=()=>{const a=[...R.x.people.values()].filter(p=>p.at).map(p=>[p.at.la,p.at.lo]);if(me)a.push([me.la,me.lo]);if(a.length)map.fitBounds(a,{maxZoom:15,paddingTopLeft:[50,170],paddingBottomRight:[innerWidth<800?110:60,innerWidth<800?230:60]})};
 const people=()=>{const e=$('.tg-l');if(!e||!R)return;const L2=[...R.x.people.values()],host=R.x.st.host===R.S.id;
  e.innerHTML=L2.length?L2.map(p=>`<div class="tg-r" data-id="${esc(p.id)}"><i style="background:${p.c||'#789'}"></i><span><b>${esc(p.n||'들어오는 중')}${p.id===R.x.st.host?' · 방장':''}</b><small>${!p.on?`연결 끊김${p.at?', 마지막 위치 '+ago(p.at.t):''}`:p.s==='away'?`화면을 꺼서 멈춤${p.at?', '+ago(p.at.t):''}`:p.at?`${ago(p.at.t)}${p.at.z?' · 대략 위치':''}${me?' · 나와 '+far(dist(me,p.at)):''}`:'위치를 나누지 않는 중'}</small></span>${p.at?'<button data-v>보기</button>':''}${host?'<button data-k>내보내기</button>':''}</div>`).join(''):'<p class="so-sub">아직 아무도 없어요. 초대 링크를 보내 주세요.</p>';
  $('[data-f]').hidden=!L2.some(p=>p.at);{const e=R.x.st.end||R.S.end;$('.tg-left').textContent=e?`${left(e)} 뒤 저절로 끝나요`:'연결하는 중이에요'};
  e.querySelectorAll('.tg-r').forEach(r=>{const p=R.x.people.get(r.dataset.id);r.querySelector('[data-v]')?.addEventListener('click',()=>{close();map.setView([p.at.la,p.at.lo],Math.max(map.getZoom(),15))});const k=r.querySelector('[data-k]');k?.addEventListener('click',()=>{if(R.kick===p.id){R.x.cmd({k:'kick',id:p.id});R.kick=null}else{R.kick=p.id;k.textContent='정말요?'}})})};
 const link=()=>new URL(window.MAP_ROOT||'./',location.href.split(/[?#]/)[0]).href+'#t='+R.S.secret;
 const room=()=>{if(!R)return;const host=R.x.st.host===R.S.id||!!R.S.ht;R.kick=null;show('room',`<h2>함께 보는 지도</h2><p class="so-sub tg-left"></p>${geoErr?`<p class="tg-w">${geoErr}</p>`:''}
  <button class="so-go ${R.share?'stop':''}" data-s>${R.share?'내 위치 나누기 멈추기':'내 위치 나누기'}</button>
  <div class="tg-l"></div><div class="so-b"><button data-f hidden>모두 한눈에</button><button data-i>초대 링크 보내기</button><button data-q>QR 보기</button></div><div class="tg-q" hidden></div>
  <label class="so-c"><input type="checkbox" data-c ${pick.coarse?'checked':''}><span>대략 위치만 보이기<small>1km쯤으로 흐려서 보내요</small></span></label>
  <label class="so-c"><input type="checkbox" data-a ${pick.awake?'checked':''}><span>나누는 동안 화면 켜 두기<small>화면이 꺼지거나 다른 앱으로 가면 위치가 멈춰요</small></span></label>
  ${host?`<label class="so-c"><input type="checkbox" data-l ${R.x.st.lock?'checked':''}><span>새 사람 받지 않기<small>링크가 퍼져도 더 들어올 수 없어요</small></span></label>`:''}
  <div class="so-b"><button data-x>나가기</button>${host?'<button data-e>모두 끝내기</button>':''}</div>`);
  people();$('[data-s]').onclick=()=>{share(!R.share);room()};$('[data-f]').onclick=()=>{close();fit()};
  $('[data-i]').onclick=async e=>{const u=link(),b=e.currentTarget;try{if(navigator.share)return await navigator.share({title:'만능지도',text:'만능지도에서 서로 위치를 봐요',url:u});await navigator.clipboard.writeText(u);b.textContent='링크를 복사했어요'}catch(x){if(x.name!=='AbortError'){const q=$('.tg-q');q.hidden=false;q.innerHTML=`<input readonly value="${esc(u)}" aria-label="초대 링크">`;q.firstChild.select()}}};
  $('[data-q]').onclick=()=>{const q=$('.tg-q');if(!q.hidden&&q.querySelector('svg'))return q.hidden=true;const c=qrcode(0,'M');c.addData(link());c.make();q.hidden=false;q.innerHTML=c.createSvgTag({scalable:true,margin:3})+'<small>친구가 카메라로 비추면 들어와요. 이 그림을 가진 사람은 누구나 들어올 수 있어요.</small>'};
  $('[data-c]').onchange=e=>{pick.coarse=e.target.checked;save();send(true);bar()};$('[data-a]').onchange=e=>{pick.awake=e.target.checked;save();awake(pick.awake)};
  $('[data-l]')?.addEventListener('change',e=>R.x.cmd({k:'lock',v:e.target.checked}));$('[data-x]').onclick=()=>R.x.bye();$('[data-e]')?.addEventListener('click',e=>{if(e.target.dataset.y){R.x.cmd({k:'end'})}else{e.target.dataset.y=1;e.target.textContent='정말 끝내기'}})};
 const nameF=()=>`<label class="tg-n">친구에게 보일 이름<input data-n maxlength="12" autocomplete="nickname" value="${esc(pick.name)}" placeholder="예: 민수"></label>`;
 const need=()=>{const v=$('[data-n]').value.trim();if(!v){$('[data-n]').focus();$('.tg-w').textContent='이름을 먼저 적어 주세요.';$('.tg-w').hidden=false;return null}pick.name=v;save();return v};
 const RULE='<ul class="so-sub"><li>초대 링크로 들어온 사람에게만 보여요. 링크를 가진 사람은 누구나 들어올 수 있으니 믿는 사람에게만 보내세요.</li><li>위치는 이 휴대폰에서 암호로 잠근 뒤 보내요. 서버는 읽을 수 없고 저장하지도 않아요.</li><li>언제든 멈출 수 있고, 멈추면 친구 지도에서 바로 사라져요. 연결이 끊기면 마지막 위치가 10분 동안 흐리게 남아요.</li></ul>';
 const make=w=>{show('make',`<h2>친구와 위치 나누기</h2><p class="tg-w" ${w?'':'hidden'}>${w||''}</p>${nameF()}<div class="tg-h" role="group" aria-label="나누는 시간">${[1,3,8].map(h=>`<button data-h="${h}" aria-pressed="${h===hours}">${h}시간</button>`).join('')}</div>
  ${noKey?'<label class="tg-n">방 만들기 열쇠<input data-key type="password" autocomplete="off"></label><p class="so-sub">방은 이 지도의 주인만 만들 수 있어요. 초대 링크를 받은 친구는 열쇠 없이 들어와요.</p>':''}<button class="so-go">방 만들고 내 위치 나누기</button>${RULE}`);
  Pn.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hours=+b.dataset.h;Pn.querySelectorAll('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('.so-go').onclick=()=>{const n=need();if(!n)return;if(noKey){const k=$('[data-key]').value.trim();if(!k){$('[data-key]').focus();return}LS.set('mmapHostKey',k)}start({secret:rnd(16),id:rnd(8),rt:rnd(16),ht:rnd(16),name:n,hours,key:LS.get('mmapHostKey')},true)}};
 const join=s=>{show('join',`<h2>위치 나누기에 초대받았어요</h2><p class="tg-w" hidden></p>${nameF()}<button class="so-go">들어가서 내 위치 나누기</button><button class="so-2">내 위치 없이 들어가기</button>${RULE}`);const g=v=>()=>{const n=need();if(n)start({secret:s,id:rnd(8),rt:rnd(16),name:n},v)};$('.so-go').onclick=g(true);$('.so-2').onclick=g(false)};
 const again=S=>{show('again',`<h2>나누던 방이 남아 있어요</h2><p>${left(S.end)} 뒤에 끝나는 방이에요. 지금은 내 위치가 보이지 않아요.</p><button class="so-go">다시 내 위치 나누기</button><button class="so-2">나가기</button>`);const T={...S,key:LS.get('mmapHostKey')};$('.so-go').onclick=()=>start(T,true);$('.so-2').onclick=()=>{LS.set('mmapRoom',null);const x=session({relay,S:T,on:k=>{if(k==='ok')x.bye()}});close()}};
 const open=()=>{if(R)return view==='room'?close():room();const S=LS.get('mmapRoom');if(S&&S.end>Date.now())return again(S);LS.set('mmapRoom',null);make()};
 btn.onclick=open;
 document.addEventListener('visibilitychange',()=>{if(!R)return;send(true);if(!document.hidden){R.x.wake();awake(true);draw();if(view==='room')people()}});
 addEventListener('online',()=>R?.x.wake());addEventListener('pagehide',()=>{if(R&&R.share)R.x.set({s:'off'})});
 addEventListener('hashchange',()=>{const s=grab();if(s)join(s)});setInterval(()=>{if(R){send();draw();if(view==='room'&&!R.kick)people()}},15000);
 if(invite){const s=invite,S=LS.get('mmapRoom');invite=null;S?.secret===s&&S.end>Date.now()?again(S):join(s)}else{const S=LS.get('mmapRoom');if(S){S.end>Date.now()?again(S):LS.set('mmapRoom',null)}}
 return{open,close,get isOpen(){return!!view},get room(){return R},_:{get me(){return me}}}}
return{mount,session,keys,lock,unlock:open_,rnd,get invite(){return invite}}})();
