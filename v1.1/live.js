// 움직이는 것들: 관측소 바람을 이어 그린 흐름, 위성이 찍은 구름
window.Live=(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)');
const near=(a,b,c,d)=>Math.hypot((a-c)*111,(b-d)*111*Math.cos(a*Math.PI/180));
// ── 바람 ── 관측소에서 45km 넘게 떨어진 곳은 그리지 않는다
const wind=(map,get)=>{const pane=map.createPane('wind');pane.style.zIndex=440;pane.style.pointerEvents='none';
 const cv=L.DomUtil.create('canvas','',pane),g=cv.getContext('2d'),S=16;let on=false,raf=0,F=null,w=0,h=0,ps=[],last=0;
 const field=()=>{const st=get().filter(p=>p.wind_ms!=null&&p.wind_dir_deg!=null).map(p=>{const a=p.wind_dir_deg*Math.PI/180;return[p.lat,p.lon,-p.wind_ms*Math.sin(a),p.wind_ms*Math.cos(a)]});
  const nx=Math.ceil(w/S)+1,ny=Math.ceil(h/S)+1,u=new Float32Array(nx*ny),v=new Float32Array(nx*ny),ok=new Uint8Array(nx*ny);let any=0;
  const b=map.getBounds().pad(.6),s2=st.filter(s=>b.contains([s[0],s[1]])),use=s2.length>5?s2:st;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=map.containerPointToLatLng([i*S,j*S]);let a=0,x=0,y=0,m=1e9;
   for(const s of use){const d=near(c.lat,c.lng,s[0],s[1]);if(d<m)m=d;if(d>130)continue;const q=1/(d*d+25);a+=q;x+=q*s[2];y+=q*s[3]}
   if(m<45&&a){const k=j*nx+i;u[k]=x/a;v[k]=y/a;ok[k]=1;any++}}
  F=any?{nx,ny,u,v,ok}:null};
 const at=(x,y)=>{const i=x/S|0,j=y/S|0;if(!F||x<0||y<0||i>=F.nx-1||j>=F.ny-1)return null;const k=j*F.nx+i;if(!F.ok[k]||!F.ok[k+1]||!F.ok[k+F.nx])return null;
  const a=x/S-i,b=y/S-j,m=(q)=>(q[k]*(1-a)+q[k+1]*a)*(1-b)+(q[k+F.nx]*(1-a)+(F.ok[k+F.nx+1]?q[k+F.nx+1]:q[k+F.nx])*a)*b;return[m(F.u),m(F.v)]};
 const born=p=>{for(let t=0;t<12;t++){p.x=Math.random()*w;p.y=Math.random()*h;if(at(p.x,p.y))break}p.a=Math.random()*70+30|0;return p};
 const step=()=>{g.globalCompositeOperation='destination-in';g.fillStyle='rgba(0,0,0,.93)';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.lineWidth=1.5;g.lineCap='round';
  for(const[lo,hi,c]of[[0,3,'rgba(214,236,255,.6)'],[3,7,'rgba(255,255,255,.88)'],[7,99,'rgba(255,232,140,.98)']]){g.strokeStyle=c;g.beginPath();
   for(const p of ps){const q=p.q;if(!q)continue;const s=Math.hypot(q[0],q[1]);if(s<lo||s>=hi)continue;const k=.28+.5/Math.max(s,.6);g.moveTo(p.x,p.y);p.x+=q[0]*k;p.y+=q[1]*k;g.lineTo(p.x,p.y)}g.stroke()}
  for(const p of ps){if(--p.a<0)born(p);p.q=at(p.x,p.y);if(!p.q)p.a=0}};
 const loop=t=>{if(!on)return;raf=requestAnimationFrame(loop);if(document.hidden||t-last<32)return;last=t;step()};
 const reset=()=>{cancelAnimationFrame(raf);const s=map.getSize(),d=Math.min(devicePixelRatio||1,2);w=s.x;h=s.y;cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';g.setTransform(d,0,0,d,0,0);L.DomUtil.setPosition(cv,map.containerPointToLayerPoint([0,0]));
  if(!on)return;field();if(!F)return;ps=Array.from({length:Math.min(1400,w*h/420|0)},()=>born({}));for(const p of ps)p.q=at(p.x,p.y);
  if(still.matches){for(let i=0;i<28;i++){step();}return}raf=requestAnimationFrame(loop)};
 const clear=()=>{cancelAnimationFrame(raf);g.clearRect(0,0,w,h)};
 map.on('movestart zoomstart',clear);map.on('moveend resize',()=>on&&reset());
 return{set(v){on=v;v?reset():clear()},refresh(){if(on)reset()},get count(){return F?ps.length:0}}};
