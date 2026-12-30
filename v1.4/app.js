{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const web=u=>/^https:\/\//.test(u||'')?u:'';
const C=window.MAP_CONFIG;
// ── 그림 ──
const P={fire:'<path d="M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2 1.700 2C11 8.5 10.500 6 12 3z"/>',car:'<path d="M4 15v-3l2-5h12l2 5v3zM4 15v3M20 15v3M4 12h16"/>',
ship:'<path d="M4 14h16l-2.500 5h-11zM12 4v10M12 5l5 6h-5"/>',gas:'<path d="M12 3v5M5 6l3.500 3.500M19 6l-3.500 3.500M3 13h5M16 13h5M7 20l2-4M17 20l-2-4"/>',cold:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>',
dry:'<path d="M12 3c3 4 5.500 7 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 10 9 7 12 3zM5 4l14 16"/>',rain:'<path d="M12 3c3 4 5.500 7 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 10 9 7 12 3z"/>',wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>',
wave:'<path d="M2 9c3-4 5-4 7 0s4 4 6 0 4-4 7 0M2 17c3-4 5-4 7 0s4 4 6 0 4-4 7 0"/>',quake:'<path d="M2 12h4l2-6 4 13 3-10 2 3h5"/>',hot:'<path d="M10 13V5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0zM12 9v7"/>',road:'<circle cx="12" cy="12" r="8.500"/><path d="M7 12h10"/>',
warn:'<path d="M12 3 2.500 20h19zM12 10v4M12 17v.1"/>',news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4"/>',gavel:'<path d="M5 20h9M12 4l6 6M9 7l6 6M10.500 5.500l6 6-3 3-6-6zM15 13l5 5"/>',chart:'<path d="M4 20V5M4 20h16M7 15l4-5 3 3 5-7"/>',flag:'<path d="M6 21V4M6 4h12l-3 4 3 4H6"/>',star:'<path d="m12 3 2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>'};
const KIND={fire:'fire',wildfire:'fire',traffic:'car',rail:'car',ship:'ship',water:'ship',gas:'gas',explosion:'gas',snow:'cold',cold:'cold',dry:'dry',drought:'dry',flood:'rain',tsunami:'wave',wave:'wave',wind:'wind',typhoon:'wind',dust:'wind',quake:'quake',heat:'hot',roadblock:'road',rally:'flag',politics:'news',court:'gavel',economy:'chart',society:'news',service:'road',festival:'star',sports:'star',gathering:'star'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const cl=(y=0,f='#dfe8ef')=>`<path transform="translate(0 ${y})" d="M7 18a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17.500 18z" fill="${f}"/>`,dr=(c,n=3)=>[8,12,16].slice(0,n).map(x=>`<path d="M${x} 18l-1 3.500" stroke="${c}" stroke-width="2.200"/>`).join(''),fl='<circle cx="8" cy="20" r="1.600" fill="#fff"/><circle cx="12.500" cy="21" r="1.600" fill="#fff"/><circle cx="17" cy="20" r="1.600" fill="#fff"/>';
const sunS='<circle cx="16" cy="8" r="4" fill="#ffd34d"/>',mn=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M10 0a10 10 0 1 0 8 15A8.500 8.500 0 0 1 10 0z" fill="#ffe9a3"/>`;
const W={sun:n=>n?mn(3,2,1):'<circle cx="12" cy="12" r="5" fill="#ffd34d"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#ffd34d" stroke-width="2"/>','sun-cloud':n=>(n?mn(11,2,.5):sunS)+cl(),cloud:()=>cl(-2,'#aebbc6'),
fog:()=>'<path d="M4 7h16M3 12h18M5 17h14" stroke="#d5dcd7" stroke-width="2.600"/>',dust:()=>'<path d="M4 7h16M3 12h18M5 17h14" stroke="#d9a951" stroke-width="2.600"/>',shower:n=>(n?mn(11,0,.5):sunS)+cl(-3)+dr('#6cc4ff',2),rain:()=>cl(-3)+dr('#6cc4ff'),sleet:()=>cl(-3)+dr('#6cc4ff',2)+'<circle cx="17" cy="20" r="1.600" fill="#fff"/>',snow:()=>cl(-3)+fl,thunder:()=>cl(-3)+'<path d="m13 13-4 6h4l-2 4 6-7h-4l2-3z" fill="#ffd34d"/>',none:()=>''};
const WL={sun:'맑음','sun-cloud':'구름 조금',cloud:'흐림',fog:'안개',dust:'먼지',shower:'소나기',rain:'비',sleet:'진눈깨비',snow:'눈',thunder:'천둥·번개'};
const night=p=>{const h=+(p.observed_at||'').slice(11,13);return h>=19||h<6};
const wi=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${(W[p.weather?.icon]||W.none)(night(p))}</svg>`;
// ── 색: 같은 온도는 언제 봐도 같은 색 ──
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const ramp=st=>v=>{if(v==null)return'#3a4753';if(v<=st[0][0])return st[0][1];for(let i=1;i<st.length;i++)if(v<=st[i][0])return mix(st[i-1][1],st[i][1],(v-st[i-1][0])/(st[i][0]-st[i-1][0]));return st.at(-1)[1]};
const LY={t:{k:'temp_c',c:ramp([[-20,'#35125f'],[-11,'#4b2192'],[-6,'#5a35bd'],[-3,'#3560df'],[0,'#2f9be8'],[2.5,'#2fc4cf'],[5.5,'#5cc98a'],[10,'#b7d65a'],[15,'#f2d64a'],[21,'#f7b23f'],[27,'#f28a38'],[32,'#e35132'],[37,'#b3172b']])},
r:{k:'rain_day_mm',c:ramp([[0,'#26394a'],[.1,'#2d5f86'],[2,'#2f8cc4'],[10,'#49b9ee'],[30,'#a9e6ff'],[80,'#c79bff'],[150,'#a03fe0']]),n:[0,.1,2,10,30,80,150],u:'mm'},
w:{k:'wind_ms',c:ramp([[0,'#26394a'],[2,'#23665f'],[4,'#2f9a78'],[8,'#a5c94d'],[14,'#f0a63a'],[21,'#e8483a']]),n:[0,2,4,8,14,21],u:'m/s'},
c:{k:'temp_c',c:()=>'#1d3344'}};
if(!C.sat){delete LY.c;$('#layers [data-l=c]').remove()}
const CAT={accident:['사건사고','fire','acc'],disaster:['기상재해','warn','dis'],issue:['주요 소식','news','nws'],event:['행사','star','evt']},CORE=['accident','disaster','event'];
const mk=(x,n)=>{const c=CAT[x.category];return`<div class="mk ${c[2]} s${n?2:x.severity||2} ${!n&&x.status==='ended'?'end':''}">${ic(n?c[1]:KIND[x.kind]||c[1])}${n?`<span class="n">${n}</span>`:''}</div>`};
// ── 설정 기억 ──
let store={};try{store=JSON.parse(localStorage.mmap2||'{}')}catch{}
let layer=LY[store.layer]?store.layer:'t',on={accident:true,disaster:true,issue:true,event:true,...store.on};
const vk=()=>layer==='c'?'t':layer;
let sat=!!(C.satMap&&store.sat);const keep=()=>{try{localStorage.mmap2=JSON.stringify({layer,on,sat})}catch{}};
// ── 지도 ──
const wide=()=>innerWidth>=800,STREET=12;
const map=L.map('map',{zoomControl:false,preferCanvas:true,minZoom:2,maxZoom:19,zoomSnap:.5,maxBounds:[[-75,-190],[84,200]]}).setView([36,127.8],6.5);
for(const[p,z]of[['world',150],['satmap',240],['street',250],['fill',300],['sub',310],['relief',320],['water',330],['road',340],['edge',420],['rail',430]])map.createPane(p).style.zIndex=z;
for(const p of['satmap','street','relief','water','road','edge','rail'])map.getPane(p).style.pointerEvents='none';
const cv=p=>L.canvas({pane:p,padding:.3}),CC=C.countries[0],UD=`../data/units/${CC}/`,X=C.bundle?'json':'geojson',packs={};
const loadEmd=c=>C.bundle?(packs[c.slice(0,2)]??=Feeds.json(`${UD}emd/${c.slice(0,2)}.json`).catch(e=>{delete packs[c.slice(0,2)];throw e})).then(b=>b[c]):Feeds.json(`${UD}emd/${c}.geojson`);
Promise.all(['../data/world.json',UD+'meta.json',UD+'sido.'+X,UD+'sgg.'+X,'../data/subway.json',`../data/terrain-${CC}.json`].map(Feeds.json).concat(Feeds.weather(),Feeds.events())).then(([world,M,sidoG,sggG,sub,T,wx,ev])=>{
$('#msg').hidden=true;
map.attributionControl.setPrefix(false);map.attributionControl.addAttribution('<a href="https://www.weather.go.kr" target="_blank" rel="noopener">기상청</a> · SGIS · '+(C.street?'<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> ':'')+'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>');
const home=()=>map.fitBounds(M.bounds,wide()?{padding:[20,20]}:{paddingTopLeft:[0,70],paddingBottomRight:[0,sat?218:172]});
// 주소 끝의 #확대/위도/경도 로 같은 자리를 다시 연다
const H=location.hash.slice(1).split('/').map(Number);H.length===3&&H.every(Number.isFinite)&&Math.abs(H[1])<85&&Math.abs(H[2])<=180?map.setView([H[1],H[2]],Math.min(19,Math.max(2,H[0]))):home();
map.on('moveend',()=>{const c=map.getCenter();try{history.replaceState(null,'','#'+[+map.getZoom().toFixed(1),c.lat.toFixed(4),c.lng.toFixed(4)].join('/'))}catch{}});
const LV=M.levels,level=()=>{const z=map.getZoom();let i=0;LV.forEach((l,k)=>{if(z>=l.zoom)i=k});return i};
// ── 단위(시·도 → 시·군·구 → 읍·면·동): 코드 앞자리가 위 단위 ──
const U=new Map(),bb=g=>{const b=[180,90,-180,-90],f=c=>{if(typeof c[0]==='number'){if(c[0]<b[0])b[0]=c[0];if(c[1]<b[1])b[1]=c[1];if(c[0]>b[2])b[2]=c[0];if(c[1]>b[3])b[3]=c[1]}else c.forEach(f)};f(g.coordinates);return b};
const reg=(f,lv)=>{const p=f.properties;U.set(p.code,{c:p.code,lv,n:lv===0?M.short[p.code]||p.name:p.name.replace(/^(.+시)(.+구)$/,'$1 $2'),full:p.name,la:p.lat,lo:p.lon,f,b:bb(f.geometry)})};
sidoG.features.forEach(f=>reg(f,0));sggG.features.forEach(f=>reg(f,1));
const at=lv=>[...U.values()].filter(u=>u.lv===lv),SGG=at(1),up=u=>u.lv?U.get(u.c.slice(0,LV[u.lv-1].len)):null,path=u=>u?[...path(up(u)),u]:[],full=u=>path(u).map(x=>x.n).join(' ');
const inside=(x,y,g)=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).some(P=>{let i=false;const R=P[0];for(let a=0,b=R.length-1;a<R.length;b=a++)if((R[a][1]>y)!==(R[b][1]>y)&&x<(R[b][0]-R[a][0])*(y-R[a][1])/(R[b][1]-R[a][1])+R[a][0])i=!i;return i});
const has=(u,la,lo)=>lo>=u.b[0]&&lo<=u.b[2]&&la>=u.b[1]&&la<=u.b[3]&&inside(lo,la,u.f.geometry);
const km=(a,b,c,d)=>Math.hypot((a-c)*111,(b-d)*111*Math.cos(a*Math.PI/180));
L.geoJSON(world,{renderer:cv('world'),interactive:false,style:{color:'#2a3d4c',weight:.7,fillColor:'#1b2b38',fillOpacity:1}}).addTo(map);
const street=C.street&&window.Street?Street.make(map,C.street,'street',()=>{paint();draw()},C.tiles):null;
const field=L.geoJSON(sggG,{pane:'fill',renderer:cv('fill')}).addTo(map);
const edge=L.geoJSON(sidoG,{renderer:cv('edge'),interactive:false,style:{color:'#0a151e',weight:1.8,fill:false}}).addTo(map);
// ── 실제 지형: 산과 골짜기 음영, 강, 호수 ──
const relief=Live.relief({pane:'relief',minNativeZoom:5,maxNativeZoom:C.reliefMax||10,minZoom:5,maxZoom:19,max:C.reliefMax||10,pack:C.reliefPack,box:C.reliefBox||{5:[112,148,25,49],6:[113,147,26,48],7:[115,145,27,46],8:[121,136,31,41.5],max:[124.5,131.95,33,38.8]},keepBuffer:1}).addTo(map);
const waterR=cv('water'),lakes=L.layerGroup().addTo(map),rivers=L.layerGroup().addTo(map),ll=a=>a.map(([x,y])=>[y,x]);let wz=-1;
const water=()=>{const z=map.getZoom(),st=stOn(),k=st||sat?0:Math.floor(z);if(k===wz)return;wz=k;rivers.clearLayers();lakes.clearLayers();if(!k)return;
 for(const w of T.water)if(w[0]<=z)L.polygon(w.slice(1).map(ll),{renderer:waterR,interactive:false,stroke:false,fillColor:'#102c40',fillOpacity:.92}).addTo(lakes);
 for(const r of T.rivers)if(r[1]<=z+1)L.polyline(r[2].map(ll),{renderer:waterR,interactive:false,color:'#a9e0ff',weight:(r[1]<=7?1.7:r[1]<=8?1.3:1)*(z>=9?1.25:1),opacity:.72}).addTo(rivers)};
// ── 큰길: 고속도로부터, 확대할수록 더 작은 길까지 ──
const roadR=cv('road'),RD={motorway:[7.5,'#ffc56b',1.9],trunk:[9,'#ffe3ad',1.3],primary:[10,'#e6edf2',1],secondary:[11,'#d5dee5',.8]},rds={},rl={};
const dec=q=>{let x=0,y=0;const o=[];for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1];o.push([y/1e5,x/1e5])}return o};
const getR=f=>rds[f]??=Feeds.json(`../data/${f}-${CC}.json`).then(d=>{for(const k in d)rl[k]=L.layerGroup(d[k].map(q=>L.polyline(dec(q),{renderer:roadR,interactive:false,color:RD[k][1],weight:RD[k][2],opacity:.8})));later()}).catch(()=>{delete rds[f]});
const roads=()=>{const z=map.getZoom(),st=stOn();if(z>=7.5&&!st)getR('roads');if(sat&&z>=11)getR('roads2');
 for(const k in rl){const see=z>=RD[k][0]&&!st&&!hyb()&&(k!=='secondary'||sat);if(see){if(!map.hasLayer(rl[k]))rl[k].addTo(map);const w=RD[k][2]*(z>=13?2:z>=11?1.4:1),o=sat?.95:.7;if(rl[k].w!==w+'/'+o){rl[k].w=w+'/'+o;rl[k].eachLayer(l=>l.setStyle({weight:w,opacity:o}))}}else rl[k].remove()}};
// ── 위성지도 ──
const satL=C.satMap&&L.tileLayer(C.satMap,{pane:'satmap',maxNativeZoom:15,maxZoom:19,keepBuffer:1,attribution:'위성사진 <a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025)'});
// ── 항공사진(브이월드) ── 열쇠는 저장소의 vworld-key.txt 한 곳에만 있다. 없거나 안 되면 위의 위성사진이 그대로 보인다
let air=null,airS='none';const airOn=()=>!!air&&airS==='ok'&&sat&&map.getZoom()>=C.air.from;
const airSet=()=>{if(air)sat&&airS!=='bad'?air.addTo(map):air.remove()};
if(C.air)fetch((window.MAP_ROOT||'')+C.air.keyFile,{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(t=>{const k=t.match(/[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}/i)?.[0];if(!k)return;let miss=0;airS='wait';
 air=L.tileLayer(C.air.url.replace('{key}',k.toUpperCase()),{pane:'satmap',zIndex:2,minZoom:C.air.from,maxNativeZoom:19,maxZoom:19,keepBuffer:1,bounds:[[32.9,124.5],[38.7,132]],attribution:'항공사진 <a href="https://www.vworld.kr" target="_blank" rel="noopener">국토교통부 브이월드</a>'})
  .on('tileload',()=>{if(airS!=='ok'){airS='ok';note()}}).on('tileerror',()=>{if(airS==='wait'&&++miss>=6){airS='bad';airSet();note();console.warn('항공사진을 못 불러옴: 열쇠나 등록한 주소를 확인')}});airSet()}).catch(()=>{});
const glOn=()=>!!street&&!street.bad&&map.getZoom()>=STREET,stOn=()=>glOn()&&!sat,hyb=()=>glOn()&&sat&&street.ok&&!street.raster;
const satBtn=()=>{const b=$('#sat');if(!C.satMap)return b?.remove();b.setAttribute('aria-pressed',sat);b.textContent=sat?'지도':'위성';b.setAttribute('aria-label',sat?'그림 지도로 바꾸기':'위성지도로 바꾸기');$('#map').classList.toggle('sat',sat);sat?satL.addTo(map):satL.remove();airSet()};
const warnR=cv('edge'),subR=cv('sub'),wl=L.layerGroup(),rail=L.layerGroup(),railR=cv('rail'),labels=L.layerGroup().addTo(map),marks=L.layerGroup().addTo(map),ring=L.layerGroup().addTo(map);
for(const[a,b,c]of sub.e)L.polyline([sub.s[a].slice(1),sub.s[b].slice(1)],{renderer:railR,interactive:false,color:c,weight:3,opacity:.85}).addTo(rail);
// 읍·면·동 경계는 보이는 시·군·구 것만 그때그때 읽는다
const emd=new Map();
const needEmd=()=>{const on2=level()>=2,v=map.getBounds(),b=[v.getWest(),v.getSouth(),v.getEast(),v.getNorth()];
 for(const s of SGG){const see=on2&&s.b[0]<b[2]&&s.b[2]>b[0]&&s.b[1]<b[3]&&s.b[3]>b[1],e=emd.get(s.c);
  if(!see){if(e?.layer)e.layer.remove();continue}needW(s.c.slice(0,2));
  if(e){if(e.layer&&!map.hasLayer(e.layer))e.layer.addTo(map);continue}
  const o={};emd.set(s.c,o);loadEmd(s.c).then(g=>{g.features.forEach(f=>reg(f,2));for(const p of places)if(p.sgg===s.c&&!p.emd)p.emd=g.features.map(f=>U.get(f.properties.code)).find(u=>has(u,p.lat,p.lon))?.c;
   o.layer=L.geoJSON(g,{pane:'sub',renderer:subR,style:subStyle}).on('click',e=>{L.DomEvent.stopPropagation(e);region(U.get(e.layer.feature.properties.code))});if(level()>=2)o.layer.addTo(map);later()}).catch(()=>{emd.delete(s.c);emdBad=true;later()})}};
let emdBad=false,lt;const later=()=>{clearTimeout(lt);lt=setTimeout(()=>{paint();draw()},60)};
// ── 단위마다 날씨: 안에 관측소가 있으면 관측, 지점 예보가 있으면 예보, 없으면 주변값으로 어림 ──
let places=[],items=[],wxc=new Map(),T0=null,TM=null,TMbad=false,TMno=false,hist=[];
const vt=()=>T0?new Date(T0).toISOString():wx.doc.observed_at,H1=36e5;
let UV=new Map(),emdW=new Map();
const putU=a=>{for(const u of a)if(u.basis!=='none')UV.set(u.id,u)};
const needW=sd=>{if(!wx.units?.length||emdW.has(sd))return;emdW.set(sd,1);Feeds.emdWeather(CC,sd).then(a=>{putU(a);for(const k of wxc.keys())if(k.length===10&&k.startsWith(sd))wxc.delete(k);later()}).catch(()=>emdW.delete(sd))};
const takeW=()=>{wxc=new Map();UV=new Map();const had=[...emdW.keys()];emdW=new Map();putU(wx.units||[]);had.forEach(needW);places=wx.doc.places.filter(p=>p.status!=='missing'&&p.temp_c!=null).map(p=>{const q={...p};const c=p.unit&&U.has(p.unit.slice(0,5))?p.unit:null;
 const s=c?U.get(c.slice(0,5)):SGG.find(u=>has(u,p.lat,p.lon))||SGG.map(u=>[km(p.lat,p.lon,u.la,u.lo),u]).sort((a,b)=>a[0]-b[0])[0][1];q.sgg=s.c;q.emd=c?.length===10?c:at(2).find(u=>u.c.startsWith(s.c)&&has(u,p.lat,p.lon))?.c;return q})};
const avg=(a,k)=>{const v=a.map(p=>p[k]).filter(x=>x!=null);return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
const F={t:'temp_c',f:'feels_like_c',r:'rain_day_mm',s:'snow_depth_cm',w:'wind_ms',h:'humidity_pct'};
const SN=()=>SN.m?.d===wx.doc?SN.m.v:(SN.m={d:wx.doc,v:new Map(wx.doc.places.map(p=>[p.id,p]))}).v;
const val=u=>{let r=wxc.get(u.c);if(r)return r;
 if(T0){const from=TM&&[u.c,u.c.slice(0,5),u.c.slice(0,2)].find(c=>TM.u.get(c)?.t!=null),m=from&&TM.u.get(from);r=m?{basis:TM.kind,feed:true,from,t:m.t,f:m.f??null,r:m.r,w:m.w,s:null,icon:m.i&&m.i!=='none'?{weather:{icon:m.i,label:WL[m.i]||''},observed_at:TM.kst}:null}:{basis:null};wxc.set(u.c,r);return r}
const f=UV.get(u.c);
 if(f){const ps=(f.stations||[]).map(i=>SN().get(i)).filter(Boolean);r={basis:{measured:'observed',estimated:'estimated',forecast:'forecast'}[f.basis]||'estimated',feed:true,n:f.station_count,src:ps,near:ps[0],km:f.nearest_km,lo:f.temp_min_c,hi:f.temp_max_c,t:f.temp_c,f:f.feels_like_c,r:f.rain_day_mm,w:f.wind_ms,h:f.humidity_pct,get s(){return avg(places.filter(p=>u.lv===2?p.emd===u.c:p.sgg.startsWith(u.c)),F.s)},icon:f.weather?.icon&&f.weather.icon!=='none'?{weather:f.weather,observed_at:f.weather.observed_at||f.observed_at}:null};wxc.set(u.c,r);return r}
 const fu=null;
 const mine=places.filter(p=>u.lv===2?p.emd===u.c:p.sgg.startsWith(u.c));
 if(mine.length){r={basis:'observed',n:mine.length,src:mine};for(const k in F)r[k]=avg(mine,F[k]);const c={};mine.forEach(p=>{const l=p.weather?.icon;if(l&&l!=='none')c[l]=(c[l]||0)+1});const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0];r.icon=mine.find(p=>p.weather?.icon===top)||mine[0]}
 else if(fu){r={basis:fu.basis||'forecast',t:fu.t,f:fu.feels,r:fu.rain,s:fu.snow,w:fu.wind,icon:{weather:fu.weather,observed_at:wx.doc.observed_at}}}
 else if(places.length){const d=places.map(p=>[km(u.la,u.lo,p.lat,p.lon),p]).sort((a,b)=>a[0]-b[0]);r={basis:'estimated',near:d[0][1],km:Math.round(d[0][0]),icon:d[0][1]};
  for(const k of['t','f','r','w','h']){let a=0,b=0,n=0;for(const[q,p]of d){const v=p[F[k]];if(v==null)continue;const w=1/Math.max(q,2)**2;a+=w;b+=w*v;if(++n===5)break}r[k]=a?b/a:null}}
 else r={basis:null};wxc.set(u.c,r);return r};
// ── 특이사항을 단위에 붙이기 ──
const areaHit=(c,a)=>a.some(x=>c===x||c.startsWith(x)||x.startsWith(c)||(x.length===5&&x.endsWith('0')&&c.startsWith(x.slice(0,4))));
const isWarn=x=>x.category==='disaster'&&x.areas?.length&&x.status==='ongoing'&&x.verification==='official';
const takeE=()=>{items=ev.list.map(x=>{const y={...x,category:CAT[x.category]?x.category:'issue',la:x.place?.lat,lo:x.place?.lon},pr=x.place?.precision;if(pr==='sea'||pr==='country'||pr==='national'||y.la==null){y.la=null;y.unit='';return y}
 const un=x.place.units;let c=String(un?.emd?.code||un?.sgg?.code||un?.sido?.code||x.place.code||'');const s=U.has(c.slice(0,5))&&c.length>=5?c.slice(0,5):null;if(pr==='sido'){y.unit=U.has(c.slice(0,2))?c.slice(0,2):(SGG.find(u=>has(u,y.la,y.lo))?.c||'').slice(0,2)}else y.unit=c.length===10&&s?c:s||SGG.find(u=>has(u,y.la,y.lo))?.c||'';
 if(isWarn(x)){const us=SGG.filter(u=>areaHit(u.c,x.areas));if(us.length>1){const a=us.reduce((q,u)=>q+u.la,0)/us.length,o=us.reduce((q,u)=>q+u.lo,0)/us.length,n=us.sort((p,q)=>km(a,o,p.la,p.lo)-km(a,o,q.la,q.lo))[0];y.la=n.la;y.lo=n.lo}y.warn=true}return y});
 warns();
 cats()};
const warns=()=>{wl.clearLayers();for(const x of items)if(x.warn&&live(x))L.geoJSON({type:'FeatureCollection',features:SGG.filter(u=>areaHit(u.c,x.areas)).map(u=>u.f)},{renderer:warnR,interactive:false,style:{color:{cold:'#8fc7ff',snow:'#e8f1ff',dry:'#ffb35c',heat:'#ff7a5c',wind:'#d6e36a',flood:'#5fb4ff'}[x.kind]||'#ffd34d',weight:2.5,dashArray:'6 4',fill:false}}).addTo(wl)};
const cats=()=>{const cats=Object.entries(CAT).filter(([k])=>CORE.includes(k)||items.some(x=>x.category===k));$('#cats').classList.toggle('many',cats.length>3);$('#cats').innerHTML=cats.map(([k,v])=>`<button data-c="${k}" aria-pressed="${!!on[k]}">${mk({category:k,kind:'',severity:2})}${v[0]} ${items.filter(x=>x.category===k&&live(x)).length}</button>`).join('');
 $$('#cats button').forEach(b=>b.onclick=()=>{on[b.dataset.c]=!on[b.dataset.c];b.setAttribute('aria-pressed',on[b.dataset.c]);draw();keep()})};
const ts=t=>t?Date.parse(t):NaN,live=x=>{if(!T0)return true;const a=ts(x.happened_at)||ts(x.reported_at)||ts(x.updated_at),b=ts(x.ends_at);
 if(x.category==='event')return a<=T0+H1&&(b?b+(String(x.ends_at).length<=10?864e5:0)>=T0:T0-a<864e5);
 if(T0<=Date.now())return a<=T0+H1&&(b?b>=T0:x.status==='ongoing'||T0-a<864e5);return a<=T0+H1&&b>=T0};
const vis=x=>on[x.category]&&live(x);
const within=(x,u)=>x.warn?(u.lv===2?false:areaHit(u.c,x.areas)):x.unit.startsWith(u.c);           // 이 단위 안에서 일어난 일
const above=(x,u)=>x.warn?u.lv===2&&areaHit(u.c.slice(0,5),x.areas):x.unit&&x.unit!==u.c&&u.c.startsWith(x.unit); // 더 넓은 단위까지만 확인된 일
// ── 시각 ──
const hm=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(t)),day=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'}).format(new Date(t));
const when=t=>t?(day(t)===day(Date.now())?'오늘 ':day(t)+' ')+hm(t):'';
const span=x=>x.category==='event'?(x.happened_at?day(x.happened_at)+(x.ends_at&&day(x.ends_at)!==day(x.happened_at)?'~'+day(x.ends_at):''):''):x.happened_at?when(x.happened_at)+' 발생':x.reported_at?when(x.reported_at)+' 알려짐':when(x.updated_at)+' 확인';
let base='';
const stamp=()=>{const o=wx.doc.observed_at,late=!wx.saved&&!wx.doc.places.some(p=>p.status==='fresh');
 const sm=innerWidth<=400,D=x=>day(x)===day(Date.now())?'':(sm?day(x).replace(/월\s*/,'/').replace('일',''):day(x))+' ';
 base=`날씨 ${D(o)}${hm(o)}${wx.saved&&sm?' 저장본':late?' (늦어짐)':''}${sm?'\n':' · '}특이사항 ${ev.saved?D(ev.doc.generated_at):''}${hm(ev.doc.generated_at)}${ev.saved&&sm?' 저장본':ev.late?' (늦어짐)':''}`;
 $('#tag').hidden=!(wx.saved||ev.saved);$('#tag').textContent=wx.saved&&ev.saved?'저장본':wx.saved?'날씨 저장본':'특이사항 저장본';$('#time').classList.toggle('old',late||ev.late)};
// ── 그리기 ──
const paint=()=>{const z=map.getZoom(),l=LY[layer],lv=level(),st=stOn();
 field.setStyle(f=>{const c=f.properties.code,h=lv>=2&&emd.get(c)?.layer;return{fillColor:l.c(val(U.get(c))[layer]),fillOpacity:h?0:st?.18:sat?tint(z):.86,color:st?'#8aa0b0':sat?'#f1f6fa':'#0a151e',weight:lv?1:0,opacity:lv?(sat?(z>=13?0:.55):.9):0}});
 if(lv>=2)for(const e of emd.values())if(e.layer&&map.hasLayer(e.layer))e.layer.setStyle(subStyle);edge.setStyle({weight:lv?2.4:1.8,color:sat?'#fff':'#0a151e',opacity:sat?(z>=13?0:.75):1})};
const tint=z=>layer==='c'?0:z>=13?.06:z>=11?.16:.3;            // 위성지도 위에는 날씨 색을 옅게만
const subStyle=f=>{const st=stOn();return{fillColor:LY[layer].c(val(U.get(f.properties.code))[layer]),fillOpacity:st?(map.getZoom()>=14?.1:.22):sat?tint(map.getZoom()):.86,color:st?'#d5e2ec':sat?'#fff':'#0a151e',weight:st?1:.8,opacity:map.getZoom()>=15?.28:st?.55:sat?.5:.7,dashArray:sat||map.getZoom()>=15?'2 5':null}};
const amt=v=>v==null?'자료 없음':v<.05?'없음':(+v.toFixed(1))+'mm';
const num=v=>v==null?'-':vk()==='t'?`${Math.round(v)||0}°`:layer==='r'?(v<.05?'0':+v.toFixed(1)+'mm'):`${v.toFixed(1)}`;
const div=html=>L.divIcon({html,className:'',iconSize:null});
const note=()=>{const z=map.getZoom(),t=z<5?'다른 나라는 다음 단계':layer==='c'&&!cloudOK?'지금은 위성 사진을 못 불러와요':z>=STREET&&!street&&!sat?'거리 지도는 웹 주소에서 열려요':sat&&airS==='bad'&&z>=C.air.from?'항공사진을 못 불러와 위성사진을 보여 줘요':sat&&z>=16.5&&!airOn()?'건물은 지도로 바꾸면 또렷해요':z>=STREET&&street?.bad?'거리 지도를 못 불러왔어요':T0&&!TM&&layer!=='c'?(TMbad?'이 시각 날씨를 못 불러왔어요':TMno?'이 날짜는 예정된 일만 보여요':'이 시각 날씨를 불러오는 중이에요'):emdBad&&level()>=2?'일부 동네 경계를 못 불러왔어요':T0&&TM&&SGG.filter(u=>val(u).t!=null).length<SGG.length*.7?'이 시각 기록은 일부 지역만 있어요':places.length&&!places.some(p=>p[LY[layer].k]!=null)?'지금은 이 자료를 받지 못했어요':'';$('#demo').hidden=!t;$('#demo').textContent=t;$('#map').dataset.street=street?.why||''};
const ORDER=['11','50','26','27','12','43','30','51','28','41','47','48','52','44','31','36'];
const draw=()=>{const z=map.getZoom(),lv=level(),used=[],vb=map.getBounds().pad(.05),st=stOn();labels.clearLayers();marks.clearLayers();
 const hit=r=>used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1]);
 const spot=(la,lo,w,h,tries)=>{const p=map.latLngToContainerPoint([la,lo]);for(const[dx,dy]of tries){const x=p.x+dx,y=p.y+dy,r=[x-w/2,y-h/2,x+w/2,y+h/2];if(!hit(r)){used.push(r);return map.containerPointToLatLng([x,y])}}return null};
 const RING=[[0,0]];for(const r of[14,24,36,50,64])for(let a=0;a<12;a++)RING.push([Math.cos(a*Math.PI/6)*r,Math.sin(a*Math.PI/6)*r]);
 $('#map').classList.toggle('lo',z<9);
 // 가장 넓은 단계: 특이사항은 시·도마다 종류별 개수로 모은다
 if(lv===0&&z>=5)for(const u of at(0).sort((a,b)=>ORDER.indexOf(a.c)-ORDER.indexOf(b.c))){const w=val(u),cnt=Object.keys(CAT).map(k=>[k,on[k]?items.filter(x=>x.category===k&&live(x)&&within(x,u)).length:0]).filter(c=>c[1]);
  const ll=spot(u.la,u.lo,Math.max(46,u.n.length*12+2,cnt.length*20),cnt.length?48:30,u.c==='36'?RING.slice(0,25):RING);if(!ll)continue;
  const say=`${u.n} ${w.t==null?'':Math.round(w.t)+'도'}${cnt.map(([k,n])=>`, ${CAT[k][0]} ${n}건`).join('')}`;
  L.marker(ll,{icon:div(`<div class="u"><span>${esc(u.n)}</span><span class="r">${vk()==='t'&&w.icon?wi(w.icon):''}${w.basis?num(w[vk()]):''}</span>${cnt.length?`<span class="dots">${cnt.map(([k,n])=>`<i class="${CAT[k][2]}">${n}</i>`).join('')}</span>`:''}</div>`),title:u.n,alt:say}).on('click',()=>region(u)).addTo(labels)}
 if(lv>0||z<5){const gs=[],R=z>=14?6:z<5?60:z<9?30:34,q=z<9?25:31,hw=z<9?13:17;
 for(const it of[...items].sort((a,b)=>b.severity-a.severity).flatMap(x=>z>=12&&x.sites?.length&&!x.warn?x.sites.map(s=>({...x,la:s.lat,lo:s.lon,unit:x.unit.padEnd(10,'0'),title:`${x.title}: ${s.name}`})):[x])){if(!vis(it)||it.la==null||!vb.contains([it.la,it.lo]))continue;const p=map.latLngToContainerPoint([it.la,it.lo]),g=gs.find(g=>g.c===it.category&&Math.hypot(g.x-p.x,g.y-p.y)<R);if(g)g.a.push(it);else gs.push({c:it.category,x:p.x,y:p.y,a:[it]})}
 gs.forEach((g,i)=>{for(const o of gs.slice(0,i))if(Math.abs(o.x-g.x)<q&&Math.abs(o.y-g.y)<q)g.x=o.x+q});
 for(const g of gs){used.push([g.x-hw,g.y-hw,g.x+hw,g.y+hw]);const n=g.a.length,x=g.a[0],t=n>1?`${CAT[g.c][0]} ${n}건`:x.title,far=n===1&&!x.warn&&lv>=1&&x.unit.length<LV[Math.min(lv,2)].len;
  L.marker(map.containerPointToLatLng([g.x,g.y]),{icon:L.divIcon({html:mk(x,n>1?n:0).replace('class="mk ',`class="mk ${far?'wide ':''}`),className:'',iconSize:z<9?[24,24]:[30,30]}),title:t,alt:t,zIndexOffset:({event:0,issue:400,disaster:500,accident:900}[g.c]||0)+(x.severity||0)*20}).on('click',()=>n>1?list(t,[...new Set(g.a.map(y=>y.id))].map(i=>items.find(y=>y.id===i))):item(items.find(y=>y.id===x.id)||x)).addTo(marks)}}
 // 명소와 봉우리: 가까이 가면 명소가 먼저, 멀면 지역 이름이 먼저
 const spots=()=>{for(const p of T.places){if(p[3]>z||!vb.contains([p[1],p[2]]))continue;const at=spot(p[1],p[2],p[0].length*12+8,30,[[0,9]]);if(!at)continue;
  L.marker([p[1],p[2]],{icon:div(`<div class="pl"><i></i>${esc(p[0])}</div>`),title:p[0],alt:p[0],zIndexOffset:-200}).on('click',()=>place(p)).addTo(labels)}};
 const tops=(a,b)=>{for(const p of T.peaks){if(p[4]<a||p[4]>b||p[4]>z||!vb.contains([p[2],p[3]]))continue;const at=spot(p[2],p[3],p[0].length*11+40,18,p[4]<=9?[[0,0],[0,14],[0,-14],[0,24],[0,-24]]:[[0,0]]);if(!at)continue;
  L.marker(at,{icon:div(`<div class="pk">▲ ${esc(p[0])} <small>${p[1]}m</small></div>`),interactive:false,zIndexOffset:-300}).addTo(labels)}};
 if(z>=8.5)tops(0,8);if(z>=10)spots();
 // 지금 단위의 이름과 값
 if(lv>0){const us=[...U.values()].filter(u=>(lv<2?u.lv===1:u.lv===2||u.lv===1&&!emd.get(u.c)?.layer)&&vb.contains([u.la,u.lo])).map(u=>[u,val(u)]).sort((a,b)=>(b[1].basis==='observed')-(a[1].basis==='observed'));
  for(const[u,w]of us){const est=w.basis==='estimated'||!!w.from&&w.from!==u.c,v=w.basis?(est?'약 ':'')+num(w[vk()]):'',ll=spot(u.la,u.lo,Math.max(u.n.length*11.5,54)+4,34,lv===1?RING.slice(0,13):RING.slice(0,25));if(!ll)continue;
   L.marker(ll,{icon:div(`<div class="u ${est?'est':''}"><span>${esc(u.n)}</span><span class="r">${vk()==='t'&&w.icon&&!est?wi(w.icon):''}${v}</span></div>`),title:u.n,alt:`${u.n} ${v}`}).on('click',()=>region(u)).addTo(labels)}}
 if(z>=8){if(z<10)spots();tops(z>=8.5?9:0,99)}
 const c=map.getCenter(),s=lv>0&&SGG.find(u=>has(u,c.lat,c.lng)),here=s&&(lv>=2&&[...U.values()].find(u=>u.lv===2&&u.c.startsWith(s.c)&&has(u,c.lat,c.lng))||s);
 $('#time').textContent=here?`${full(here)} · ${T0?tlab():hm(wx.doc.observed_at)}`:T0?`${tlab()} ${TM?BN[TM.kind]:''}`:base;
 $$('#steps button').forEach((b,i)=>b.setAttribute('aria-current',i===lv));
 const tog=(l,b)=>b?l.addTo(map):l.remove();water();relief.setOpacity(sat?0:st?(street.ok?.35:.55):1);roads();tog(rail,z>=10&&!stOn()&&!hyb());tog(wl,on.disaster&&z>=5);street?.set(z>=STREET,sat);note()};
$('#steps').innerHTML=LV.map(l=>`<button>${esc(l.name)}</button>`).join('');
$$('#steps button').forEach((b,i)=>b.onclick=()=>{$('#sheet').hidden=true;i?map.setZoom(i===LV.length-1?15:LV[i].zoom+.5):home()});
// ── 흐르는 바람과 위성 구름 ──
const flow=Live.wind(map,()=>T0?(TM?SGG.map(u=>{const m=TM.u.get(u.c)||TM.u.get(u.c.slice(0,2));return m&&{lat:u.la,lon:u.lo,wind_ms:m.w,wind_dir_deg:m.d}}).filter(Boolean):[]):places);let cloudOK=true;
const sky=C.sat&&Live.cloud(map,C.sat,ok=>{cloudOK=ok;legend();note()});
const motion=()=>{flow.set(layer==='w');sky&&sky.set(layer==='c')};
const legend=()=>{const l=LY[layer];let a;$$('#layers button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===layer));
 if(layer==='c'){const n=sky.times.length;$('#legend').innerHTML=n?`<div class="tl"><button id="play" aria-label="${sky.playing?'멈춤':'재생'}">${sky.playing?'❚❚':'▶'}</button><input type="range" min="0" max="${n-1}" value="${sky.times.indexOf(sky.cur)}" aria-label="구름 사진 시각"><b>${hm(sky.cur)}</b></div>`:`<p class="sub" style="margin:4px 0">${cloudOK?'위성 사진을 찾는 중이에요':'지금은 위성 사진을 못 불러와요'}</p>`;
  if(n){$('#play').onclick=()=>sky.play(legend);$('#legend input').oninput=e=>{sky.pick(sky.times[e.target.value]);$('#legend b').textContent=hm(sky.cur);$('#play').textContent='▶'}}return}
 if(layer==='t'){const v=(T0?SGG.map(u=>val(u).t):places.map(p=>p.temp_c)).filter(x=>x!=null);if(!v.length)v.push(0,10);let lo=Math.floor(Math.min(...v)/2)*2,hi=Math.ceil(Math.max(...v)/2)*2;const s=Math.max(2,Math.ceil((hi-lo)/16)*2);a=[];for(let t=lo;t<hi+s;t+=s)a.push(t)}else a=l.n;
 $('#legend').innerHTML=`<div class="bar" style="background:linear-gradient(90deg,${a.map(l.c)})"></div><div class="nums">${a.map((t,i)=>`<span>${t}${layer==='t'?'°':i===a.length-1?l.u:''}</span>`).join('')}</div>`};
// ── 설명창 ──
const show=h=>{const s=$('#sheet');s.innerHTML=`<button class="x" aria-label="닫기">×</button>${h}`;s.hidden=false;s.scrollTop=0;s.querySelector('.x').onclick=()=>s.hidden=true};
new MutationObserver(()=>{const h=$('#sheet').hidden;$('#dock').style.visibility=h||wide()?'':'hidden';if(h)ring.clearLayers()}).observe($('#sheet'),{attributes:true});
const PREC={point:'정확한 위치',emd:'읍·면·동까지 확인',sgg:'시·군·구까지만 확인',sido:'시·도까지만 확인',sea:'바다 구역',sites:'확인된 자리 여러 곳',national:'한 곳으로 정할 수 없는 전국 소식'};
// ── 큰 소식의 자세한 내용: 모르는 칸은 "확인 안 됨"으로 쓰고, 주장은 누구 말인지 함께 적는다
const people=a=>a.map(c=>`${esc(c.text||(typeof c.n==='number'?c.n.toLocaleString('ko-KR')+'명':c.n))} (${esc(c.by||'집계한 곳 모름')})`).join(', '),
 from=a=>{const s=(a||[]).filter(s=>web(s.url));return s.length?` <small class="sub">${s.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(', ')}</small>`:''},
 more=x=>`${x.figures?.length?`<dl class="fig">${x.figures.map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}<small>${esc(f.change||'')}</small></dd></div>`).join('')}</dl>`:''}
 ${x.sites?.length?`<p><b>집회 자리 ${x.sites.length}곳</b></p>${x.sites.map(s=>`<div class="site"><b>${esc(s.name)}</b>${s.side?` <span class="chip">${esc(s.side)}</span>`:''}<br>${s.group?esc(s.group)+' · ':''}${s.start?`${esc(when(s.start))}${s.end?'~'+hm(s.end):' 시작'}`:'시작 시각 확인 안 됨'}<br>모인 사람: ${s.crowd?.length?people(s.crowd):'확인 안 됨'}${s.asks?`<br>요구: ${esc(s.asks)}`:''}${s.route?`<br>행진: ${esc(s.route)}`:''}${from(s.sources)}</div>`).join('')}`:''}
 ${x.claims?.length?`<p><b>양쪽 주장</b></p><ul>${x.claims.map(c=>`<li><b>${esc(c.who)}</b>: ${esc(c.text)}${from(c.sources)}</li>`).join('')}</ul>`:''}
 ${x.schedule?.length?`<p><b>다음 일정</b></p><ul>${x.schedule.map(s=>`<li>${esc(when(s.at))} ${esc(s.what)}${s.place?`, ${esc(s.place)}`:''}${from(s.sources)}</li>`).join('')}</ul>`:''}
 ${x.unconfirmed?.length?`<p><b>아직 확인되지 않은 것</b><br><span class="sub">${x.unconfirmed.map(esc).join(', ')}</span></p>`:''}`;
const item=x=>{if(window.Nav?.isOpen)return;ring.clearLayers();if(x.la!=null&&x.place.radius_km&&!x.warn&&x.place.precision!=='point'&&x.category!=='event')L.circle([x.la,x.lo],{radius:x.place.radius_km*1000,color:'#fff',weight:1.5,dashArray:'4 5',fillOpacity:.08,interactive:false}).addTo(ring);
 const c=CAT[x.category],src=x.sources.filter(s=>web(s.url)).filter((s,i,a)=>a.findIndex(t=>t.name===s.name)===i);
 show(`<span class="tag ${c[2]}">${c[0]}</span><h2>${esc(x.title)}</h2><p><b>${esc(span(x))}</b><br>${esc(x.place?.name)}</p><p><span class="chip">${esc(x.status_label)}</span>${x.category==='event'?'':`<span class="chip">크기 ${esc(x.severity_label)}</span>`}<span class="chip">${esc(x.verification_label)}</span></p><p>${esc(x.summary)}</p>${x.headline?.text?`<p class="sub">${esc(x.headline.name||'')} 제목: ${esc(x.headline.text)}</p>`:''}${x.crowd?.length?`<p><b>모인 사람</b><br>${people(x.crowd)}</p>`:''}${x.sides?.length?`<p><b>참가한 쪽</b> ${x.sides.map(esc).join(', ')}</p>`:''}${more(x)}
 ${x.history?.length?`<ul class="hist">${x.history.slice(-4).map(h=>`<li><time>${esc(when(h.at))}</time>${esc(h.text)}</li>`).join('')}</ul>`:''}<p class="sub">위치: ${x.warn?'시·군·구 단위로 발표':PREC[x.place?.precision]||'대략'} · ${esc(when(x.updated_at))} 갱신</p>
 <div class="go">${src.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</div>`)};
const rows=a=>a.map(x=>`<button class="row" data-i="${esc(x.id)}">${mk(x)}<span>${esc(x.title)}<small>${esc(span(x))} · ${esc(x.status_label)}</small></span></button>`).join('');
const bind=()=>{$$('#sheet .row').forEach(b=>b.onclick=()=>{const x=items.find(i=>i.id===b.dataset.i);if(!x)return;if(x.la!=null){const z=x.sites?.length?13:x.unit.length===2||x.warn?8:x.unit.length===5?10:12;map.setView([x.la,x.lo],Math.max(map.getZoom(),z))}item(x)});
 $$('#sheet [data-u]').forEach(b=>b.onclick=()=>{const u=U.get(b.dataset.u);if(!u)return;if(b.dataset.in){map.fitBounds([[u.b[1],u.b[0]],[u.b[3],u.b[2]]],{paddingTopLeft:[0,110],paddingBottomRight:[0,170],maxZoom:LV[Math.min(u.lv+1,3)].zoom+2});if(map.getZoom()<LV[u.lv+1].zoom)map.setView([u.la,u.lo],LV[u.lv+1].zoom);$('#sheet').hidden=true}else region(u)})};
const sortE=a=>[...a].sort((a,b)=>(a.status==='planned')-(b.status==='planned')||b.severity-a.severity||(b.updated_at>a.updated_at?1:-1));
const list=(t,a)=>{show(`<h2>${esc(t)}</h2>${a.length?rows(a):'<p>켜 둔 종류에 해당하는 소식이 없어요.</p>'}`);bind()};
// 바닷가처럼 경계 바로 밖이면 경계선이 가장 가까운 시·군·구로 본다(20km 안)
const lineD=(a,b,g)=>{let m=1e9;const f=c=>{if(typeof c[0]==='number'){const d=km(a,b,c[1],c[0]);if(d<m)m=d}else c.forEach(f)};f(g.coordinates);return m};
const nearS=(a,b)=>{const q=SGG.map(u=>[km(a,b,u.la,u.lo),u]).sort((x,y)=>x[0]-y[0]).slice(0,8).map(([,u])=>[lineD(a,b,u.f.geometry),u]).sort((x,y)=>x[0]-y[0])[0];return q[0]<20?q[1]:null};
const place=p=>{ring.clearLayers();if(p.pin)pinAt(p);const s=SGG.find(u=>has(u,p[1],p[2]))||nearS(p[1],p[2]),d=s&&at(2).find(u=>u.c.startsWith(s.c)&&has(u,p[1],p[2])),u=d||s,w=u&&val(u);if(!u)return;
 const around=sortE(items.filter(x=>vis(x)&&!x.warn&&x.la!=null&&km(x.la,x.lo,p[1],p[2])<8)),wr=items.filter(x=>x.warn&&live(x)&&areaHit(s.c,x.areas));
 show(`<div class="crumb">${path(u).map(x=>`<button data-u="${x.c}">${esc(x.n)}</button>›`).join('')}</div><h2>${esc(p[0])}</h2>${window.Nav?'<div class="go" style="margin:6px 0"><button class="row" id="route" style="justify-content:center;margin:0">여기로 길안내</button></div>':''}<p class="sub"><span class="chip">${esc(p[4])}</span>${w.basis?`<span class="basis ${w.basis}">${BN[w.basis]}</span> ${esc(u.n)} 값 · ${esc(when(vt()))}`:''}</p>
 ${w.basis?`<div class="big">${w.icon?wi(w.icon):''}<b>${w.basis==='estimated'?'약 ':''}${w.t==null?'-':(+w.t.toFixed(w.basis==='estimated'?0:1)||0)+'°'}</b><span>${esc(w.icon?.weather?.label||'')}<br><span class="sub">바람 ${w.w==null?'-':w.w.toFixed(1)+'m/s'}</span></span></div>`:'<p>'+(T0?'고른 시각의':'지금은')+' 날씨 자료가 없어요.</p>'}
 <p><b>8km 안 특이사항 ${around.length}건</b></p>${around.length?rows(around):'<p class="sub">지금 올라온 소식이 없어요.</p>'}${wr.length?`<p><b>이 지역 특보</b></p>${rows(wr)}`:''}${p.pin&&p[5]?'<p class="sub">가게나 시설은 문을 닫았거나 옮겼을 수 있어요.</p>':''}`);$('#route')&&($('#route').onclick=()=>Nav.open({to:{name:p[0],lat:p[1],lng:p[2]}}));bind()};
const fcSrc=(s=TM?.src||'')=>/open-meteo/i.test(s)?'<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>':/노르웨이/.test(s)?'<a href="https://www.met.no/" target="_blank" rel="noopener">노르웨이 기상청</a>':esc(s);
const BN={observed:'관측',forecast:'이 지점 예보',estimated:'주변값으로 어림',past:'지난 관측',fc:'예보'};
const NV=()=>!!window.Nav?.isOpen;
const region=u=>{if(NV())return;ring.clearLayers();const w=val(u),p=path(u).slice(0,-1),inn=sortE(items.filter(x=>vis(x)&&within(x,u))),ab=sortE(items.filter(x=>vis(x)&&!inn.includes(x)&&above(x,u)));
 L.geoJSON(u.f,{interactive:false,style:{color:'#fff',weight:2.5,fill:false}}).addTo(ring);
 const one=w.n===1?w.src?.[0]:null,ex=!w.feed&&w.n>1?[...w.src].sort((a,b)=>a.temp_c-b.temp_c):null;
 const how=w.basis==='observed'?(one?`관측소 ${esc(one.name)}`:`관측소 ${w.n}곳의 ${w.feed?'가운데 값':'평균'}`):w.basis==='estimated'?`안에 관측소가 없어요. 가장 가까운 곳은 ${esc(w.near?.name||'주변 관측소')} (약 ${w.km}km)`:w.basis==='past'||w.basis==='fc'?(w.from!==u.c?esc(U.get(w.from)?.n||'')+' 값':'')+(w.basis==='fc'&&TM?.src?` ${fcSrc()} 계산값(한국 기상청 예보 아님)`:''):'',sky1=w.icon?.weather?.from&&w.icon.weather.basis==='estimated'?`하늘 상태는 ${esc(w.icon.weather.from)} 관측소 기준`:'';
 show(`${p.length?`<div class="crumb">${p.map(x=>`<button data-u="${x.c}">${esc(x.n)}</button>›`).join('')}</div>`:''}<h2>${esc(u.lv?u.n:u.full)}</h2>${!w.basis?'<p>'+(T0?'고른 시각의':'지금은')+' 날씨 자료가 없어요.</p>':`<p class="sub"><span class="basis ${w.basis}">${BN[w.basis]}</span> ${how} · ${esc(when(vt()))}</p>
 <div class="big">${w.icon?wi(w.icon):''}<b>${w.basis==='estimated'?'약 ':''}${w.t==null?'-':(+w.t.toFixed(w.basis==='estimated'?0:1)||0)+'°'}</b><span>${esc(w.icon?.weather?.label||'')}${sky1?`<br><span class="sub">${sky1}</span>`:!w.feed&&w.basis==='estimated'?`<br><span class="sub">${esc(w.near.name)} 기준</span>`:''}</span></div>
 ${w.feed&&w.n>1&&w.lo!=null?`<p>관측소마다 <b>${w.lo}°</b>에서 <b>${w.hi}°</b>까지</p>`:''}
 ${ex?`<p>가장 낮은 곳 <b>${esc(ex[0].name)} ${ex[0].temp_c}°</b> · 가장 높은 곳 <b>${esc(ex.at(-1).name)} ${ex.at(-1).temp_c}°</b></p>`:''}
 <dl><div><dt>체감</dt><dd>${w.f==null?'-':(+w.f.toFixed(1)||0)+'°'}</dd></div><div><dt>${w.basis==='fc'?'1시간 비·눈':'오늘 비·눈'}</dt><dd>${amt(w.r)}</dd></div><div><dt>쌓인 눈</dt><dd>${w.s==null?'자료 없음':+w.s.toFixed(1)+'cm'}</dd></div><div><dt>바람</dt><dd>${w.w==null?'-':w.w.toFixed(1)+'m/s'}</dd></div></dl>`}
 <p><b>이 지역 특이사항 ${inn.length}건</b></p>${inn.length?rows(inn):'<p class="sub">지금 올라온 소식이 없어요.</p>'}${ab.length?`<p><b>더 넓은 지역에 해당</b></p>${rows(ab)}`:''}
 ${u.lv<2?`<div class="go"><button class="row" style="justify-content:center;margin:0" data-u="${u.c}" data-in="1">${esc(LV[u.lv+1].name)}로 나눠 보기</button></div>`:''}`);bind()};
field.on('click',e=>{L.DomEvent.stopPropagation(e);const c=e.layer.feature.properties.code;region(U.get(level()?c:c.slice(0,2)))});map.on('click',()=>$('#sheet').hidden=true);
$('#title').onclick=()=>show(`<h2>만능지도 읽는 법</h2><ul><li>확대할수록 시·도, 시·군·구, 읍·면·동으로 나뉘고, 지역을 누르면 그곳 날씨와 특이사항이 나와요.</li><li><b>관측</b>은 그 지역 안 관측소 값, <b>약</b>이 붙은 값은 안에 관측소가 없어 가까운 관측소들로 어림한 거예요. 지금 관측소는 ${places.length}곳이에요.</li><li>굵은 점선 테두리는 기상특보가 내려진 시·군·구예요. 산지나 평지만 해당할 때도 전체로 넓게 그려요.</li><li><b>길안내</b>는 출발지와 도착지를 고르면 길을 찾고, 달리는 동안 회전, 합류, 차로, 오르막과 내리막, 제한속도, 길 가까운 소식을 화면과 목소리로 알려 줘요. 실시간 교통은 없고 제한속도를 모르는 길이 많아요. 표지판과 신호가 늘 먼저예요. 내 위치는 기기 밖으로 나가지 않아요.</li><li>시간 막대를 왼쪽으로 밀면 지난 관측, 오른쪽으로 밀면 예보예요. 이틀 뒤까지 보여요.</li><li>바람의 흐르는 선은 관측소 바람을 이어 그린 거예요. 관측소에서 먼 바다는 비워 뒀어요.</li>${sky?'<li>구름은 약 30분에서 1시간 전 위성 적외선 사진이에요. 추운 밤에는 땅도 옅게 희어 보일 수 있어요.</li>':''}${C.satMap?`<li>위성지도는 2025년 사진을 구름 없이 이어 붙인 거예요. 한 점이 땅 10m라 건물 하나하나는 흐려요. ${airS==='ok'||airS==='wait'?'동네까지 확대하면 국토교통부 브이월드의 선명한 항공사진으로 바뀌어요. 찍은 날은 곳마다 달라요.':'건물은 그림 지도에서 끝까지 확대해 보세요.'}</li>`:''}<li>표시가 클수록 큰 일이고, 테두리가 점선인 표시는 더 넓은 지역까지만 확인됐다는 뜻이에요.</li></ul><p class="sub">특이사항은 프로그램이 공개 자료를 모아 정리한 것이라 틀릴 수 있어요. 급할 때는 재난문자와 119 안내를 따르세요.</p><p class="sub">자료: 기상청 · ${esc([...new Set(ev.doc.sources.map(s=>s.credit).filter(c=>c!=='기상청'))].join(' · ')).replace('gdeltproject.org','<a href="https://www.gdeltproject.org" target="_blank" rel="noopener">gdeltproject.org</a>')} · ${esc(M.credit)} · © OpenStreetMap contributors${street?' · 거리 지도 OpenFreeMap © OpenMapTiles':''} · 장소 목록 Overture Maps Foundation · Natural Earth · 지형 음영 Tilezen(SRTM, GMTED2010, ETOPO1)${sky?' · 위성 구름 NASA GIBS, 히마와리(일본 기상청)':''} · 예보 Open-Meteo.com, MET Norway(CC BY 4.0)</p>${street?.raster?`<p class="sub">이 기기에서는 거리 지도를 그림 방식으로 보여 줘요. (${esc(street.why)})</p>`:''}`);
$('#all').onclick=()=>{const a=sortE(items.filter(vis)),n=a.filter(x=>x.la==null&&x.place?.precision!=='sea');if(!n.length)return list('특이사항 전체',a);
 show(`<h2>전국 주요 소식</h2><p class="sub">한 곳을 짚을 수 없어 지도에 표시하지 않은 소식이에요.</p>${rows(n)}<h2 style="margin-top:16px">지도에 있는 특이사항</h2>${rows(a.filter(x=>!n.includes(x)))}`);bind()};
$('#sat')&&($('#sat').onclick=()=>{sat=!sat;satBtn();wz=-1;keep();paint();if(map.getZoom()<7.5)home();draw()});satBtn();
$('#zin').onclick=()=>map.zoomIn(1);$('#zout').onclick=()=>map.zoomOut(1);$('#home').onclick=()=>{$('#sheet').hidden=true;home()};
$$('#layers button').forEach(b=>b.onclick=()=>{layer=b.dataset.l;$('#tbar').hidden=layer==='c';if(layer==='c'&&T0!=null)timeTo(null);legend();paint();draw();motion();keep()});
// ── 검색 ──
const pinL=L.layerGroup().addTo(map),pinAt=p=>{pinL.clearLayers();L.marker([p[1],p[2]],{icon:div(`<div class="pin"><b>${esc(p[0])}</b><i></i></div>`),alt:p[0],zIndexOffset:3000}).on('click',()=>place(p)).addTo(pinL)};
const pathN=(c,self)=>{const u=U.get(c);if(u)return self===c&&u.lv===0?'':full(self===c?up(u)||u:u);return''};
const go=r=>{closeF();if(r.x){const x=r.x;if(x.la!=null)map.setView([x.la,x.lo],Math.max(map.getZoom(),x.warn?8:11));return item(x)}
 if(r.code){pinL.clearLayers();const lv=r.code.length===2?0:r.code.length===5?1:2;const u=U.get(r.code);if(u){map.fitBounds([[u.b[1],u.b[0]],[u.b[3],u.b[2]]],{paddingTopLeft:[0,110],paddingBottomRight:[0,wide()?40:innerHeight*.45],maxZoom:lv===2?14:12});return region(u)}
  map.setView([r.la,r.lo],13);const t0=Date.now(),w=setInterval(()=>{const v=U.get(r.code);if(v){clearInterval(w);region(v)}else if(Date.now()-t0>8000){clearInterval(w);show(`<h2>${esc(r.name)}</h2><p class="sub">${esc(r.sub)}</p>`)}},120);return}
 const z=r.k==='산'?12.5:r.k==='주소'?17:r.k==='공항'?14:16,p=[r.name,r.la,r.lo,0,r.k,!['주소','산','명소','역','지하철역','공항'].includes(r.k)];p.pin=true;map.setView([r.la-(wide()?0:.0018*2**(16-z)),r.lo],z);place(p)};
const FS=$('#srch'),closeF=q=>{FS.hidden=true;if(q!==true)$('#find').focus({preventScroll:true})};let fq=0,ft;
const suggest=async()=>{const q=$('#q').value.trim(),n=++fq,o=$('#res');if(!q){o.innerHTML='<p class="sub">지역, 역, 명소, 가게, 도로명 주소를 찾을 수 있어요.<br>예: 전주 한옥마을, 강남 카페, 세종대로 110</p>';return}
 let r;try{r=await Search.find(q,{T,items:items.filter(x=>x.title),at:map.getCenter(),path:pathN})}catch{if(n===fq)o.innerHTML='<p class="sub">검색 목록을 못 불러왔어요. 잠시 뒤 다시 해 주세요.</p>';return}
 if(n!==fq)return;if(!r.a.length){o.innerHTML=`<p class="sub">${q.length<2?'두 글자부터 가게와 장소도 찾아요.':'찾은 곳이 없어요. 다른 말로 찾아보세요. 도로명 주소는 “세종대로 110”처럼 써 주세요.'}</p>`;return}
 o.innerHTML=r.a.map((x,i)=>`<button type="button" class="res" data-i="${i}"><span class="k">${esc(x.k)}</span><span>${esc(x.name)}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span></button>`).join('')+(r.miss?'<p class="sub">일부 목록을 못 불러왔어요.</p>':'');o.scrollTop=0;
 o.querySelectorAll('button').forEach(b=>b.onclick=()=>go(r.a[b.dataset.i]))};
$('#find').onclick=()=>{$('#sheet').hidden=true;FS.hidden=false;$('#q').focus();$('#q').select();Search.ready().catch(()=>{});suggest()};
$('#q').oninput=()=>{clearTimeout(ft);ft=setTimeout(suggest,130)};$('#qx').onclick=()=>{if($('#q').value){$('#q').value='';$('#q').focus();suggest()}else closeF()};
FS.onsubmit=e=>{e.preventDefault();clearTimeout(ft);suggest().then(()=>$('#res .res')?.click())};FS.onkeydown=e=>{if(e.key==='Escape')closeF()};
// ── 시간 막대: 지난 관측 ← 지금 → 예보 ──
const tr=$('#trange'),hourOf=t=>Math.floor(t/H1)*H1,NOW=()=>hourOf(Date.now());let hrs=[];
const tlab=()=>{const d=new Date(T0),k=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',weekday:'short'}).format(d),y=t=>new Date(t+9*H1).toISOString().slice(0,10),g=(Date.parse(y(T0))-Date.parse(y(Date.now())))/864e5;return`${({'-1':'어제',0:'오늘',1:'내일',2:'모레'})[g]||k} ${new Date(T0+9*H1).getUTCHours()}시`};
const tset=()=>{const n=NOW();hrs=[...hist.map(Date.parse).filter(t=>t<n),null,...Array.from({length:48},(_,i)=>n+(i+1)*H1)];tr.max=hrs.length-1;const i=T0==null?hrs.indexOf(null):hrs.indexOf(T0);tr.value=i<0?(T0<n?0:hrs.length-1):i;
 const c=hrs.indexOf(null)/(hrs.length-1)*100;$('#tbar').style.setProperty('--now',c+'%');$('#tlabel').innerHTML=T0==null?'지금':`${tlab()}<small>${T0<n?'지난 관측':'예보'}</small>`;$('#tnow').hidden=T0==null;tr.setAttribute('aria-valuetext',T0==null?'지금':tlab());$('#tbar').classList.toggle('fut',T0>n)};
let tn=0,td,fcA='';const fcCredit=()=>{if(fcA)map.attributionControl.removeAttribution(fcA);fcA=TM?.kind==='fc'?'예보 '+fcSrc():'';if(fcA)map.attributionControl.addAttribution(fcA);$('#map').classList.toggle('fc',!!fcA)};const timeTo=t=>{T0=t;tset();clearTimeout(td);const n=++tn;TM=null;TMbad=TMno=false;
 const done=()=>{wxc=new Map();fcCredit();warns();cats();legend();paint();draw();flow.refresh();if(!$('#sheet').hidden)$('#sheet').hidden=true};if(t==null)return done();
 td=setTimeout(async()=>{try{const m=await Feeds.at(t,SGG,U);if(n!==tn)return;TM=m;TMno=!m;if(m)m.kst=new Date(t+9*H1).toISOString()}catch(e){if(n!==tn)return;TMbad=true;console.warn('시간 자료',e)}done()},120)};
tr.oninput=()=>timeTo(hrs[tr.value]);$('#tnow').onclick=()=>timeTo(null);
$('#tlabel').onclick=()=>{const k=t=>new Date(t+9*H1).toISOString().slice(0,16),d0=Math.floor((Date.now()+9*H1)/864e5)*864e5-9*H1,Q=[['어제 이 시각',NOW()-864e5],['오늘 밤 9시',d0+21*H1],['내일 아침 7시',d0+31*H1],['내일 낮 2시',d0+38*H1],['모레 아침 7시',d0+55*H1]].filter(([,t])=>t>NOW()||hist.some(h=>Date.parse(h)===t));
 show(`<h2>시간 고르기</h2><p class="sub">${hist.length?'지난 시각은 관측 기록, 앞으로는 예보예요.':'앞으로는 예보예요. 지난 시각은 관측 기록이 쌓이면 고를 수 있어요.'} 날씨 예보는 이틀 뒤까지 나오고, 그 뒤 날짜는 예정된 행사만 보여요. 앞날 지도에는 언제 끝나는지 아는 소식만 남아요.</p><div class="go">${Q.map(([n,t])=>`<button class="row qt" style="width:auto;margin:0" data-t="${t}">${n}</button>`).join('')}</div><p><label>날짜와 시각<br><input id="tin" type="datetime-local" step="3600" value="${k(T0??NOW())}" min="${k(hist[0]?Date.parse(hist[0]):NOW())}" max="${k(NOW()+90*864e5)}"></label></p><div class="go"><button class="row" id="tgo" style="justify-content:center;margin:0">이 시각으로 보기</button></div>`);
 $$('.qt').forEach(b=>b.onclick=()=>{$('#sheet').hidden=true;timeTo(+b.dataset.t)});$('#tgo').onclick=()=>{const t=Date.parse($('#tin').value+':00+09:00');if(!isFinite(t))return;$('#sheet').hidden=true;const h=hourOf(t);timeTo(h===NOW()?null:h)}};
// ── 길안내 ── 지도가 보여 주는 소식과 날씨만 넘긴다. 위치는 기기 밖으로 보내지 않는다
if(window.MapNav){const sg=(la,lo)=>SGG.find(u=>has(u,la,lo)),nearE=(la,lo)=>{const s=sg(la,lo);if(!s)return'';const e=at(2).find(u=>u.c.startsWith(s.c)&&has(u,la,lo));return e?s.n+' '+e.n:s.n};
 // 지나는 시각의 예보: 시간 막대와 같은 자료에서 시·군·구 값을 읽는다
 const fcAt=async P=>Promise.all(P.map(async p=>{const u=sg(p.la,p.lo)||nearS(p.la,p.lo);if(!u)return null;const m=await Feeds.at(hourOf(p.at),SGG,U).catch(()=>null),v=m?.kind==='fc'&&[u.c,u.c.slice(0,2)].map(c=>m.u.get(c)).find(v=>v?.t!=null);if(!v)return null;fcN=m.src;const k=v.i&&v.i!=='none'?v.i:'none';return{t:v.t,wind:v.w,sky:WL[k]||'',icon:k,wet:(v.r||0)>0||/rain|snow|sleet|shower|fog/.test(k)}}));let fcN='';
 const nav=window.Nav=MapNav.mount({map,data:'../data/nav',searchPlaces:q=>Search.find(q,{T,items:[],at:map.getCenter(),path:pathN}).then(r=>r.a.map(x=>({...x,sub:x.sub||x.k}))),nameAt:nearE,regionAt:(la,lo)=>sg(la,lo)?.c,
  getEvents:()=>ev.list,getWeather:()=>wx.doc,forecast:fcAt,forecastCredit:()=>fcSrc(fcN),
  onOpen(){document.body.classList.add('nv-on');$('#sheet').hidden=true;closeF(true);ring.clearLayers();flow.set(false);if(T0>Date.now()&&!nv0){nv0=true;nav.setDeparture(T0)}},
  onClose(){document.body.classList.remove('nv-on');nv0=false;motion()},
  onTime(t){const h=t==null?null:hourOf(t),v=h==null||h<=NOW()||h>NOW()+48*H1?null:h;if(v!==T0)timeTo(v)}});let nv0=false;
 $('#navi').onclick=()=>nav.open();
 const sh=document.querySelector('.nv-sheet');new ResizeObserver(()=>document.body.style.setProperty('--nvb',wide()||sh.hidden?0:sh.offsetHeight+'px')).observe(sh)}else $('#navi').remove();
// ── 지역 저장, 친구와 위치 나누기 ──
const SO={map,bar:$('#zoom'),config:C,nameAt:(la,lo)=>{const u=SGG.find(u=>has(u,la,lo))||nearS(la,lo);return u?u.n:''},isSat:()=>sat,onOpen(){$('#sheet').hidden=true;closeF(true);window.Nav?.isOpen&&Nav.close()}};
window.Offline=window.MapOffline?.mount({...SO,onNet(ok){if(ok){lastW=lastE=0;tick()}}});window.Together=window.MapTogether?.mount(SO);
const getHist=()=>Feeds.history().then(h=>{hist=h;tset()}).catch(()=>{});tset();getHist();
map.on('zoomend',paint);map.on('moveend',()=>{needEmd();draw()});
const all=()=>{stamp();legend();paint();draw()};$('#tbar').hidden=layer==='c';takeW();takeE();needEmd();all();motion();
// ── 새로 고침: 화면을 보고 있을 때만 ──
let busy=false,lastW=Date.now(),lastE=Date.now();
const tick=async()=>{if(document.hidden||busy)return;busy=true;try{const n=Date.now();
 if(n-lastE>=6e4){lastE=n;ev=await Feeds.events();takeE();stamp();draw();window.Nav?.isOpen&&Nav.refresh()}
 if(n-lastW>=6e5){lastW=n;wx=await Feeds.weather();takeW();all();flow.refresh();getHist()}sky&&sky.refresh()}catch(e){console.warn('새로 고침 실패',e)}finally{busy=false}};
setInterval(tick,5000);document.addEventListener('visibilitychange',tick);
window.__map=map;window.__t={region,go,timeTo,street,get TM(){return TM},get T0(){return T0},get UV(){return UV},flow,sky,T,place,get items(){return items},get places(){return places},U,val,level,within,above,emd};
}).catch(e=>{$('#msg').hidden=false;$('#msg').textContent='지도 자료를 불러오지 못했어요. 새로고침해 주세요.';console.error(e)});
}
