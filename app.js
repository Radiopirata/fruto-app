/* ?inicio en la dirección: vuelve a preguntar ubicación y las 4 preguntas (útil para mostrar la app) */
try{const q=new URLSearchParams(location.search);if(q.has('inicio')){['fruto.loc','fruto.diag','fruto.onb'].forEach(k=>localStorage.removeItem(k));history.replaceState(null,'',location.pathname+location.hash)}}catch(e){}
/* Fruto de la tierra · prototipo funcional
   Contenido público: Supabase (departamentos, lugares, historias, lecciones, metodos).
   Perfil, catas, guardados y diagnóstico: por ahora en este dispositivo (localStorage). */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):'';
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const seedOf=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const isWide=()=>matchMedia('(min-width: 960px)').matches;

/* ---------- Temas, tipos y estados ---------- */
const THEMES={cundinamarca:{seed:11},huila:{seed:23},narino:{seed:37},eje:{seed:51},sierra:{seed:67}};
const THEME_BY_DEPT={'Cundinamarca':'cundinamarca','Bogotá, D.C.':'cundinamarca','Huila':'huila','Nariño':'narino','Quindio':'eje','Quindío':'eje','Risaralda':'eje','Caldas':'eje','Magdalena':'sierra','Cesar':'sierra','La Guajira':'sierra'};
/* Fotos de Unsplash: se enlazan desde Unsplash (hotlink) y siempre muestran el crédito del autor. */
const UTM='?utm_source=fruto_de_la_tierra&utm_medium=referral';
const PH={
 portada:{id:'JwGwq7dXzAo',img:'photo-1781900589073-d3bbf312d713',a:'Diego Castañeda',u:'disfruta_cafe',t:'Cerezas maduras en Risaralda'},
 finca:{id:'y-_UB5dzTXE',img:'photo-1781900592432-f90aa7427798',a:'Diego Castañeda',u:'disfruta_cafe',t:'Ladera cafetera con palmas'},
 cafe:{id:'tA90pRfL2gM',img:'photo-1497636577773-f1231844b336',a:'Nathan Dumlao',u:'nate_dumlao',t:'Capuchino en taza'},
 asociacion:{id:'obV_LM0KjxY',img:'photo-1524350876685-274059332603',a:'Tina Guina',u:'kittinskie',t:'Café verde en costal'},
 taza:{id:'ikU3J1nr52w',img:'photo-1529892485617-25f63cd7b1e9',a:'Nathan Dumlao',u:'nate_dumlao',t:'Café con leche visto desde arriba'},
 costales:{id:'fIVD9x3JvDo',img:'photo-1535246785412-526b774dd1ef',a:'Jon Tyson',u:'jontyson',t:'Costales de café'},
 cosecha:{id:'vJ3KldG86Eo',img:'photo-1586095516671-d085ff58cdd4',a:'Eduardo Gorghetto',u:'egorghetto',t:'Cerezas de café'},
 fermento:{id:'DSpl4Dhwglo',img:'photo-1670758566316-13ea9d10580d',a:'George Dagerotip',u:'dagerotip',t:'Fermentación del café'},
 cata:{id:'VXIOMNlnSos',img:'photo-1558996111-47c0eab5f737',a:'René Porter',u:'reneporter',t:'Cata de café'},
 leche:{id:'RFHFV7lVQBY',img:'photo-1502462041640-b3d7e50d0662',a:'Jonas Jacobsson',u:'jonasjacobsson',t:'Café con leche'},
 v60:{id:'a0v-gPTSopg',img:'photo-1758221052634-33f352d1318b',a:'Marie G.',u:'mindandcoffee',t:'Filtrado en V60'},
 chemex:{id:'WbdkFHDFbTg',img:'photo-1587955245893-389f2215c6eb',a:'Kevin Canlas',u:'kvncnls',t:'Chemex'},
 moka:{id:'mn2tsPe6Oe8',img:'photo-1581701663554-291c6c9e56d2',a:'Brent Ninaber',u:'brentninaber',t:'Moka italiana'},
 prensa:{id:'flrcFG0rvZU',img:'photo-1639906512494-dd4a536abc4e',a:'Sorin Gheorghita',u:'sxtcxtc',t:'Prensa francesa'},
 perfil:{id:'gqe0DtBVWOQ',img:'photo-1643886024300-122a18c9b297',a:'Falaq Lazuardi',u:'falaqkun',t:'Persona con sombrero tomando café'},
 espresso:{id:'So7cyDtlmls',img:'photo-1609050471053-8636409f9f5b',a:'Nathan Dumlao',u:'nate_dumlao',t:'Espresso'}
};
const REFPH={goldencoffe:'img/ref-tena-casa.jpg',tazadorada:'img/ref-tena-valle.jpg',cafedeorigen:'img/ref-amanecer.jpg',ceylan:'img/ref-montanas.jpg',atipicoz:'img/ref-jardin.jpg',aromas:'img/ref-atardecer-casa.jpg',delicias:'img/ref-papayos.jpg'};
const LESSON_PH={especialidad:'taza',etiqueta:'costales','asociaciones-l':'asociacion',describir:'cata',cosecha:'cosecha',defectos:'fermento',tostiones:'leche'};
const METHOD_PH={v60:'v60',chemex:'chemex',moka:'moka',prensa:'prensa',espresso:'espresso'};
const phUrl=(k,w=800)=>`https://images.unsplash.com/${PH[k].img}?ixlib=rb-4.1.0&auto=format&fit=crop&w=${w}&q=70`;
const phCredit=k=>`Foto: <a href="https://unsplash.com/@${PH[k].u}${UTM}" target="_blank" rel="noopener">${esc(PH[k].a)}</a> / <a href="https://unsplash.com/${UTM}" target="_blank" rel="noopener">Unsplash</a>`;
const phFig=(k,w,cls='')=>`<figure class="ph ${cls}"><img src="${phUrl(k,w)}" alt="${esc(PH[k].t)}" loading="lazy"><figcaption>${phCredit(k)}</figcaption></figure>`;
const TIPOS={cafe:{one:'Café',many:'Cafés'},finca:{one:'Finca',many:'Fincas'},asociacion:{one:'Asociación',many:'Asociaciones'}};
const ESTADO={ejemplo:['ej','Ejemplo ilustrativo'],real_sin_visita:['re','Pendiente de visita'],visitado:['vi','Visitado']};
const CATS=[['grano','Del grano a la taza','Cómo se cultiva y se procesa el café antes de llegar a ti.'],['catar','Aprender a catar','Qué buscar en una taza y cómo ponerle palabras.'],['preparar','Preparar en casa','Molienda, agua y proporciones para que te quede rico.'],['comprar','Comprar y guardar','Leer una bolsa, escoger tostión y cuidar tu café.'],['gente','La gente del café','Quién lo siembra y cómo se organiza.']];

/* ---------- Ajustes del prototipo (tipografía y pregunta inicial) ---------- */
const FONTS={
  literata:['Literata','https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,600;7..72,700&display=swap',"'Literata',Georgia,serif"],
  young:['Young Serif','https://fonts.googleapis.com/css2?family=Young+Serif&display=swap',"'Young Serif',Georgia,serif"],
  bricolage:['Bricolage Grotesque','https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&display=swap',"'Bricolage Grotesque',system-ui,sans-serif"],
  newsreader:['Newsreader','https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap',"'Newsreader',Georgia,serif"],
  fraunces:['Fraunces (la anterior)','https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap',"'Fraunces',Georgia,serif"]
};
const ASKS={
  provoca:m=>`¿Qué café te provoca hoy en <em>${m}</em>?`,
  tomamos:m=>`¿Dónde tomamos café hoy en <em>${m}</em>?`,
  mano:m=>`El café de <em>${m}</em>, a la mano`,
  probar:m=>`¿Qué café quieres probar en <em>${m}</em>?`
};
const ASK_LABEL={provoca:'¿Qué café te provoca hoy en…?',tomamos:'¿Dónde tomamos café hoy en…?',mano:'El café de…, a la mano',probar:'¿Qué café quieres probar en…?'};
const SET=Object.assign({font:'literata',ask:'provoca'},store.get('fruto.ajustes')||{});SET.font='literata';SET.ask='provoca';
const VERSION='0.7';const VERSION_FECHA='29 de noviembre de 2026';
function applyFont(){const f=FONTS[SET.font]||FONTS.literata;$('#fontDisplay').href=f[1];document.documentElement.style.setProperty('--display',f[2])}

/* ---------- Datos ---------- */
const DB={deps:{},places:[],stories:[],lessons:[],methods:[]};
async function q(path){
  const r=await fetch(`${FRUTO_CONFIG.url}/rest/v1/${path}`,{headers:{apikey:FRUTO_CONFIG.key,Authorization:`Bearer ${FRUTO_CONFIG.key}`}});
  if(!r.ok)throw new Error('HTTP '+r.status);return r.json();
}
async function loadData(){
  const [deps,lug,his,lec,met]=await Promise.all([
    q('departamentos?select=*&order=orden'),q('lugares?select=*&publicado=eq.true'),
    q('historias?select=*&publicado=eq.true'),q('lecciones?select=*&publicado=eq.true&order=orden'),
    q('metodos?select=*&publicado=eq.true&order=orden').catch(()=>[])]);
  deps.forEach(d=>DB.deps[d.id]={n:d.nombre,reg:d.region,alt:d.altitud,fr:d.frase,no:d.notas_taza,pueblo:d.pueblo,photo:d.foto_portada});
  DB.places=lug.map(p=>({id:p.id,d:p.departamento_id,t:p.tipo,n:p.nombre,m:p.municipio,la:p.lat,lo:p.lng,det:p.descripcion||'',estado:p.estado,ej:p.estado==='ejemplo',
    alt:p.altitud,var:p.variedad,proc:p.proceso,dir:p.compra_directa_pct,notes:p.notas_taza,why:p.por_que,foto:p.foto,ofrece:p.ofrece||[],horario:p.horario,wa:p.whatsapp}));
  DB.stories=his.map(h=>{const p=DB.places.find(x=>x.id===h.lugar_id)||{};return {id:h.id,pid:h.lugar_id,d:p.d,kind:p.t,m:p.m,lugar:p.n,nombre:h.persona||p.n,titulo:h.titulo,p:h.parrafos||[],img:h.foto,gal:h.galeria||[],borrador:h.es_borrador,
    alt:p.alt,var:p.var,proc:p.proc,dir:p.dir,notas:p.notes}});
  DB.lessons=lec.map(l=>({id:l.id,cat:l.categoria||'grano',t:l.titulo,tx:l.parrafos||[],ul:l.puntos||[],img:l.foto}));
  DB.methods=met.map(m=>({id:m.id,n:m.nombre,eq:m.equipo,prop:m.proporcion,mol:m.molienda,temp:m.temperatura,time:m.tiempo,res:m.resalta,procs:m.procesos||[],tos:m.tostiones||[],ideal:m.ideal_para}));
}

