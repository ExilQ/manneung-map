// 자료 읽기: 날씨 피드(1시간)와 특이사항 피드(1분). 못 읽으면 마지막 값, 그것도 없으면 저장본을 쓴다.
window.Feeds=(()=>{
const C=window.MAP_CONFIG,trim=u=>u.replace(/\/+$/,'');
const get=async u=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);try{const r=await fetch(u,{signal:a.signal,cache:'no-cache'});if(!r.ok)throw Error(r.status);const d=await r.json(),s=r.headers.get('x-mmap-saved');if(s&&d&&typeof d==='object')Object.defineProperty(d,'_saved',{value:s});return d}finally{clearTimeout(t)}};
// 보는 순간의 시각으로 오래된 정도를 다시 계산한다(날씨 피드의 client/weather-feed.mjs와 같은 규칙)
const age=(d,now)=>{if(!d.observed_at)return d;const b=Date.parse(d.observed_at),l=['fresh_until','stale_after','hide_after'].map(k=>Date.parse(d[k])-b);
 return{...d,places:d.places.map(p=>{if(!p.observed_at||p.status==='missing')return{...p,status:'missing'};const a=now-Date.parse(p.observed_at);return{...p,status:a<=l[0]?'fresh':a<=l[1]?'late':a<=l[2]?'stale':'missing'}})}};
const merge=(docs,key)=>({...docs[0],[key]:docs.flatMap(d=>d[key]),_off:docs.some(d=>d._saved)}),born=d=>Date.parse(d.generated_at||d.observed_at)||0;
const one=(base,file,key)=>{let last=null,saved=false;return async()=>{
 const load=b=>Promise.all(C.countries.map(c=>get(`${b}/v1/${c}/${file}`))).then(d=>merge(d,key));
 if(base){try{const d=await load(trim(base));if(d._off&&last&&born(last)>=born(d))return{doc:last,saved,ok:false};last=d;saved=d._off;return{doc:last,saved,ok:!saved}}catch{if(last)return{doc:last,saved,ok:false}}}
 if(!last||!saved){last=await load('../data');saved=true}return{doc:last,saved,ok:!base}}};
// 전국 관측소 약 740곳과 시·도, 시·군·구 값. 이것을 못 읽으면 관측소 97곳 파일로 버틴다
const st=one(C.weather,'stations.json','places'),u0=one(C.weather,'units/sido.json','units'),u1=one(C.weather,'units/sgg.json','units'),emdL={};
const units=(d,now)=>d.hide_after&&now>Date.parse(d.hide_after)?[]:d.units;
const w=one(C.weather,'latest.json','places'),e=one(C.events,'events.json','events');
let fc=null;const H={};
return{
 async weather(now=Date.now()){let r,un=[];try{const[a,b,c]=await Promise.all([st(),u0(),u1()]);if(a.saved!==b.saved||a.saved!==c.saved)throw Error('섞임');r=a;un=[b,c].flatMap(x=>a.saved?x.doc.units:units(x.doc,now))}catch{r=await w()}
  return{...r,doc:r.saved?r.doc:age(r.doc,now),units:un}},
 async emdWeather(cc,sido,now=Date.now()){const k=cc+sido;emdL[k]??=one(C.weather,`units/emd/${sido}.json`,'units');const r=await emdL[k]();return r.saved?r.doc.units:units(r.doc,now)},
 async events(now=Date.now()){const r=await e();const news=x=>x.sources.length&&x.sources.every(s=>/연합뉴스/.test(s.name));
  return{...r,late:!r.saved&&now-Date.parse(r.doc.generated_at)>6e5,list:r.doc.events.filter(x=>(r.saved||!x.expires_at||Date.parse(x.expires_at)>now)&&!(C.hideNewsOnly&&news(x)))}},
 // ── 시간 막대 ── 지난 관측은 피드에 남은 기록만, 예보는 피드의 예보나 Open-Meteo 계산값
 async history(){if(!C.weather)return[];return(await get(`${trim(C.weather)}/v1/${C.countries[0]}/history/index.json`)).hours||[]},
 async at(t,sgg,U){const now=Math.floor(Date.now()/36e5)*36e5,cc=C.countries[0];
  if(t<now){const k=new Date(t+324e5).toISOString().slice(0,13).replace(/\D/g,'');const d=await(H[k]??=get(`${trim(C.weather)}/v1/${cc}/history/${k}.json`).catch(e=>{delete H[k];if(e.message==='404')return null;throw e}));if(!d)return null;
   return{kind:'past',u:new Map(d.units.filter(x=>x.temp_c!=null).map(x=>[x.id,{t:x.temp_c,f:x.feels_like_c,r:x.rain_day_mm,w:x.wind_ms,d:x.wind_dir_deg,i:x.icon||x.weather?.icon}]))}}
  if(t>now+49*36e5)return null;const f=await(fc&&Date.now()-fc.at<108e5?fc.p:(fc={at:Date.now(),p:load1(sgg,U).catch(e=>{fc=null;throw e})}).p),i=f.hours.indexOf(t);if(i<0)return null;
  return{kind:'fc',src:f.src,u:new Map([...f.units].map(([k,v])=>[k,{t:v.t[i],f:v.f?.[i],r:v.r[i],w:v.w[i],d:v.d?.[i],i:v.i[i]}]))}},
 json:get};
