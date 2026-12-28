// 길 위의 날씨와 특이사항. 자료는 지도에서 받은 것만 쓰고, 지나는 시각에 맞는 것만 붙인다.
(function(G){
const{dist}=G.NavGeo,H=36e5;
const SKIP=new Set(['ship','water','quake','economy','politics','court','society','sports_result']);
function nearest(R,la,lo){let b=1e12,s=0;const P=R.pts;const st=Math.max(1,Math.floor(P.length/4000));for(let i=0;i<P.length;i+=st){const d=dist(la,lo,P[i][0],P[i][1]);if(d<b){b=d;s=R.cum[i]}}return{d:b,s}}
const ms=x=>x?Date.parse(x):NaN;
// 어는 길: 기온이 1도 아래이고, 비·눈이 왔거나 안개가 낀 곳의 다리·굴 끝·가파른 길·높은 곳
function ice(R,W){const o=[];for(const a of R.alerts){if(!['bridge','up','down','tunnel'].includes(a.k))continue;const w=W.find(x=>x.s0<=a.s&&x.s1>=a.s);if(!w||w.t==null||w.t>1)continue;const wet=w.wet;const why=a.k==='bridge'?'다리 위':a.k==='tunnel'?'터널 앞뒤':a.k==='up'?'오르막':'내리막';if(!wet&&!(w.t<=-3&&(a.k==='down'||a.k==='up')&&a.g>=7))continue;o.push({k:'ice',s:a.s,end:a.end,wet,part:why,t:Math.round(w.t),why:`${why}, 기온 ${Math.round(w.t)}도`})}
 const r=[];for(const x of o)if(!r.length||x.s-r.at(-1).s>8000)r.push(x);return r}
async function attach(R,{depart=Date.now(),now=Date.now(),events=[],stations=[],observedAt=null,regionAt=null,forecast=null}={}){
 const T=NavGuide.timeAt,A=R.alerts=R.alerts.filter(a=>!['event','weather','ice'].includes(a.k)),info=[];
 // 날씨: 15km쯤마다 한 곳
 const n=Math.max(2,Math.min(28,Math.ceil(R.dist/15000)+1)),smp=[];for(let i=0;i<n;i++){const s=R.dist*i/(n-1),p=NavGuide.at(R,s);smp.push({s,la:p.la,lo:p.lo,at:depart+T(R,s)*1000})}
 const live=stations.filter(x=>x.temp_c!=null&&x.status!=='missing'&&x.status!=='stale'),sky=stations.filter(x=>x.weather&&x.weather.code!=='unknown'&&x.status!=='missing');
 const ob=ms(observedAt),near=(L,p,km)=>{let b=null,m=km*1000;for(const x of L){const d=dist(p.la,p.lo,x.lat,x.lon);if(d<m){m=d;b=x}}return b&&{x:b,km:m/1000}};
 let fc=null;if(forecast&&smp.some(p=>p.at-now>1.5*H))try{fc=await forecast(smp)}catch{fc=null}
 smp.forEach((p,i)=>{const soon=Math.abs(p.at-now)<=1.5*H;if(soon){const a=near(live,p,25),b=near(sky,p,45);if(a){p.t=a.x.temp_c;p.wind=a.x.wind_ms;p.src='관측';p.wet=(a.x.rain_day_mm||0)>0||(b&&/비|눈|소나기|진눈깨비|안개/.test(b.x.weather.label));p.sky=b?b.x.weather.label:'';p.icon=b?b.x.weather.icon:'none'}}else if(fc&&fc[i]){Object.assign(p,fc[i],{src:'예보'})}});
 R.weather=smp;R.weatherNote=smp.every(p=>p.t!=null)?'':smp.some(p=>p.at-now>1.5*H)&&!forecast?'later':'part';
 const W=smp.map((p,i)=>({...p,s0:i?(smp[i-1].s+p.s)/2:0,s1:i<n-1?(p.s+smp[i+1].s)/2:R.dist}));
 for(const w of W)if(w.t!=null&&/비|눈|소나기|진눈깨비|안개|천둥/.test(w.sky||'')){const L=A.filter(a=>a.k==='weather').at(-1);if(L&&L.sky===w.sky)continue;A.push({k:'weather',s:w.s0,sky:w.sky,icon:w.icon,title:w.sky,sub:`${Math.round(w.t)}도, ${w.src}`,sayText:`앞쪽에 ${w.sky} ${w.src==='예보'?'예보가 있습니다':'소식이 있습니다'}. 속도를 줄이세요`})}
 // 특이사항
 for(const x of events){if(SKIP.has(x.kind)||!x.place)continue;const from=ms(x.starts_at||x.happened_at||x.reported_at),to=ms(x.ends_at||x.expires_at);
  if(x.status==='ended')continue;
  if((x.areas||[]).length&&regionAt&&x.category==='disaster'){const set=new Set(x.areas);let first=null;for(let s=0;s<=R.dist;s+=Math.max(1500,R.dist/60)){const p=NavGuide.at(R,s),c=regionAt(p.la,p.lo);if(c&&set.has(c)){first=s;break}}if(first==null)continue;const t=depart+T(R,first)*1000;if(t>to||t<from-H)continue;info.push({title:x.title,sub:'지나는 지역에 내려진 특보',s:first,id:x.id,wide:true,cat:x.category});continue}
  const P=x.sites?.length?x.sites.map(v=>({lat:v.lat,lon:v.lon,r:.3})):[{lat:x.place.lat,lon:x.place.lon,r:x.place.radius_km??3}];for(const q of P){if(q.lat==null)continue;const h=nearest(R,q.lat,q.lon),km=h.d/1000,t=depart+T(R,h.s)*1000;if(t>to||t<from-H/2)continue;
   if(q.r<=2&&km<=Math.max(.35,q.r*.8)){A.push({k:'event',s:Math.max(0,h.s-200),title:x.title,sub:q.r>.5?`위치는 ${x.place.name} 부근까지만 확인됨`:'길 가까이',place:q.r>.5?'정확한 위치는 확인되지 않았습니다':'',id:x.id,cat:x.category,sev:x.severity,km})}
   else if(km<=q.r+1)info.push({title:x.title,sub:`${x.place.name} 어딘가, 길 위인지 확인 안 됨`,s:h.s,id:x.id,wide:true,cat:x.category})}}
 A.push(...ice(R,W));A.sort((a,b)=>a.s-b.s);R.region=info.sort((a,b)=>a.s-b.s);R.memory=NavGuide.memory(R,R.steps,A);return R}
// Open-Meteo 예보(돈을 벌지 않는 사이트만, 열쇠 없음). 좌표는 0.1도로 뭉뚱그려 보낸다
const WMO=c=>c==null?['','none']:c===0?['맑음','sun']:c<=2?['구름 조금','sun-cloud']:c===3?['흐림','cloud']:c<=48?['안개','fog']:c<=57?['이슬비','rain']:c<=65?['비','rain']:c<=67?['어는 비','sleet']:c<=77?['눈','snow']:c<=82?['소나기','shower']:c<=86?['눈','snow']:['천둥번개','thunder'];
const openMeteo=(get=u=>fetch(u).then(r=>r.json()))=>async P=>{const u=`https://api.open-meteo.com/v1/forecast?latitude=${P.map(p=>p.la.toFixed(1))}&longitude=${P.map(p=>p.lo.toFixed(1))}&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m&wind_speed_unit=ms&timeformat=unixtime&timezone=GMT&forecast_days=8`;let d=await get(u);if(!Array.isArray(d))d=[d];return P.map((p,i)=>{const h=d[i]?.hourly;if(!h)return null;const k=Math.round((p.at/1000-h.time[0])/3600);if(k<0||k>=h.time.length)return null;const[sky,icon]=WMO(h.weather_code[k]);const wet=[k-3,k-2,k-1,k].some(j=>j>=0&&h.precipitation[j]>0);return{t:h.temperature_2m[k],wind:h.wind_speed_10m[k],sky,icon,wet}})};
G.NavAlong={attach,nearest,openMeteo};
})(typeof window==='undefined'?globalThis:window);