/* ---------- Ubicación ---------- */
let MUNIS=null;
async function loadMunis(){if(!MUNIS){const r=await fetch('municipios.geojson');MUNIS=(await r.json()).features}return MUNIS}
function inRing(x,y,ring){let ins=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins}return ins}
function inPoly(x,y,c){if(!inRing(x,y,c[0]))return false;for(let k=1;k<c.length;k++)if(inRing(x,y,c[k]))return false;return true}
async function muniAt(la,lo){
  const fs=await loadMunis();
  for(const f of fs){const g=f.geometry,polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;if(polys.some(p=>inPoly(lo,la,p)))return f}
  let best=null,bd=1e9;for(const f of fs){const d=km(la,lo,f.properties.c[0],f.properties.c[1]);if(d<bd){bd=d;best=f}}return bd<25?best:null;
}
function km(a,b,c,d){const R=6371,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const fmtKm=k=>k==null?'':k<1?`${Math.max(50,Math.round(k*1000/50)*50)} m`:k<10?`${k.toFixed(1).replace('.',',')} km`:`${Math.round(k)} km`;
const deptShort=d=>d==='Bogotá, D.C.'?'Bogotá':d==='Quindio'?'Quindío':d;

const state={loc:store.get('fruto.loc'),f:'todos',tab:'hoy',locBusy:false,locErr:'',aprCat:null,guide:{proc:null,tos:null}};
const themeKey=()=>state.loc?(THEME_BY_DEPT[state.loc.d]||'cundinamarca'):'cundinamarca';
const sceneKey=()=>state.loc&&state.loc.d==='Bogotá, D.C.'?'bogota':themeKey();
function applyTheme(){const k=themeKey();if(k==='cundinamarca')delete $('#app').dataset.d;else $('#app').dataset.d=k}
function setLoc(l,quiet){state.loc=l;store.set('fruto.loc',l);applyTheme();state.f='todos';if(!quiet)closeSheet();renderLocBtn();refresh();
  if(!DIAG&&!store.get('fruto.onb')){store.set('fruto.onb',1);setTimeout(()=>{show('hoy');openDiag()},450)}}
function useGPS(then){
  if(!('geolocation' in navigator)){state.locErr='Este navegador no permite compartir la ubicación. Elige tu municipio.';refresh();return}
  state.locBusy=true;state.locErr='';refresh();
  navigator.geolocation.getCurrentPosition(async pos=>{
    const {latitude:la,longitude:lo}=pos.coords;const f=await muniAt(la,lo);state.locBusy=false;
    if(f){setLoc({m:f.properties.m,d:f.properties.d,la,lo,src:'gps'});then&&then()}
    else{state.locErr='Parece que estás fuera de Colombia. Elige un municipio para explorar.';refresh()}
  },err=>{state.locBusy=false;state.locErr=err.code===1?'No diste permiso para usar tu ubicación. Puedes activarlo en los ajustes del navegador o elegir el municipio a mano.':'No pudimos leer tu ubicación. Intenta de nuevo o elige el municipio.';refresh();if(state.tab==='mapa')toast(state.locErr)},{enableHighAccuracy:true,timeout:15000,maximumAge:120000});
}
async function autoLocate(){
  if(state.loc&&state.loc.src==='manual')return;
  try{const p=await navigator.permissions.query({name:'geolocation'});if(p.state==='granted')useGPS()}catch(e){}
}
const LOCS=[['Bogotá, D.C.','Bogotá, D.C.',['Bogotá, D.C.']],['Caldas','Caldas',['Manizales']],['Cundinamarca','Cundinamarca',['Anolaima','Tena','Viotá','Zipacón']],['Huila','Huila',['Pitalito']],['Magdalena','Magdalena',['Santa Marta']],['Nariño','Nariño',['Buesaco']],['Quindío','Quindio',['Salento']]];
const QUICK=[['Tena','Cundinamarca'],['Zipacón','Cundinamarca'],['Bogotá, D.C.','Bogotá, D.C.'],['Pitalito','Huila'],['Buesaco','Nariño'],['Salento','Quindio'],['Manizales','Caldas'],['Santa Marta','Magdalena']];
/* Relieve de papel recortado para elegir lugar (curvas de nivel en capas) */
const PALS={cundinamarca:['#7FA6B3','#2E4A38','#6F9468','#B9812F','#E4E6DC'],huila:['#8FB3B5','#6E3524','#8A9A5B','#D29A35','#F6DDBB'],narino:['#86AACB','#2A3D57','#6E9A84','#D8782F','#DCE4EE'],eje:['#86BDB9','#1D4A3A','#7FAE5A','#E0B23A','#E3EFE6'],sierra:['#1E8CA0','#14535C','#4E9A6B','#E3A12F','#F4E6CC']};
function mixHex(a,b,t){const A=[1,3,5].map(i=>parseInt(a.substr(i,2),16)),B=[1,3,5].map(i=>parseInt(b.substr(i,2),16));return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
let RAN=0;
function reliefArt(seed,reg){
  const [sea,dark,leaf,acc,light]=PALS[reg]||PALS.cundinamarca,r=rng2(seed*13+5),id='ra'+(RAN++);
  const cols=[mixHex(dark,leaf,.45),leaf,mixHex(leaf,acc,.45),acc,mixHex(acc,light,.55),light];
  const cx=80+(r()-.5)*24,cy=50+(r()-.5)*10,ph=[r()*6,r()*6,r()*6];
  let g='';
  cols.forEach((c,k)=>{const R0=58*(1-k*.15),n=48;let d='';
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=R0*(1+.16*Math.sin(3*a+ph[0]+k*.3)+.09*Math.sin(5*a+ph[1])+.05*Math.sin(9*a+ph[2]+k));
      const x=cx+Math.cos(a)*rr*1.35,y=cy+Math.sin(a)*rr*.62;d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
    g+=`<path d="${d}Z" fill="${c}" filter="url(#${id})"/>`});
  return `<svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="1.2" dy="2.2" stdDeviation="1.6" flood-color="#0b1a12" flood-opacity=".38"/></filter></defs><rect width="160" height="96" fill="${sea}"/>${g}</svg>`;
}
async function openLocSheet(){
  openSheet(`<h2>¿Dónde estás?</h2><p class="meta">Usamos tu municipio para mostrarte cafés, fincas y asociaciones cercanas. Tu ubicación no se guarda en ningún servidor.</p>
   ${state.locErr?`<p class="warnline">${esc(state.locErr)}</p>`:''}
   <button class="btn" data-act="gps">Usar mi ubicación actual</button>
   <div class="field"><label for="msearch">O busca un municipio</label><input class="search" id="msearch" type="search" placeholder="Ej.: Tena, Pitalito, Salento" autocomplete="off"></div>
   <p class="lb" style="margin-top:16px">O elige un departamento</p><div class="deplist">${LOCS.map(([dn,d,ms])=>`<details class="depacc"${state.loc&&state.loc.d===d?' open':''}><summary><span>${esc(dn)}</span><small>${ms.length} ${ms.length===1?'municipio':'municipios'}</small><span class="chev" aria-hidden="true"></span></summary><div class="munis">${ms.map(m=>`<button data-act="pickMuni" data-m="${esc(m)}" data-d="${esc(d)}"${state.loc&&state.loc.m===m?' aria-current="true"':''}>${esc(deptShort(m))}</button>`).join('')}</div></details>`).join('')}</div>
   <div class="mres" id="mres"></div>`);
  await loadMunis();
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  $('#msearch').addEventListener('input',e=>{const v=norm(e.target.value.trim());if(v.length<2){$('#mres').innerHTML='';return}
    const r=MUNIS.filter(f=>norm(f.properties.m).includes(v)).sort((a,b)=>norm(a.properties.m).indexOf(v)-norm(b.properties.m).indexOf(v)).slice(0,30);
    $('#mres').innerHTML=r.length?r.map(f=>`<button data-act="pickMuni" data-m="${esc(f.properties.m)}" data-d="${esc(f.properties.d)}"><span>${esc(f.properties.m)}</span><small>${esc(deptShort(f.properties.d))}</small></button>`).join(''):'<p class="meta" style="padding:12px 4px">No encontramos ese municipio.</p>'});
}
async function pickMuni(m,d){const fs=await loadMunis();const f=fs.find(x=>x.properties.m===m&&x.properties.d===d);if(!f)return;setLoc({m,d,la:f.properties.c[0],lo:f.properties.c[1],src:'manual'})}

/* ---------- Perfil local ---------- */
const NOTA_GRUPOS=[['Dulces',['Panela','Caramelo','Miel','Chocolate','Cacao']],['Frutales',['Cítricos','Frutos rojos','Durazno']],['Secas, florales y especiadas',['Nuez','Floral','Especias']]];
const NOTAS=NOTA_GRUPOS.flatMap(g=>g[1]);
const METODOS=['V60','Chemex','AeroPress','Prensa francesa','Moka','Espresso','Cold brew'];
const MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fmt=f=>{const [,m,d]=f.split('-');return +d+' '+MESES[+m-1]};
const EMPTY=()=>({nombre:'',ciudad:'',correo:'',metodo:'V60',tostion:'Media',acidez:3,cuerpo:3,notas:[],explora:[],notif:{nuevas:true,semana:false},saved:[],lessons:[],sugs:[],entries:[]});
const DEMO=()=>({nombre:'David',ciudad:'Bogotá',metodo:'V60',tostion:'Media',acidez:3,cuerpo:4,notas:['Panela','Chocolate','Cítricos'],explora:['Cundinamarca','Huila'],notif:{nuevas:true,semana:false},saved:['catalamonte'],lessons:['especialidad'],sugs:[],demo:true,
 entries:[{id:'e1',f:'2026-11-22',pid:'tinto-niebla',cafe:'Filtrado de la casa',notas:['Panela','Cítricos'],r:5,nota:'Dulzor limpio y final largo. La vista con niebla vale la parada.'},
  {id:'e2',f:'2026-11-15',pid:'catalamonte',cafe:'Café de la finca',notas:['Panela','Nuez'],r:4,nota:'Cuerpo medio y mucha dulzura. Compré una bolsa directa.'},
  {id:'e3',f:'2026-11-08',pid:'goldencoffe',cafe:'Tinto del día',notas:['Cacao'],r:3,nota:'Buen cuerpo, un poco amargo al final.'}]});
let P=(()=>{const s=store.get('fruto.perfil.v2');return s&&Array.isArray(s.entries)?s:EMPTY()})();
const saveP=()=>store.set('fruto.perfil.v2',P);
let DIAG=store.get('fruto.diag');
const byId=id=>DB.places.find(p=>p.id===id);
const toks=s=>(s||'').toLowerCase().split(/[^a-záéíóúñ]+/).filter(w=>w.length>3&&w!=='suaves');
let toastT;function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');$('#app').appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3500)}
/* Ilustración v2: grabado/linóleo en capas, con un rasgo propio por región.
   Usa los tokens del tema: --sky --sky2 --cloud --hero --primary --leaf --accent --earth --cherry --sea */
function rng2(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let IL2N=0;
function ilus2(w,h,region,seed){
  const r=rng2(seed||7),R=(a,b)=>a+r()*(b-a),f=n=>(+n).toFixed(1),id='jq'+(IL2N++)+'_';
  const sky=`<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>`;
  let s=`<svg class="ilus2" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${sky}
  <filter id="${id}r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${(seed||7)%97}"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
  <filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .05  0 0 0 .55 0"/></filter>
  <pattern id="${id}h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:var(--hero)" stroke-width="1.2" opacity=".45"/></pattern>
  <pattern id="${id}d" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".9" style="fill:var(--sky)" opacity=".75"/></pattern>
  <filter id="${id}p" x="-5%" y="-25%" width="110%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${(seed||7)%89}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feDropShadow in="d" dx="0" dy="-2.5" stdDeviation="3.2" flood-color="#0b1a12" flood-opacity=".32"/></filter>
  <linearGradient id="${id}fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--cloud)" stop-opacity="0"/><stop offset=".55" style="stop-color:var(--cloud)" stop-opacity=".9"/><stop offset="1" style="stop-color:var(--cloud)" stop-opacity="0"/></linearGradient>
  <clipPath id="${id}c"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id}c)">
  <rect width="${w}" height="${h}" fill="url(#${id}s)"/>`;
  // Sol con anillos de grabado
  const sx=w*R(.68,.84),sy=h*R(.16,.26),sr=Math.min(w,h)*.075;
  s+=`<g style="stroke:var(--accent)" fill="none" opacity=".55">${[1.5,1.95,2.4].map(k=>`<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr*k)}" stroke-width="1.2"/>`).join('')}</g><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr)}" style="fill:var(--accent)"/>`;
  // Nubes: cúmulos con sombra punteada
  const nc=Math.max(2,Math.round(w/(w/h>2.4?280:170)));
  for(let c=0;c<nc;c++){
    const cw=R(.22,.32)*w*(w/h>2.4?.62:1),ch=R(.1,.16)*h*(w/h>2.4?.8:1),cx=(c+R(.15,.85))/nc*w,cy=R(.2,.34)*h;let b='',sh='';const n=10+Math.floor(r()*6);
    for(let i=0;i<n;i++){const t=i/(n-1),x=cx-cw/2+t*cw,top=Math.sin(t*Math.PI)*ch,rad=R(.32,.5)*ch+top*.32,y=cy-top*.5+R(-3,3);
      b+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}"/>`;sh+=`<circle cx="${f(x+rad*.12)}" cy="${f(y+rad*.5)}" r="${f(rad*.72)}"/>`}
    s+=`<g filter="url(#${id}r)"><g style="fill:var(--cloud)">${b}<rect x="${f(cx-cw/2)}" y="${f(cy)}" width="${f(cw)}" height="${f(ch*.45)}" rx="${f(ch*.22)}"/></g><g fill="url(#${id}d)">${sh}</g></g>`;
  }
  // Cordilleras con perspectiva atmosférica
  const ridge=(base,amp,n,cls,op,hatch)=>{let d=`M0,${h}L0,${f(base)}`;const pts=[];for(let i=1;i<=n;i++){const x=i/n*w,y=base-Math.abs(Math.sin(i*1.9+(seed||7)))*amp-R(0,amp*.35);pts.push([x,y]);d+=`Q${f(x-w/n/2)},${f(y-R(amp*.1,amp*.6))} ${f(x)},${f(y)}`}
    d+=`L${w},${h}Z`;return `<path d="${d}" style="fill:var(${cls})" opacity="${op}"/>${hatch?`<path d="${d}" fill="url(#${id}h)" opacity=".5"/>`:''}`};
  const L=[];
  // Rasgo regional
  const P=c=>`<g filter="url(#${id}p)">${c}</g>`;
  const fog=(y,hh,op)=>`<rect x="0" y="${f(y-hh*1.2)}" width="${w}" height="${f(hh*3)}" fill="url(#${id}fg)" opacity="${op}"/>`;
  const hillPath=(base,amp,n,ph)=>{let d=`M0,${h}L0,${f(base+Math.sin(ph)*amp)}`;for(let i=1;i<=n;i++){const x=i/n*w,y=base+Math.sin(i*1.3+ph)*amp;d+=`Q${f(x-w/n/2)},${f(y-amp*R(.6,1.2))} ${f(x)},${f(y)}`}return d+`L${w},${h}Z`};
  const sc=h/300;
  if(region==='sierra'){
    // dos picos nevados (Colón y Bolívar) que bajan al mar en capas
    const px=w*R(.3,.42),py=h*.16;
    let pk=`<path d="M${f(px-w*.42)},${f(h*.62)}L${f(px-w*.1)},${f(py+h*.12)}L${f(px)},${f(py)}L${f(px+w*.06)},${f(py+h*.07)}L${f(px+w*.12)},${f(py+h*.03)}L${f(px+w*.2)},${f(py+h*.12)}L${f(px+w*.5)},${f(h*.62)}Z" style="fill:var(--sky2)"/><path d="M${f(px-w*.42)},${f(h*.62)}L${f(px-w*.1)},${f(py+h*.12)}L${f(px)},${f(py)}L${f(px+w*.06)},${f(py+h*.07)}L${f(px+w*.12)},${f(py+h*.03)}L${f(px+w*.2)},${f(py+h*.12)}L${f(px+w*.5)},${f(h*.62)}Z" style="fill:var(--hero)" opacity=".55"/><path d="M${f(px)},${f(py)}L${f(px+w*.06)},${f(py+h*.07)}L${f(px+w*.12)},${f(py+h*.03)}L${f(px+w*.2)},${f(py+h*.12)}L${f(px+w*.5)},${f(h*.62)}L${f(px+w*.05)},${f(h*.62)}Z" style="fill:var(--hero)" opacity=".35"/><path d="M${f(px)},${f(py)}L${f(px+w*.2)},${f(py+h*.12)}L${f(px+w*.5)},${f(h*.62)}L${f(px+w*.05)},${f(h*.62)}Z" fill="url(#${id}h)" opacity=".35"/>`;
    pk+=`<path d="M${f(px-w*.045)},${f(py+h*.055)}L${f(px)},${f(py)}L${f(px+w*.06)},${f(py+h*.07)}L${f(px+w*.12)},${f(py+h*.03)}L${f(px+w*.16)},${f(py+h*.08)}L${f(px+w*.12)},${f(py+h*.075)}L${f(px+w*.08)},${f(py+h*.1)}L${f(px+w*.04)},${f(py+h*.08)}L${f(px+w*.01)},${f(py+h*.1)}Z" style="fill:var(--cloud)"/>`;
    L.push(P(pk));
    L.push(fog(h*.5,h*.05,.45));
    L.push(P(`<path d="${hillPath(h*.58,h*.04,6,1)}" style="fill:var(--hero)" opacity=".75"/>`));
    L.push(P(`<path d="${hillPath(h*.66,h*.035,7,2.2)}" style="fill:var(--primary)"/><path d="${hillPath(h*.66,h*.035,7,2.2)}" fill="url(#${id}h)" opacity=".35"/>`));
    L.push(P(`<path d="${hillPath(h*.73,h*.03,8,3.1)}" style="fill:var(--leaf)"/>`));
    let sea=`<rect x="0" y="${f(h*.8)}" width="${w}" height="${f(h*.2)}" style="fill:var(--sea)"/>`;
    for(let i=0;i<Math.round(w/12);i++){const x=R(0,w),y=R(h*.82,h*.97),l=R(8,24);sea+=`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x+l)}" y2="${f(y)}" style="stroke:var(--cloud)" stroke-width="1.4" opacity=".75" stroke-linecap="round"/>`}
    L.push(P(sea));
    const tx=w*R(.8,.9),ty=h*.46;let pm=`<path d="M${f(tx-3)},${h}Q${f(tx-12)},${f(h*.75)} ${f(tx)},${f(ty)}L${f(tx+4)},${f(ty)}Q${f(tx-5)},${f(h*.75)} ${f(tx+5)},${h}Z" style="fill:var(--hero)"/>`;
    for(let q=0;q<8;q++){const a=-Math.PI/2+(q-3.5)*.48,len=h*R(.17,.24),ex=tx+Math.cos(a)*len,ey=ty+Math.sin(a)*len*.55+len*.4,mx=(tx+ex)/2,my=ty-len*.18,nx=-(ey-ty)/len,ny=(ex-tx)/len;
      pm+=`<path d="M${f(tx)},${f(ty)}Q${f(mx+nx*7)},${f(my+ny*7)} ${f(ex)},${f(ey)}Q${f(mx)},${f(my+6)} ${f(tx)},${f(ty)}Z" style="fill:var(${q%2?'--primary':'--leaf'})"/>`}
    L.push(P(pm));
  }else if(region==='bogota'){
    // cerros orientales con Monserrate y Guadalupe; la ciudad de ladrillo al pie
    L.push(P(`<path d="${hillPath(h*.42,h*.05,5,.4)}" style="fill:var(--hero)" opacity=".35"/>`));
    const mx=w*.58,my=h*.3,gx=w*.83,gy=h*.35;
    const cer=`M0,${h}L0,${f(h*.6)}Q${f(w*.2)},${f(h*.55)} ${f(w*.38)},${f(h*.45)}Q${f(w*.5)},${f(h*.36)} ${f(mx)},${f(my)}Q${f(w*.66)},${f(h*.4)} ${f(w*.72)},${f(h*.42)}Q${f(w*.78)},${f(h*.38)} ${f(gx)},${f(gy)}Q${f(w*.92)},${f(h*.42)} ${w},${f(h*.46)}L${w},${h}Z`;
    L.push(P(`<path d="${cer}" style="fill:var(--primary)"/><path d="${cer}" fill="url(#${id}h)" opacity=".4"/>`));
    // santuario de Monserrate
    const cw=Math.max(10,w*.028),ch=cw*.55;
    L.push(`<g><rect x="${f(mx-cw/2)}" y="${f(my-ch)}" width="${f(cw)}" height="${f(ch)}" style="fill:var(--cloud)"/><rect x="${f(mx-cw/2-cw*.16)}" y="${f(my-ch*1.9)}" width="${f(cw*.28)}" height="${f(ch*1.9)}" style="fill:var(--cloud)"/><rect x="${f(mx+cw/2-cw*.12)}" y="${f(my-ch*1.9)}" width="${f(cw*.28)}" height="${f(ch*1.9)}" style="fill:var(--cloud)"/><path d="M${f(mx-cw/2)},${f(my-ch)}L${f(mx)},${f(my-ch*1.6)}L${f(mx+cw/2)},${f(my-ch)}Z" style="fill:var(--cherry)"/></g>`);
    // teleférico
    const bx=w*.4,by=h*.62;L.push(`<line x1="${f(bx)}" y1="${f(by)}" x2="${f(mx-cw*.7)}" y2="${f(my-ch*.2)}" style="stroke:var(--hero)" stroke-width="1.2" opacity=".8"/><rect x="${f(bx+(mx-bx)*.55-4)}" y="${f(by+(my-by)*.55-2)}" width="8" height="6" rx="1" style="fill:var(--accent)"/>`);
    L.push(fog(h*.6,h*.04,.35));
    // ciudad: edificios de ladrillo con ventanas
    let ci='';let x=-5;const base=h*.86;
    while(x<w){const bw=R(.035,.075)*w,bh=R(.07,.15)*h*(x>w*.42&&x<w*.52?1.7:1),col=r()<.62?'--earth':r()<.5?'--hero':'--accent';
      ci+=`<rect x="${f(x)}" y="${f(base-bh)}" width="${f(bw-1.5)}" height="${f(bh+h*.2)}" style="fill:var(${col})"/>`;
      for(let yy=base-bh+5;yy<base-3;yy+=7*sc+3)for(let xx=x+3;xx<x+bw-6;xx+=6*sc+2)if(r()<.7)ci+=`<rect x="${f(xx)}" y="${f(yy)}" width="${f(2.2*sc+.8)}" height="${f(2.6*sc+.8)}" style="fill:var(--cloud)" opacity=".75"/>`;
      x+=bw}
    L.push(P(ci));
    L.push(P(`<path d="${hillPath(h*.9,h*.02,6,.7)}" style="fill:var(--leaf)"/>`));
  }else if(region==='eje'){
    // Valle de Cocora: lomas en capas, niebla y palmas de cera altísimas
    L.push(P(`<path d="${hillPath(h*.46,h*.05,5,.3)}" style="fill:var(--hero)" opacity=".45"/>`));
    L.push(fog(h*.47,h*.05,.5));
    L.push(P(`<path d="${hillPath(h*.58,h*.05,6,1.4)}" style="fill:var(--primary)" opacity=".9"/><path d="${hillPath(h*.58,h*.05,6,1.4)}" fill="url(#${id}h)" opacity=".3"/>`));
    L.push(fog(h*.6,h*.035,.35));
    L.push(P(`<path d="${hillPath(h*.7,h*.04,7,2.6)}" style="fill:var(--leaf)"/>`));
    const palm=(x,base,top,sz)=>{let o=`<path d="M${f(x-1.6*sz)},${f(base)}L${f(x-1.1*sz)},${f(top)}L${f(x+1.1*sz)},${f(top)}L${f(x+1.6*sz)},${f(base)}Z" style="fill:var(--cloud)"/>`;
      for(let y=top+8;y<base;y+=7)o+=`<line x1="${f(x-1.5*sz)}" y1="${f(y)}" x2="${f(x+1.5*sz)}" y2="${f(y)}" style="stroke:var(--hero)" stroke-width=".6" opacity=".45"/>`;
      for(let q=0;q<10;q++){const a=-Math.PI/2+(q-4.5)*.5,len=(20+R(0,8))*sz,ex=x+Math.cos(a)*len,ey=top+Math.sin(a)*len*.4+len*.62,mx=(x+ex)/2,my=top-len*.12,nx=-(ey-top)/len,ny=(ex-x)/len;
        o+=`<path d="M${f(x)},${f(top)}Q${f(mx+nx*4*sz)},${f(my+ny*4*sz)} ${f(ex)},${f(ey)}Q${f(mx)},${f(my+3*sz)} ${f(x)},${f(top)}Z" style="fill:var(${q%2?'--primary':'--leaf'})"/>`}
      return o};
    let pc='';[[.1,.2,1.1],[.26,.3,.8],[.42,.16,1.25],[.57,.34,.7],[.7,.24,.95]].forEach(([px,pt,ps])=>{pc+=palm(w*px+R(-10,10),h*.76,h*pt,ps*sc*1.9)});
    L.push(P(pc));
    let gd='';const gx=w*R(.84,.92);for(let q=0;q<8;q++){const x=gx+R(-16,16),top=h*R(.42,.58),bend=R(-24,24);gd+=`<path d="M${f(x)},${h}Q${f(x+bend*.3)},${f((h+top)/2)} ${f(x+bend)},${f(top)}" style="stroke:var(--leaf)" stroke-width="3" fill="none"/>`}
    L.push(P(gd));
  }else if(region==='narino'||region==='huila'){
  if(region==='narino'){
    const vx=w*R(.3,.45),vy=h*.32,vw=w*.28;
    L.push(`<g filter="url(#${id}p)"><path d="M${f(vx-vw)},${f(h*.66)}L${f(vx-vw*.14)},${f(vy)}L${f(vx+vw*.14)},${f(vy)}L${f(vx+vw)},${f(h*.66)}Z" style="fill:var(--hero)" opacity=".6"/><path d="M${f(vx-vw*.14)},${f(vy)}L${f(vx+vw*.14)},${f(vy)}L${f(vx+vw*.24)},${f(vy+h*.06)}L${f(vx+vw*.05)},${f(vy+h*.04)}L${f(vx-vw*.1)},${f(vy+h*.07)}L${f(vx-vw*.24)},${f(vy+h*.06)}Z" style="fill:var(--cloud)" opacity=".9"/><path d="M${f(vx-vw)},${f(h*.66)}L${f(vx-vw*.14)},${f(vy)}L${f(vx+vw)},${f(h*.66)}Z" fill="url(#${id}h)" opacity=".35"/></g>`);
    // colcha nariñense: parcelas dentro de la loma
    const hill=`M0,${h}L0,${f(h*.6)}Q${f(w*.25)},${f(h*.5)} ${f(w*.5)},${f(h*.58)}Q${f(w*.78)},${f(h*.66)} ${w},${f(h*.55)}L${w},${h}Z`;
    let q='';const cols=['--leaf','--earth','--primary','--accent','--leaf','--earth'];
    for(let row=0;row<6;row++){let x=-20;const y=h*(.5+row*.07);while(x<w){const ww=R(w*.07,w*.16),c=cols[Math.floor(r()*cols.length)];
      q+=`<path d="M${f(x)},${f(y+R(-6,6))}L${f(x+ww)},${f(y+R(-10,4))}L${f(x+ww+R(-8,8))},${f(y+h*.075)}L${f(x+R(-8,8))},${f(y+h*.08)}Z" style="fill:var(${c});stroke:var(--hero)" stroke-width="1" opacity="${c==='--accent'?'.55':'.85'}"/>`;x+=ww}}
    L.push(`<clipPath id="${id}k"><path d="${hill}"/></clipPath><g filter="url(#${id}p)"><path d="${hill}" style="fill:var(--leaf)"/><g clip-path="url(#${id}k)">${q}</g></g>`);
  }else if(region==='huila'){
    L.push(`<g filter="url(#${id}p)">${ridge(h*.5,h*.12,8,'--hero',.5,true)}</g>`);
    // terrazas de tierra roja con curvas de nivel
    let tr='';for(let k=0;k<6;k++){const y0=h*(.58+k*.045);let d=`M0,${h}L0,${f(y0)}`;for(let i=1;i<=8;i++){const x=i/8*w;d+=`Q${f(x-w/16)},${f(y0-R(6,18))} ${f(x)},${f(y0+R(-4,4))}`}d+=`L${w},${h}Z`;tr+=`<path d="${d}" style="fill:var(${k%2?'--earth':'--primary'})" opacity="${f(.55+k*.08)}"/>`}
    L.push(`<g filter="url(#${id}p)">${tr}</g>`);
  }}else{ // Cundinamarca: montañas en niebla, finca con techo de teja y surcos de café
    L.push(P(`<path d="${hillPath(h*.4,h*.06,5,.2)}" style="fill:var(--hero)" opacity=".35"/>`));
    L.push(fog(h*.42,h*.06,.55));
    L.push(P(`<path d="${hillPath(h*.52,h*.06,6,1.1)}" style="fill:var(--hero)" opacity=".6"/><path d="${hillPath(h*.52,h*.06,6,1.1)}" fill="url(#${id}h)" opacity=".35"/>`));
    L.push(fog(h*.55,h*.04,.4));
    const nh=hillPath(h*.66,h*.04,6,2.3);
    let rows='';for(let rr=0;rr<5;rr++){const y0=h*(.72+rr*.045);for(let x=w*.02+rr*6;x<w*.62;x+=9*sc+5)rows+=`<circle cx="${f(x)}" cy="${f(y0+Math.sin(x/60+rr)*4)}" r="${f(2.6*sc+1)}" style="fill:var(--primary)"/>`}
    L.push(`<clipPath id="${id}n"><path d="${nh}"/></clipPath>`+P(`<path d="${nh}" style="fill:var(--leaf)"/><g clip-path="url(#${id}n)">${rows}</g>`));
    // casa de finca
    const hx=w*R(.3,.42),hy=h*.66,hw=Math.max(26,w*.07),hh=hw*.5;
    L.push(P(`<rect x="${f(hx-hw/2)}" y="${f(hy-hh)}" width="${f(hw)}" height="${f(hh)}" style="fill:var(--cloud)"/><path d="M${f(hx-hw*.62)},${f(hy-hh)}L${f(hx-hw*.38)},${f(hy-hh*1.75)}L${f(hx+hw*.38)},${f(hy-hh*1.75)}L${f(hx+hw*.62)},${f(hy-hh)}Z" style="fill:var(--cherry)"/><rect x="${f(hx-hw*.08)}" y="${f(hy-hh*.62)}" width="${f(hw*.16)}" height="${f(hh*.62)}" style="fill:var(--hero)"/><rect x="${f(hx-hw*.36)}" y="${f(hy-hh*.7)}" width="${f(hw*.14)}" height="${f(hh*.28)}" style="fill:var(--sky)"/><rect x="${f(hx+hw*.22)}" y="${f(hy-hh*.7)}" width="${f(hw*.14)}" height="${f(hh*.28)}" style="fill:var(--sky)"/>`));
    let pl='';const x=w*R(.74,.86),top=h*.44;pl+=`<path d="M${f(x-3)},${h}L${f(x-2)},${f(top+18)}L${f(x+2)},${f(top+18)}L${f(x+3)},${h}Z" style="fill:var(--hero)"/>`;
    for(let q=0;q<6;q++){const a=-Math.PI/2+(q-2.5)*.55,Lr=h*R(.2,.28),ex=x+Math.cos(a)*Lr,ey=top+18+Math.sin(a)*Lr*.7+Lr*.28,mx=(x+ex)/2,my=(top+18+ey)/2-Lr*.12,dx=ex-x,dy=ey-top-18,dl=Math.hypot(dx,dy)||1,nx=-dy/dl,ny=dx/dl,wd=Lr*.2;
      pl+=`<path d="M${f(x)},${f(top+18)}Q${f(mx+nx*wd)},${f(my+ny*wd)} ${f(ex)},${f(ey)}Q${f(mx-nx*wd)},${f(my-ny*wd)} ${f(x)},${f(top+18)}Z" style="fill:var(${q%2?'--leaf':'--primary'})"/>`}
    L.push(P(pl));
  }
  s+=L.join('');
  // Primer plano: rama de café con hojas de nervadura, cerezas en tres grados de maduración y flores
  const branch=(x0,y0,dir,len,n)=>{let o='',lv='',ch='';const cx1=x0+dir*len*.5,cy1=y0-len*.35,ex=x0+dir*len,ey=y0-len*.1;
    o+=`<path d="M${f(x0)},${f(y0)}Q${f(cx1)},${f(cy1)} ${f(ex)},${f(ey)}" style="stroke:var(--hero)" stroke-width="${f(5*(h/520))}" fill="none" stroke-linecap="round"/>`;
    for(let i=1;i<=n;i++){const t=i/(n+1),bx=(1-t)*(1-t)*x0+2*(1-t)*t*cx1+t*t*ex,by=(1-t)*(1-t)*y0+2*(1-t)*t*cy1+t*t*ey;
      for(const side of[-1,1]){const a=(dir>0?-.9:-2.25)+side*R(.5,.9),ll=R(44,66)*(1-t*.25)*(h/520),lx=bx+Math.cos(a)*ll,ly=by+Math.sin(a)*ll,mx=(bx+lx)/2,my=(by+ly)/2,nx=-(ly-by)/ll,ny=(lx-bx)/ll,wd=ll*.28;
        lv+=`<path d="M${f(bx)},${f(by)}Q${f(mx+nx*wd)},${f(my+ny*wd)} ${f(lx)},${f(ly)}Q${f(mx-nx*wd)},${f(my-ny*wd)} ${f(bx)},${f(by)}Z" style="fill:var(${side>0?'--primary':'--leaf'})"/><path d="M${f(bx)},${f(by)}L${f(lx)},${f(ly)}" style="stroke:var(--hero)" stroke-width=".9" opacity=".7"/>`;}
      const nC=3+Math.floor(r()*3);for(let k=0;k<nC;k++){const tone=r(),col=tone<.62?'--cherry':tone<.85?'--accent':'--leaf';ch+=`<circle cx="${f(bx+R(-10,10)*(h/520))}" cy="${f(by+R(2,14)*(h/520))}" r="${f(R(5,7)*(h/520))}" style="fill:var(${col});stroke:var(--hero)" stroke-width=".8"/>`}
      if(r()<.35)ch+=`<g style="fill:var(--cloud)">${[0,1,2,3,4].map(k=>{const a=k*1.256;return `<ellipse cx="${f(bx+Math.cos(a)*4)}" cy="${f(by-8+Math.sin(a)*4)}" rx="3" ry="1.6" transform="rotate(${f(a*57.3)} ${f(bx+Math.cos(a)*4)} ${f(by-8+Math.sin(a)*4)})"/>`}).join('')}</g>`;}
    return `<g filter="url(#${id}r)">${o}${lv}</g>${ch}`};
  if(region!=='sierra'&&region!=='bogota'){s+=branch(-10,h*.98,1,w*.5,5)}
  if(region!=='bogota')s+=branch(w+10,h*1.0,-1,w*.4,4);
  // pastos
  let gr='';for(let i=0;i<Math.round(w/7);i++){const x=R(0,w),len=R(.06,.16)*h,b=R(-10,10);gr+=`<path d="M${f(x)},${h}q${f(b*.3)},${f(-len*.6)} ${f(b)},${f(-len)}" stroke-width="${f(R(1,2))}"/>`}
  s+=`<g style="stroke:var(--hero)" fill="none" opacity=".7">${gr}</g>`;
  s+=`<rect width="${w}" height="${h}" filter="url(#${id}g)" style="mix-blend-mode:multiply" opacity=".55"/></g></svg>`;
  return s;
}

