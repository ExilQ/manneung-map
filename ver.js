// 모든 버전이 함께 쓰는 버전 표시와 목록
(async()=>{const root=window.MAP_ROOT||'',me=window.MAP_VERSION;let L=[];try{L=await(await fetch(root+'versions.json',{cache:'no-cache'})).json()}catch{return}
const cur=me||L[0].v,old=cur!==L[0].v,base=new URL(root||'./',location.href.split('#')[0]).href;
const t=document.querySelector('#title b'),b=document.createElement('span');b.textContent=cur;b.style.cssText='display:inline-block;background:#24475a;color:#fff;font-size:12px;font-weight:700;border-radius:6px;padding:0 6px;margin-left:2px;vertical-align:2px';t.append(b);
const at=()=>location.hash,url=(v,i)=>base+(i?`v${v}/`:'')+at();
const list=()=>{const d=document.createElement('div');d.innerHTML='<h2 style="font-size:17px;margin-top:14px">버전</h2>';L.forEach((x,i)=>{const a=document.createElement('a');a.href=url(x.v,i);a.className='row';a.style.cssText='text-decoration:none;color:inherit;display:block;min-height:0;padding:8px 12px';if(x.v===cur){a.setAttribute('aria-current','true');a.style.borderColor='#a9bccb'}
 const s=document.createElement('b');s.textContent=x.v+(x.v===cur?' (지금 보는 버전)':i?'':' (새 버전)');const m=document.createElement('small');m.textContent=`${x.date.replaceAll('-','.')} · ${x.note}`;a.append(s,m);d.append(a)});return d};
document.querySelector('#title').addEventListener('click',()=>setTimeout(()=>{const s=document.querySelector('#sheet');if(!s.hidden)s.append(list())},0));
if(old){const a=document.createElement('a');a.href=url(L[0].v,0);a.textContent=`예전 버전 ${cur}이에요. 새 버전 보기`;a.style.cssText='position:absolute;z-index:890;left:10px;top:calc(122px + env(safe-area-inset-top));background:#fff;color:#111;font-weight:700;font-size:13px;border-radius:99px;padding:6px 12px;text-decoration:none';a.onclick=()=>{a.href=url(L[0].v,0)};document.body.append(a);document.querySelector('#demo').style.top='calc(160px + env(safe-area-inset-top))'}
})();
