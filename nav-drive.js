// 달리는 동안: 위치를 길에 맞추고, 알맞은 때에 말하고, 벗어나면 다시 찾는다. 화면과 떨어져 있어 모의 주행으로 시험할 수 있다.
(function(G){
const{dist,bear,turn}=G.NavGeo,KY=110950,KX=111320;
class Drive{
 constructor(R,{say=()=>{},off=()=>{},voice=true}={}){this.R=R;this.sayFn=say;this.offFn=off;this.s=0;this.seg=0;this.miss=0;this.t=0;this.v=0;this.done=new Set();this.k=1;this.lastSay=-1e9;this.start=false;this.arrived=false;this.over=0}
 project(la,lo,s0,s1){const R=this.R,C=R.cum,P=R.pts,k=Math.cos(la*Math.PI/180)*KX;let a=0,b=C.length-1;while(b-a>1){const m=a+b>>1;if(C[m]<=s0)a=m;else b=m}let best={d:1e9,s:s0,b:0};for(let i=a;i<P.length-1&&C[i]<=s1;i++){const x1=(P[i][1]-lo)*k,y1=(P[i][0]-la)*KY,x2=(P[i+1][1]-lo)*k,y2=(P[i+1][0]-la)*KY,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,-(x1*dx+y1*dy)/l)):0,d=Math.hypot(x1+dx*t,y1+dy*t);if(d<best.d-.01)best={d,s:C[i]+(C[i+1]-C[i])*t,b:(Math.atan2(dx,dy)*180/Math.PI+360)%360,la:P[i][0]+(P[i+1][0]-P[i][0])*t,lo:P[i][1]+(P[i+1][1]-P[i][1])*t}}return best}
 // fix: {la,lo,acc,head,v(m/s),t(ms)}
 update(f){const R=this.R,dt=this.t?Math.min(20,Math.max(0,(f.t-this.t)/1000)):0;this.t=f.t;const lim=Math.max(32,Math.min(f.acc||10,70)+18);if(f.v!=null&&f.v>=0)this.v=f.v;else if(this.pf&&dt>0){const w=dist(this.pf.la,this.pf.lo,f.la,f.lo)/dt;this.v=this.v*.5+Math.min(w,45)*.5}this.pf=f;
  let p=this.project(f.la,f.lo,this.s-40,this.s+Math.max(180,this.v*(dt+2)*1.6+120));
  if(p.d>lim){const q=this.project(f.la,f.lo,this.s,this.s+4000);if(q.d<lim*.7&&(f.head==null||Math.abs(turn(q.b,f.head))<50))p=q}
  const wrong=f.head!=null&&this.v>4&&Math.abs(turn(p.b,f.head))>100,bad=p.d>lim||wrong;
  if(bad){if(++this.miss===1)this.mt=f.t;if(this.miss>=3&&f.t-this.mt>=2000&&!this.isOff&&!this.arrived){this.isOff=true;this.offFn({...f,wrong})}}else{this.miss=0;this.s=Math.max(this.s-15,p.s);this.pos=p}
  if(!this.isOff)this.talk(f.t);return this.state(bad)}
 next(){const S=R0(this).steps;while(this.k<S.length-1&&(S[this.k].end&&S[this.k].type==='roundabout'?S[this.k].end:S[this.k].s)<this.s-8)this.k++;return S[this.k]}
 state(bad){const R=this.R,n=this.next(),e=NavGuide.edgeAt(R,this.s),t=NavGuide.timeAt(R,this.s);return{s:this.s,pos:this.pos,bad,step:n,after:R.steps[this.k+1],d:Math.max(0,n.s-this.s),left:R.dist-this.s,leftT:Math.max(0,R.time-t),edge:e,limit:e.max,v:this.v,alerts:R.alerts.filter(a=>a.s>this.s-15&&a.s<this.s+Math.max(600,this.v*40)&&a.k!=='cross').slice(0,4),inAlert:R.alerts.find(a=>a.end&&a.s<=this.s&&a.end>this.s&&['tunnel','up','down','unpaved','narrow'].includes(a.k))}}
 out(x,p){if(!x)return;this.lastSay=this.t;this.sayFn(x,p)}
 talk(t){const R=this.R,n=this.next(),d=n.s-this.s,v=Math.max(this.v,3),e=NavGuide.edgeAt(R,this.s),fast=e.c<=1||e.max>=80,mid=!fast&&(e.c<=8);
  if(!this.start){this.start=true;const f=R.steps[1];this.out(`안내를 시작합니다. ${d>30&&f?`${NavGuide.say(d)} 앞에서 ${f.act}. `:''}표지판과 신호, 경찰 지시를 먼저 따르세요`,1);if(d<400){this.done.add(this.k+':0')}return}
  if(!this.arrived&&R.dist-this.s<18){this.arrived=true;const z=R.steps.at(-1);this.out(`목적지 가까이에 왔습니다${z.sub?`. ${z.sub}입니다`:''}. 안내를 마칩니다`,3);return}
  const L=fast?[2000,1000,400]:mid?[600,250]:[300,120],nowD=Math.max(28,Math.min(v*4,130)),K=this.k,pr=R.steps[K-1],gap=n.s-(pr?.end||pr?.s||0);
  if(n.type==='arrive'){if(d<nowD&&!this.arrived){this.arrived=true;this.out(`목적지 가까이에 왔습니다${n.sub?`. ${n.sub}입니다`:''}. 안내를 마칩니다`,3);return}if(d<300&&d>120&&!this.done.has(K+':a')){this.done.add(K+':a');this.out('곧 목적지입니다',1)}}
  else{const m=R.memory.find(x=>x.step===n&&x.say);if(d<nowD){if(!this.done.has(K+':now')&&d>-5){this.done.add(K+':now');L.forEach((_,i)=>this.done.add(K+':'+i));this.out(n.act+(m&&m.pair?`. ${m.say}`:''),3);return}}
   else for(let i=L.length-1;i>=0;i--){if(d<=L[i]&&!this.done.has(K+':'+i)){for(let j=0;j<=i;j++)this.done.add(K+':'+j);if(d<nowD*1.5||n.type==='merge'&&i<L.length-1)break;if(i<L.length-1&&gap<L[i]*1.15&&i===0)break;this.out(`${NavGuide.say(d)} 앞에서 ${n.say}${i===L.length-1?(m?'. '+m.say:''):n.toSay?'. '+n.toSay:''}`,2);return}}}
  // 다음 회전까지 여유가 있을 때만 길 위 알림을 말한다
  const quiet=(n.s-this.s)/v>7||n.type==='arrive';
  for(const a of R.alerts){const i=a.id0??=R.alerts.indexOf(a)+1;if(a.s<this.s-10||this.done.has('A'+i))continue;const lead=a.k==='speed'?Math.min(60,v*3):a.k==='camera'?(fast?Math.max(600,v*20):Math.max(250,v*16)):a.k==='toll'?1000:a.k==='event'||a.k==='ice'?Math.max(500,v*25):Math.max(150,v*12);if(a.s-this.s>Math.max(1000,lead))break;if(a.s-this.s>lead||a.k==='cross'||a.k==='jct')continue;
   const must=a.k==='camera'||a.k==='event'||a.k==='rail'||a.k==='height'||a.k==='ice';if(t-this.lastSay<(must?2500:5000)||!quiet&&!must)continue;this.done.add('A'+i);if(a.k==='joinin'){if(this.s-(this.lj??-1e9)<6000)continue;this.lj=this.s}const x=NavGuide.alertSay(a,a.s-this.s);if(x){this.out(x,must?2:1);return}}
 }}
const R0=o=>o.R;
// 모의 주행: 길을 따라 1초마다 위치를 만든다
function* simulate(R,{speed=1,noise=0,step=1,rnd=Math.random}={}){let s=0,t=Date.now(),v=0;while(s<R.dist){const e=NavGuide.edgeAt(R,s),L=e.s1-e.s0,tv=L>0?L/Math.max(.5,e.t1-e.t0):10;const nx=R.steps.find(x=>x.s>s);let g=Math.min(tv,(nx&&!/merge|keep|exit/.test(nx.type))?Math.max(5,(nx.s-s)/3.2):99);v+=Math.max(-4,Math.min(2.5,g-v))*step;v=Math.max(v,2);s=Math.min(R.dist,s+v*step);t+=step*1000;const p=NavGuide.at(R,s),b=NavGuide.brg(R,Math.max(0,s-4),Math.min(R.dist,s+8));yield{la:p.la+(noise?(rnd()-.5)*2*noise/110950:0),lo:p.lo+(noise?(rnd()-.5)*2*noise/90000:0),acc:8,head:b,v,t,s}}}
G.NavDrive={Drive,simulate};
})(typeof window==='undefined'?globalThis:window);