const IL2C={};const ilusC=(w,h,seed,reg)=>{reg=reg||themeKey();const k=w+'x'+h+'x'+seed+reg;if(!IL2C[k])IL2C[k]=ilus2(w,h,reg,seed);const u='jq'+(IL2N++)+'_';return IL2C[k].replace(/jq\d+_/g,u)};

/* ---------- Íconos y piezas ---------- */
const PIN='<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ICON={
 hoy:'<path class="f" d="M7 15a5 5 0 0 1 10 0z"/><path d="M12 4.5v2.2M5.7 8.2l1.5 1.5M18.3 8.2l-1.5 1.5M3 15h18"/><path d="M4 19.5c2.7-1.6 5.3-1.6 8 0s5.3 1.6 8 0"/>',
 mapa:'<path class="f" d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
 historias:'<path class="f" d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
 aprende:'<path d="M12.5 4.5c-.3 2.8-1.6 5-3.6 6.8M12.5 4.5c.4 2.6 1.6 4.6 3.4 6"/><circle class="f" cx="8.2" cy="15" r="3.8"/><circle class="f" cx="16" cy="14.3" r="3.6"/><path class="f" d="M12.5 4.5c2.6-1.8 5.6-1.4 7.5.6-2.4 1.6-5.3 1.6-7.5-.6z"/>',
 perfil:'<circle class="f" cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
 cafe:'<path class="f" d="M5 9h11v4.6a5.4 5.4 0 0 1-5.4 5.4h-.2A5.4 5.4 0 0 1 5 13.6z"/><path d="M16 10.4h1.3a2.6 2.6 0 0 1 0 5.2h-1.8"/><path d="M3 21.2h15"/><path d="M8.6 2.6c-1 1.1.9 2.1-.1 3.3M12.4 2.6c-1 1.1.9 2.1-.1 3.3"/>',
 finca:'<path d="M3.5 20.5c4.5-1.2 9.5-5.6 13-15"/><path class="f" d="M8.6 15.4c-3.4.5-5.6-1-6.3-3.6 3.2-.6 5.4.9 6.3 3.6z"/><path class="f" d="M14.6 9.4c-.1-3.3 1.7-5.7 4.8-6.4.2 3.2-1.7 5.6-4.8 6.4z"/><circle class="c" cx="11.6" cy="17.4" r="2.2"/><circle class="c" cx="15.4" cy="14.4" r="2.2"/>',
 asociacion:'<circle class="f" cx="8" cy="8" r="3"/><circle class="f" cx="16" cy="8" r="3"/><path d="M2 20c0-3 2.7-5 6-5s6 2 6 5"/><path d="M12.5 15.4c1-.3 2.2-.4 3.5-.4 3.3 0 6 2 6 5"/>'