// ── 구름 ── 적외선 사진의 밝기를 구름의 진하기로 바꾼다
const cloud=(map,url,done)=>{const pane=map.createPane('cloud');pane.style.zIndex=435;pane.style.pointerEvents='none';
 const iso=t=>new Date(t).toISOString().slice(0,19)+'Z',src=(t,z,x,y)=>url.replace('{t}',iso(t)).replace('{z}',z).replace('{x}',x).replace('{y}',y);
 const G=L.GridLayer.extend({createTile(c,cb){const e=document.createElement('canvas');e.width=e.height=256;const im=new Image;im.crossOrigin='anonymous';
  im.onload=()=>{try{const g=e.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,256,256),a=d.data;
   for(let i=0;i<a.length;i+=4){const r=a[i],b=a[i+2],flat=Math.abs(r-b)<14&&Math.abs(r-a[i+1])<14;if(!a[i+3])continue;const v=flat?Math.max(0,Math.min(1,(r-143)/62)):1;a[i]=flat?240:255;a[i+1]=flat?246:255;a[i+2]=255;a[i+3]=v*(flat?215:240)}
   g.putImageData(d,0,0)}catch(x){}cb(null,e)};im.onerror=()=>cb(new Error('tile'),e);im.src=src(this.options.t,c.z,c.x,c.y);return e}});
 let times=[],ls=new Map(),cur=null,on=false,timer=0,found=0;
 const probe=(t,n)=>new Promise(r=>{const im=new Image;im.onload=()=>r(t);im.onerror=()=>r(n?probe(t-6e5,n-1):null);im.src=src(t,5,27,12)});
 const lay=t=>{if(!ls.has(t))ls.set(t,new G({t,pane:'cloud',maxNativeZoom:6,maxZoom:18,opacity:0,updateWhenZooming:false}));return ls.get(t)};
 const show=t=>{cur=t;for(const[k,l]of ls)l.setOpacity(k===t?1:0);const l=lay(t);if(on&&!map.hasLayer(l))l.addTo(map);l.setOpacity(1)};
 const find=async()=>{found=Date.now();const t=await probe(Math.floor((Date.now()-12e5)/6e5)*6e5,14);if(!t)return false;if(t===times.at(-1))return true;const live=cur==null||cur===times.at(-1);times=[6,5,4,3,2,1,0].map(i=>t-i*18e5);
  for(const[k,l]of ls)if(!times.includes(k)){l.remove();ls.delete(k)}if(live||!times.includes(cur))show(t);return true};
 const stop=()=>{clearInterval(timer);timer=0};
 return{get times(){return times},get cur(){return cur},get playing(){return!!timer},
  async set(v){on=v;if(!v){stop();for(const l of ls.values())l.remove();return}if(cur!=null)show(cur);if(!times.length||Date.now()-found>6e5){const ok=await find();if(on)done(ok)}else done(true)},
  async refresh(){if(on&&Date.now()-found>6e5){await find();if(on)done(times.length>0)}},
  pick(t){stop();show(t)},
  play(cb){if(timer){stop();return cb()}for(const t of times){const l=lay(t);if(!map.hasLayer(l))l.addTo(map)}let i=times.indexOf(cur);timer=setInterval(()=>{i=(i+1)%times.length;show(times[i]);cb()},650);cb()}}};
// ── 산과 골짜기 음영 ── 회색(128)은 그대로, 어두우면 그늘, 밝으면 볕. 화면 섞기 대신 투명도로 바꿔 휴대폰에서도 가볍다
const RP={},relief=o=>new(L.GridLayer.extend({createTile(c,cb){const e=document.createElement('canvas');e.width=e.height=512;const im=new Image;
 const b=o.box[c.z]||o.box.max,n=2**c.z,lo=x=>x/n*360-180,la=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI;if(lo(c.x+1)<b[0]||lo(c.x)>b[1]||la(c.y)<b[2]||la(c.y+1)>b[3]){setTimeout(()=>cb(null,e));return e}
 im.onload=()=>{const g=e.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);let d;try{d=g.getImageData(0,0,512,512)}catch{const p=e.closest('.leaflet-pane')||document.querySelector('.leaflet-relief-pane');if(p)p.style.mixBlendMode='hard-light';return cb(null,e)}const a=d.data;for(let i=0;i<a.length;i+=4){const v=a[i]-128;if(v<0){a[i]=6;a[i+1]=14;a[i+2]=28;a[i+3]=-v*2.05}else{a[i]=a[i+1]=a[i+2]=255;a[i+3]=v<3?0:v*1.5}}g.putImageData(d,0,0);cb(null,e)};
 im.onerror=()=>cb(null,e);if(o.pack)(RP[c.z]??=Feeds.json(`../data/relief/${c.z}.json`)).then(p=>{const b=p[c.x+'/'+c.y];b?im.src='data:image/webp;base64,'+b:cb(null,e)}).catch(()=>{delete RP[c.z];cb(null,e)});else im.src=`../data/relief/${c.z}/${c.x}/${c.y}.webp`;return e}}))(o);
return{wind,cloud,relief}})();