async function load1(sgg,U){
 if(C.weather)try{const d=await get(`${trim(C.weather)}/v1/${C.countries[0]}/forecast.json`);if(Date.parse(d.hours.at(-1))>Date.now()+12*36e5)return{src:d.source?.name||'',hours:d.hours.map(h=>Date.parse(h)),units:new Map(Object.entries(d.units))}}catch{}
 try{return await meteo(sgg)}catch(e){console.warn('Open-Meteo',e.message);return met(U)}}
// 시·도마다 한 곳만 묻는 두 번째 예보(노르웨이 기상청, CC BY 4.0). 사용량이 적은 사이트의 직접 요청은 약관에서 허용한다
async function met(U){if(!C.forecast2)throw Error('예보 없음');const S=[...U.values()].filter(u=>u.lv===0),h0=Math.floor(Date.now()/36e5)*36e5,hours=Array.from({length:49},(_,i)=>h0+i*36e5),units=new Map();
 const I=c=>/thunder/.test(c)?'thunder':/sleet/.test(c)?'sleet':/snow/.test(c)?'snow':/showers/.test(c)?'shower':/rain/.test(c)?'rain':/fog/.test(c)?'fog':/^cloudy/.test(c)?'cloud':/partly/.test(c)?'sun-cloud':'sun';
 await Promise.all(S.map(async(u,k)=>{await new Promise(r=>setTimeout(r,k*70));const x=await fetch(`${C.forecast2}?lat=${u.la.toFixed(2)}&lon=${u.lo.toFixed(2)}`);if(!x.ok)throw Error(x.status);const m=new Map((await x.json()).properties.timeseries.map(e=>[Date.parse(e.time),e.data])),g=f=>hours.map(h=>{const d=m.get(h);return d?f(d)??null:null});
  units.set(u.c,{t:g(d=>d.instant.details.air_temperature),r:g(d=>d.next_1_hours?.details.precipitation_amount),w:g(d=>d.instant.details.wind_speed),d:g(d=>d.instant.details.wind_from_direction),i:g(d=>d.next_1_hours&&I(d.next_1_hours.summary.symbol_code))})}));
 return{src:'노르웨이 기상청',hours,units}}
async function meteo(sgg){
 if(!C.forecast)throw Error('예보 없음');
 let s;try{s=JSON.parse(localStorage.mmapfc||'null')}catch{}
 if(!s||Date.now()-s.at>108e5||s.n!==sgg.length){const o=[];const q=k=>sgg.map(u=>u[k].toFixed(2)).join();
  const d=await get(`${C.forecast}?latitude=${q('la')}&longitude=${q('lo')}&hourly=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day&wind_speed_unit=ms&timeformat=unixtime&timezone=GMT&forecast_hours=50`);
  s={at:Date.now(),n:sgg.length,h:d[0].hourly.time,v:d.map(x=>{const h=x.hourly,n=k=>h[k].map(v=>v==null?null:Math.round(v*10)/10);return[n('temperature_2m'),n('apparent_temperature'),n('precipitation'),n('wind_speed_10m'),h.wind_direction_10m,h.weather_code]})};try{localStorage.mmapfc=JSON.stringify(s)}catch{}}
 const I=c=>c<=1?'sun':c===2?'sun-cloud':c===3?'cloud':c<50?'fog':c<66?'rain':c<68?'sleet':c<78?'snow':c<83?'shower':c<87?'snow':'thunder',units=new Map(),by={};
 sgg.forEach((u,j)=>{const[t,f,r,w,d,c]=s.v[j];units.set(u.c,{t,f,r,w,d,i:c.map(I)});(by[u.c.slice(0,2)]??=[]).push(units.get(u.c))});
 for(const k in by){const a=by[k],n=s.h.length,m=(q)=>Array.from({length:n},(_,i)=>{const v=a.map(x=>x[q][i]).filter(x=>x!=null).sort((x,y)=>x-y);return v.length?v[v.length>>1]:null});units.set(k,{t:m('t'),f:m('f'),r:m('r'),w:m('w'),d:a[0].d,i:Array.from({length:n},(_,i)=>{const c={};a.forEach(x=>c[x.i[i]]=(c[x.i[i]]||0)+1);return Object.entries(c).sort((x,y)=>y[1]-x[1])[0][0]})})}
 return{src:'Open-Meteo',hours:s.h.map(x=>x*1000),units}}
})();