,
 o_empiezo:'<ellipse class="f" cx="12" cy="12" rx="5.6" ry="8.2" transform="rotate(-28 12 12)"/><path d="M14.6 5.2c-3.4 2.6-4.6 8.6-2.4 13.8"/>',
 o_algo:'<path d="M12 21v-8.5"/><path class="f" d="M12 12.5c-4.5.4-7-1.8-7.5-5.5 4-.3 6.8 1.7 7.5 5.5z"/><path class="f" d="M12 15c3.8-.1 6.3-2.3 6.7-6-3.6-.1-6.1 2-6.7 6z"/><path d="M8 21h8"/>',
 o_finca:'<path class="f" d="M5.5 11.5 12 6.2l6.5 5.3V19h-13z"/><path d="M3.5 12.6 12 5.5l8.5 7.1"/><path d="M10.2 19v-4.2h3.6V19"/><path d="M2.5 21h19"/>',
 o_comprar:'<path class="f" d="M6.5 7.5h11l1 13h-13z"/><path d="M6.5 7.5 8 3.5h8l1.5 4"/><ellipse class="c" cx="12" cy="14" rx="2" ry="3"/>',
 o_aprender:'<path class="f" d="M3.8 11.5h16.4a8.2 8.2 0 0 1-16.4 0z"/><path d="M15.5 3.8 10.6 13"/><circle class="c" cx="16" cy="3.4" r="1.7"/>',
 o_dulce:'<path class="f" d="M12 3.5c3.5 4.6 5.6 7.8 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-2.8 2.1-6 5.6-10.6z"/><path d="M9.6 14.6a2.6 2.6 0 0 0 2.4 2.4"/>',
 o_cuerpo:'<rect class="f" x="4.5" y="4.5" width="15" height="15" rx="2.2"/><path d="M4.5 12h15M12 4.5v15"/>',
 o_frutal:'<circle class="f" cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="5.2"/><path d="M12 6.8v10.4M6.8 12h10.4M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4"/>',
 o_leche:'<path class="f" d="M5 9h11v4.6a5.4 5.4 0 0 1-5.4 5.4h-.2A5.4 5.4 0 0 1 5 13.6z"/><path d="M16 10.4h1.3a2.6 2.6 0 0 1 0 5.2h-1.8"/><path class="c" d="M10.5 14.2c-1.8-1-2.3-2.4-1.4-3.2.7-.6 1.4-.2 1.4.5 0-.7.7-1.1 1.4-.5.9.8.4 2.2-1.4 3.2z"/>',
 o_nose:'<path class="f" d="M12 3.2l1.9 6.1 6.3 2.2-6.3 2.1L12 20l-1.9-6.4-6.3-2.1 6.3-2.2z"/><path d="M19 3.5v3M17.5 5h3"/>',
 o_cerca:'<path class="f" d="M7.4 3.8c1.7 0 2.6 1.9 2.6 4.2s-.9 3.6-2.5 3.6S4.8 10.3 4.8 8s.9-4.2 2.6-4.2z"/><path class="f" d="M16.4 9.8c1.7 0 2.6 1.9 2.6 4.2s-.9 3.6-2.5 3.6-2.7-1.3-2.7-3.6.9-4.2 2.6-4.2z"/><path d="M5.6 14.4h3.4M14.6 20.4h3.4"/>',
 o_corto:'<circle class="f" cx="5.8" cy="15.8" r="3.6"/><circle class="f" cx="18.2" cy="15.8" r="3.6"/><path d="M5.8 15.8 9.4 8.2h5.2l3.6 7.6M9.4 8.2l2.4 7.6H5.8M11.8 15.8l2.8-7.6M8 6.2h3"/>',
 o_paseo:'<path class="f" d="M2.5 18.5 8.8 8l4 5.8 2.6-3.4 6.1 8.1z"/><path d="M4 21.2c3-1.4 5.2-1.4 8 0s5 1.4 8 0"/><circle class="c" cx="17.5" cy="5.5" r="2"/>',
};
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
const hearts=(n,id)=>`<span class="hearts" role="${id?'radiogroup':'img'}" aria-label="Calificación: ${n} de 5">${[1,2,3,4,5].map(i=>id?`<button class="${i<=n?'on':''}" data-act="rate" data-id="${id}" data-v="${i}" aria-label="${i} de 5">${HEART}</button>`:`<i class="${i<=n?'on':''}">${HEART}</i>`).join('')}</span>`;
const TABS=[['hoy','Hoy'],['mapa','Mapa'],['historias','Historias'],['aprende','Aprende'],['perfil','Perfil']];
const thumb=()=>`<svg viewBox="0 0 84 84" preserveAspectRatio="xMidYMid slice" class="land" aria-hidden="true"><rect width="84" height="84" style="fill:var(--hero)"/><circle class="sun" cx="62" cy="22" r="9"/><ellipse class="h1" cx="30" cy="78" rx="62" ry="34"/><ellipse class="h2" cx="64" cy="84" rx="48" ry="26"/><ellipse class="h3" cx="20" cy="96" rx="58" ry="26"/></svg>`;
const imgFor=p=>p.foto?`<img src="${esc(p.foto)}" alt="" loading="lazy">`:REFPH[p.id]?`<img class="ref" src="${REFPH[p.id]}" alt="" loading="lazy">`:(PH[p.t]?`<img class="ref" src="${phUrl(p.t,240)}" alt="" loading="lazy">`:thumb());
const estado=p=>{const [c,l]=ESTADO[p.estado]||ESTADO.ejemplo;return `<span class="est ${c==='ej'?'ej':'re'}">${l}</span>`};
const distOf=p=>state.loc&&p.la!=null?km(state.loc.la,state.loc.lo,p.la,p.lo):null;
const near=tipo=>DB.places.filter(p=>tipo==='todos'||p.t===tipo).map(p=>({p,k:distOf(p)})).sort((a,b)=>(a.k??1e9)-(b.k??1e9));
const tipoTag=p=>`<span class="tipo t-${p.t}"><i></i>${TIPOS[p.t].one} · ${esc(p.m)}</span>`;
const cardHTML=(p,k)=>`<button class="card" data-act="ficha" data-id="${p.id}"><span class="th">${imgFor(p)}</span><span class="tx"><span class="top2">${tipoTag(p)}${k!=null?`<span class="km">${fmtKm(k)}</span>`:''}</span><h3>${esc(p.n)}</h3><p>${esc(p.det)}</p>${estado(p)}</span></button>`;
const chipsHTML=()=>[['todos','Todos'],['cafe','Cafés'],['finca','Fincas'],['asociacion','Asociaciones']].map(([k,l])=>`<button class="chip ${k!=='todos'?'c-'+k:''}" data-act="filtro" data-f="${k}" aria-pressed="${state.f===k}">${k!=='todos'?'<i></i>':''}${l}</button>`).join('');
const storyCard=s=>`<button class="story" data-act="story" data-id="${s.id}">${s.img?`<img src="${esc(s.img)}" alt="" loading="lazy">`:`<span class="art">${ilusC(210,280,seedOf(s.id),s.d)}</span>`}<span class="shade"></span><span class="cap"><small>${TIPOS[s.kind]?TIPOS[s.kind].one:''} · ${esc(s.m||'')}</small><b>${esc(s.nombre)}</b><i>${esc(s.lugar&&s.lugar!==s.nombre?s.lugar:'')}</i></span></button>`;
function renderLocBtn(){const b=$('#locBtn');b.classList.toggle('set',!!state.loc);const lb=state.loc?`Ubicación: ${deptShort(state.loc.m)}. Cambiar`:'Elegir ubicación';b.setAttribute('aria-label',lb);b.title=lb;b.innerHTML=PIN+(state.loc?`<span class="locname">${esc(deptShort(state.loc.m))}</span>`:'')}

