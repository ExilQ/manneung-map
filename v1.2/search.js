// 검색: 지역, 역, 명소, 장소, 도로명 주소. 목록은 모두 이 사이트 안에 있어서 검색어가 밖으로 나가지 않는다.
window.Search=(()=>{
const D='../data/search/',norm=s=>s.replace(/[\s·ㆍ.,\-_/()\[\]&'"!]/g,'').toLowerCase(),N=1024;
const H=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h%N};
const mem={},shard=(k,s)=>s.length<2?Promise.resolve([]):mem[k+H(s)]??=Feeds.json(`${D}${k}/${H(s)}.json`).catch(()=>{delete mem[k+H(s)];return null});
const CH='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',cho=s=>[...s].map(c=>{const k=c.charCodeAt()-44032;return k>=0&&k<11172?CH[k/588|0]:c}).join('');
let core;const ready=()=>core??=Feeds.json(D+'core.json').catch(e=>{core=null;throw e});
// 얼마나 맞는지: 같으면 0, 앞이 같으면 1, 낱말 앞이 같으면 2, 안에 있으면 3
const fit=(name,q)=>{const n=norm(name);if(n===q)return 0;if(n.startsWith(q))return 1;if(name.split(/[\s(]+/).some(t=>norm(t).startsWith(q)))return 2;return n.includes(q)?3:9};
return{ready,async find(text,o){const C=await ready(),q=norm(text);if(!q)return{a:[]};const out=[],km=(a,b)=>Math.hypot((a-o.at.lat)*111,(b-o.at.lng)*88),init=/^[ㄱ-ㅎ]+$/.test(q)&&q.length>1;
 const put=(k,name,sub,la,lo,f,rank,x={})=>{const d=km(la,lo);out.push({k,name,sub,la,lo,s:f*30-rank*4+Math.min(24,Math.log2(1+d)*2.6),...x})};
 const F=init?n=>{const c=cho(norm(n));return c===q||c.startsWith(q)?1:9}:n=>fit(n,q);
 // 법정동 이름(역삼동)으로 찾아도 행정동(역삼1동, 역삼2동)이 나오게 한다
 const old=/동$/.test(q)&&!init;
 for(const[c,n,la,lo]of C.reg){let f=F(n);if(f>2&&old&&n.replace(/제?\d+([·.]\d+)*동$/,'동')===q)f=0;if(f>2&&!init){const full=norm(o.path(c));f=full===q||full.endsWith(q)&&q.length>n.length?1:9}if(f<3)put('지역',n,o.path(c.slice(0,c.length===10?5:2),c),la,lo,f,c.length===2?9:c.length===5?8:5,{code:c})}
 for(const[n,la,lo,k]of C.spot){const f=F(n);if(f<3)put(k,n,'',la,lo,f,k==='여객선 터미널'?4:8)}
 for(const p of o.T.places){const f=F(p[0]);if(f<4)put(p[4],p[0],'',p[1],p[2],f,9)}
 for(const p of o.T.peaks){const f=F(p[0]);if(f<3)put('산',p[0],p[1]+'m',p[2],p[3],f,5)}
 for(const x of o.items){if(init||q.length<2)break;const f=fit(x.title+' '+(x.place?.name||''),q);if(f<9)put('특이사항',x.title,'',x.la??0,x.lo??0,1,9,{x})}
 if(init||q.length<2)return{a:done(out),q};
 const emdOf={};const close=(code,la,lo)=>{const e=emdOf[code]??=C.reg.filter(r=>r[0].length===10&&r[0].startsWith(code));let b,m=1e9;for(const r of e){const d=Math.hypot((la-r[2])*111,(lo-r[3])*88);if(d<m){m=d;b=r}}return b?` · ${b[1]} 근처`:''};
 let miss=false;const seen=(n,la,lo)=>out.some(r=>norm(r.name)===norm(n)&&Math.abs(r.la-la)<.006&&Math.abs(r.lo-lo)<.006);
 // "강남 스타벅스"처럼 앞말이 지역이면 그 안에서 찾는다
 const tk=text.trim().split(/\s+/),areas=t=>{const n=norm(t);if(n.length<2)return[];return C.reg.filter(r=>{const m=norm(r[1]);return m===n||m.length-n.length===1&&m.startsWith(n)||r[0].length===2&&(o.path(r[0])===t||m.startsWith(n))}).map(r=>r[0])};
 const tries=[[q,null]];if(tk.length>1){for(let i=1;i<tk.length;i++){let a=null;for(const t of tk.slice(0,i)){const r=areas(t);if(!r.length){a=null;break}a=a?r.filter(c=>a.some(p=>c.startsWith(p)||p.startsWith(c))):r}if(a?.length)tries.push([norm(tk.slice(i).join('')),a])}for(let i=1;i<tk.length;i++){const r=areas(tk.at(-1));if(r.length){tries.push([norm(tk.slice(0,-1).join('')),r]);break}}}
 const local=new Map(C.reg.map(r=>[r[0],r]));
 for(const[s,a]of tries){if(s.length<2)continue;const b=await shard('p',s.slice(0,2));if(!b){miss=true;continue}
  for(const[n,la,lo,c,g,k]of b){const f=fit(n,s);if(f>2)continue;const code=C.sgg[g];let near=true;if(a){near=a.some(p=>p.length<=5?code.startsWith(p):code===p.slice(0,5)&&Math.hypot((la/1e5-local.get(p)[2])*111,(lo/1e5-local.get(p)[3])*88)<2.5);if(!near)continue}
   if(seen(n,la/1e5,lo/1e5))continue;put(C.cat[c],n,o.path(code)+close(code,la/1e5,lo/1e5),la/1e5,lo/1e5,f,k+(a?8:0))}}
 // 도로명 주소
 for(let i=0;i<tk.length;i++){const m=norm(tk.slice(i).join(' ')).match(/^([가-힣\d]+?(?:로|길)(?:\d+번?[가나다라]?길)?)(\d+)?$/),num=(text.match(/(\d+(?:-\d+)?)\s*$/)||[])[1];if(!m)continue;const b=await shard('a',m[1].slice(0,2));if(!b){miss=true;break}
  let ar=null;for(const t of tk.slice(0,i)){const r=areas(t);if(r.length)ar=r}
  for(const[road,g,v]of b){const f=road===m[1]?0:!m[2]&&road.startsWith(m[1])?1:9;if(f>1)continue;const code=C.sgg[g];if(ar&&!ar.some(p=>p.startsWith(code)||code.startsWith(p)))continue;
   let best=null;if(num){for(let j=0;j<v.length;j+=3){if(v[j]===num){best=[0,j];break}const x=parseInt(v[j]),y=parseInt(num),d=Math.abs(x-y)+(x%2!==y%2?3:0);if(!best||d<best[0]+0)best=[Math.max(d,.5),j]}if(best[0]>40)continue}else best=[0,Math.floor(v.length/6)*3];
   const j=best[1];put('주소',num?best[0]?`${road} ${v[j]} (${num} 가까이)`:`${road} ${num}`:road,o.path(code),v[j+1]/1e5,v[j+2]/1e5,num?(best[0]?1:0):f,num?9:4)}break}
 if(out.some(r=>r.k==='주소'&&!/가까이\)$/.test(r.name)))for(let i=out.length;i--;)if(out[i].k==='주소'&&/가까이\)$/.test(out[i].name))out.splice(i,1);
 return{a:done(out),q,miss}}};
function done(a){return a.sort((x,y)=>x.s-y.s).slice(0,30)}
})();
