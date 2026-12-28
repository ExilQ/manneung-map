// 만능지도 길찾기 엔진. 서버 없이 브라우저 안에서 길 조각(data/*.bin)을 읽어 찾는다.
(function(G){
const RAD=Math.PI/180,KX=111320,KY=110950;
const dist=(a,b,c,d)=>Math.hypot((a-c)*KY,(b-d)*KX*Math.cos((a+c)/2*RAD));
const bear=(a,b,c,d)=>(Math.atan2((d-b)*KX*Math.cos((a+c)/2*RAD),(c-a)*KY)/RAD+360)%360;
const turn=(i,o)=>((o-i+540)%360)-180; // 오른쪽이 +
// 등급: 0 고속 1 고속연결 2 국도급 3 연결 4 주요 5 연결 6 보조 7 연결 8 동네큰길 9 연결 10 일반 11 주택가 12 생활 13 서비스 14 배
const V0=[96,48,68,42,46,32,40,28,34,26,30,20,10,13,20],VF=[.95,.85,.9,.8,.84,.75,.82,.75,.8,.75,.8,.75,.7,.6,1];
const LVL=c=>c<=5||c===14?0:c<=9?1:2,isLink=c=>c<=9&&c%2===1;
const F={ONE:1,TUN:2,BRI:4,RB:8,TOLL:16,UNP:32,DEST:64,EXCL:128,NARROW:256,COV:512,STUB:1024,SCH:2048};
const grow=(a,n)=>{if(a.length>=n)return a;const b=new a.constructor(Math.max(n,a.length*2));b.set(a);return b};
class Heap{constructor(){this.k=[];this.v=[]}get size(){return this.k.length}
 push(k,v){const K=this.k,X=this.v;let i=K.length;K.push(k);X.push(v);while(i){const p=i-1>>1;if(K[p]<=k)break;K[i]=K[p];X[i]=X[p];i=p}K[i]=k;X[i]=v}
 pop(){const K=this.k,X=this.v,r=X[0],k=K.pop(),v=X.pop(),n=K.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];X[i]=X[c];i=c}K[i]=k;X[i]=v}return r}}