/* ---------- Diagnóstico: 4 preguntas ---------- */
const DQ=[
 ['nivel','¿Qué tanto sabes de café colombiano?','',[['empiezo','Estoy empezando','Me gusta, pero no sé mucho'],['algo','Sé algo','Quiero probar cosas nuevas'],['experto','Soy conocedor','Sé de procesos y variedades']]],
 ['plan','¿Qué te gustaría hacer?','',[['tomar','Tomar un buen café ya','Una cafetería o tostadora'],['finca','Conocer una finca y a su gente','Ver de dónde sale el café'],['comprar','Comprar café para llevar','Directo a quien lo produce'],['aprender','Aprender a catar','Una cata guiada o una visita']]],
 ['sabor','¿Cómo te gusta el café?','Si no sabes, elige "Sorpréndeme".',[['dulce','Dulce y suave','Panela, caramelo, miel'],['cuerpo','Con cuerpo','Chocolate, cacao, nuez'],['frutal','Frutal y brillante','Cítricos, frutos rojos, floral'],['leche','Con leche','Capuchino, latte o pintado'],['nose','Sorpréndeme','Todavía no lo sé']]],
 ['dist','¿Qué tan lejos quieres ir?','',[['cerca','A pie','Hasta 500 m'],['corto','Un trayecto corto','Entre 1 y 3 km'],['paseo','Estoy de paseo','Entre 5 y 10 km']]]
];
const OPT_IC={empiezo:'o_empiezo',algo:'o_algo',experto:'finca',tomar:'cafe',finca:'o_finca',comprar:'o_comprar',aprender:'o_aprender',dulce:'o_dulce',cuerpo:'o_cuerpo',frutal:'o_frutal',leche:'o_leche',nose:'o_nose',cerca:'o_cerca',corto:'o_corto',paseo:'o_paseo'};
const SABOR={dulce:['panela','caramelo','miel','dulzor'],cuerpo:['chocolate','cacao','nuez','secos'],frutal:['cítricos','frutas','rojas','floral','acidez','brillante','durazno'],leche:['chocolate','caramelo','nuez','cacao','panela'],nose:[]};
const RANGO={cerca:.5,corto:3,paseo:10};
function diagResults(D){
  const R=RANGO[D.dist]||20,want=SABOR[D.sabor]||[],mine=(P.notas||[]).map(n=>n.toLowerCase());
  const all=DB.places.map(p=>({p,k:distOf(p)}));let pool=all;
  // Solo lugares alcanzables: se amplía el radio por pasos y nunca pasa de 80 km
  if(all.some(x=>x.k!=null)){for(const L of [R,Math.max(R*3,15),40,80]){pool=all.filter(x=>x.k!=null&&x.k<=L);if(pool.length>=3)break}}
  return pool.map(({p,k})=>{
    const pt=toks(p.notes),hit=[...new Set([...want,...mine])].filter(w=>pt.includes(w));let s=0;
    if(D.plan==='tomar')s+=p.t==='cafe'?4:-3;
    if(D.plan==='finca')s+=p.t==='finca'?4:p.t==='asociacion'?1:-3;
    if(D.plan==='comprar')s+=p.t==='asociacion'?4:p.ofrece.includes('Comprar café')?3:p.t==='finca'?2:-1;
    if(D.plan==='aprender')s+=p.ofrece.includes('Cata guiada')?4:p.t==='asociacion'||p.t==='finca'?2:0;
    s+=Math.min(hit.length,3)*2;
    if(k!=null)s+=k<=R?2:-Math.min(6,(k-R)/R*3);
    if(!p.ej)s+=.5;
    return {p,k,hit,s};
  }).sort((a,b)=>b.s-a.s).slice(0,3);
}
function reasonOf(x,D){
  const r=[];
  if(x.hit.length)r.push(`tiene ${x.hit.slice(0,2).join(' y ')}, como te gusta`);
  if(x.p.t==='finca'&&D.plan==='finca')r.push('puedes conocer a la familia que lo cultiva');
  if(x.p.t==='asociacion')r.push('compras directo a varias familias');
  if(x.p.ofrece.includes('Cata guiada')&&D.plan==='aprender')r.push('ofrece cata guiada');
  if(x.k!=null)r.push(x.k<=(RANGO[D.dist]||20)?`queda a ${fmtKm(x.k)}`:`es lo más cercano: ${fmtKm(x.k)}`);
  return cap(r.join(', '))+'.';
}
let DSTEP=0,DTMP={};
function openDiag(){DSTEP=0;DTMP={};diagStep()}
function diagStep(){
  const [key,title,sub,opts]=DQ[DSTEP];
  openSheet(`<div class="steps" aria-label="Pregunta ${DSTEP+1} de ${DQ.length}">${DQ.map((_,i)=>`<i class="${i<=DSTEP?'on':''}"></i>`).join('')}</div>
   <p class="lb">Pregunta ${DSTEP+1} de ${DQ.length}</p><h2>${title}</h2>${sub?`<p class="meta">${sub}</p>`:''}
   <div class="dopts3">${opts.map(([v,b,s])=>`<button class="dopt3" data-act="dans" data-k="${key}" data-v="${v}" aria-pressed="${DTMP[key]===v}"><span class="oi"><svg viewBox="0 0 24 24">${ICON[OPT_IC[v]]||''}</svg></span><span class="ot"><b>${b}</b><small>${s}</small></span><span class="radio" aria-hidden="true"></span></button>`).join('')}</div>
   ${DSTEP>0?'<button class="btn alt" data-act="dback">Atrás</button>':'<button class="btn alt" data-act="cerrar">Ahora no</button>'}`);
}

/* ---------- Hoy ---------- */
function renderHoy(){
  const v=$('#v-hoy');
  if(!state.loc){
    v.innerHTML=`<div class="wrap"><div class="hoy-head"><h1 class="ask">¿Dónde quieres tomarte un buen café?</h1></div>
     <div class="locask"><h3>Empecemos por tu ubicación</h3><p>Con tu municipio te mostramos cafés de especialidad, fincas de pequeños productores y asociaciones cafeteras cercanas.</p>
     ${state.locErr?`<p class="warnline">${esc(state.locErr)}</p>`:''}
     <div class="row"><button class="btn" data-act="gps">${state.locBusy?'Buscando…':'Usar mi ubicación'}</button><button class="btn alt" data-act="loc">Elegir municipio</button></div></div>
     ${storiesBlock(DB.stories.filter(s=>s.img).slice(0,4))}</div>`;
    return;
  }
  const L=state.loc,m=esc(deptShort(L.m)),cnt=t=>near(t).filter(x=>x.k!=null&&x.k<40).length;
  const list=near(state.f),close=list.filter(x=>x.k!=null&&x.k<40),N=isWide()?6:4,shown=(close.length?close:list).slice(0,N),total=(close.length?close:list).length;
  const dk=themeKey(),D=DB.deps[dk],T=THEMES[dk],sameDept=D&&THEME_BY_DEPT[L.d]===dk;
  const intents=[['cafe','Tomar un café','Cafés y tostadoras'],['finca','Visitar una finca','Pequeños productores'],['asociacion','Asociaciones','Compra a varias familias']];
  const st=DB.stories.filter(s=>s.d===dk).slice(0,4);
  const res=DIAG?diagResults(DIAG):null,top=res&&res[0];const noRes=DIAG&&!top;
  const bgu=top?(top.p.foto?esc(top.p.foto):REFPH[top.p.id]?REFPH[top.p.id]:(PH[top.p.t]?phUrl(top.p.t,900):'')):'',bg=bgu?` style="background-image:linear-gradient(to top,rgba(12,18,14,.88),rgba(12,18,14,.25) 75%),url(${bgu})"`:'';
  const antojo=noRes?`<div class="rec"><span class="eyebrow">Tu café de hoy</span><h2>Todavía no tenemos lugares cerca de ${m}</h2><p>Estamos sumando cafés, fincas y asociaciones de esta zona. Si conoces uno, cuéntanos y lo agregamos a la ruta.</p><div class="row"><button class="btn" data-act="sug">Proponer un lugar</button><button class="btn ghost" data-act="diag">Cambiar respuestas</button></div></div>`:!DIAG?`<div class="rec"><span class="eyebrow">Tu café de hoy</span><h2>¿Antojo de un buen café colombiano${P.nombre?', '+esc(P.nombre):''}?</h2><p>Responde 4 preguntas y te armamos una selección a tu gusto, cerca de donde estás.</p><button class="btn" data-act="diag">Empezar →</button></div>`
   :`<div class="rec ${bg?'ph':''}"${bg}><span class="eyebrow">Tu café de hoy${P.nombre?', '+esc(P.nombre):''}</span><h2>${esc(top.p.n)}</h2><p>${esc(reasonOf(top,DIAG))}</p>
     <div class="row"><button class="btn" data-act="ficha" data-id="${top.p.id}">Ver el lugar</button><button class="btn ghost" data-act="diag">Cambiar respuestas</button></div></div>
     ${res.length>1?`<div class="alts"><p class="lb">También te pueden gustar</p>${res.slice(1).map(x=>`<button class="alt" data-act="ficha" data-id="${x.p.id}"><span class="th">${imgFor(x.p)}</span><span>${tipoTag(x.p)}<b>${esc(x.p.n)}</b><small>${esc(reasonOf(x,DIAG))}</small></span></button>`).join('')}</div>`:''}
     ${DIAG.nivel==='empiezo'?`<p class="tip">¿Primera vez? Antes de ir, mira <button class="link" data-act="lesson" data-id="cata">Catar en cinco pasos</button>.</p>`:''}`;
  v.innerHTML=`<div class="wrap hoy">
   <div class="hoy-head">${P.nombre?`<p class="hello">Hola, ${esc(P.nombre)}</p>`:''}<h1 class="ask">${(ASKS[SET.ask]||ASKS.provoca)(`<button class="place" data-act="loc" aria-label="Cambiar ubicación">${m}</button>`)}</h1></div>
   <div class="hoy-a">${antojo}</div>
   <div class="hoy-b">
    <div class="intents">${intents.map(([t,b,s])=>`<button class="intent i-${t}" data-act="filtro" data-f="${t}" aria-pressed="${state.f===t}"><span class="ic"><svg viewBox="0 0 24 24">${ICON[t]}</svg></span><b>${b}</b><span class="n">${cnt(t)} cerca</span></button>`).join('')}</div>
    <div class="sec"><h2>${state.f==='todos'?'Cerca de ti':TIPOS[state.f].many+' cerca de ti'}</h2>${state.f!=='todos'?'<button class="link" data-act="filtro" data-f="todos">Ver todos</button>':''}</div>
    ${!close.length&&list[0]?`<p class="far">Todavía no tenemos ${state.f==='todos'?'lugares':TIPOS[state.f].many.toLowerCase()} registrados cerca de <b>${m}</b>. Lo más cercano está a <b>${fmtKm(list[0].k)}</b>, en ${esc(list[0].p.m)}. <button class="link" data-act="sug">¿Conoces uno aquí? Propónlo</button></p>`:''}
    <div class="list">${shown.map(x=>cardHTML(x.p,x.k)).join('')||'<div class="empty">No hay lugares de este tipo todavía.</div>'}</div>
    ${total>N?`<button class="btn alt more" data-act="tab" data-t="mapa">Ver los ${total} en el mapa</button>`:''}
   </div>
   <div class="hoy-c">${storiesBlock(st)}
   ${sameDept?`<div class="terroir">${D.photo?`<img class="hphoto" src="${esc(D.photo)}" alt="">`:`<div class="bgart">${ilusC(640,220,T.seed,sceneKey())}</div>`}<div class="veil"></div><div class="txt"><span class="eyebrow">El café de ${esc(D.n)}</span><span class="t1">${esc(D.fr)}</span><span>${esc(D.alt)} · ${esc(D.no)}</span></div></div>`:''}
   ${footHTML()}</div>
  </div>`;
}
let FHN=0;const footHTML=()=>{const hid='hc'+(FHN++);return `<footer class="foot"><p>Hecho con ganas en <svg class="flagheart" viewBox="0 0 32 29" role="img" aria-label="Colombia"><defs><clipPath id="${hid}"><path d="M16 28.2C7.6 21.8 1.5 16.6 1.5 9.6 1.5 5 4.9 1.5 9.2 1.5c2.9 0 5.3 1.6 6.8 4 1.5-2.4 3.9-4 6.8-4 4.3 0 7.7 3.5 7.7 8.1 0 7-6.1 12.2-14.5 18.6z"/></clipPath></defs><g clip-path="url(#${hid})"><rect width="32" height="14.5" fill="#FCD116"/><rect y="14.5" width="32" height="7.2" fill="#003893"/><rect y="21.7" width="32" height="8" fill="#CE1126"/><ellipse cx="9.5" cy="7" rx="4.2" ry="2.6" fill="#fff" opacity=".35" transform="rotate(-30 9.5 7)"/></g></svg></p><p class="ver">Prototipo, versión ${VERSION} · ${VERSION_FECHA}</p></footer>`};
const storiesBlock=st=>st.length?`<div class="sec"><h2>Historias de la vereda</h2><button class="link" data-act="tab" data-t="historias">Ver todas</button></div><div class="stories">${st.map(storyCard).join('')}</div>`:'';

/* ---------- Historias ---------- */
function renderHistorias(){
  const dk=themeKey(),list=DB.stories.filter(s=>s.d===dk&&(state.f==='todos'||s.kind===state.f)),D=DB.deps[dk];
  $('#v-historias').innerHTML=`<div class="banner-art hist-art">${ilusC(900,300,THEMES[dk].seed+5,sceneKey())}</div><div class="wrap">
   <div class="pagehead" style="margin-top:14px"><div class="kick">Historias de la vereda</div><h2>${sceneKey()==='bogota'?'Bogotá y Cundinamarca':esc(D?D.n:'')}</h2></div>
   <p class="lead">Quién cultiva el café, cómo lo trabaja y cómo comprarlo directo, contado con sus fotos y sus palabras.</p>
   <div class="chips wrap-chips">${chipsHTML()}</div>
   <div class="stories st-all" style="margin-top:14px">${list.map(storyCard).join('')||'<div class="empty" style="grid-column:1/-1">Todavía no hay historias de este tipo.</div>'}</div>
   <p class="note">Mientras una historia esté marcada como borrador, su texto es de ejemplo. Cada historia real se escribe con la familia después de la visita y con su aprobación.</p>
   <div class="panel" style="padding:14px;margin-top:14px"><h3 style="font:600 18px var(--display)">¿Conoces una finca, un café o una asociación para contar?</h3><p style="color:var(--text-muted);margin-top:4px;font-size:14px">Cuéntanos dónde queda y lo incluimos en la próxima ruta de visitas.</p><button class="btn alt" data-act="sug" style="width:auto;padding:10px 16px">Proponer un lugar</button></div></div>`;
}
function openStory(id){
  const s=DB.stories.find(x=>x.id===id);if(!s)return;const saved=P.saved.includes(s.pid);
  openSheet(`${s.img?`<img class="simg" src="${esc(s.img)}" alt="">`:`<div class="simg-art">${ilusC(360,270,seedOf(s.id),s.d)}</div>`}
   ${s.gal.length?`<div class="gal">${s.gal.map(g=>`<img src="${esc(g)}" alt="" loading="lazy">`).join('')}</div>`:''}
   <div class="tipo t-${s.kind}"><i></i>${TIPOS[s.kind]?TIPOS[s.kind].one:''} · ${esc(s.m)}</div><h2>${esc(s.nombre)}${s.lugar&&s.lugar!==s.nombre?' · '+esc(s.lugar):''}</h2><p class="meta">${esc(s.titulo)}</p>
   ${s.borrador?'<div class="banner">Borrador. El texto definitivo se escribe con la familia y se publica con su aprobación.</div>':''}
   ${s.p.map(t=>`<p class="para">${esc(t)}</p>`).join('')}
   <div class="facts"><div class="fact"><small>Altitud</small><b>${esc(s.alt||'Por confirmar')}</b></div><div class="fact"><small>Variedad</small><b>${esc(s.var||'Por confirmar')}</b></div><div class="fact"><small>Proceso</small><b>${esc(s.proc||'Por confirmar')}</b></div><div class="fact"><small>Compra directa</small><b>${s.dir!=null?s.dir+'%':'Por confirmar'}</b></div></div>
   ${s.notas?`<div class="why"><small>En la taza</small>${esc(s.notas)}</div>`:''}
   <button class="btn" data-act="ficha" data-id="${s.pid}">Ver el lugar</button>
   <button class="btn alt" data-act="guardar" data-id="${s.pid}" data-from="story:${s.id}">${saved?'Quitar de guardados':'Guardar'}</button>`);
}

