// 거리 지도: OpenFreeMap 벡터 타일을 우리 색으로 그린다. 확대해도 선명하고, 위성사진 위에는 길과 이름만 얹는다.
// 군 시설은 면, 건물 이름, 표지 어느 것도 그리지 않는다.
window.Street=(()=>{
const N=['coalesce',['get','name:ko'],['get','name']],R=['Noto Sans Regular'],B=['Noto Sans Bold'];
const has=w=>['in',w,['to-string',N]];
const open=['!',['any',...['부대','여단','사령부','군단','비행단','훈련소','공군기지','해군기지','예비군','탄약','현충','충혼','전적','호국','참전','전쟁기념','안보전시','Camp ','USAG','Air Base','Garrison','Army'].map(has),['all',has('사단'),['!',has('사단법인')]],['==',['get','class'],'military'],['==',['get','subclass'],'military']]];
const w=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a],eq=(k,...v)=>['in',['get',k],['literal',v]];
const style=(url,sat)=>{const L=[],src='o',add=(id,type,layer,filter,paint,layout,o={})=>L.push({id,type,source:src,'source-layer':layer,...(filter?{filter}:{}),paint,layout:layout||{},...o});
 const halo={'text-halo-color':sat?'rgba(0,0,0,.85)':'#0c1a26','text-halo-width':sat?1.7:1.5};
 if(!sat){L.push({id:'bg',type:'background',paint:{'background-color':'#15222d'}});
  add('green','fill','landcover',eq('class','wood','grass','farmland','wetland'),{'fill-color':['match',['get','class'],'wood','#17332b','wetland','#173338','farmland','#1a2b2b','#1b352c'],'fill-opacity':.9});
  add('use','fill','landuse',eq('class','residential','commercial','retail','industrial','school','university','hospital','cemetery','stadium','pitch','playground','track'),{'fill-color':['match',['get','class'],['school','university'],'#2b2f3f',['hospital'],'#3a2833',['commercial','retail'],'#222b3a',['industrial'],'#252a33',['pitch','stadium','playground','track'],'#1d3f38',['cemetery'],'#1d302c','#192733']});
  add('park','fill','park',null,{'fill-color':'#183a2c','fill-opacity':.75});
  add('sand','fill','landcover',eq('class','sand'),{'fill-color':'#4a4534'});
  add('water','fill','water',null,{'fill-color':'#0d3550'});
  add('stream','line','waterway',null,{'line-color':'#1c5a80','line-width':w(11,.6,16,4)});
  add('aero','line','aeroway',eq('class','runway','taxiway'),{'line-color':'#46535f','line-width':w(11,2,16,30)});
  add('pier','fill','transportation',['==',['geometry-type'],'Polygon'],{'fill-color':'#2a3742'})}
 // 건물: 높을수록 밝다
 const H=['coalesce',['get','render_height'],6];
 add('bld','fill','building',null,{'fill-color':['interpolate',['linear'],H,3,'#2e3d4b',15,'#3a4c5c',40,'#4c6275',100,'#6b8499',250,'#93abbd'],'fill-opacity':sat?0:['interpolate',['linear'],['zoom'],12.500,0,13.500,1]},null,{minzoom:12.5});
 add('bldl','line','building',null,{'line-color':sat?'#ffffff':'#5b7183','line-width':sat?1:.7,'line-opacity':sat?.55:['interpolate',['linear'],['zoom'],14,0,15,1]},null,{minzoom:sat?14.5:14});
 const seg=['==',['geometry-type'],'LineString'],road=c=>['all',seg,eq('class',...c)],rl={'line-cap':'round','line-join':'round'};
 const RD=[['path',['path','track'],'#7d8f8a',w(14,.8,18,3),14],['small',['service'],'#4b5c6a',w(13.500,.6,18,9),13.5],['minor',['minor','busway','raceway'],'#5d7080',w(12,.5,14,2,18,20),12],['ter',['tertiary'],'#73879a',w(11,.9,14,3.500,18,26),10],['sec',['secondary'],'#8494a2',w(9,.8,14,5,18,30),9],['pri',['primary'],'#a89f7f',w(8,1,14,6,18,34),8],['trk',['trunk'],'#e0b263',w(7,1.200,14,7,18,36),7],['mot',['motorway'],'#f0953f',w(6,1.400,14,8,18,38),6]];
 for(const[id,c,,wd,mz]of RD.slice(2))add(id+'c','line','transportation',road(c),{'line-color':'#0c161f','line-width':wd,'line-gap-width':0,'line-opacity':sat?0:1,'line-blur':0},rl,{minzoom:Math.max(mz,12)});
 for(const[id,c,col,wd,mz]of RD){const thin=['interpolate',['exponential',1.5],['zoom'],...wd.slice(3).map((v,i)=>i%2?v*(sat?.42:.8):v)];
  add(id,'line','transportation',road(c),{'line-color':sat?({mot:'#ffb45e',trk:'#ffd58c',pri:'#fff0bd'}[id]||'#ffffff'):['case',['==',['get','brunnel'],'tunnel'],'#33424e',col],'line-width':thin,'line-opacity':sat?(id==='path'?.35:id==='small'?.4:.62):1,...(id==='path'?{'line-dasharray':[2,2]}:{})},id==='path'?{}:rl,{minzoom:mz})}
 add('rail','line','transportation',['all',seg,eq('class','rail')],{'line-color':sat?'#ffffff':'#9aa7b3','line-width':w(11,.8,18,3),'line-opacity':.7},{},{minzoom:11});
 add('ties','line','transportation',['all',seg,eq('class','rail')],{'line-color':sat?'#ffffff':'#9aa7b3','line-width':w(13,3,18,8),'line-dasharray':[.2,3],'line-opacity':.6},{},{minzoom:13});
 add('metro','line','transportation',['all',seg,eq('class','transit')],{'line-color':'#5fc3d6','line-width':w(11,1,18,3.500),'line-dasharray':[3,2],'line-opacity':.8},{},{minzoom:11});
 // 이름
 const T=(id,layer,filter,size,color,o={})=>add(id,'symbol',layer,filter?['all',open,filter]:open,{'text-color':color,...halo,...o.paint},{'text-field':N,'text-font':o.bold?B:R,'text-size':size,'text-max-width':8,...o.layout},{minzoom:o.min||12,...(o.max?{maxzoom:o.max}:{})});
 T('wname','water_name',null,12,'#8fd0f2');T('wway','waterway',null,12,'#8fd0f2',{min:13,layout:{'symbol-placement':'line','symbol-spacing':400}});
 T('rn1','transportation_name',eq('class','motorway','trunk','primary','secondary'),w(12,11,18,15),'#ffffff',{layout:{'symbol-placement':'line','symbol-spacing':320,'text-max-angle':35}});
 T('rn2','transportation_name',eq('class','tertiary','minor','service'),w(14,10.500,18,14),'#dbe6ee',{min:14.5,layout:{'symbol-placement':'line','symbol-spacing':300,'text-max-angle':35}});
 add('num','symbol','housenumber',null,{'text-color':sat?'#fff':'#b9c8d4',...halo},{'text-field':['get','housenumber'],'text-font':R,'text-size':11},{minzoom:17});
 T('air','aerodrome_label',['!=',['get','class'],'military'],13,'#cfe3f3',{bold:true,min:11});
 const PC=['match',['get','class'],['hospital','pharmacy','doctors','clinic','dentist'],'#ff8f8f',['restaurant','fast_food','cafe','bar','beer','bakery','ice_cream','food_court'],'#ffb76b',['school','college','library','kindergarten'],'#b7b8ff',['park','garden','golf','pitch','stadium','playground','campsite','zoo','swimming'],'#8fe0a6',['railway','bus','ferry_terminal','aerialway','airport'],'#7fd6ea',['lodging'],'#e3a6ff',['museum','attraction','monument','castle','art_gallery','theatre','cinema','place_of_worship'],'#ffe08a','#c9d6e0'];
 const P=(id,f,min)=>{const F=['all',open,f];add(id+'d','circle','poi',F,{'circle-color':PC,'circle-radius':3.2,'circle-stroke-color':'#0c1a26','circle-stroke-width':1.2},null,{minzoom:min});
  add(id,'symbol','poi',F,{'text-color':PC,...halo},{'text-field':N,'text-font':R,'text-size':11.500,'text-max-width':7,'text-anchor':'top','text-offset':[0,.5],'symbol-sort-key':['coalesce',['get','rank'],99]},{minzoom:min})};
 const st=eq('subclass','station','subway','halt');P('p3',['all',['!',st],['>=',['get','rank'],20]],17);P('p2',['all',['!',st],['<',['get','rank'],20],['>=',['get','rank'],8]],16);P('p1',['all',['!',st],['<',['get','rank'],8]],14.5);
 add('std','circle','poi',['all',open,st],{'circle-color':'#fff','circle-radius':4.500,'circle-stroke-color':'#2a93b0','circle-stroke-width':2.500},null,{minzoom:12});
 add('stn','symbol','poi',['all',open,st],{'text-color':'#fff','text-halo-color':'#14566a','text-halo-width':2},{'text-field':N,'text-font':B,'text-size':12.500,'text-anchor':'top','text-offset':[0,.6],'text-max-width':9},{minzoom:12.5});
 return{version:8,glyphs:url+'/fonts/{fontstack}/{range}.pbf',sources:{o:{type:'vector',url:url+'/planet'}},layers:L}};
let lib;const js=u=>new Promise((r,x)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>x(Error(u));document.head.append(s)});
const load=()=>lib??=(async()=>{const c=document.createElement('canvas');if(!(c.getContext('webgl2')||c.getContext('webgl')))throw Error('webgl');const l=document.createElement('link');l.rel='stylesheet';l.href='../vendor/maplibre-gl.css';document.head.append(l);await js('../vendor/maplibre-gl.js');await js('../vendor/leaflet-maplibre-gl.js')})();
return{style,make(map,url,pane,cb,rasterUrl){let gl=null,want=false,sat=false,bad=false,ok=false,cur=null,ras=null,why='';
 // 벡터 지도를 못 그리는 기기에서는 그림 타일로 대신한다(위성지도 위에는 얹지 않는다)
 const fail=m=>{why=m;console.warn('거리 지도',m);if(gl){gl.remove();gl=null}ok=false;if(rasterUrl&&!ras){ras=L.tileLayer(rasterUrl,{pane,minZoom:12,maxZoom:18,keepBuffer:1});ras.on('tileload',()=>{if(!ok){ok=true;cb()}}).on('tileerror',()=>{if(!ok&&!bad){bad=true;cb()}});map.getPane(pane).classList.add('ras')}else if(!rasterUrl)bad=true;api.set(want,sat);cb()};

 const go=async()=>{try{await load();if(!want||gl)return;gl=L.maplibreGL({pane,style:style(url,sat),localIdeographFontFamily:'Pretendard,"Noto Sans KR","Apple SD Gothic Neo",sans-serif',fadeDuration:150,maxZoom:20});cur=sat;gl.addTo(map);const m=gl.getMaplibreMap();m.on('error',e=>{ok?console.warn('거리 지도',e.error?.message):gl&&setTimeout(()=>fail(e.error?.message||'tiles'),0)});m.on('sourcedata',e=>{if(e.sourceId==='o'&&e.tile&&!ok){ok=true;bad=false;cb()}})}catch(e){fail(e.message)}};
 const api={set(v,s){want=v;sat=s;if(ras){v&&!s?ras.addTo(map):ras.remove();return}if(bad)return;if(!v){if(gl){gl.remove();gl=null;ok=false}return}if(!gl)return void go();if(cur!==s){cur=s;gl.getMaplibreMap().setStyle(style(url,s))}},get bad(){return bad},get ok(){return ok},get raster(){return!!ras},get why(){return why},get gl(){return gl?.getMaplibreMap()}};return api}}})();