async function gunzip(r){const b=new Uint8Array(await r.arrayBuffer());if(b[0]!==31||b[1]!==139)return b;return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
class Router{
 constructor(base,opt={}){this.base=base.replace(/\/+$/,'');this.get=opt.fetch||(u=>fetch(u));this.jobs=new Map();this.T=[];this.nm=new Map();this.em=new Map();this.n=0;this.e=0;
  this.la=new Float64Array(4096);this.lo=new Float64Array(4096);this.nf=new Uint16Array(4096);this.nz=new Int16Array(4096);this.head=new Int32Array(4096).fill(-1);this.nT=new Int32Array(4096);this.nI=new Int32Array(4096);
  this.a=new Int32Array(8192);this.b=new Int32Array(8192);this.len=new Float32Array(8192);this.c=new Uint8Array(8192);this.f=new Uint16Array(8192);this.eT=new Int32Array(8192);this.eI=new Int32Array(8192);this.sg=new Uint8Array(8192);this.mf=new Uint8Array(8192);this.mb=new Uint8Array(8192);
  this.nx=new Int32Array(16384);this.bs=new Float32Array(16384);this.be=new Float32Array(16384);this.ban=new Map();this.only=new Map()}
 async init(){return this.idx??=(await(await this.get(this.base+'/index.json')).json())}
 tile(l,x,y){const k=`${l}/${x}_${y}`;if(!(k in this.idx.tiles))return null;if(!this.jobs.has(k)){this.jobs.set(k,(async()=>{for(let t=0;;t++)try{const r=await this.get(`${this.base}/${k}.bin`);if(!r.ok)throw Error('길 자료 '+r.status);this.add(await gunzip(r));return}catch(e){if(t>1){this.jobs.delete(k);throw e}await new Promise(r=>setTimeout(r,400*(t+1)))}})())}return this.jobs.get(k)}
 box(l,a0,o0,a1,o1){const s=this.idx.size[l]/1e5,J=[];for(let x=Math.floor(o0/s);x<=Math.floor(o1/s);x++)for(let y=Math.floor(a0/s);y<=Math.floor(a1/s);y++){const j=this.tile(l,x,y);if(j)J.push(j)}return Promise.all(J)}
 around(l,la,lo,km){const d=km/111,e=d/Math.cos(la*RAD);return this.box(l,la-d,lo-e,la+d,lo+e)}
 add(B){const dv=new DataView(B.buffer,B.byteOffset),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(B.subarray(4,4+hl)));let p=4+hl;const C={};
  for(const[k,n,len]of H.c){const o=new Int32Array(n);let q=p;for(let i=0;i<n;i++){let s=1,v=0,c;do{c=B[q++];v+=(c&127)*s;s*=128}while(c>127);o[i]=v%2?-(v+1)/2:v/2}C[k]=o;p+=len}
  const T={s:H.s,C},t=this.T.push(T)-1,N=C.ni.length,M=C.id.length;
  for(const k of['ni','nla','nlo','nz','id','a'])for(let i=1,x=C[k];i<x.length;i++)x[i]+=x[i-1];
  const pre=k=>{const x=C[k],o=new Int32Array(x.length+1);for(let i=0;i<x.length;i++)o[i+1]=o[i]+x[i];return o};T.g=pre('gn');T.z=pre('zn');T.v=pre('en');
  let m=this.n+N;for(const k of['la','lo','nf','nz','nT','nI'])this[k]=grow(this[k],m);{const h=this.head;this.head=grow(h,m);if(this.head!==h)this.head.fill(-1,h.length)}
  for(let i=0;i<N;i++){const g=C.ni[i];if(this.nm.has(g))continue;const j=this.n++;this.nm.set(g,j);this.la[j]=C.nla[i]/1e5;this.lo[j]=C.nlo[i]/1e5;this.nf[j]=C.nf[i];this.nz[j]=C.nz[i];this.nT[j]=t;this.nI[j]=i}
  m=this.e+M;for(const k of['a','b','len','c','f','eT','eI','sg','mf','mb'])this[k]=grow(this[k],m);for(const k of['nx','bs','be'])this[k]=grow(this[k],2*m);
  for(let i=0;i<M;i++){const g=C.id[i];if(this.em.has(g))continue;const e=this.e++;this.em.set(g,e);const A=this.nm.get(C.a[i]),Z=this.nm.get(C.a[i]+C.b[i]);
   this.a[e]=A;this.b[e]=Z;this.len[e]=C.ln[i]/10;this.c[e]=C.c[i];this.f[e]=C.f[i];this.mf[e]=C.mf[i];this.mb[e]=C.mb[i];this.eT[e]=t;this.eI[e]=i;
   let s=0;for(let k=T.v[i];k<T.v[i+1];k++)if(C.et[k]===1||C.et[k]===2)s++;this.sg[e]=s;
   const P=this.geom(e),n=P.length;let j=2,d=0;for(;j<n;j+=2){d=dist(P[0],P[1],P[j],P[j+1]);if(d>18)break}j=Math.min(j,n-2);const f0=bear(P[0],P[1],P[j],P[j+1]);let q=n-4;for(;q>=0;q-=2){if(dist(P[n-2],P[n-1],P[q],P[q+1])>18)break}q=Math.max(q,0);const l0=bear(P[q],P[q+1],P[n-2],P[n-1]);
   this.bs[2*e]=f0;this.be[2*e]=l0;this.bs[2*e+1]=(l0+180)%360;this.be[2*e+1]=(f0+180)%360;
   this.nx[2*e]=this.head[A];this.head[A]=2*e;if(!(C.f[i]&1)){this.nx[2*e+1]=this.head[Z];this.head[Z]=2*e+1}}
  if(C.bk)for(let i=0;i<C.bk.length;i++){const k=C.bf[i]+'_'+C.bn[i];const M2=C.bk[i]?this.only:this.ban;(M2.get(k)||M2.set(k,new Set).get(k)).add(C.bt[i])}
 }
 gid(e){const T=this.T[this.eT[e]];return T.C.id[this.eI[e]]}
 ngid(n){return this.T[this.nT[n]].C.ni[this.nI[n]]}
 geom(e){const T=this.T[this.eT[e]],i=this.eI[e],g0=T.g[i],k=T.g[i+1]-g0,o=new Array(2*k+4),A=this.a[e],Z=this.b[e];o[0]=this.la[A];o[1]=this.lo[A];let x=Math.round(o[1]*1e5),y=Math.round(o[0]*1e5);for(let j=0;j<k;j++){x+=T.C.gx[g0+j];y+=T.C.gy[g0+j];o[2*j+2]=y/1e5;o[2*j+3]=x/1e5}o[2*k+2]=this.la[Z];o[2*k+3]=this.lo[Z];return o}
 // 한 방향으로 달릴 때의 길 정보
 info(de){const e=de>>1,r=de&1,T=this.T[this.eT[e]],i=this.eI[e],C=T.C,s=k=>T.s[C[k][i]];const f=C.f[i];
  return{c:C.c[i],f,link:isLink(C.c[i]),name:s('nm'),ref:s('rf'),max:r?C.mb[i]:C.mf[i],lanes:r?C.lb[i]:C.lf[i],tl:r?s('tb'):s('tf'),dest:r?'':s('ds'),jref:s('jr'),st:s('st'),dur:C.du[i],len:this.len[e]}}
 events(de){const e=de>>1,r=de&1,T=this.T[this.eT[e]],i=this.eI[e],C=T.C,o=[];for(let k=T.v[i];k<T.v[i+1];k++){const t=C.et[k];o.push({t,d:r?this.len[e]-C.ed[k]:C.ed[k],v:t===8||t===9||t===11||t===5?T.s[C.ev[k]]:t===10?C.ev[k]/10:C.ev[k],x:t===8||t===3?T.s[C.ex[k]]:''})}return r?o.reverse():o}
 zs(de){const e=de>>1,T=this.T[this.eT[e]],i=this.eI[e],o=[];let v=this.nz[this.a[e]];for(let k=T.z[i];k<T.z[i+1];k++){v+=T.C.z[k];o.push(v/2)}return de&1?o.reverse():o}
 node(n){const T=this.T[this.nT[n]],i=this.nI[n];return{f:this.nf[n],name:T.s[T.C.nn[i]],ref:T.s[T.C.nr[i]],z:this.nz[n]/2}}
 from(de){return de&1?this.b[de>>1]:this.a[de>>1]}to(de){return de&1?this.a[de>>1]:this.b[de>>1]}
 outs(n){const o=[];for(let d=this.head[n];d>=0;d=this.nx[d])o.push(d);return o}
 allowed(p,q){if((p^q)===1){const n=this.to(p);return this.outs(n).length===1}if(!this.ban.size&&!this.only.size)return true;const k=this.gid(p>>1)+'_'+this.ngid(this.to(p)),g=this.gid(q>>1);return!(this.ban.get(k)?.has(g))&&!(this.only.has(k)&&!this.only.get(k).has(g))}
 speed(de){const e=de>>1,c=this.c[e],f=this.f[e],m=de&1?this.mb[e]:this.mf[e];if(c===14){const T=this.T[this.eT[e]],du=T.C.du[this.eI[e]];return du?this.len[e]/1000/(du/60):28}
  let v=m?Math.min(m*VF[c],c===0?105:c<=2?88:72):V0[c];if(f&F.RB)v=Math.min(v,24);if(f&F.UNP)v*=.6;if(f&F.NARROW&&c>=8)v=Math.min(v,24);return Math.max(v,5)}
 secs(de){return this.len[de>>1]/this.speed(de)*3.6}
 turnSecs(p,q){const n=this.to(p),t=turn(this.be[p],this.bs[q]),a=Math.abs(t),s=this.nf[n]&3;let c=s?6:0;if((p^q)===1)return 150;if(this.outs(n).length<=(this.f[q>>1]&1?1:2)&&!s)return a>100?4:0;if(a>150)c+=isLink(this.c[p>>1])||isLink(this.c[q>>1])?8:70;else if(t<-40)c+=s?16:9;else if(t>40)c+=s?4:4;return c}
 // 가까운 길 후보
 snap(la,lo,{r=250,moving=false,head=null,max=4}={}){const C=[],k=Math.cos(la*RAD)*KX;for(let e=0;e<this.e;e++){const L=this.len[e],A=this.a[e];if(Math.abs(this.la[A]-la)*KY>L+r||Math.abs(this.lo[A]-lo)*k>L+r)continue;const c=this.c[e];if(this.f[e]&F.STUB||c===14)continue;if(!moving&&(c<=1||this.f[e]&(F.TUN|F.EXCL)))continue;
   const P=this.geom(e);let best=1e9,at=0,s=0,pla=0,plo=0,bd=0;for(let i=0;i<P.length-2;i+=2){const x1=(P[i+1]-lo)*k,y1=(P[i]-la)*KY,x2=(P[i+3]-lo)*k,y2=(P[i+2]-la)*KY,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,-(x1*dx+y1*dy)/l)):0,d=Math.hypot(x1+dx*t,y1+dy*t),sl=Math.sqrt(l);if(d<best){best=d;at=s+sl*t;pla=P[i]+(P[i+2]-P[i])*t;plo=P[i+1]+(P[i+3]-P[i+1])*t;bd=(Math.atan2(dx,dy)/RAD+360)%360}s+=sl}
   if(best>r)continue;let dirs=this.f[e]&1?[0]:[0,1];if(head!=null)dirs=dirs.filter(d=>Math.abs(turn(head,(bd+180*d)%360))<60);if(dirs.length)C.push({e,d:best,t:s?at/s:0,la:pla,lo:plo,dirs,b:bd})}
  C.sort((x,y)=>x.d-y.d);if(!C.length)return[];const m=C[0].d;return C.filter(x=>x.d<=m*1.6+12).slice(0,max)}
 async near(la,lo,o={}){await this.init();for(const km of[.8,3,9]){await Promise.all([0,1,2].map(l=>this.around(l,la,lo,km)));const c=this.snap(la,lo,{r:km*1000*.9,...o});if(c.length)return c}return[]}
 // 한 번 찾기
 async find(O,D,{avoid={},pen=null,rl,rm,ports=null}={}){
  const N2=2*this.e+2,FIN=2*this.e,g=new Float64Array(N2).fill(Infinity),pr=new Int32Array(N2),done=new Uint8Array(N2),o0=O[0],d0=D[0],H=new Heap(),Dk=dist(o0.la,o0.lo,d0.la,d0.lo)/1000;
  const near=(n,km)=>dist(this.la[n],this.lo[n],o0.la,o0.lo)<km*1000||dist(this.la[n],this.lo[n],d0.la,d0.lo)<km*1000;
  const hv=avoid.motorway?25:27.8,nk=new Uint8Array(this.n),h=n=>dist(this.la[n],this.lo[n],d0.la,d0.lo)/hv;
  const cw=new Map();const w=de=>{let x=cw.get(de);if(x===undefined)cw.set(de,x=w0(de));return x};const w0=de=>{const e=de>>1,f=this.f[e],c=this.c[e];let s=this.secs(de)+this.sg[e]*6;if(c>=13)s=s*1.25+4;else if(c>=10)s*=1.12;if(f&F.DEST)s=s*3+30;if(f&F.UNP)s*=1.6;if(c===14)s=s*1.2+(avoid.ferry?36e4:f&4096?9000:3600);if(avoid.toll&&f&F.TOLL)s=s*12+600;if(avoid.motorway&&(c<=1||f&F.EXCL))s=s*12+600;if(avoid.unpaved&&f&F.UNP)s*=8;if(avoid.narrow&&f&F.NARROW)s*=3;if(pen?.has(e))s*=pen.get(e);return s};
  const goal=new Map();for(const x of D)for(const d of x.dirs){const de=2*x.e+d;goal.set(de,{t:d?1-x.t:x.t,x,ex:(x.d-d0.d)*.6})}
  const put=(de,c,p)=>{if(done[de]||g[de]<=c)return;g[de]=c;pr[de]=p;H.push(c+h(this.to(de)),de)};let fin2=-1;
  const st=new Map();for(const x of O)for(const d of x.dirs){const de=2*x.e+d,t=d?1-x.t:x.t;st.set(de,x);const ex=(x.d-o0.d)*.6;if(goal.has(de)&&goal.get(de).t>=t){const G0=goal.get(de);const c=(G0.t-t)*w(de)+ex+G0.ex;if(g[FIN]>c){g[FIN]=c;pr[FIN]=-2-de;H.push(c,FIN)}}put(de,(1-t)*w(de)+ex,-1)}
  const far=Dk>130&&!avoid.toll&&!avoid.motorway&&!ports;let pops=0,fde=-1;
  while(H.size){const de=H.pop();if(done[de])continue;done[de]=1;if(de===FIN){fde=pr[FIN];break}
   if(++pops%30000===0)await new Promise(r=>setTimeout(r));
   const n=this.to(de),c0=g[de],K=nk[n]||(nk[n]=near(n,rl)||ports&&ports.some(p=>Math.abs(p[1]-this.la[n])<.035&&Math.abs(p[0]-this.lo[n])<.042)?3:near(n,rm)?2:far&&!near(n,55)?4:1),L1=K===3,L2=K===2||K===3;
   for(let q=this.head[n];q>=0;q=this.nx[q]){const cc=this.c[q>>1],l=LVL(cc);if(K===4&&(cc===4||cc===5))continue;if(l===2&&!L1||l===1&&!L2)continue;if(!this.allowed(de,q))continue;let base=c0+this.turnSecs(de,q);if(pr[de]>=0&&this.len[de>>1]<45&&Math.abs(turn(this.be[pr[de]],this.bs[q]))>152&&!(this.f[de>>1]&F.RB))base+=80;if(goal.has(q)){const G0=goal.get(q),c=base+G0.t*w(q)+G0.ex;if(g[FIN]>c){g[FIN]=c;pr[FIN]=de;fin2=q;H.push(c,FIN)}}put(q,base+w(q),de)}}
  this.pops=pops;if(!done[FIN])return null;
  let seq;if(fde<=-2)seq=[-2-fde];else{let p=fde;seq=[fin2];while(p>=0){seq.push(p);p=pr[p]}seq.reverse()}
  return this.build(seq,st.get(seq[0]),goal.get(seq.at(-1)).x,g[FIN])}
 build(seq,so,dx,cost){const r={seq,cost,pts:[],cum:[],E:[],start:so,end:dx};let s=0,time=0,ls=-1e9;const push=(a,b)=>{const P=r.pts,n=P.length;if(n){const d=dist(P[n-1][0],P[n-1][1],a,b);if(d<.05)return;s+=d}P.push([a,b]);r.cum.push(s)};
  seq.forEach((de,i)=>{const e=de>>1;let P=this.geom(e);if(de&1){const Q=[];for(let j=P.length-2;j>=0;j-=2)Q.push(P[j],P[j+1]);P=Q}let L=0;const S=[0];for(let j=2;j<P.length;j+=2)S.push(L+=dist(P[j-2],P[j-1],P[j],P[j+1]));
   const t0=i?0:de&1?1-so.t:so.t,t1=i===seq.length-1?(de&1?1-dx.t:dx.t):1,s0=s,a=t0*L,b=t1*L;
   if(i===0)push(so.la,so.lo);for(let j=0;j<S.length;j++)if(S[j]>=a-.01&&S[j]<=b+.01&&(i>0||S[j]>a))push(P[2*j],P[2*j+1]);if(i===seq.length-1)push(dx.la,dx.lo);
   if(i){let c=this.turnSecs(seq[i-1],de);const n=this.from(de),sig=this.nf[n]&3;if(sig){const tt=turn(this.be[seq[i-1]],this.bs[de]);c=s0-ls>70?(tt<-40?38:tt>40?10:15):tt<-40?14:0;ls=s0}time+=c}
   const x=this.info(de);const m=this.sg[e];if(m&&s0-ls>70){time+=15*Math.max(0,t1-t0);ls=s}
   const w=this.secs(de)*Math.max(0,t1-t0)+(x.c===14&&i?1200:0);r.E.push({de,s0,s1:s,off:a,t0:time,...x});time+=w});
  r.E.forEach((x,i)=>x.t1=i+1<r.E.length?r.E[i+1].t0:time);r.dist=s;r.time=time;
  r.toll=r.E.some(x=>x.f&F.TOLL);r.tollM=r.E.reduce((a,x)=>a+(x.f&F.TOLL?x.s1-x.s0:0),0);r.motorM=r.E.reduce((a,x)=>a+(x.c<=1?x.s1-x.s0:0),0);r.ferry=r.E.some(x=>x.c===14);r.unpavedM=r.E.reduce((a,x)=>a+(x.f&F.UNP?x.s1-x.s0:0),0);return r}
 async load(o,d,k=1){const Dk=dist(o.la,o.lo,d.la,d.lo)/1000,rl=Math.max(5,Math.min(Dk*.5,9))*k,rm=Math.max(14,Math.min(Dk*.6,38))*k,pad=Math.max(12,Dk*.22)*k/111;
  const a0=Math.min(o.la,d.la)-pad,a1=Math.max(o.la,d.la)+pad,b0=Math.min(o.lo,d.lo)-pad*1.25,b1=Math.max(o.lo,d.lo)+pad*1.25;
  await Promise.all([this.box(0,a0,b0,a1,b1),...[o,d].flatMap(p=>[this.around(1,p.la,p.lo,rm),this.around(2,p.la,p.lo,rl)])]);return{rl,rm,Dk}}
 // 배를 타야 할 때: 항구 둘레의 작은 길까지 읽는다
 async ports(o,d){const c=(p,q)=>dist(p[1],p[0],q.la,q.lo),D=dist(o.la,o.lo,d.la,d.lo),L=(this.idx.ports||[]).map(p=>[c(p,o)+c(p,d),p]).filter(x=>x[0]<D*1.6+30000).sort((a,b)=>a[0]-b[0]).slice(0,140).map(x=>x[1]);await Promise.all(L.flatMap(p=>[1,2].map(l=>this.around(l,p[1],p[0],3))));return L}
 // 출발·도착 {la,lo}. 결과: 고를 수 있는 길 여러 개
 async route(o,d,opt={}){await this.init();const avoid=opt.avoid||{};
  const[O,D]=await Promise.all([this.near(o.la,o.lo,{moving:opt.moving,head:opt.head}),this.near(d.la,d.lo)]);let oo=O;if(!oo.length&&opt.head!=null)oo=await this.near(o.la,o.lo,{moving:opt.moving});
  if(!oo.length||!D.length)return{error:!oo.length?'출발지 가까이에 차가 다닐 길을 찾지 못했어요':'도착지 가까이에 차가 다닐 길을 찾지 못했어요'};
  let R=null,L;for(const k of[1,2.2,4]){L=await this.load(o,d,k);if(k>1)L.ports=await this.ports(o,d);R=await this.find(oo,D,{avoid,...L});if(R){/* 너무 돌아가면 작은 길을 더 넓게 읽고 다시 찾는다 */if(k===1&&R.dist>L.Dk*1700&&L.Dk<80){const L2=await this.load(o,d,2.2),R2=await this.find(oo,D,{avoid,...L2});if(R2&&R2.cost<R.cost*.985){R=R2;L=L2}}break}}
  if(!R)return{error:'두 곳을 잇는 찻길을 찾지 못했어요. 섬이라면 차를 싣는 배편 자료가 없을 수 있어요'};
  const fin=x=>{x.startGap=x.start.d;x.endGap=x.end.d;x.avoidMiss=[avoid.toll&&x.toll&&'유료도로',avoid.motorway&&x.motorM>50&&'고속도로',avoid.ferry&&x.ferry&&'배',avoid.unpaved&&x.unpavedM>30&&'비포장길'].filter(Boolean);return x};
  fin(R);if(opt.first&&R.dist>1500){await opt.first(R);await new Promise(r=>setTimeout(r,30))}
  const out=[R];if(opt.alternatives!==false&&R.dist>1500){
   const share=(x,y)=>{const s=new Set(y.E.map(e=>e.de>>1));return x.E.reduce((a,e)=>a+(s.has(e.de>>1)?e.s1-e.s0:0),0)/x.dist};
   const tryAdd=(x,lim)=>{if(x&&x.time<R.time*lim+120&&out.every(y=>share(x,y)<.75)&&!(x.ferry&&!R.ferry))out.push(x)};
   if(R.toll&&!avoid.toll){const x=await this.find(oo,D,{avoid:{...avoid,toll:true},...L});if(x&&x.tollM<300)tryAdd(x,2.2)}
   for(let k=0;k<2&&out.length<3;k++){const pen=new Map();for(const y of out)for(const e of y.E)if(e.s0>300&&e.s1<y.dist-300)pen.set(e.de>>1,1.45);tryAdd(await this.find(oo,D,{avoid,pen,...L}),1.4)}}
  out.forEach(fin);
  return{routes:out}}
}
G.NavRouter=Router;G.NavGeo={dist,bear,turn,F,isLink};
})(typeof window==='undefined'?globalThis:window);
