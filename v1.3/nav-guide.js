// 찾은 길 -> 안내할 순간(steps)과 알려 줄 것(alerts). 자료에 없는 것은 만들지 않고 '모름'으로 둔다.
(function(G){
const{bear,turn,dist,F}=G.NavGeo;
const jong=w=>{const m=/([가-힣A-Za-z0-9])[^가-힣A-Za-z0-9]*$/.exec(w||'');if(!m)return 0;const c=m[1].charCodeAt(0);if(c>=0xac00&&c<=0xd7a3)return(c-0xac00)%28;if(/\d/.test(m[1]))return{0:21,1:8,3:21,6:1,7:8,8:8}[m[1]]||0;return/[lmnrLMNR]/.test(m[1])?8:0};
const ro=w=>{const j=jong(w);return w+(j&&j!==8?'으로':'로')},eul=w=>w+(jong(w)?'을':'를'),i_=w=>w+(jong(w)?'이':'가');
const m2=v=>v>=9950?Math.round(v/1000)+'km':v>=950?(v/1000).toFixed(1).replace('.0','')+'km':v>=95?Math.round(v/50)*50+'m':Math.max(10,Math.round(v/10)*10)+'m';
const say=v=>m2(v).replace(/km$/,'킬로미터').replace(/m$/,'미터');
const SHIELD=x=>x.ref?(x.c<=1?x.ref.split(';')[0]+'번 고속도로':x.ref.split(';')[0]+'번 도로'):'';
const pure=n=>n.replace(/\s*\([^가-힣)]*\)\s*$/,'');const roadName=x=>pure(x.name)||SHIELD(x)||'';
const at=(R,s)=>{const C=R.cum;s=Math.max(0,Math.min(R.dist,s));let a=0,b=C.length-1;while(b-a>1){const m=a+b>>1;if(C[m]<=s)a=m;else b=m}const t=C[b]>C[a]?(s-C[a])/(C[b]-C[a]):0,P=R.pts;return{i:a,la:P[a][0]+(P[b][0]-P[a][0])*t,lo:P[a][1]+(P[b][1]-P[a][1])*t}};
const brg=(R,a,b)=>{const p=at(R,a),q=at(R,b);return bear(p.la,p.lo,q.la,q.lo)};
const edgeAt=(R,s)=>{let a=0,b=R.E.length-1;while(a<b){const m=a+b+1>>1;if(R.E[m].s0<=s)a=m;else b=m-1}return R.E[a]};
const timeAt=(R,s)=>{const e=edgeAt(R,s),L=e.s1-e.s0;return e.t0+(L>0?(s-e.s0)/L:0)*(e.t1-e.t0)};
const WORD={left:'좌회전',right:'우회전','slight-left':'왼쪽 앞 방향','slight-right':'오른쪽 앞 방향','sharp-left':'크게 좌회전','sharp-right':'크게 우회전',uturn:'유턴',straight:'직진','keep-left':'왼쪽 길','keep-right':'오른쪽 길','exit-left':'왼쪽 출구','exit-right':'오른쪽 출구',merge:'본선 합류',roundabout:'회전교차로',ferry:'배 타기',arrive:'도착',depart:'출발'};
const kind=a=>{const x=Math.abs(a),s=a<0?'left':'right';return x<22?'straight':x>=165?'uturn':x<50?'slight-'+s:x<=128?s:'sharp-'+s};
// 차로 화살표: 이 회전에 맞는 차로 고르기
const LN={left:['left','sharp_left','slight_left'],right:['right','sharp_right','slight_right'],'slight-left':['slight_left','left','merge_to_left'],'slight-right':['slight_right','right','merge_to_right'],'sharp-left':['sharp_left','left'],'sharp-right':['sharp_right','right'],uturn:['reverse','left'],straight:['through','slight_left','slight_right'],'keep-left':['slight_left','through','left'],'keep-right':['slight_right','through','right'],'exit-left':['slight_left','left'],'exit-right':['slight_right','right']};
function lanes(tl,type){if(!tl)return null;const L=tl.split('|').map(x=>x?x.split(';').map(s=>s.trim()).filter(Boolean):[]);if(L.length<2||L.every(x=>!x.length||x[0]==='none'))return null;
 for(const w of LN[type]||[]){const ok=L.map(x=>x.includes(w));if(ok.some(Boolean))return{list:L.map((x,i)=>({a:x,ok:ok[i]})),nums:ok.flatMap((v,i)=>v?[i+1]:[]),n:L.length}}return{list:L.map(x=>({a:x,ok:false})),nums:[],n:L.length}}
const laneSay=l=>!l||!l.nums.length||l.nums.length===l.n?'':l.nums.length===1?`${l.nums[0]}차로`:`${l.nums[0]}~${l.nums.at(-1)}차로`;
function build(rt,R){
 const E=R.E,S=[],A=[],usedJ=new Set();
 // 갈림길마다 다른 선택지 모으기
 const opts=i=>{const p=E[i].de,q=E[i+1].de,n=rt.to(p),o=[];for(const d of rt.outs(n)){if(d===q||(d^p)===1)continue;const c=rt.c[d>>1];o.push({d,c,a:turn(rt.be[p],rt.bs[d]),f:rt.f[d>>1],ok:rt.allowed(p,d)})}return o};
 const jname=i=>{for(const k of[i,i+1,i-1,i+2]){if(k<0||k>=E.length-1)continue;if(Math.abs(E[k].s1-E[i].s1)>70)continue;const n=rt.node(rt.to(E[k].de));if(n.name&&!(n.f&32)&&!(n.f&64))return n.name}
  for(const k of[i,i+1])if(E[k])for(const v of rt.events(E[k].de)){const s=E[k].s0-E[k].off+v.d;if(v.t===9&&Math.abs(s-E[i].s1)<70)return v.v}return''};
 // 천천히 벌어지는 갈림길은 80m 앞의 자리로 왼쪽·오른쪽을 가린다
 const ahead=(d,D)=>{let P=rt.geom(d>>1);if(d&1){const Q=[];for(let j=P.length-2;j>=0;j-=2)Q.push(P[j],P[j+1]);P=Q}let L=0;for(let j=2;j<P.length;j+=2){const w=dist(P[j-2],P[j-1],P[j],P[j+1]);if(L+w>=D){const t=(D-L)/w;return[P[j-2]+(P[j]-P[j-2])*t,P[j-1]+(P[j+1]-P[j-1])*t]}L+=w}return[P.at(-2),P.at(-1)]};
 const rightOf=(i,o)=>{const D=Math.min(90,rt.len[o.d>>1]),s=E[i].s1,a=at(R,s),b=at(R,s+D),c=ahead(o.d,D);return turn(bear(a.la,a.lo,c[0],c[1]),bear(a.la,a.lo,b.la,b.lo))>0};
 const cross=i=>{const n=rt.to(E[i].de);return(rt.nf[n]&3)?1:0};
 const step=(i,type,x={})=>{const s=E[i]?.s1??0,t={type,s,i,name:'',...x};S.push(t);return t};
 S.push({type:'depart',s:0,i:-1,name:roadName(E[0]),brg:brg(R,0,40)});
 for(let i=0;i<E.length-1;i++){
  const p=E[i],q=E[i+1],s=p.s1,O=opts(i),real=O.filter(o=>o.c<=12||q.c>=13);
  if(q.c===14&&p.c!==14){step(i,'ferry',{name:q.name,len:q.s1-q.s0,unk:!!(q.f&4096)});continue}
  if(p.c===14&&q.c!==14)continue;if(p.c===14)continue;
  // 회전교차로
  if(q.f&F.RB&&!(p.f&F.RB)){let k=i+1,ex=0;while(k<E.length-1&&E[k].f&F.RB){const n=rt.to(E[k].de),out=rt.outs(n).some(d=>!(rt.f[d>>1]&F.RB)&&(d^E[k].de)!==1);if(out)ex++;k++}
   if(!(E[k].f&F.RB)){const a=turn(brg(R,s-30,s-3),brg(R,E[k].s0+3,E[k].s0+30));step(i,'roundabout',{exit:ex,ang:a,dir:kind(a),name:roadName(E[k]),junction:jname(i),end:E[k].s0});i=k-1;continue}
   step(i,'roundabout',{exit:0,ang:0,dir:'straight',name:'',end:R.dist});break}
  if(E[i+2]&&E[i+2].f&F.RB&&q.s1-s<40)continue;
  // 가까이 붙은 교차점을 하나의 교차로로
  let j=i,sum=turn(rt.be[p.de],rt.bs[q.de]);const a0=Math.abs(sum);
  while(j+2<E.length&&E[j+1].s1-s<(E[j+1].link?18:38)&&!(E[j+2].f&F.RB)&&E[j+2].c!==14){const w=turn(rt.be[E[j+1].de],rt.bs[E[j+2].de]);if(a0<12&&j===i)break;j++;sum+=turn(rt.bs[E[j].de],rt.be[E[j].de])+w}
  // 묶음에서 실제로 꺾이지 않으면 하나씩 본다
  let ang=j>i?turn(brg(R,s-28,s-2),brg(R,E[j].s1+2,E[j].s1+28)):turn(brg(R,s-24,s),brg(R,s,s+24));
  if(j===i){const e=turn(rt.be[p.de],rt.bs[q.de]);if(Math.abs(ang-e)>60||Math.abs(e)>=35&&Math.abs(e)>Math.abs(ang)+12&&rt.outs(rt.to(p.de)).length>2)ang=e}
  if(j>i&&Math.abs(ang)<24&&a0>45&&!(E[j+1].name&&E[j+1].name===p.name)&&E[j+1].c>p.c){j=i;ang=turn(rt.be[p.de],rt.bs[q.de])}
  if(j>i&&Math.abs(sum)>120){const far=turn(brg(R,s-45,s-5),brg(R,E[j].s1+14,E[j].s1+48));if(Math.abs(far)>152&&Math.abs(ang)>110)ang=180*Math.sign(sum)}
  const out=E[j+1],any=[];for(let k=i;k<=j;k++)any.push(...opts(k).filter(o=>o.c<=12||out.c>=13));
  const big=p.c<=1||(p.c<=3&&(p.f&F.EXCL)),nn=rt.node(rt.to(p.de)),jx=nn.f&64?nn:null;
  // 우회전 전용 연결로: 연결로를 통째로 한 번의 회전으로
  if(q.link&&!p.link&&!big){let k=i+1,L=0;while(k<E.length&&E[k].link){L+=E[k].s1-E[k].s0;k++}
   if(k<E.length&&L<260&&!(E[k].c<=1||E[k].f&F.EXCL)&&!E.slice(i+1,k).some(x=>x.f&6)){const a=turn(brg(R,s-30,s-3),brg(R,E[k].s0+3,E[k].s0+32));if(Math.abs(a)>=30&&Math.abs(a)<160){step(i,kind(a),{ang:a,name:roadName(E[k]),dest:q.dest,junction:jname(i)||jname(k-1),slip:true,end:E[k].s0});i=k-1;continue}}}
  // 나가는 곳
  if(q.link&&!p.link&&real.some(o=>!(o.c%2===1&&o.c<10))){const main=real.filter(o=>!(o.c%2===1&&o.c<10)).sort((x,y)=>Math.abs(x.a)-Math.abs(y.a))[0],a=turn(rt.be[p.de],rt.bs[q.de]),side=rightOf(i,main)?'right':'left';
   if(big||Math.abs(ang)<50||Math.abs(a)<58){step(i,'exit-'+side,{ang,name:roadName(q),dest:q.dest,exit:jx?.ref||q.jref||'',junction:jx?.name||'',big});continue}}
  // 합류
  if(p.link&&!q.link&&Math.abs(ang)<45&&q.c<=5){const n=rt.from(q.de);let side='';for(let d=rt.head[n];d>=0;d=rt.nx[d]);const inc=incoming(rt,n).filter(d=>d!==p.de&&(d^q.de)!==1);if(inc.length&&!cross(i)){const a=turn(rt.be[p.de],rt.be[inc[0]]);/* 본선이 왼쪽에서 오면 본선 방향이 더 오른쪽을 향한다 */side=a>0?'left':'right';step(i,'merge',{ang,side,name:roadName(q),fast:q.c<=1||!!(q.f&F.EXCL)});continue}}
  if(!any.length&&!cross(i)&&!(Math.abs(ang)>=35&&incoming(rt,rt.to(p.de)).some(d=>d!==p.de&&(d^q.de)!==1&&rt.c[d>>1]<=12))&&!(j>i&&Math.abs(ang)>=35))continue;
  const K=kind(ang),alt=any.filter(o=>o.ok!==false),turnAng=a0;
  if(K==='straight'||(K.startsWith('slight')&&j===i)){
   // 비슷한 방향으로 갈라지는 길이 있을 때만 갈림길로 안내
   const me=turn(rt.be[p.de],rt.bs[q.de]),riv=real.filter(o=>Math.abs(o.a-me)<62&&Math.abs(o.a)<58&&o.ok&&(o.c<=q.c+4||o.c<=9));
   const same=q.name&&q.name===p.name||q.ref&&q.ref===p.ref;
   const strong=p.link&&riv.some(o=>o.c%2===1&&o.c<=q.c+2)||riv.some(o=>{const x=rt.info(o.d);return Math.abs(o.a)<=Math.abs(me)+14&&(o.c<=q.c+2)&&!(same&&!(x.name===p.name&&p.name)&&Math.abs(me)<18&&!q.link&&o.c>q.c)});
   if(riv.length&&strong&&!(cross(i)&&Math.abs(me)<16&&riv.every(o=>Math.abs(o.a)>30))){const left=riv.every(o=>!rightOf(i,o)),right=riv.every(o=>rightOf(i,o));
    if(!(same&&Math.abs(me)<12&&riv.every(o=>Math.abs(o.a)>Math.abs(me)+6))&&(!same||q.link||p.link||Math.abs(me)>14||riv.some(o=>o.c<=q.c))){step(i,left?'keep-left':right?'keep-right':'straight',{ang:me,name:roadName(q),dest:q.dest,junction:jx?.name||jname(i),exit:jx?.ref||'',fork:true});continue}}
   if(K.startsWith('slight')&&Math.abs(ang)>=28&&(real.some(o=>o.ok&&Math.abs(o.a)<Math.abs(ang)+8&&o.c<=q.c+3)||!same&&(real.some(o=>o.c<=q.c+2)||incoming(rt,rt.to(p.de)).some(d=>d!==p.de&&(d^q.de)!==1&&rt.c[d>>1]<=q.c+1)))){step(i,K,{ang,name:roadName(q),junction:jname(i)});i=j;continue}
   // 곧장 지나는 교차로는 목록에만
   const nm=jname(i);if(cross(i)||nm&&real.length){if(!usedJ.has(nm||s)&&!(A.at(-1)?.k==='cross'&&s-A.at(-1).s<60)){usedJ.add(nm||s);A.push({k:'cross',s,name:nm,sig:!!cross(i)})}}
   if(cross(i)||j===i)continue;i=j;continue}
  // 이어지는 굽은 길이면 회전이 아니다
  if(j===i){const others=any.filter(o=>o.ok&&(o.c<=q.c+1||o.c<=12&&Math.abs(o.a)<Math.abs(ang)-15&&Math.abs(o.a)<40));if(!others.length&&Math.abs(ang)<70&&(q.name&&q.name===p.name||q.c<=p.c&&any.every(o=>o.c>=13||o.c>q.c+2))&&!cross(i))continue;}
  step(i,K,{ang,name:roadName(out),dest:out.dest,junction:jname(i),end:E[j].s1,sig:!!cross(i)});i=j}
 // 도착
 const last=E.at(-1),en=R.end,lb=brg(R,R.dist-15,R.dist),side=en.d>6&&R.goal?(turn(lb,bear(en.la,en.lo,R.goal.la,R.goal.lo))<0?'left':'right'):'';
 S.push({type:'arrive',s:R.dist,i:E.length-1,name:'',side,gap:en.d});
 // 0에 가까운 간격의 중복 정리
 for(let k=S.length-2;k>0;k--)if(S[k+1].s-S[k].s<12&&S[k].type==='straight')S.splice(k,1);
 // 차로 안내
 for(const t of S){if(t.i<0||t.type==='arrive')continue;let tl='',n=0;for(let k=t.i;k>=0&&t.s-E[k].s0<450&&!tl;k--){if(t.s-E[k].s1>220)break;if(k<t.i&&S.some(u=>u!==t&&u.s<=E[k].s1&&u.s>E[k].s0-1&&u.s<t.s))break;tl=E[k].tl;n=E[k].lanes}
  t.lanes=lanes(tl,t.type==='roundabout'?t.dir:t.type);t.nl=E[t.i].lanes||0}
 marks(rt,R,S,A);texts(R,S);
 A.sort((a,b)=>a.s-b.s);R.steps=S;R.alerts=A;R.memory=memory(R,S,A);R.quality=quality(R);return R}
function incoming(rt,n){const o=[];for(const e of new Set(rt.outs(n).map(d=>d>>1))){for(const d of[2*e,2*e+1])if(rt.to(d)===n&&!(d&1&&rt.f[e]&1))o.push(d)}
 // 일방통행은 나가는 목록에 없으므로 따로 찾는다
 if(!rt._in||rt._inE!==rt.e){rt._in=new Map();for(let e=0;e<rt.e;e++)if(rt.f[e]&1){const b=rt.b[e];(rt._in.get(b)||rt._in.set(b,[]).get(b)).push(2*e)}rt._inE=rt.e}
 for(const d of rt._in.get(n)||[])if(!o.includes(d))o.push(d);return o}
function marks(rt,R,S,A){const E=R.E;
 // 제한속도: 바뀌는 곳. 모르는 구간은 0
 let sp=-1;const SP=[];for(const e of E){if(e.c===14)continue;const L=SP.at(-1);if(L&&L.v===e.max)L.s1=e.s1;else SP.push({s0:e.s0,s1:e.s1,v:e.max})}
 for(let k=1;k<SP.length-1;k++)if(SP[k].s1-SP[k].s0<60&&SP[k].v!==SP[k-1].v&&SP[k-1].v===SP[k+1].v){SP[k-1].s1=SP[k+1].s1;SP.splice(k,2);k--}
 R.speeds=SP;let prev=0;for(const x of SP){if(x.v&&x.v!==prev&&prev)A.push({k:'speed',s:x.s0,v:x.v,from:prev});if(x.v)prev=x.v}
 // 터널·다리·지붕 있는 길
 const runs=(bit,k,min)=>{let r=null;for(let i=0;i<=E.length;i++){const e=E[i],on=e&&e.f&bit;if(on){if(r&&e.s0-r.s1<25){r.s1=e.s1;r.name||=e.st||''}else{if(r&&r.s1-r.s0>=min)A.push(fin(r));r={k,s0:e.s0,s1:e.s1,name:e.st||''}}}}if(r&&r.s1-r.s0>=min)A.push(fin(r));function fin(r){return{k,s:r.s0,end:r.s1,len:r.s1-r.s0,name:r.name}}};
 runs(F.TUN,'tunnel',60);runs(F.BRI,'bridge',150);runs(F.UNP,'unpaved',40);
 {let r=null;const ps=()=>{if(r&&r.s1-r.s0>=120)A.push({k:'narrow',s:r.s0,end:r.s1,len:r.s1-r.s0})};for(const e of E){if(e.f&F.NARROW&&!(e.f&1)&&e.c>=8&&e.c<13){if(r&&e.s0-r.s1<30)r.s1=e.s1;else{ps();r={s0:e.s0,s1:e.s1}}}}ps()}
 // 차로 줄어듦, 옆길 합류
 for(let i=0;i<E.length-1;i++){const p=E[i],q=E[i+1],stepHere=S.some(t=>Math.abs(t.s-p.s1)<60);
  if(p.lanes&&q.lanes&&q.lanes<p.lanes&&p.lanes>=2&&p.f&1&&q.f&1&&!stepHere&&!q.link&&q.c<=5){let g=0;for(let k=i+1;k<E.length&&g<250;k++){if(E[k].lanes!==q.lanes)break;g+=E[k].s1-E[k].s0}const splits=rt.outs(rt.to(p.de)).length>1;if(g>=250&&!splits&&p.s1-p.s0>40)A.push({k:'lanedrop',s:p.s1,from:p.lanes,to:q.lanes})}
  if((p.c<=1||p.f&F.EXCL)&&!p.link&&!q.link&&!stepHere){const inc=incoming(rt,rt.from(q.de)).filter(d=>d!==p.de&&(d^q.de)!==1&&rt.c[d>>1]%2===1);if(inc.length){const a=turn(rt.be[p.de],rt.be[inc[0]]);A.push({k:'joinin',s:p.s1,side:a<0?'right':'left'})}}}
 // 길 위 점 자료
 const seen={};for(const e of E){const n=rt.node(rt.from(e.de));if(e!==E[0]){if(n.f&32)A.push({k:'toll',s:e.s0,name:n.name});if(n.f&16)A.push({k:'rail',s:e.s0});if(n.f&128)A.push({k:'camera',s:e.s0,v:+n.ref||0});if(n.f&64&&n.name)A.push({k:'jct',s:e.s0,name:n.name,ref:n.ref})}
  for(const v of rt.events(e.de)){const s=e.s0-e.off+v.d;if(s<e.s0-1||s>e.s1+1)continue;
   if(v.t===3){if(v.x==='forward'&&e.de&1||v.x==='backward'&&!(e.de&1))continue;const dg=+v.x;if(v.x!==''&&dg>=0&&Math.abs(turn(dg,brg(R,s-10,s+10)))<60)continue;A.push({k:'camera',s,v:v.v})}
   else if(v.t===5)A.push({k:'toll',s,name:v.v});else if(v.t===6)A.push({k:'rail',s});else if(v.t===8)A.push({k:'jct',s,name:v.v,ref:v.x});else if(v.t===10&&v.v&&v.v<4.5)A.push({k:'height',s,v:v.v});
   else if(v.t===1&&!(A.some(a=>a.k==='cross'&&Math.abs(a.s-s)<60)))A.push({k:'cross',s,name:'',sig:true});
   else if(v.t===11){const c=/^(.+?(초등학교|유치원|특수학교))/.exec(v.v);const nm=c?c[1]:v.v;if(!seen[nm]||s-seen[nm]>900){seen[nm]=s||1;A.push({k:'school',s,name:nm})}}}}
 const dd=(k,g)=>{const L=A.filter(a=>a.k===k).sort((a,b)=>a.s-b.s);let l=null;for(const a of L){if(l&&a.s-l.s<g){A.splice(A.indexOf(a),1);if(!l.name)l.name=a.name;if(!l.v)l.v=a.v}else l=a}};dd('toll',400);dd('camera',60);dd('rail',60);dd('jct',50);dd('school',220);dd('joinin',250);
 // 오르막·내리막: 굴·다리는 양 끝을 곧게 잇고, 길을 따라 고르게 한 뒤 기울기를 잰다
 const Z=[];for(const e of E){const za=rt.nz[rt.from(e.de)]/2,zb=rt.nz[rt.to(e.de)]/2,L=rt.len[e.de>>1],m=rt.zs(e.de),all=[za,...m,zb],st=!!(e.f&(6|F.COV)||e.c===14);all.forEach((z,i)=>{const s=e.s0-e.off+L*i/(all.length-1);if(s>=e.s0-1&&s<=e.s1+1)Z.push({s,z,st})})}
 const D=20,n=Math.max(2,Math.ceil(R.dist/D)+1),raw=new Float32Array(n);const Q=Z.filter((p,i)=>!p.st||i===0||i===Z.length-1).sort((a,b)=>a.s-b.s);let k=0;for(let i=0;i<n;i++){const s=i*D;while(k<Q.length-2&&Q[k+1].s<s)k++;const a=Q[k],b=Q[Math.min(k+1,Q.length-1)];raw[i]=b.s>a.s?a.z+(b.z-a.z)*Math.max(0,Math.min(1,(s-a.s)/(b.s-a.s))):a.z}
 // 고도 자료에는 건물 높이가 섞여 있다. 좁게 솟은 부분(200m 안쪽)을 먼저 깎아 낸다
 {const f=(x,g,w)=>{const o=new Float32Array(n);for(let i=0;i<n;i++){let v=x[i];for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++)v=g(v,x[j]);o[i]=v}return o};raw.set(f(f(raw,Math.min,6),Math.max,6))}
 // 고속도로는 깎거나 다리로 이어서 완만하다. 땅 높이를 더 넓게 고르게 한다
 const hw=new Uint8Array(n);for(let i=0,k=0;i<n;i++){while(k<E.length-1&&E[k].s1<i*D)k++;hw[i]=E[k].c<=1||E[k].f&F.EXCL?1:0}
 const sm=new Float32Array(n);for(let i=0;i<n;i++){const W=hw[i]?26:7;let t=0,w=0;for(let j=-W;j<=W;j++){const q=Math.max(0,Math.min(n-1,i+j)),g=W+1-Math.abs(j);t+=raw[q]*g;w+=g}sm[i]=t/w}
 R.elev={step:D,z:sm};const gr=i=>{const a=Math.max(0,i-5),b=Math.min(n-1,i+5);return(sm[b]-sm[a])/((b-a)*D)*100};
 let r=null;const endr=()=>{if(!r)return;const L=(r.b-r.a)*D,dz=sm[r.b]-sm[r.a];if(L>=280&&Math.abs(dz)>=15&&Math.abs(dz/L*100)>=3.5){const g=Math.round(Math.abs(dz)/L*100),h=hw[(r.a+r.b)>>1];if(!h||L>=700)A.push({k:dz>0?'up':'down',s:r.a*D,end:r.b*D,len:L,g:h&&g>7||g>18?0:g,dz:Math.round(dz)})};r=null};
 for(let i=0;i<n;i++){const g=gr(i),d=g>3?1:g<-3?-1:0;if(d){if(r&&r.d===d)r.b=i,r.gap=0;else{endr();r={d,a:i,b:i,gap:0}}}else if(r&&++r.gap>5)endr()}endr();
 let up=0,dn=0;for(let i=1;i<n;i++){const d=sm[i]-sm[i-1];d>0?up+=d:dn-=d}R.climb=Math.round(up);R.fall=Math.round(dn);
}
const HEAD={left:'좌회전',right:'우회전',uturn:'유턴'};
function texts(R,S){for(const t of S){const l=laneSay(t.lanes),nm=t.name,ds=(t.dest||'').split(';').slice(0,2).join(', ');let a='',b='';
  const to=ds?`${ds} 방면`:nm;
  switch(t.type){
   case'depart':a='출발';b=nm;break;
   case'arrive':a='목적지 도착';b=t.side?`목적지는 ${t.side==='left'?'왼쪽':'오른쪽'}`:'';break;
   case'ferry':a='배 타기';b=t.unk?'차를 실을 수 있는 배인지 자료에 없어요. 먼저 확인하세요':'시간표와 차량 예약을 꼭 확인하세요';break;
   case'merge':a='본선 합류';b=(t.side==='left'?'왼쪽':'오른쪽')+'에서 오는 차를 살피세요';break;
   case'roundabout':a=t.exit?`회전교차로 ${t.exit}번째 출구`:'회전교차로';b=to;break;
   case'exit-left':case'exit-right':a=(t.type==='exit-left'?'왼쪽':'오른쪽')+(t.big?' 출구로 나가기':' 옆길로 나가기');b=[t.junction||'',t.exit?t.exit+'번 출구':'',to].filter(Boolean).join(', ');break;
   case'keep-left':case'keep-right':a=(t.type==='keep-left'?'왼쪽':'오른쪽')+' 길 유지';b=to;break;
   case'straight':a='직진';b=to;break;
   case'uturn':a='유턴';b='유턴 표지와 신호를 꼭 확인하세요';break;
   default:a=WORD[t.type];b=to}
  t.title=a;t.sub=b;t.lane=l;
  const J=t.junction&&!t.big&&!/^(exit|keep|merge)/.test(t.type)?t.junction+'에서 ':'';
  const act={left:'좌회전하세요',right:'우회전하세요','slight-left':'왼쪽 앞 방향으로 가세요','slight-right':'오른쪽 앞 방향으로 가세요','sharp-left':'왼쪽으로 크게 도세요','sharp-right':'오른쪽으로 크게 도세요',uturn:'유턴 표지가 있으면 유턴하세요',straight:'직진하세요','keep-left':'왼쪽 길로 가세요','keep-right':'오른쪽 길로 가세요','exit-left':t.big?'왼쪽 출구로 나가세요':'왼쪽 옆길로 빠지세요','exit-right':t.big?'오른쪽 출구로 나가세요':'오른쪽 옆길로 빠지세요',merge:`본선에 합류합니다. ${t.side==='left'?'왼쪽':'오른쪽'} 차를 살피세요`,roundabout:t.exit?`회전교차로에서 ${['','첫','두','세','네','다섯','여섯'][t.exit]||t.exit} 번째 출구로 나가세요`:'회전교차로로 들어가세요',ferry:'배 타는 곳입니다',arrive:'목적지에 도착합니다',depart:'출발하세요'}[t.type];
  t.act=J+act;t.say=t.act+(l&&!/merge|ferry|arrive|depart/.test(t.type)?`. ${ro(l)} 가세요`:'');t.toSay=ds?`${ds} 방면입니다`:nm&&!/merge|straight/.test(t.type)?`${nm} 방향입니다`:''}
}
const NAME={cross:'교차로',speed:'제한속도',tunnel:'터널',bridge:'다리',unpaved:'비포장길',narrow:'좁은 길',lanedrop:'차로 줄어듦',joinin:'옆에서 합류',camera:'단속 카메라',toll:'요금소',rail:'철길 건널목',jct:'나들목·분기점',school:'학교 근처',height:'높이 제한',up:'오르막',down:'내리막',ice:'얼 수 있는 길',event:'특이사항',weather:'날씨',tricky:'기억할 곳'};
function label(a){const L=a.len?m2(a.len):'';switch(a.k){
 case'cross':return[a.name||'신호 교차로',a.sig?'신호등':''];case'speed':return[`제한속도 ${a.v}`,a.from?`${a.from}에서 바뀜`:''];case'tunnel':return[a.name||'터널',L];case'bridge':return[a.name||'다리',L];
 case'unpaved':return['비포장길',L];case'narrow':return['좁은 길',`${L}, 마주 오는 차 조심`];case'lanedrop':return['차로 줄어듦',`${a.from}차로에서 ${a.to}차로로`];case'joinin':return['옆에서 합류',`${a.side==='left'?'왼쪽':'오른쪽'}에서 차가 들어와요`];
 case'camera':return['단속 카메라',a.v?`제한 ${a.v}`:'제한속도 자료 없음'];case'toll':return[a.name?.trim()||'요금소','요금은 표지로 확인'];case'rail':return['철길 건널목','멈춰서 살피기'];case'jct':return[a.name,a.ref?a.ref+'번':''];
 case'school':return['학교 근처',`${a.name}, 보호구역 표지 확인`];case'height':return[`높이 제한 ${a.v}m`,''];case'up':return[a.g?`오르막 약 ${a.g}%`:'오르막',L];case'down':return[a.g?`내리막 약 ${a.g}%`:'내리막',L];case'ice':return['얼 수 있는 길',a.why||''];default:return[a.title||NAME[a.k],a.sub||'']}}