/* ---------- Aprende ---------- */
function methodsRanked(){
  const {proc,tos}=state.guide;
  return DB.methods.map(m=>({m,s:(proc&&m.procs.includes(proc)?2:0)+(tos&&m.tos.includes(tos)?2:0)})).sort((a,b)=>b.s-a.s);
}
function guideHTML(){
  const {proc,tos}=state.guide,ranked=methodsRanked(),any=proc||tos,top=any?ranked.filter(x=>x.s===ranked[0].s&&x.s>0).length:0;
  const seg=(k,opts)=>`<div class="seg2">${opts.map(o=>`<button class="tag" data-act="guide" data-k="${k}" data-v="${o}" aria-pressed="${state.guide[k]===o}">${o}</button>`).join('')}</div>`;
  return `<div class="guide">
   <p class="lead" style="margin-top:4px">Mira en la bolsa o en la ficha del lugar el proceso y la tostión. Te decimos qué método lo aprovecha mejor.</p>
   <div class="gsel"><div><span class="lb">Proceso</span>${seg('proc',['Lavado','Honey','Natural'])}</div><div><span class="lb">Tostión</span>${seg('tos',['Clara','Media','Oscura'])}</div></div>
   <div class="mgrid">${ranked.map((x,i)=>{const m=x.m,rec=any&&i<Math.max(top,1)&&x.s>0;return `<article class="mcard ${rec?'rec2':''}">${METHOD_PH[m.id]?phFig(METHOD_PH[m.id],600):''}${rec?'<span class="badge">Recomendado</span>':''}<h3>${esc(m.n)}</h3><p class="res">${esc(m.res)}</p>
     <dl><div><dt>Proporción</dt><dd>${esc(m.prop)}</dd></div><div><dt>Molienda</dt><dd>${esc(m.mol)}</dd></div><div><dt>Agua</dt><dd>${esc(m.temp)}</dd></div><div><dt>Tiempo</dt><dd>${esc(m.time)}</dd></div></dl>
     <p class="eq"><b>Necesitas:</b> ${esc(m.eq)}</p><p class="eq"><b>Ideal para:</b> ${esc(m.ideal)}</p></article>`}).join('')}</div>
   <aside class="tipbox"><span class="tipic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path class="f" d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg></span><div><b>Consejo</b><p>Son puntos de partida. Si sale amargo, muele más grueso; si sale aguado o agrio, más fino.</p></div></aside></div>`;
}
function renderAprende(){
  const valid=P.lessons.filter(id=>DB.lessons.some(l=>l.id===id)),n=valid.length,tot=DB.lessons.length||1;
  const lesHTML=l=>{const on=P.lessons.includes(l.id);return `<details class="les" id="les-${l.id}"><summary><span class="tick ${on?'on':''}" id="tk-${l.id}">${on?'✓':''}</span>${esc(l.t)}</summary><div class="in">${l.img?`<img src="${esc(l.img)}" alt="" loading="lazy">`:(LESSON_PH[l.id]?phFig(LESSON_PH[l.id],700):'')}${l.tx.map(t=>`<p>${esc(t)}</p>`).join('')}${l.ul.length?`<ul>${l.ul.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<button class="btn alt" data-act="leida" data-id="${l.id}">${on?'Marcar como no leída':'Marcar como leída'}</button></div></details>`};
  $('#v-aprende').innerHTML=`<div class="wrap">
   <div class="pagehead"><div class="kick">Aprende</div><h2>A reconocer el mejor café que da nuestra tierra</h2></div>${phFig('portada',1200,'over apr-hero')}
   <div class="lprog"><div><span id="lprog">Llevas ${n} de ${tot} lecciones</span><span id="lpct">${Math.round(n/tot*100)}%</span></div><div class="bar"><i id="lbar" style="width:${n/tot*100}%"></i></div></div>
   ${DB.methods.length?`<details class="catacc guia-acc" id="cat-guia"><summary><span class="cic"><svg viewBox="0 0 24 24">${ICON.cafe}</svg></span><span class="ct"><b>¿Con qué lo preparo?</b><small>Elige el método según el proceso y la tostión de tu café</small></span><span class="chev" aria-hidden="true"></span></summary><div class="catin">${guideHTML()}</div></details>`:''}
   <div class="sec"><h2>Lecciones</h2></div>
   <div class="apr-grid">
   ${CATS.map(([k,t,d])=>{const ls=DB.lessons.filter(l=>l.cat===k);if(!ls.length)return '';const done=ls.filter(l=>P.lessons.includes(l.id)).length;
     return `<details class="catacc" id="cat-${k}"><summary><span class="ct"><b>${t}</b><small>${d}</small></span><span class="cnt">${done}/${ls.length}</span><span class="chev" aria-hidden="true"></span></summary><div class="catin">${ls.map(lesHTML).join('')}</div></details>`}).join('')}
   </div></div>`;
}
function openLesson(id){show('aprende');const d=$('#les-'+id);if(d){const c=d.closest('details.catacc');if(c)c.open=true;d.open=true;setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),60)}}

/* ---------- Perfil ---------- */
let GUSTO=null;
const gustoDirty=()=>!!GUSTO&&(GUSTO.acidez!==P.acidez||GUSTO.cuerpo!==P.cuerpo||GUSTO.tostion!==P.tostion||GUSTO.metodo!==P.metodo||GUSTO.notas.slice().sort().join()!==P.notas.slice().sort().join());
function renderPerfil(){
  if(!GUSTO)GUSTO={notas:[...P.notas],acidez:P.acidez,cuerpo:P.cuerpo,tostion:P.tostion,metodo:P.metodo};
  const G=GUSTO,dirty=gustoDirty(),NIV=['Muy baja','Baja','Media','Alta','Muy alta'];
  const visD=new Set(P.entries.map(e=>(byId(e.pid)||{}).d).filter(Boolean));
  const ent=[...P.entries].sort((a,b)=>b.f.localeCompare(a.f));
  const BEAN='<svg viewBox="0 0 24 24"><path class="cup" d="M4 8.5h12v4.8a5.2 5.2 0 0 1-5.2 5.2H9.2A5.2 5.2 0 0 1 4 13.3z"/><path d="M16 10h1.4a2.6 2.6 0 0 1 0 5.2H16"/><path d="M2.8 21h14.4"/></svg>';
  const scale=(k,n0)=>{const n=G[k];return `<span class="beans" role="radiogroup" aria-label="${k==='acidez'?'Acidez':'Cuerpo'}">${[1,2,3,4,5].map(i=>`<button class="${i<=n?'on':''}" role="radio" aria-checked="${i===n}" data-act="pref" data-k="${k}" data-v="${i}" aria-label="${i} de 5">${BEAN}</button>`).join('')}</span>`};
  $('#v-perfil').innerHTML=`<figure class="ph over pf-photo"><img src="img/perfil-tena.jpg" alt="Atardecer sobre las montañas de Tena"><figcaption>Tena, Cundinamarca · Foto: David Moreno</figcaption></figure><div class="wrap">
   ${P.nombre?`<div class="phead"><div class="avatar" aria-hidden="true">${esc(P.nombre.trim().charAt(0).toUpperCase())}</div><div><h2>${esc(P.nombre)}</h2><p>${P.ciudad?'Probando café desde '+esc(P.ciudad):'Probando café en Colombia'} · <button class="link" data-act="editPerfil">Editar</button></p></div></div>`
    :`<div class="create"><h2>Crea tu perfil</h2><p class="meta">Con tu nombre personalizamos las recomendaciones. El correo es para avisarte de lugares nuevos; por ahora todo se guarda solo en este dispositivo.</p>
      <div class="row2"><div class="field"><label for="n-nombre">Nombre</label><input type="text" id="n-nombre" maxlength="40" autocomplete="given-name"></div><div class="field"><label for="n-ciudad">Ciudad</label><input type="text" id="n-ciudad" maxlength="40" autocomplete="address-level2"></div></div>
      <div class="field"><label for="n-correo">Correo electrónico</label><input type="email" id="n-correo" maxlength="80" autocomplete="email" inputmode="email" placeholder="nombre@correo.com"></div>
      <button class="btn" data-act="crearPerfil">Crear perfil</button><button class="link" data-act="demo" style="margin-top:10px">O mira un perfil de ejemplo</button></div>`}
   ${P.demo?'<p class="note" style="margin-top:14px">Estás viendo un perfil de ejemplo con datos ficticios. <button class="link" data-act="salirDemo">Salir del ejemplo</button></p>':''}
   <div class="pf-grid"><div class="pf-a">
   <div class="stats"><div class="stat"><b>${P.entries.length}</b><small>catas</small></div><div class="stat"><b>${new Set(P.entries.map(e=>e.pid)).size}</b><small>lugares</small></div><div class="stat"><b>${visD.size}/${Object.keys(DB.deps).length}</b><small>departamentos</small></div></div>
   <div class="sec"><h2>Pasaporte cafetero</h2></div>
   <div class="passport">${Object.entries(DB.deps).map(([k,D])=>`<div class="stamp ${visD.has(k)?'on':''}"><span>${esc(D.n.charAt(0))}</span>${esc(D.n)}</div>`).join('')}</div>
   <div class="sec"><h2>Mi gusto</h2></div>
   <div class="gusto-res"><p class="lb">Así está guardado tu gusto</p>${P.notas.length?`<div class="tags">${P.notas.map(x=>`<span class="tag ro">${esc(x)}</span>`).join('')}</div>`:'<p class="meta">Todavía no has elegido notas.</p>'}
    <dl class="gdl"><div><dt>Acidez</dt><dd>${NIV[P.acidez-1]||'Media'}</dd></div><div><dt>Cuerpo</dt><dd>${['Muy ligero','Ligero','Medio','Alto','Muy alto'][P.cuerpo-1]||'Medio'}</dd></div><div><dt>Tostión</dt><dd>${esc(P.tostion)}</dd></div><div><dt>Preparas en</dt><dd>${esc(P.metodo)}</dd></div></dl></div>
   <p class="lead" style="margin-top:14px">Toca las notas que te gustan y ajusta acidez, cuerpo y tostión. Cuando termines, guarda: lo usamos para recomendarte lugares.</p>
   ${NOTA_GRUPOS.map(([g,ns])=>`<div class="fam"><h3>${g}</h3><div class="tags">${ns.map(x=>`<button class="tag" data-act="nota" data-n="${x}" aria-pressed="${G.notas.includes(x)}">${x}</button>`).join('')}</div></div>`).join('')}
   <div class="panel" style="margin-top:14px">
    <div class="rowline"><small>Acidez que prefiero</small>${scale('acidez')}</div>
    <div class="rowline"><small>Cuerpo que prefiero</small>${scale('cuerpo')}</div>
    <div class="rowline"><small>Tostión</small><span class="seg2">${['Clara','Media','Oscura'].map(t=>`<button class="tag" data-act="pref" data-k="tostion" data-v="${t}" aria-pressed="${G.tostion===t}">${t}</button>`).join('')}</span></div>
    <div class="rowline"><label for="pm" style="font-size:13px;color:var(--text-muted)">Cómo lo preparo</label><select id="pm" class="mini-sel" data-change="metodo">${METODOS.map(m=>`<option ${m===G.metodo?'selected':''}>${m}</option>`).join('')}</select></div></div>
   <div class="gsave ${dirty?'on':''}">${dirty?'<span>Tienes cambios sin guardar</span>':''}<button class="btn" data-act="guardarGusto" ${dirty?'':'disabled'}>${dirty?'Guardar mi gusto':'Gusto guardado'}</button>${dirty?'<button class="btn alt" data-act="descartarGusto">Descartar cambios</button>':''}</div>
   </div><div class="pf-b">
   <div class="sec"><h2>Bitácora de catas</h2><button class="link" data-act="nuevaCata">Nueva cata</button></div>
   <div class="panel">${ent.length?ent.map(e=>{const p=byId(e.pid);return `<div class="entry"><div class="eh"><h3>${esc(p?p.n:'Lugar')}</h3><time>${fmt(e.f)}</time></div>${hearts(e.r||3,e.id)}<div class="meta2"><span>${esc(e.cafe)}</span>${p?`<span>${TIPOS[p.t].one} · ${esc(p.m)}</span>`:''}</div>${e.notas.length?`<div class="tags">${e.notas.map(n=>`<span class="tag ro">${n}</span>`).join('')}</div>`:''}${e.nota?`<p>${esc(e.nota)}</p>`:''}<div><button class="mini danger" data-act="delEntry" data-id="${e.id}">Borrar</button></div></div>`}).join(''):'<div class="empty" style="margin:14px 0">Aún no tienes catas. Registra la primera desde la ficha de un lugar o con "Nueva cata".</div>'}</div>
   <div class="sec"><h2>Guardados</h2></div>
   <div class="list">${P.saved.map(byId).filter(Boolean).map(p=>cardHTML(p,distOf(p))).join('')||'<div class="empty">Guarda lugares desde su ficha y quedarán aquí.</div>'}</div>
   <div class="sec"><h2>Avisos</h2></div>
   <div class="panel">
    <div class="sw2"><span>Avisarme de lugares nuevos<br><small>Cuando se sume una finca, un café o una asociación cerca</small></span><button role="switch" aria-checked="${P.notif.nuevas}" aria-label="Avisarme de lugares nuevos" data-act="notif" data-k="nuevas"></button></div>
    <div class="sw2"><span>Resumen semanal<br><small>Un correo con tus catas y una sugerencia${P.correo?'':' (agrega tu correo en el perfil)'}</small></span><button role="switch" aria-checked="${P.notif.semana}" aria-label="Resumen semanal" data-act="notif" data-k="semana"></button></div></div>
   <div class="sec"><h2>Más</h2></div>
   <div class="menu" role="list" aria-label="Más opciones">${[['proposito','Qué es Fruto de la tierra'],['compartir','Compartir la app'],['config','Configuración'],['terminos','Términos y condiciones'],['faq','Preguntas frecuentes']].map(([k,t])=>`<button data-act="page" data-p="${k}"><span>${t}</span><span class="chev" aria-hidden="true"></span></button>`).join('')}</div>
   ${footHTML()}
   </div></div></div>`;
}
function sheetFuentes(){
  Object.entries(FONTS).forEach(([k,f])=>{if(!document.querySelector(`link[data-f="${k}"]`)){const l=document.createElement('link');l.rel='stylesheet';l.href=f[1];l.dataset.f=k;document.head.appendChild(l)}});
  openSheet(`<h2>Tipografía de títulos</h2><p class="meta">Toca una para verla en toda la app.</p><div class="fontlist">${Object.entries(FONTS).map(([k,f])=>`<button class="fopt" data-act="setFont" data-v="${k}" aria-pressed="${SET.font===k}"><span style="font-family:${f[2]};font-weight:600">Fruto de la tierra</span><span style="font-family:${f[2]};font-weight:600;font-size:20px">Café de finca, frutal y floral</span><small>${esc(f[0])}</small></button>`).join('')}</div><button class="btn alt" data-act="cerrar">Listo</button>`);
}
function sheetPreguntas(){
  const m=esc(state.loc?deptShort(state.loc.m):'Tena');
  openSheet(`<h2>Pregunta de inicio</h2><p class="meta">Es lo primero que se lee al abrir la app.</p><div class="fontlist">${Object.entries(ASKS).map(([k,f])=>`<button class="fopt" data-act="setAsk" data-v="${k}" aria-pressed="${SET.ask===k}"><span class="ask" style="font-size:24px">${f(m)}</span></button>`).join('')}</div><button class="btn alt" data-act="cerrar">Listo</button>`);
}

/* ---------- Mapa (Leaflet + OpenStreetMap) ---------- */
let LM=null,LLayer=null,LMe=null,LMuni=null,MK={};
const pinSvg=(t,ej)=>`<svg viewBox="0 0 30 40"><path class="pb pb-${t}${ej?' pb-ej':''}" d="M15 38.5C9.6 31 2 24.6 2 15.4a13 13 0 1 1 26 0c0 9.2-7.6 15.6-13 23.1z"/><g transform="translate(7.5 7.6) scale(.62)" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${ICON[t]}</g></svg>`;
async function renderMap(){
  $('#mapChips').innerHTML=chipsHTML();
  const ps=near(state.f).filter(x=>x.p.la!=null);
  $('#mapList').innerHTML=`<p class="lb">${ps.length} ${state.f==='todos'?'lugares':TIPOS[state.f].many.toLowerCase()}${state.loc?', del más cercano al más lejano':''}</p>`+ps.map(x=>cardHTML(x.p,x.k).replace('data-act="ficha"','data-act="mapfly"')).join('');
  if(!window.L){$('#maperr').hidden=false;return}
  if(!LM){
    LM=L.map('lmap',{zoomControl:false});
    LM.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(LM);
    LLayer=L.layerGroup().addTo(LM);
    $('#zin').onclick=()=>LM.zoomIn();$('#zout').onclick=()=>LM.zoomOut();
  }
  setTimeout(()=>LM.invalidateSize(),60);
  LLayer.clearLayers();MK={};
  ps.forEach(({p})=>{const m=L.marker([p.la,p.lo],{icon:L.divIcon({className:'lpin',html:pinSvg(p.t,false),iconSize:[30,40],iconAnchor:[15,39]}),title:p.n,keyboard:true,riseOnHover:true});m.on('click',()=>openFicha(p.id));LLayer.addLayer(m);MK[p.id]=m});
  drawMe();
  if(LMuni){LM.removeLayer(LMuni);LMuni=null}
  if(state.loc){const fs=await loadMunis(),f=fs.find(x=>x.properties.m===state.loc.m&&x.properties.d===state.loc.d);
    if(f)LMuni=L.geoJSON(f,{style:{color:getComputedStyle($('#app')).getPropertyValue('--primary').trim()||'#2F4A3A',weight:2,dashArray:'6 4',fillOpacity:.05},interactive:false}).addTo(LM)}
  fitNear();
}
function drawMe(){
  if(LMe){LM.removeLayer(LMe);LMe=null}
  $('#meBtn').classList.toggle('on',!!(state.loc&&state.loc.src==='gps'));
  if(state.loc&&state.loc.src==='gps')LMe=L.marker([state.loc.la,state.loc.lo],{icon:L.divIcon({className:'',html:'<div class="me-dot"><span></span></div>',iconSize:[22,22],iconAnchor:[11,11]}),interactive:false,zIndexOffset:1000}).addTo(LM);
}
function fitNear(){
  if(!LM)return;
  if(!state.loc){LM.setView([4.65,-74.4],10);return}
  const close=near(state.f).filter(x=>x.k!=null&&x.k<25).slice(0,12).map(x=>[x.p.la,x.p.lo]);
  if(LMuni&&!close.length){LM.fitBounds(LMuni.getBounds(),{padding:[30,30]});return}
  LM.fitBounds(L.latLngBounds([[state.loc.la,state.loc.lo],...close]),{padding:[50,50],maxZoom:14});
}
function showMe(){
  const go=()=>{if(!LM)return;drawMe();LM.setView([state.loc.la,state.loc.lo],15,{animate:true})};
  if(state.loc&&state.loc.src==='gps'){go();return}
  toast('Buscando tu ubicación…');useGPS(()=>setTimeout(go,300));
}

/* ---------- Hojas ---------- */
function openSheet(html){const sh=$('#sheet');sh.innerHTML=`<div class="grab"></div><button class="xclose" data-act="cerrar" aria-label="Cerrar">×</button>${html}`;sh.classList.add('on');$('#scrim').classList.add('on');sh.scrollTop=0;const f=sh.querySelector('.btn,input,select');f&&f.focus({preventScroll:true})}
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');if(typeof selPin==='function')selPin(null)}
function selPin(id){Object.entries(MK).forEach(([k,m])=>{const e=m.getElement&&m.getElement();if(e)e.classList.toggle('sel',k===id);m.setZIndexOffset(k===id?900:0)})}
function openFicha(id){
  const p=byId(id);if(!p)return;const k=distOf(p);selPin(id);
  const go=p.la!=null?`https://www.google.com/maps/dir/?api=1&destination=${p.la},${p.lo}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n+', '+p.m+', Colombia')}`;
  const facts=p.ej||p.estado==='visitado'?`<div class="fact"><small>Altitud</small><b>${esc(p.alt||'Por confirmar')}</b></div><div class="fact"><small>Variedad</small><b>${esc(p.var||'Por confirmar')}</b></div><div class="fact"><small>Compra directa</small><b>${p.dir!=null?p.dir+'%':'Por confirmar'}</b></div><div class="fact"><small>En la taza</small><b>${esc(p.notes||'Por confirmar')}</b></div>`
    :`<div class="fact"><small>Municipio</small><b>${esc(p.m)}</b></div><div class="fact"><small>Estado</small><b>${p.estado==='visitado'?'Visitado':'Pendiente de visita'}</b></div>`;
  openSheet(`${p.foto?`<img class="simg" src="${esc(p.foto)}" alt="">`:REFPH[p.id]?`<figure class="ph simg-ph"><img src="${REFPH[p.id]}" alt=""><figcaption>Paisaje de la región · Foto: David Moreno</figcaption></figure><p class="ref-note">Foto de referencia: todavía no tenemos fotos de este lugar.</p>`:(PH[p.t]?`${phFig(p.t,800,'simg-ph')}<p class="ref-note">Foto de referencia: todavía no tenemos fotos de este lugar.</p>`:'')}
   <div class="tipo t-${p.t}"><i></i>${TIPOS[p.t].one} · ${esc(p.m)}${k!=null?' · a '+fmtKm(k):''}</div><h2>${esc(p.n)}</h2>${estado(p)}
   <p class="meta" style="margin-top:10px">${esc(p.det)}</p>
   ${p.ofrece.length?`<div class="pill-o">${p.ofrece.map(o=>`<span>${esc(o)}</span>`).join('')}</div>`:''}
   ${p.horario?`<p class="meta" style="margin-top:8px;font-size:13px">Horario: ${esc(p.horario)}</p>`:''}
   <div class="facts">${facts}</div>
   <div class="why"><small>Por qué este lugar para ti</small>${esc(p.why||'Todavía no hemos ido. Cuando lo visitemos, aquí contaremos su historia y cómo es su café.')}</div>
   ${p.ej?'<p class="meta" style="font-size:13px">Los datos de esta ficha son de ejemplo. En el piloto el contacto será directo por WhatsApp, sin comisión.</p><a class="btn" aria-disabled="true" href="#">Escribir por WhatsApp</a>'
     :`${p.wa?`<a class="btn" href="https://wa.me/${esc(p.wa)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`:''}<a class="btn${p.wa?' alt':''}" href="${go}" target="_blank" rel="noopener">Cómo llegar</a><p class="meta" style="font-size:13px;margin-top:8px">Verifica horarios antes de ir.</p>`}
   ${p.proc&&DB.methods.length?`<button class="btn alt" data-act="comoPreparar" data-p="${esc(p.proc)}">Cómo prepararlo en casa</button>`:''}
   <button class="btn alt" data-act="guardar" data-id="${p.id}">${P.saved.includes(p.id)?'Quitar de guardados':'Guardar'}</button>
   <button class="btn alt" data-act="cataLugar" data-id="${p.id}">Registrar una cata aquí</button>`);
}
const tg=(grp,arr,sel)=>`<div class="tags" data-grp="${grp}">${arr.map(x=>`<button type="button" class="tag" data-act="tgl" aria-pressed="${sel.includes(x)}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
const selVals=g=>[...$('#sheet').querySelectorAll(`[data-grp="${g}"] [aria-pressed="true"]`)].map(b=>b.dataset.v);
let NEWR=4;
function sheetCata(pid){
  NEWR=4;const opts=near('todos').map(x=>x.p);
  openSheet(`<h2>Nueva cata</h2><p class="meta">Anota lo que tomaste mientras lo recuerdas.</p>
   <div class="field"><label for="c-lugar">Lugar</label><select id="c-lugar">${opts.map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.n)} · ${esc(p.m)}</option>`).join('')}</select></div>
   <div class="field"><label for="c-cafe">Qué tomaste</label><input type="text" id="c-cafe" placeholder="Ej.: Filtrado, lavado, Castillo" maxlength="80"></div>
   <div class="field"><span class="lb">¿Qué tanto te gustó?</span><div id="c-r">${hearts(NEWR,'new')}</div></div>
   <div class="field"><span class="lb">Notas que sentiste</span>${tg('c-notas',NOTAS,[])}</div>
   <div class="field"><label for="c-nota">Tu nota</label><textarea id="c-nota" maxlength="300" placeholder="Qué te llamó la atención"></textarea></div>
   <button class="btn" data-act="guardarCata">Guardar cata</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}
function sheetPerfil(){
  openSheet(`<h2>Editar perfil</h2>
   <div class="field"><label for="p-nombre">Nombre</label><input type="text" id="p-nombre" value="${esc(P.nombre)}" maxlength="40"></div>
   <div class="field"><label for="p-ciudad">Ciudad</label><input type="text" id="p-ciudad" value="${esc(P.ciudad)}" maxlength="40"></div>
   <div class="field"><label for="p-correo">Correo electrónico</label><input type="email" id="p-correo" value="${esc(P.correo||'')}" maxlength="80" autocomplete="email" inputmode="email"></div>
   <button class="btn" data-act="guardarPerfil">Guardar cambios</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}
function sheetSug(){
  openSheet(`<h2>Proponer un lugar</h2><p class="meta">Un café, una finca o una asociación que valga la pena visitar. Lo revisamos antes de publicarlo.</p>
   <div class="field"><label for="s-tipo">Tipo</label><select id="s-tipo"><option value="cafe">Café o tostadora</option><option value="finca">Finca o productor</option><option value="asociacion">Asociación cafetera</option></select></div>
   <div class="field"><label for="s-nombre">Nombre</label><input type="text" id="s-nombre" maxlength="80"></div>
   <div class="field"><label for="s-mun">Municipio y vereda</label><input type="text" id="s-mun" maxlength="80" value="${esc(state.loc?state.loc.m:'')}"></div>
   <div class="field"><label for="s-desc">Por qué te gustó</label><textarea id="s-desc" maxlength="300"></textarea></div>
   <p class="meta" id="s-msg" style="font-size:13px;margin-top:8px"></p>
   <button class="btn" data-act="guardarSug">Enviar propuesta</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}
async function enviarSug(btn){
  const n=$('#s-nombre').value.trim();if(!n){$('#s-nombre').focus();$('#s-msg').textContent='Escribe al menos el nombre del lugar.';return}
  btn.textContent='Enviando…';btn.setAttribute('aria-disabled','true');
  try{
    const r=await fetch(`${FRUTO_CONFIG.url}/rest/v1/propuestas`,{method:'POST',headers:{apikey:FRUTO_CONFIG.key,Authorization:`Bearer ${FRUTO_CONFIG.key}`,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({nombre:n,tipo:$('#s-tipo').value,municipio:$('#s-mun').value.trim(),descripcion:$('#s-desc').value.trim()})});
    if(!r.ok)throw 0;P.sugs.push({n});saveP();
    openSheet(`<h2>Propuesta enviada</h2><p class="meta">Gracias. "${esc(n)}" quedó en la lista de lugares por revisar.</p><button class="btn" data-act="cerrar">Listo</button>`);
  }catch(e){btn.textContent='Enviar propuesta';btn.removeAttribute('aria-disabled');$('#s-msg').textContent='No se pudo enviar. Revisa tu conexión e intenta de nuevo.'}
}
function sheetExport(){
  const out={perfil:{nombre:P.nombre,ciudad:P.ciudad,metodo:P.metodo,tostion:P.tostion,acidez:P.acidez,cuerpo:P.cuerpo,notas:P.notas},catas:P.entries.map(e=>({fecha:e.f,lugar:(byId(e.pid)||{}).n,cafe:e.cafe,calificacion:e.r,notas:e.notas,nota:e.nota})),guardados:P.saved.map(id=>(byId(id)||{}).n)};
  openSheet(`<h2>Exportar mi bitácora</h2><p class="meta">Copia este texto y pégalo donde quieras guardarlo.</p><textarea class="xport" id="xport" readonly>${esc(JSON.stringify(out,null,2))}</textarea><button class="btn" data-act="copiar">Copiar</button><button class="btn alt" data-act="cerrar">Cerrar</button>`);
}
function sheetBorrar(){
  openSheet(`<h2>Borrar mis datos</h2><p class="meta">Se borran de este dispositivo tu perfil, catas, guardados, lecciones leídas, respuestas y ubicación. No se puede deshacer.</p><button class="btn warn" data-act="confirmarBorrar">Sí, borrar todo</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}

/* ---------- Navegación y acciones ---------- */
function renderNav(){$('#nav').innerHTML=TABS.map(([k,l])=>`<button data-act="tab" data-t="${k}" ${state.tab===k?'aria-current="page"':''}><span class="pill"><svg viewBox="0 0 24 24">${ICON[k]}</svg></span><span class="nl">${l}</span></button>`).join('')}
function refresh(){
  if(!DB.places.length)return;
  ({hoy:renderHoy,mapa:renderMap,historias:renderHistorias,aprende:renderAprende,perfil:renderPerfil})[state.tab]();
}
function show(tab){
  if(!TABS.some(t=>t[0]===tab))tab='hoy';state.tab=tab;
  TABS.forEach(([k])=>{$('#v-'+k).hidden=k!==tab});renderNav();closeSheet();refresh();
  $('#v-'+tab).scrollTop=0;if(location.hash!=='#'+tab)history.replaceState(null,'','#'+tab);
}
function act(a,el){
  const id=el.dataset.id;
  switch(a){
   case 'tab':show(el.dataset.t);break;
   case 'loc':openLocSheet();break;
   case 'gps':closeSheet();useGPS();break;
   case 'pickMuni':pickMuni(el.dataset.m,el.dataset.d);break;
   case 'filtro':state.f=(state.f===el.dataset.f&&el.classList.contains('intent'))?'todos':el.dataset.f;refresh();break;
   case 'diag':openDiag();break;
   case 'dans':DTMP[el.dataset.k]=el.dataset.v;if(DSTEP<DQ.length-1){DSTEP++;diagStep()}else{DIAG={...DTMP};store.set('fruto.diag',DIAG);closeSheet();state.f='todos';refresh();$('#v-hoy').scrollTo({top:0,behavior:'smooth'})}break;
   case 'dback':DSTEP=Math.max(0,DSTEP-1);diagStep();break;
   case 'ficha':openFicha(id);break;
   case 'mapfly':{const p=byId(id);if(LM&&p){LM.setView([p.la,p.lo],15)}openFicha(id);break}
   case 'story':openStory(id);break;
   case 'lesson':openLesson(id);break;
   case 'cat':{const t=$('#cat-'+el.dataset.c);t&&t.scrollIntoView({behavior:'smooth',block:'start'});break}
   case 'guide':{const k=el.dataset.k;state.guide[k]=state.guide[k]===el.dataset.v?null:el.dataset.v;$('#cat-guia').innerHTML=guideHTML();break}
   case 'comoPreparar':state.guide={proc:el.dataset.p,tos:'Media'};show('aprende');setTimeout(()=>$('#cat-guia').scrollIntoView({behavior:'smooth',block:'start'}),80);break;
   case 'cerrar':closeSheet();break;
   case 'yo':showMe();break;
   case 'retry':boot();break;
   case 'guardar':{const i=P.saved.indexOf(id);i<0?P.saved.push(id):P.saved.splice(i,1);saveP();const f=el.dataset.from;f&&f.startsWith('story:')?openStory(f.slice(6)):openFicha(id);if(state.tab==='perfil')renderPerfil();break}
   case 'cataLugar':sheetCata(id);break;
   case 'nuevaCata':sheetCata(null);break;
   case 'tgl':el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');break;
   case 'rate':{const v=+el.dataset.v;if(id==='new'){NEWR=v;$('#c-r').innerHTML=hearts(v,'new')}else{const e=P.entries.find(x=>x.id===id);if(e){e.r=v;saveP();el.parentElement.outerHTML=hearts(v,id)}}break}
   case 'guardarCata':{P.entries.push({id:'e'+Date.now(),f:new Date().toISOString().slice(0,10),pid:$('#c-lugar').value,cafe:$('#c-cafe').value.trim()||'Sin detalle',notas:selVals('c-notas'),r:NEWR,nota:$('#c-nota').value.trim()});saveP();closeSheet();refresh();toast('Cata guardada en tu bitácora');break}
   case 'delEntry':if(el.dataset.arm==='1'){P.entries=P.entries.filter(e=>e.id!==id);saveP();renderPerfil()}else{el.dataset.arm='1';el.textContent='Toca otra vez para borrar'}break;
   case 'crearPerfil':{const n=$('#n-nombre').value.trim();if(!n){$('#n-nombre').focus();break}P.nombre=n;P.ciudad=$('#n-ciudad').value.trim();P.correo=($('#n-correo')||{value:''}).value.trim();delete P.demo;saveP();renderPerfil();toast('Perfil creado');break}
   case 'demo':P=DEMO();GUSTO=null;saveP();renderPerfil();break;
   case 'salirDemo':P=EMPTY();GUSTO=null;saveP();renderPerfil();break;
   case 'editPerfil':sheetPerfil();break;
   case 'guardarPerfil':P.nombre=$('#p-nombre').value.trim();P.ciudad=$('#p-ciudad').value.trim();P.correo=$('#p-correo').value.trim();saveP();closeSheet();refresh();break;
   case 'pref':{const k=el.dataset.k;GUSTO[k]=k==='tostion'?el.dataset.v:+el.dataset.v;renderPerfil();break}
   case 'guardarGusto':{Object.assign(P,{notas:[...GUSTO.notas],acidez:GUSTO.acidez,cuerpo:GUSTO.cuerpo,tostion:GUSTO.tostion,metodo:GUSTO.metodo});saveP();renderPerfil();refresh();toast('Guardamos tu gusto. Lo usamos para recomendarte lugares.');break}
   case 'descartarGusto':GUSTO=null;renderPerfil();break;
   case 'nota':{const n=el.dataset.n,i=GUSTO.notas.indexOf(n);i<0?GUSTO.notas.push(n):GUSTO.notas.splice(i,1);renderPerfil();break}
   case 'leida':{const i=P.lessons.indexOf(id);i<0?P.lessons.push(id):P.lessons.splice(i,1);saveP();const on=i<0,tk=$('#tk-'+id);tk.classList.toggle('on',on);tk.textContent=on?'✓':'';el.textContent=on?'Marcar como no leída':'Marcar como leída';const n=P.lessons.filter(x=>DB.lessons.some(l=>l.id===x)).length,t=DB.lessons.length||1;$('#lprog').textContent=`Llevas ${n} de ${t} lecciones`;$('#lpct').textContent=Math.round(n/t*100)+'%';$('#lbar').style.width=(n/t*100)+'%';break}
   case 'sug':sheetSug();break;
   case 'guardarSug':enviarSug(el);break;
   case 'notif':P.notif[el.dataset.k]=!P.notif[el.dataset.k];saveP();el.setAttribute('aria-checked',P.notif[el.dataset.k]);break;
   case 'exportar':sheetExport();break;
   case 'copiar':{const ta=$('#xport');const fb=()=>{ta.focus();ta.select()};try{navigator.clipboard.writeText(ta.value).then(()=>{el.textContent='Copiado'},fb)}catch(e){fb()}break}
   case 'borrar':sheetBorrar();break;
   case 'confirmarBorrar':P=EMPTY();GUSTO=null;saveP();DIAG=null;store.set('fruto.diag',null);state.loc=null;store.set('fruto.loc',null);applyTheme();renderLocBtn();closeSheet();show('hoy');break;
   case 'fuentes':sheetFuentes();break;
   case 'creditos':sheetCreditos();break;
   case 'page':el.dataset.p==='compartir'?compartir():sheetPage(el.dataset.p);break;
   case 'reiniciar':['fruto.loc','fruto.diag','fruto.onb'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});state.loc=null;DIAG=null;closeSheet();applyTheme();renderLocBtn();show('hoy');refresh();toast('Listo: la app volverá a preguntar tu ubicación y las 4 preguntas');break;
   case 'setFont':SET.font=el.dataset.v;store.set('fruto.ajustes',SET);applyFont();sheetFuentes();refresh();break;
   case 'preguntas':sheetPreguntas();break;
   case 'setAsk':SET.ask=el.dataset.v;store.set('fruto.ajustes',SET);sheetPreguntas();refresh();break;
  }
}
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('a[aria-disabled="true"]')){e.preventDefault();return}
  const a=t.closest('[data-act]');if(a){if(a.getAttribute('aria-disabled')==='true')return;act(a.dataset.act,a);return}
  if(t.closest('#scrim'))closeSheet();
});
document.addEventListener('change',e=>{const s=e.target.closest('[data-change]');if(s){if(s.dataset.change==='metodo'&&GUSTO){GUSTO.metodo=s.value;renderPerfil()}else{P[s.dataset.change]=s.value;saveP()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
let wasWide=isWide();window.addEventListener('resize',()=>{if(isWide()!==wasWide){wasWide=isWide();refresh()}});

async function boot(){
  applyFont();applyTheme();renderNav();renderLocBtn();
  $('#v-hoy').innerHTML='<div class="loading">Cargando cafés, fincas y asociaciones…</div>';
  try{await loadData()}catch(e){
    $('#v-hoy').innerHTML=`<div class="wrap"><div class="errbox"><b>No pudimos cargar los lugares.</b><span>Revisa tu conexión. Si el problema sigue, puede que la base de datos esté en pausa por inactividad: ábrela desde el panel de Supabase para reactivarla.</span><button class="btn" data-act="retry">Intentar de nuevo</button></div></div>`;return}
  show(location.hash.slice(1)||'hoy');autoLocate();
}
boot();

function sheetCreditos(){
  openSheet(`<h2>Créditos de fotos</h2><p class="meta">Las fotos de referencia, lecciones y métodos vienen de Unsplash. Las de lugares visitados son propias.</p>
   <div class="credlist">${Object.keys(PH).map(k=>`<div><img src="${phUrl(k,120)}" alt=""><span><b>${esc(PH[k].t)}</b><br>${phCredit(k)}</span></div>`).join('')}</div>
   <button class="btn alt" data-act="cerrar">Listo</button>`);
}

const PAGES={
 proposito:()=>`<h2>Qué es Fruto de la tierra</h2>
  <p class="para">Fruto de la tierra conecta a quienes toman café con la gente que lo cultiva. Te mostramos cafés de especialidad, fincas de pequeños productores y asociaciones cafeteras cerca de donde estás, para que el café colombiano se pruebe en su origen y se compre directo a quien lo produce.</p>
  <p class="para">Empezamos con un piloto en Tena y Zipacón, en Cundinamarca, y lo vamos llevando a otras regiones cafeteras: Huila, Nariño, el Eje Cafetero y la Sierra Nevada.</p>
  <p class="para">Cada lugar se visita antes de contar su historia. Mientras eso pasa, lo marcamos como "Pendiente de visita". Las historias se escriben con cada familia y solo se publican con su aprobación.</p>
  <p class="para">No cobramos comisión a fincas, cafés ni asociaciones, y no intermediamos pagos: el trato es directo entre tú y ellos.</p>
  <button class="btn alt" data-act="cerrar">Cerrar</button>`,
 config:()=>`<h2>Configuración</h2>
  <div class="menu">
   <div class="rowline"><span>Ubicación<br><small>${state.loc?esc(deptShort(state.loc.m))+', '+esc(deptShort(state.loc.d)):'Sin elegir'}</small></span><button class="mini" data-act="loc">Cambiar</button></div>
   <div class="rowline"><span>Exportar mi bitácora<br><small>Copia tus catas en texto</small></span><button class="mini" data-act="exportar">Ver y copiar</button></div>
   <div class="rowline"><span>Créditos de fotos<br><small>Autores en Unsplash</small></span><button class="mini" data-act="creditos">Ver</button></div>
   <div class="rowline"><span>Empezar de nuevo<br><small>Vuelve a preguntar la ubicación y las 4 preguntas. Tu perfil se mantiene.</small></span><button class="mini" data-act="reiniciar">Empezar</button></div>
   <div class="rowline"><span>Borrar mis datos<br><small>Perfil, catas y guardados de este dispositivo</small></span><button class="mini danger" data-act="borrar">Borrar</button></div>
  </div>
  <p class="meta" style="margin-top:14px">Tu bitácora es tuya. Se guarda en este dispositivo y no se comparte con fincas, cafés ni asociaciones.</p>
  <p class="meta" style="margin-top:6px;font-size:12.5px">Prototipo, versión ${VERSION} · ${VERSION_FECHA}</p>
  <button class="btn alt" data-act="cerrar">Listo</button>`,
 terminos:()=>`<h2>Términos y condiciones</h2>
  <p class="banner">Borrador para el prototipo. Antes del lanzamiento lo revisará un abogado.</p>
  <h3 class="h3">1. Qué es este servicio</h3><p class="para">Fruto de la tierra es una guía para encontrar cafés, fincas y asociaciones cafeteras en Colombia. La app no vende café ni cobra por las visitas.</p>
  <h3 class="h3">2. Información de los lugares</h3><p class="para">Los lugares marcados como "Pendiente de visita" vienen de datos públicos y todavía no los hemos visitado. Horarios, precios y servicios pueden cambiar: confírmalos con cada lugar antes de ir.</p>
  <h3 class="h3">3. Compras y visitas</h3><p class="para">Cualquier compra, reserva o visita se acuerda directamente entre tú y la finca, el café o la asociación. Fruto de la tierra no participa en esos pagos ni responde por ellos.</p>
  <h3 class="h3">4. Tus datos</h3><p class="para">Tu perfil, tus catas y tus guardados se quedan en este dispositivo. Si nos das tu correo, lo usaremos solo para los avisos que actives. Puedes borrar todo desde Configuración. Tratamos los datos personales según la Ley 1581 de 2012.</p>
  <h3 class="h3">5. Propuestas de lugares</h3><p class="para">Cuando propones un lugar, guardamos el nombre, el municipio y la nota que escribas para revisarlo antes de publicarlo.</p>
  <h3 class="h3">6. Fotos e historias</h3><p class="para">Las historias se publican con la aprobación de cada familia. Las fotos de referencia vienen de Unsplash y muestran el nombre de su autor.</p>
  <button class="btn alt" data-act="cerrar">Cerrar</button>`,
 faq:()=>`<h2>Preguntas frecuentes</h2><div class="faq">${[
  ['¿Qué significa "Pendiente de visita"?','Que el lugar existe según datos públicos, pero todavía no hemos ido. Cuando lo visitemos, su ficha tendrá fotos propias, su historia y cómo es su café.'],
  ['¿Cómo eligen los lugares?','Buscamos cafés de especialidad, fincas de pequeños productores y asociaciones en municipios cafeteros. Damos prioridad a quienes venden directo y reciben visitas.'],
  ['¿Cobran comisión?','No. El contacto con cada lugar es directo, por WhatsApp o en persona, y lo que compres se lo pagas a ellos.'],
  ['¿Cómo funciona la recomendación?','Usamos tus 4 respuestas, tu ubicación y lo que marques en "Mi gusto" para ordenar los lugares cercanos. Entre más catas registres, más fina se vuelve.'],
  ['¿Dónde quedan mis datos?','En este dispositivo. Puedes exportar tu bitácora o borrarla cuando quieras desde Configuración.'],
  ['¿Puedo proponer un lugar?','Sí. Desde Historias o desde la ficha de un lugar, toca "Proponer un lugar" y cuéntanos dónde queda.'],
  ['¿En qué regiones están?','Cundinamarca, Huila, Nariño, el Eje Cafetero y la Sierra Nevada. El piloto empieza en Tena y Zipacón.']
 ].map(([q,a])=>`<details class="les"><summary>${q}</summary><div class="in"><p>${a}</p></div></details>`).join('')}</div>
  <button class="btn alt" data-act="cerrar" style="margin-top:14px">Cerrar</button>`
};
function sheetPage(k){if(PAGES[k])openSheet(PAGES[k]())}

async function compartir(){
  const url=location.origin+location.pathname,data={title:'Fruto de la tierra',text:'Encuentra café colombiano de especialidad, fincas y asociaciones cerca de ti.',url};
  try{if(navigator.share){await navigator.share(data);return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('Enlace copiado: '+url)}catch(e){openSheet(`<h2>Compartir la app</h2><p class="meta">Copia este enlace y envíalo:</p><p class="para" style="word-break:break-all"><b>${esc(url)}</b></p><button class="btn alt" data-act="cerrar">Listo</button>`)}
}
