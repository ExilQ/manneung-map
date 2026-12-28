// 자료 읽기: 날씨 피드(1시간)와 특이사항 피드(1분). 못 읽으면 마지막 값, 그것도 없으면 저장본을 쓴다.
window.Feeds=(()=>{
const C=window.MAP_CONFIG,trim=u=>u.replace(/\/+$/,'');
const get=async u=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);try{const r=await fetch(u,{signal:a.signal,cache:'no-cache'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}};
// 보는 순간의 시각으로 오래된 정도를 다시 계산한다(날씨 피드의 client/weather-feed.mjs와 같은 규칙)
const age=(d,now)=>{if(!d.observed_at)return d;const b=Date.parse(d.observed_at),l=['fresh_until','stale_after','hide_after'].map(k=>Date.parse(d[k])-b);
 return{...d,places:d.places.map(p=>{if(!p.observed_at||p.status==='missing')return{...p,status:'missing'};const a=now-Date.parse(p.observed_at);return{...p,status:a<=l[0]?'fresh':a<=l[1]?'late':a<=l[2]?'stale':'missing'}})}};
const merge=(docs,key)=>({...docs[0],[key]:docs.flatMap(d=>d[key])});
const one=(base,file,key)=>{let last=null,saved=false;return async()=>{
 const load=b=>Promise.all(C.countries.map(c=>get(`${b}/v1/${c}/${file}`))).then(d=>merge(d,key));
 if(base){try{last=await load(trim(base));saved=false;return{doc:last,saved,ok:true}}catch{if(last)return{doc:last,saved,ok:false}}}
 if(!last||!saved){last=await load('../data');saved=true}return{doc:last,saved,ok:!base}}};
// 전국 관측소 약 740곳과 시·도, 시·군·구 값. 이것을 못 읽으면 관측소 97곳 파일로 버틴다
const st=one(C.weather,'stations.json','places'),u0=one(C.weather,'units/sido.json','units'),u1=one(C.weather,'units/sgg.json','units'),emdL={};
const units=(d,now)=>d.hide_after&&now>Date.parse(d.hide_after)?[]:d.units;
const w=one(C.weather,'latest.json','places'),e=one(C.events,'events.json','events');
return{
 async weather(now=Date.now()){let r,un=[];try{const[a,b,c]=await Promise.all([st(),u0(),u1()]);if(a.saved!==b.saved||a.saved!==c.saved)throw Error('섞임');r=a;un=[b,c].flatMap(x=>a.saved?x.doc.units:units(x.doc,now))}catch{r=await w()}
  return{...r,doc:r.saved?r.doc:age(r.doc,now),units:un}},
 async emdWeather(cc,sido,now=Date.now()){const k=cc+sido;emdL[k]??=one(C.weather,`units/emd/${sido}.json`,'units');const r=await emdL[k]();return r.saved?r.doc.units:units(r.doc,now)},
 async events(now=Date.now()){const r=await e();const news=x=>x.sources.length&&x.sources.every(s=>/연합뉴스/.test(s.name));
  return{...r,late:!r.saved&&now-Date.parse(r.doc.generated_at)>6e5,list:r.doc.events.filter(x=>(r.saved||!x.expires_at||Date.parse(x.expires_at)>now)&&!(C.hideNewsOnly&&news(x)))}},
 json:get}})();