function alertSay(a,d){const D=d>60?`${say(d)} 앞 `:'';switch(a.k){case'speed':return`제한속도 ${a.v}입니다`;case'tunnel':return a.len>=500?`${D}터널입니다. 길이 ${say(a.len)}입니다`:'';case'unpaved':return`${D}비포장길입니다`;case'narrow':return`${D}좁은 길입니다. 마주 오는 차를 조심하세요`;case'lanedrop':return`${D}차로가 줄어듭니다`;case'joinin':return`${a.side==='left'?'왼쪽':'오른쪽'}에서 합류하는 차를 살피세요`;case'camera':return`${D}단속 카메라${a.v?`. 제한속도 ${a.v}입니다`:'가 있습니다'}`;case'toll':return`${D}요금소입니다`;case'rail':return`${D}철길 건널목입니다. 멈춰서 살피세요`;case'school':return`${D}학교 근처입니다. 어린이를 조심하세요`;case'height':return`${D}높이 제한 ${a.v}미터입니다`;case'up':return a.g>=5||a.len>=1500?`${D}오르막이 ${say(a.len)} 이어집니다`:'';case'down':return a.g>=5||a.len>=1500?`${D}내리막이 ${say(a.len)} 이어집니다. 속도를 줄이세요`:'';case'ice':return`${a.part||'길'}${/수$|막$|위$|뒤$/.test(a.part||'')?'':''}, 얼어 있을 수 있습니다. 지금 기온은 ${a.t<0?'영하 '+-a.t:a.t}도입니다`;case'event':return`${D}${a.title}. ${a.place||''}`;case'weather':return a.sayText||'';default:return''}}
// 기억할 곳: 헷갈리기 쉬운 자리만 추린다
function memory(R,S,A){const M=[],T=S.filter(t=>t.type!=='depart'&&t.type!=='arrive');
 T.forEach((t,i)=>{const u=T[i+1];if(u&&u.type!=='straight'){const g=u.s-(t.end||t.s);if(g<160&&g>=0&&/left|right|uturn|round/.test(t.type+u.type)&&!(t.type==='merge'))M.push({s:t.s,step:t,title:`${t.title} 뒤 바로 ${u.title}`,sub:`두 곳 사이가 ${m2(Math.max(10,g))}예요`,say:`이어서 바로 ${u.title}입니다`,pair:true})
   else if(/^exit/.test(t.type)&&/^(keep|exit)/.test(u.type)&&g<900)M.push({s:t.s,step:t,title:`나간 뒤 ${m2(g)}에서 또 갈라져요`,sub:u.title+(u.sub?`, ${u.sub}`:''),say:`나간 뒤 ${say(g)} 앞에서 ${u.title}입니다`,pair:true})
   else if(t.type==='merge'&&/^(exit|keep)/.test(u.type)&&g<1200)M.push({s:t.s,step:t,title:`합류한 뒤 ${m2(g)}에서 ${u.title}`,sub:'차로를 미리 옮겨 두세요',say:`합류한 뒤 ${say(g)} 앞에서 ${u.title}입니다`,pair:true})}
  if((t.type==='exit-left'||t.type==='keep-left'&&!R.E[t.i].link)&&R.E[t.i].c<=3)M.push({s:t.s,step:t,title:'왼쪽으로 빠지는 길',sub:'보통과 반대쪽이라 놓치기 쉬워요',say:'왼쪽으로 빠지는 길입니다'});
  if(t.type==='uturn')M.push({s:t.s,step:t,title:'유턴 자리',sub:'표지가 없으면 다음 자리까지 더 가세요',say:''});
  if(t.type==='roundabout'&&t.exit>=3)M.push({s:t.s,step:t,title:`회전교차로 ${t.exit}번째 출구`,sub:'출구를 세면서 도세요',say:''})});
 for(const a of A){if(a.k==='lanedrop'||a.k==='rail'||a.k==='height'||a.k==='unpaved'||a.k==='ice'||(a.k==='down'&&a.g>=7&&a.len>=500)||(a.k==='tunnel'&&a.len>=3000)||(a.k==='narrow'&&a.len>=800)){const[x,y]=label(a);M.push({s:a.s,title:x,sub:y,alert:a})}}
 return M.sort((a,b)=>a.s-b.s)}
function quality(R){let L=0,sp=0,ln=0,tl=0,nm=0;for(const e of R.E){if(e.c===14)continue;const d=e.s1-e.s0;L+=d;if(e.max)sp+=d;if(e.lanes)ln+=d;if(e.tl)tl+=d;if(e.name||e.ref)nm+=d}const T=R.steps.filter(t=>/left|right|uturn|exit|keep/.test(t.type));return{speed:L?sp/L:0,lanes:L?ln/L:0,turnLanes:T.length?T.filter(t=>t.lanes).length/T.length:null,name:L?nm/L:0}}
G.NavGuide={build,at,brg,edgeAt,timeAt,label,alertSay,memory,m2,say,ro,NAME,WORD};
})(typeof window==='undefined'?globalThis:window);
