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
 cafe:{id:'W6etvqOQ18s',img:'photo-1701292316848-e58ed6815b9c',a:'Diego Castañeda',u:'disfruta_cafe',t:'Taza de café en bandeja de madera'},
 asociacion:{id:'obV_LM0KjxY',img:'photo-1524350876685-274059332603',a:'Tina Guina',u:'kittinskie',t:'Café verde en costal'},
 taza:{id:'Js7VCHGIuEs',img:'photo-1736798940728-e7427493509d',a:'Diego Castañeda',u:'disfruta_cafe',t:'Taza de café'},
 costales:{id:'fIVD9x3JvDo',img:'photo-1535246785412-526b774dd1ef',a:'Jon Tyson',u:'jontyson',t:'Costales de café'},
 cosecha:{id:'vJ3KldG86Eo',img:'photo-1586095516671-d085ff58cdd4',a:'Eduardo Gorghetto',u:'egorghetto',t:'Cerezas de café'},
 fermento:{id:'DSpl4Dhwglo',img:'photo-1670758566316-13ea9d10580d',a:'George Dagerotip',u:'dagerotip',t:'Fermentación del café'},
 cata:{id:'VXIOMNlnSos',img:'photo-1558996111-47c0eab5f737',a:'René Porter',u:'reneporter',t:'Cata de café'},
 molino:{id:'SavvrG-yFXE',img:'photo-1769625602607-7cdee0b58e42',a:'Diego Castañeda',u:'disfruta_cafe',t:'Molino y granos'},
 leche:{id:'RFHFV7lVQBY',img:'photo-1502462041640-b3d7e50d0662',a:'Jonas Jacobsson',u:'jonasjacobsson',t:'Café con leche'},
 v60:{id:'a0v-gPTSopg',img:'photo-1758221052634-33f352d1318b',a:'Marie G.',u:'mindandcoffee',t:'Filtrado en V60'},
 chemex:{id:'WbdkFHDFbTg',img:'photo-1587955245893-389f2215c6eb',a:'Kevin Canlas',u:'kvncnls',t:'Chemex'},
 moka:{id:'mn2tsPe6Oe8',img:'photo-1581701663554-291c6c9e56d2',a:'Brent Ninaber',u:'brentninaber',t:'Moka italiana'},
 prensa:{id:'flrcFG0rvZU',img:'photo-1639906512494-dd4a536abc4e',a:'Sorin Gheorghita',u:'sxtcxtc',t:'Prensa francesa'},
 espresso:{id:'So7cyDtlmls',img:'photo-1609050471053-8636409f9f5b',a:'Nathan Dumlao',u:'nate_dumlao',t:'Espresso'}
};
const LESSON_PH={especialidad:'taza',etiqueta:'costales','asociaciones-l':'asociacion',describir:'cata',molienda:'molino',cosecha:'cosecha',defectos:'fermento',tostiones:'leche'};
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
const SET=Object.assign({font:'literata',ask:'provoca'},store.get('fruto.ajustes')||{});SET.font='literata';
const VERSION='0.4';const VERSION_FECHA='29 de noviembre de 2026';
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
function applyTheme(){const k=themeKey();if(k==='cundinamarca')delete $('#app').dataset.d;else $('#app').dataset.d=k}
function setLoc(l,quiet){state.loc=l;store.set('fruto.loc',l);applyTheme();state.f='todos';if(!quiet)closeSheet();renderLocBtn();refresh()}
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
const QUICK=[['Tena','Cundinamarca'],['Zipacón','Cundinamarca'],['Bogotá, D.C.','Bogotá, D.C.'],['Pitalito','Huila'],['Buesaco','Nariño'],['Salento','Quindio'],['Santa Marta','Magdalena']];
async function openLocSheet(){
  openSheet(`<h2>¿Dónde estás?</h2><p class="meta">Usamos tu municipio para mostrarte cafés, fincas y asociaciones cercanas. Tu ubicación no se guarda en ningún servidor.</p>
   ${state.locErr?`<p class="warnline">${esc(state.locErr)}</p>`:''}
   <button class="btn" data-act="gps">Usar mi ubicación actual</button>
   <div class="field"><label for="msearch">O busca un municipio</label><input class="search" id="msearch" type="search" placeholder="Ej.: Tena, Pitalito, Salento" autocomplete="off"></div>
   <p class="lb" style="margin-top:14px">Lugares del piloto</p>
   <div class="quick">${QUICK.map(([m,d])=>`<button class="qpick" data-act="pickMuni" data-m="${esc(m)}" data-d="${esc(d)}"><b>${esc(deptShort(m))}</b><small>${m===d?'Distrito Capital':esc(deptShort(d))}</small></button>`).join('')}</div>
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
const EMPTY=()=>({nombre:'',ciudad:'',metodo:'V60',tostion:'Media',acidez:3,cuerpo:3,notas:[],explora:[],notif:{nuevas:true,semana:false},saved:[],lessons:[],sugs:[],entries:[]});
const DEMO=()=>({nombre:'David',ciudad:'Bogotá',metodo:'V60',tostion:'Media',acidez:3,cuerpo:4,notas:['Panela','Chocolate','Cítricos'],explora:['Cundinamarca','Huila'],notif:{nuevas:true,semana:false},saved:['ej-tena'],lessons:['especialidad'],sugs:[],demo:true,
 entries:[{id:'e1',f:'2026-11-22',pid:'la-ceiba',cafe:'Lavado, Castillo',notas:['Panela','Cítricos'],r:5,nota:'Dulzor limpio y final largo. El mirador vale la visita.'},
  {id:'e2',f:'2026-11-15',pid:'catalamonte',cafe:'Caturra de la casa',notas:['Panela','Nuez'],r:4,nota:'Cuerpo medio y mucha dulzura. Compré una bolsa directa.'},
  {id:'e3',f:'2026-11-08',pid:'ej-tena',cafe:'Filtrado del día',notas:['Cacao'],r:3,nota:'Buen cuerpo, un poco amargo al final.'}]});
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
  <clipPath id="${id}c"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id}c)">
  <rect width="${w}" height="${h}" fill="url(#${id}s)"/>`;
  // Sol con anillos de grabado
  const sx=w*R(.68,.84),sy=h*R(.16,.26),sr=Math.min(w,h)*.075;
  s+=`<g style="stroke:var(--accent)" fill="none" opacity=".55">${[1.5,1.95,2.4].map(k=>`<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr*k)}" stroke-width="1.2"/>`).join('')}</g><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr)}" style="fill:var(--accent)"/>`;
  // Nubes: cúmulos con sombra punteada
  const nc=Math.max(2,Math.round(w/170));
  for(let c=0;c<nc;c++){
    const cw=R(.22,.32)*w,ch=R(.1,.16)*h,cx=(c+R(.15,.85))/nc*w,cy=R(.2,.34)*h;let b='',sh='';const n=10+Math.floor(r()*6);
    for(let i=0;i<n;i++){const t=i/(n-1),x=cx-cw/2+t*cw,top=Math.sin(t*Math.PI)*ch,rad=R(.32,.5)*ch+top*.32,y=cy-top*.5+R(-3,3);
      b+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}"/>`;sh+=`<circle cx="${f(x+rad*.12)}" cy="${f(y+rad*.5)}" r="${f(rad*.72)}"/>`}
    s+=`<g filter="url(#${id}r)"><g style="fill:var(--cloud)">${b}<rect x="${f(cx-cw/2)}" y="${f(cy)}" width="${f(cw)}" height="${f(ch*.45)}" rx="${f(ch*.22)}"/></g><g fill="url(#${id}d)">${sh}</g></g>`;
  }
  // Cordilleras con perspectiva atmosférica
  const ridge=(base,amp,n,cls,op,hatch)=>{let d=`M0,${h}L0,${f(base)}`;const pts=[];for(let i=1;i<=n;i++){const x=i/n*w,y=base-Math.abs(Math.sin(i*1.9+(seed||7)))*amp-R(0,amp*.35);pts.push([x,y]);d+=`Q${f(x-w/n/2)},${f(y-R(amp*.1,amp*.6))} ${f(x)},${f(y)}`}
    d+=`L${w},${h}Z`;return `<path d="${d}" style="fill:var(${cls})" opacity="${op}"/>${hatch?`<path d="${d}" fill="url(#${id}h)" opacity=".5"/>`:''}`};
  const L=[];
  // Rasgo regional
  if(region==='sierra'){
    // picos nevados que bajan al mar
    let pk='';const px=w*R(.25,.4),py=h*.3;
    pk+=`<path d="M${f(px-w*.32)},${f(h*.62)}L${f(px-w*.08)},${f(py+h*.08)}L${f(px)},${f(py)}L${f(px+w*.07)},${f(py+h*.06)}L${f(px+w*.35)},${f(h*.62)}Z" style="fill:var(--hero)" opacity=".55"/>`;
    pk+=`<path d="M${f(px-w*.035)},${f(py+h*.05)}L${f(px)},${f(py)}L${f(px+w*.03)},${f(py+h*.04)}L${f(px+w*.01)},${f(py+h*.06)}L${f(px-w*.01)},${f(py+h*.045)}Z" style="fill:var(--cloud)"/>`;
    L.push(`<g filter="url(#${id}r)">${pk}</g>`);
    L.push(`<g filter="url(#${id}r)">${ridge(h*.66,h*.12,8,'--primary',.85,true)}</g>`);
    // mar
    let sea=`<rect x="0" y="${f(h*.74)}" width="${w}" height="${f(h*.26)}" style="fill:var(--sea)"/>`;
    for(let i=0;i<Math.round(w/14);i++){const x=R(0,w),y=R(h*.76,h*.9),l=R(8,22);sea+=`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x+l)}" y2="${f(y)}" style="stroke:var(--cloud)" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>`}
    L.push(sea);
    // palma en primer plano
    const tx=w*R(.78,.9),ty=h*.5;let pm=`<path d="M${f(tx-3)},${h}Q${f(tx-10)},${f(h*.75)} ${f(tx)},${f(ty)}L${f(tx+4)},${f(ty)}Q${f(tx-4)},${f(h*.75)} ${f(tx+5)},${h}Z" style="fill:var(--hero)"/>`;
    for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.5,len=h*R(.16,.22),ex=tx+Math.cos(a)*len,ey=ty+Math.sin(a)*len*.6+len*.35;pm+=`<path d="M${f(tx)},${f(ty)}Q${f((tx+ex)/2)},${f(ty-len*.25)} ${f(ex)},${f(ey)}" style="stroke:var(--primary)" stroke-width="5" fill="none" stroke-linecap="round"/>`}
    L.push(`<g filter="url(#${id}r)">${pm}</g>`);
  }else if(region==='narino'){
    const vx=w*R(.3,.45),vy=h*.32,vw=w*.28;
    L.push(`<g filter="url(#${id}r)"><path d="M${f(vx-vw)},${f(h*.66)}L${f(vx-vw*.14)},${f(vy)}L${f(vx+vw*.14)},${f(vy)}L${f(vx+vw)},${f(h*.66)}Z" style="fill:var(--hero)" opacity=".6"/><path d="M${f(vx-vw*.14)},${f(vy)}L${f(vx+vw*.14)},${f(vy)}L${f(vx+vw*.24)},${f(vy+h*.06)}L${f(vx+vw*.05)},${f(vy+h*.04)}L${f(vx-vw*.1)},${f(vy+h*.07)}L${f(vx-vw*.24)},${f(vy+h*.06)}Z" style="fill:var(--cloud)" opacity=".9"/><path d="M${f(vx-vw)},${f(h*.66)}L${f(vx-vw*.14)},${f(vy)}L${f(vx+vw)},${f(h*.66)}Z" fill="url(#${id}h)" opacity=".35"/></g>`);
    // colcha nariñense: parcelas dentro de la loma
    const hill=`M0,${h}L0,${f(h*.6)}Q${f(w*.25)},${f(h*.5)} ${f(w*.5)},${f(h*.58)}Q${f(w*.78)},${f(h*.66)} ${w},${f(h*.55)}L${w},${h}Z`;
    let q='';const cols=['--leaf','--earth','--primary','--accent','--leaf','--earth'];
    for(let row=0;row<6;row++){let x=-20;const y=h*(.5+row*.07);while(x<w){const ww=R(w*.07,w*.16),c=cols[Math.floor(r()*cols.length)];
      q+=`<path d="M${f(x)},${f(y+R(-6,6))}L${f(x+ww)},${f(y+R(-10,4))}L${f(x+ww+R(-8,8))},${f(y+h*.075)}L${f(x+R(-8,8))},${f(y+h*.08)}Z" style="fill:var(${c});stroke:var(--hero)" stroke-width="1" opacity="${c==='--accent'?'.55':'.85'}"/>`;x+=ww}}
    L.push(`<clipPath id="${id}k"><path d="${hill}"/></clipPath><g filter="url(#${id}r)"><path d="${hill}" style="fill:var(--leaf)"/><g clip-path="url(#${id}k)">${q}</g></g>`);
  }else if(region==='huila'){
    L.push(`<g filter="url(#${id}r)">${ridge(h*.5,h*.12,8,'--hero',.5,true)}</g>`);
    // terrazas de tierra roja con curvas de nivel
    let tr='';for(let k=0;k<6;k++){const y0=h*(.58+k*.045);let d=`M0,${h}L0,${f(y0)}`;for(let i=1;i<=8;i++){const x=i/8*w;d+=`Q${f(x-w/16)},${f(y0-R(6,18))} ${f(x)},${f(y0+R(-4,4))}`}d+=`L${w},${h}Z`;tr+=`<path d="${d}" style="fill:var(${k%2?'--earth':'--primary'})" opacity="${f(.55+k*.08)}"/>`}
    L.push(`<g filter="url(#${id}r)">${tr}</g>`);
  }else if(region==='eje'){
    L.push(`<g filter="url(#${id}r)">${ridge(h*.52,h*.12,8,'--hero',.5,true)}${ridge(h*.62,h*.1,8,'--primary',.85,false)}</g>`);
    // palmas de cera y guadua
    let pc='';for(let k=0;k<3;k++){const x=w*R(.08,.6),top=h*R(.18,.3);pc+=`<line x1="${f(x)}" y1="${h}" x2="${f(x+R(-4,4))}" y2="${f(top)}" style="stroke:var(--cloud)" stroke-width="${f(R(4,5.5))}" opacity=".95"/>`;
      for(let j=0;j<8;j++){const a=-Math.PI/2+(j-3.5)*.5,l=R(26,38);pc+=`<path d="M${f(x)},${f(top)}q${f(Math.cos(a)*l*.6)},${f(-8)} ${f(Math.cos(a)*l)},${f(Math.sin(a)*l*.5+8)}" style="stroke:var(--leaf)" stroke-width="4" fill="none" stroke-linecap="round"/>`}}
    let gd='';const gx=w*R(.72,.88);for(let k=0;k<9;k++){const x=gx+R(-18,18),top=h*R(.32,.5),bend=R(-30,30);gd+=`<path d="M${f(x)},${h}Q${f(x+bend*.3)},${f((h+top)/2)} ${f(x+bend)},${f(top)}" style="stroke:var(--leaf)" stroke-width="3.2" fill="none"/>`;for(let j=1;j<6;j++){const t=j/6,yy=h-(h-top)*t;gd+=`<circle cx="${f(x+bend*t*t)}" cy="${f(yy)}" r="2" style="fill:var(--hero)"/>`}}
    L.push(`<g filter="url(#${id}r)">${pc}${gd}</g>`);
  }else{ // cundinamarca: montañas en niebla, sombrío de plátano
    L.push(`<g filter="url(#${id}r)">${ridge(h*.46,h*.12,8,'--hero',.38,false)}</g>`);
    L.push(`<rect x="0" y="${f(h*.44)}" width="${w}" height="${f(h*.07)}" style="fill:var(--cloud)" opacity=".55"/>`);
    L.push(`<g filter="url(#${id}r)">${ridge(h*.56,h*.1,8,'--hero',.6,true)}</g>`);
    L.push(`<rect x="0" y="${f(h*.55)}" width="${w}" height="${f(h*.05)}" style="fill:var(--cloud)" opacity=".4"/>`);
    L.push(`<g filter="url(#${id}r)">${ridge(h*.66,h*.08,9,'--primary',.9,false)}</g>`);
    let pl='';const x=w*R(.72,.86),top=h*.42;pl+=`<path d="M${f(x-3)},${h}L${f(x-2)},${f(top+18)}L${f(x+2)},${f(top+18)}L${f(x+3)},${h}Z" style="fill:var(--hero)"/>`;
    for(let k=0;k<6;k++){const a=-Math.PI/2+(k-2.5)*.55,Lr=h*R(.2,.28),ex=x+Math.cos(a)*Lr,ey=top+18+Math.sin(a)*Lr*.7+Lr*.28,mx=(x+ex)/2,my=(top+18+ey)/2-Lr*.12,dx=ex-x,dy=ey-top-18,dl=Math.hypot(dx,dy)||1,nx=-dy/dl,ny=dx/dl,wd=Lr*.2;
      pl+=`<path d="M${f(x)},${f(top+18)}Q${f(mx+nx*wd)},${f(my+ny*wd)} ${f(ex)},${f(ey)}Q${f(mx-nx*wd)},${f(my-ny*wd)} ${f(x)},${f(top+18)}Z" style="fill:var(${k%2?'--leaf':'--primary'})"/><path d="M${f(x)},${f(top+18)}Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" style="stroke:var(--hero)" stroke-width="1" fill="none" opacity=".6"/>`}
    L.push(`<g filter="url(#${id}r)">${pl}</g>`);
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
  if(region!=='sierra'){s+=branch(-10,h*.98,1,w*.5,5)}
  s+=branch(w+10,h*1.0,-1,w*.4,4);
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
 asociacion:'<path class="f" d="M7 8h10l1.9 9.4a3.4 3.4 0 0 1-3.3 4.1H8.4a3.4 3.4 0 0 1-3.3-4.1z"/><path d="M9.2 8c-.6-1.7-.2-3.3 1-4.4h3.6c1.2 1.1 1.6 2.7 1 4.4"/><circle class="c" cx="10" cy="14" r="1.35"/><circle class="c" cx="14" cy="14" r="1.35"/><circle class="c" cx="12" cy="17.3" r="1.35"/>'
};
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
const hearts=(n,id)=>`<span class="hearts" role="${id?'radiogroup':'img'}" aria-label="Calificación: ${n} de 5">${[1,2,3,4,5].map(i=>id?`<button class="${i<=n?'on':''}" data-act="rate" data-id="${id}" data-v="${i}" aria-label="${i} de 5">${HEART}</button>`:`<i class="${i<=n?'on':''}">${HEART}</i>`).join('')}</span>`;
const TABS=[['hoy','Hoy'],['mapa','Mapa'],['historias','Historias'],['aprende','Aprende'],['perfil','Perfil']];
const thumb=()=>`<svg viewBox="0 0 84 84" preserveAspectRatio="xMidYMid slice" class="land" aria-hidden="true"><rect width="84" height="84" style="fill:var(--hero)"/><circle class="sun" cx="62" cy="22" r="9"/><ellipse class="h1" cx="30" cy="78" rx="62" ry="34"/><ellipse class="h2" cx="64" cy="84" rx="48" ry="26"/><ellipse class="h3" cx="20" cy="96" rx="58" ry="26"/></svg>`;
const imgFor=p=>p.foto?`<img src="${esc(p.foto)}" alt="" loading="lazy">`:(PH[p.t]?`<img class="ref" src="${phUrl(p.t,240)}" alt="" loading="lazy">`:thumb());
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
const SABOR={dulce:['panela','caramelo','miel','dulzor'],cuerpo:['chocolate','cacao','nuez','secos'],frutal:['cítricos','frutas','rojas','floral','acidez','brillante','durazno'],leche:['chocolate','caramelo','nuez','cacao','panela'],nose:[]};
const RANGO={cerca:.5,corto:3,paseo:10};
function diagResults(D){
  const R=RANGO[D.dist]||20,want=SABOR[D.sabor]||[];
  return DB.places.map(p=>{
    const k=distOf(p),pt=toks(p.notes),hit=want.filter(w=>pt.includes(w));let s=0;
    if(D.plan==='tomar')s+=p.t==='cafe'?4:-3;
    if(D.plan==='finca')s+=p.t==='finca'?4:p.t==='asociacion'?1:-3;
    if(D.plan==='comprar')s+=p.t==='asociacion'?4:p.ofrece.includes('Comprar café')?3:p.t==='finca'?2:-1;
    if(D.plan==='aprender')s+=p.ofrece.includes('Cata guiada')?4:p.t==='asociacion'||p.t==='finca'?2:0;
    s+=Math.min(hit.length,2)*2;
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
   <div class="dopts">${opts.map(([v,b,s])=>`<button class="dopt2" data-act="dans" data-k="${key}" data-v="${v}" aria-pressed="${DTMP[key]===v}"><b>${b}</b><small>${s}</small></button>`).join('')}</div>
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
  const res=DIAG?diagResults(DIAG):null,top=res&&res[0];
  const bgu=top?(top.p.foto?esc(top.p.foto):(PH[top.p.t]?phUrl(top.p.t,900):'')):'',bg=bgu?` style="background-image:linear-gradient(to top,rgba(12,18,14,.88),rgba(12,18,14,.25) 75%),url(${bgu})"`:'';
  const antojo=!DIAG?`<div class="rec"><span class="eyebrow">Tu café de hoy</span><h2>¿Antojo de un buen café colombiano${P.nombre?', '+esc(P.nombre):''}?</h2><p>Responde 4 preguntas y te armamos una selección a tu gusto, cerca de donde estás. Cada café que califiques afina las siguientes.</p><button class="btn" data-act="diag">Empezar →</button></div>`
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
   ${sameDept?`<div class="terroir">${D.photo?`<img class="hphoto" src="${esc(D.photo)}" alt="">`:`<div class="bgart">${ilusC(640,220,T.seed,dk)}</div>`}<div class="veil"></div><div class="txt"><span class="eyebrow">El café de ${esc(D.n)}</span><span class="t1">${esc(D.fr)}</span><span>${esc(D.alt)} · ${esc(D.no)}</span></div></div>`:''}
   ${footHTML()}</div>
  </div>`;
}
const footHTML=()=>`<footer class="foot"><p>Hecho con empuje colombiano.</p><p class="ver">Prototipo, versión ${VERSION} · ${VERSION_FECHA}</p></footer>`;
const storiesBlock=st=>st.length?`<div class="sec"><h2>Historias de la vereda</h2><button class="link" data-act="tab" data-t="historias">Ver todas</button></div><div class="stories">${st.map(storyCard).join('')}</div>`:'';

/* ---------- Historias ---------- */
function renderHistorias(){
  const dk=themeKey(),list=DB.stories.filter(s=>s.d===dk&&(state.f==='todos'||s.kind===state.f)),D=DB.deps[dk];
  $('#v-historias').innerHTML=`<div class="banner-art">${ilusC(1200,200,THEMES[dk].seed+5)}</div><div class="wrap">
   <div class="pagehead" style="margin-top:14px"><div class="kick">Historias de la vereda</div><h2>${esc(D?D.n:'')}</h2></div>
   <p class="lead">Quién cultiva el café, cómo lo trabaja y cómo comprarlo directo, contado con sus fotos y sus palabras.</p>
   <div class="chips">${chipsHTML()}</div>
   <div class="stories st-all" style="margin-top:14px">${list.map(storyCard).join('')||'<div class="empty" style="grid-column:1/-1">Todavía no hay historias de este tipo.</div>'}</div>
   <p class="note">Mientras una historia esté marcada como borrador, su texto es de ejemplo. Cada historia real se escribe con la familia después de la visita y con su aprobación.</p>
   <div class="panel" style="padding:14px;margin-top:14px"><h3 style="font:600 18px var(--display)">¿Conoces una finca, un café o una asociación para contar?</h3><p style="color:var(--text-muted);margin-top:4px;font-size:14px">Cuéntanos dónde queda y lo incluimos en la próxima ruta de visitas.</p><button class="btn alt" data-act="sug" style="width:auto;padding:10px 16px">Proponer un lugar</button></div></div>`;
}
function openStory(id){
  const s=DB.stories.find(x=>x.id===id);if(!s)return;const saved=P.saved.includes(s.pid);
  openSheet(`${s.img?`<img class="simg" src="${esc(s.img)}" alt="">`:`<div class="simg-art">${ilusC(360,270,seedOf(s.id),s.d)}</div>`}
   ${s.gal.length?`<div class="gal">${s.gal.map(g=>`<img src="${esc(g)}" alt="" loading="lazy">`).join('')}</div>`:''}
   <div class="tipo t-${s.kind}"><i></i>${TIPOS[s.kind]?TIPOS[s.kind].one:''} · ${esc(s.m)}</div><h2>${esc(s.nombre)}${s.lugar&&s.lugar!==s.nombre?' · '+esc(s.lugar):''}</h2><p class="meta">${esc(s.titulo)}</p>
   ${s.borrador?'<div class="banner">Borrador de ejemplo. El texto definitivo se escribe con la familia después de la visita y con su aprobación.</div>':''}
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
   <div class="sec" style="margin-top:0"><h2>¿Con qué lo preparo?</h2></div>
   <p class="lead" style="margin-top:0">Mira en la bolsa o en la ficha del lugar el proceso y la tostión. Te decimos qué método lo aprovecha mejor.</p>
   <div class="gsel"><div><span class="lb">Proceso</span>${seg('proc',['Lavado','Honey','Natural'])}</div><div><span class="lb">Tostión</span>${seg('tos',['Clara','Media','Oscura'])}</div></div>
   <div class="mgrid">${ranked.map((x,i)=>{const m=x.m,rec=any&&i<Math.max(top,1)&&x.s>0;return `<article class="mcard ${rec?'rec2':''}">${METHOD_PH[m.id]?phFig(METHOD_PH[m.id],600):''}${rec?'<span class="badge">Recomendado</span>':''}<h3>${esc(m.n)}</h3><p class="res">${esc(m.res)}</p>
     <dl><div><dt>Proporción</dt><dd>${esc(m.prop)}</dd></div><div><dt>Molienda</dt><dd>${esc(m.mol)}</dd></div><div><dt>Agua</dt><dd>${esc(m.temp)}</dd></div><div><dt>Tiempo</dt><dd>${esc(m.time)}</dd></div></dl>
     <p class="eq"><b>Necesitas:</b> ${esc(m.eq)}</p><p class="eq"><b>Ideal para:</b> ${esc(m.ideal)}</p></article>`}).join('')}</div>
   <p class="note" style="margin-top:12px">Son puntos de partida. Si sale amargo, muele más grueso; si sale aguado o agrio, más fino.</p></div>`;
}
function renderAprende(){
  const valid=P.lessons.filter(id=>DB.lessons.some(l=>l.id===id)),n=valid.length,tot=DB.lessons.length||1;
  $('#v-aprende').innerHTML=`<div class="wrap">
   <div class="pagehead"><div class="kick">Aprende</div><h2>Lo básico para tomar mejor café</h2></div>${phFig('portada',1200,'over apr-hero')}
   <div class="panel" style="padding:14px;margin-top:12px"><div style="display:flex;justify-content:space-between;font-weight:500"><span id="lprog">Llevas ${n} de ${tot} lecciones</span><span style="color:var(--text-muted)" id="lpct">${Math.round(n/tot*100)}%</span></div><div class="bar"><i id="lbar" style="width:${n/tot*100}%"></i></div></div>
   <div class="catnav">${CATS.map(([k,t])=>`<button class="chip" data-act="cat" data-c="${k}">${t}</button>`).join('')}<button class="chip" data-act="cat" data-c="guia">Métodos</button></div>
   <div class="apr-grid">
   ${CATS.map(([k,t,d])=>{const ls=DB.lessons.filter(l=>l.cat===k);if(!ls.length)return '';const done=ls.filter(l=>P.lessons.includes(l.id)).length;
     return `<section class="cat" id="cat-${k}"><div class="cathead"><h3>${t}</h3><span>${done}/${ls.length}</span></div><p class="lead" style="margin:2px 0 6px">${d}</p>
     ${ls.map(l=>{const on=P.lessons.includes(l.id);return `<details class="les" id="les-${l.id}"><summary><span class="tick ${on?'on':''}" id="tk-${l.id}">${on?'✓':''}</span>${esc(l.t)}</summary><div class="in">${l.img?`<img src="${esc(l.img)}" alt="" loading="lazy">`:(LESSON_PH[l.id]?phFig(LESSON_PH[l.id],700):'')}${l.tx.map(t=>`<p>${esc(t)}</p>`).join('')}${l.ul.length?`<ul>${l.ul.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<button class="btn alt" data-act="leida" data-id="${l.id}">${on?'Marcar como no leída':'Marcar como leída'}</button></div></details>`}).join('')}</section>`}).join('')}
   </div>
   <section id="cat-guia" style="margin-top:28px">${DB.methods.length?guideHTML():''}</section></div>`;
}
function openLesson(id){show('aprende');const d=$('#les-'+id);if(d){d.open=true;setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),60)}}

/* ---------- Perfil ---------- */
function renderPerfil(){
  const visD=new Set(P.entries.map(e=>(byId(e.pid)||{}).d).filter(Boolean));
  const ent=[...P.entries].sort((a,b)=>b.f.localeCompare(a.f));
  const scale=(k,n)=>`<span class="dots">${[1,2,3,4,5].map(i=>`<button class="${i<=n?'on':''}" data-act="pref" data-k="${k}" data-v="${i}" aria-label="${i} de 5"></button>`).join('')}</span>`;
  $('#v-perfil').innerHTML=`<div class="banner-art pf">${ilusC(1200,170,THEMES[themeKey()].seed+9)}</div><div class="wrap">
   ${P.nombre?`<div class="phead"><div class="avatar" aria-hidden="true">${esc(P.nombre.trim().charAt(0).toUpperCase())}</div><div><h2>${esc(P.nombre)}</h2><p>${P.ciudad?'Probando café desde '+esc(P.ciudad):'Probando café en Colombia'} · <button class="link" data-act="editPerfil">Editar</button></p></div></div>`
    :`<div class="create"><h2>Crea tu perfil</h2><p class="meta">Con tu nombre personalizamos las recomendaciones. Por ahora se guarda solo en este dispositivo.</p>
      <div class="row2"><div class="field"><label for="n-nombre">Nombre</label><input type="text" id="n-nombre" maxlength="40" autocomplete="given-name"></div><div class="field"><label for="n-ciudad">Ciudad</label><input type="text" id="n-ciudad" maxlength="40"></div></div>
      <button class="btn" data-act="crearPerfil">Crear perfil</button><button class="link" data-act="demo" style="margin-top:10px">O mira un perfil de ejemplo</button></div>`}
   ${P.demo?'<p class="note" style="margin-top:14px">Estás viendo un perfil de ejemplo con datos ficticios. <button class="link" data-act="salirDemo">Salir del ejemplo</button></p>':''}
   <div class="pf-grid"><div class="pf-a">
   <div class="stats"><div class="stat"><b>${P.entries.length}</b><small>catas</small></div><div class="stat"><b>${new Set(P.entries.map(e=>e.pid)).size}</b><small>lugares</small></div><div class="stat"><b>${visD.size}/${Object.keys(DB.deps).length}</b><small>departamentos</small></div></div>
   <div class="sec"><h2>Pasaporte cafetero</h2></div>
   <div class="passport">${Object.entries(DB.deps).map(([k,D])=>`<div class="stamp ${visD.has(k)?'on':''}"><span>${esc(D.n.charAt(0))}</span>${esc(D.n)}</div>`).join('')}</div>
   <div class="sec"><h2>Mi gusto</h2></div>
   <p class="lead" style="margin-top:0">Toca las notas que te gustan. Con esto afinamos las recomendaciones.</p>
   ${NOTA_GRUPOS.map(([g,ns])=>`<div class="fam"><h3>${g}</h3><div class="tags">${ns.map(x=>`<button class="tag" data-act="nota" data-n="${x}" aria-pressed="${P.notas.includes(x)}">${x}</button>`).join('')}</div></div>`).join('')}
   <div class="panel" style="margin-top:14px">
    <div class="rowline"><small>Acidez que prefiero</small>${scale('acidez',P.acidez)}</div>
    <div class="rowline"><small>Cuerpo que prefiero</small>${scale('cuerpo',P.cuerpo)}</div>
    <div class="rowline"><small>Tostión</small><span class="seg2">${['Clara','Media','Oscura'].map(t=>`<button class="tag" data-act="pref" data-k="tostion" data-v="${t}" aria-pressed="${P.tostion===t}">${t}</button>`).join('')}</span></div>
    <div class="rowline"><label for="pm" style="font-size:13px;color:var(--text-muted)">Cómo lo preparo</label><select id="pm" class="mini-sel" data-change="metodo">${METODOS.map(m=>`<option ${m===P.metodo?'selected':''}>${m}</option>`).join('')}</select></div></div>
   </div><div class="pf-b">
   <div class="sec"><h2>Bitácora de catas</h2><button class="link" data-act="nuevaCata">Nueva cata</button></div>
   <div class="panel">${ent.length?ent.map(e=>{const p=byId(e.pid);return `<div class="entry"><div class="eh"><h3>${esc(p?p.n:'Lugar')}</h3><time>${fmt(e.f)}</time></div>${hearts(e.r||3,e.id)}<div class="meta2"><span>${esc(e.cafe)}</span>${p?`<span>${TIPOS[p.t].one} · ${esc(p.m)}</span>`:''}</div>${e.notas.length?`<div class="tags">${e.notas.map(n=>`<span class="tag ro">${n}</span>`).join('')}</div>`:''}${e.nota?`<p>${esc(e.nota)}</p>`:''}<div><button class="mini danger" data-act="delEntry" data-id="${e.id}">Borrar</button></div></div>`}).join(''):'<div class="empty" style="margin:14px 0">Aún no tienes catas. Registra la primera desde la ficha de un lugar o con "Nueva cata".</div>'}</div>
   <div class="sec"><h2>Guardados</h2></div>
   <div class="list">${P.saved.map(byId).filter(Boolean).map(p=>cardHTML(p,distOf(p))).join('')||'<div class="empty">Guarda lugares desde su ficha y quedarán aquí.</div>'}</div>
   <div class="sec"><h2>Privacidad y datos</h2></div>
   <div class="panel">
    <div class="sw2"><span>Avisarme de lugares nuevos<br><small>Cuando se sume una finca, un café o una asociación cerca</small></span><button role="switch" aria-checked="${P.notif.nuevas}" aria-label="Avisarme de lugares nuevos" data-act="notif" data-k="nuevas"></button></div>
    <div class="sw2"><span>Resumen semanal<br><small>Un correo con tus catas y una sugerencia</small></span><button role="switch" aria-checked="${P.notif.semana}" aria-label="Resumen semanal" data-act="notif" data-k="semana"></button></div>
   <div class="rowline"><span>Créditos de fotos<br><small style="color:var(--text-muted)">Autores en Unsplash</small></span><button class="mini" data-act="creditos">Ver</button></div>
    <div class="rowline"><span>Exportar mi bitácora</span><button class="mini" data-act="exportar">Ver y copiar</button></div>
    <div class="rowline"><span>Borrar mis datos</span><button class="mini danger" data-act="borrar">Borrar</button></div></div>
   <div class="sec"><h2>Ajustes del prototipo</h2></div>
   <div class="panel">    <div class="rowline"><span>Pregunta de inicio<br><small style="color:var(--text-muted)">${esc(ASK_LABEL[SET.ask])}</small></span><button class="mini" data-act="preguntas">Cambiar</button></div></div>
   <p class="note">Tu bitácora es tuya. Puedes exportarla o borrarla cuando quieras, y no se comparte con fincas, cafés ni asociaciones.</p>${footHTML()}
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
  ps.forEach(({p})=>{const m=L.marker([p.la,p.lo],{icon:L.divIcon({className:'lpin',html:pinSvg(p.t,p.ej),iconSize:[30,40],iconAnchor:[15,39]}),title:p.n,keyboard:true,riseOnHover:true});m.on('click',()=>openFicha(p.id));LLayer.addLayer(m);MK[p.id]=m});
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
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on')}
function openFicha(id){
  const p=byId(id);if(!p)return;const k=distOf(p);
  const go=p.la!=null?`https://www.google.com/maps/dir/?api=1&destination=${p.la},${p.lo}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n+', '+p.m+', Colombia')}`;
  const facts=p.ej||p.estado==='visitado'?`<div class="fact"><small>Altitud</small><b>${esc(p.alt||'Por confirmar')}</b></div><div class="fact"><small>Variedad</small><b>${esc(p.var||'Por confirmar')}</b></div><div class="fact"><small>Compra directa</small><b>${p.dir!=null?p.dir+'%':'Por confirmar'}</b></div><div class="fact"><small>En la taza</small><b>${esc(p.notes||'Por confirmar')}</b></div>`
    :`<div class="fact"><small>Municipio</small><b>${esc(p.m)}</b></div><div class="fact"><small>Estado</small><b>${p.estado==='visitado'?'Visitado':'Pendiente de visita'}</b></div>`;
  openSheet(`${p.foto?`<img class="simg" src="${esc(p.foto)}" alt="">`:(PH[p.t]?`${phFig(p.t,800,'simg-ph')}<p class="ref-note">Foto de referencia: todavía no tenemos fotos de este lugar.</p>`:'')}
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
   case 'crearPerfil':{const n=$('#n-nombre').value.trim();if(!n){$('#n-nombre').focus();break}P.nombre=n;P.ciudad=$('#n-ciudad').value.trim();delete P.demo;saveP();renderPerfil();toast('Perfil creado');break}
   case 'demo':P=DEMO();saveP();renderPerfil();break;
   case 'salirDemo':P=EMPTY();saveP();renderPerfil();break;
   case 'editPerfil':sheetPerfil();break;
   case 'guardarPerfil':P.nombre=$('#p-nombre').value.trim();P.ciudad=$('#p-ciudad').value.trim();saveP();closeSheet();refresh();break;
   case 'pref':{const k=el.dataset.k;P[k]=k==='tostion'?el.dataset.v:+el.dataset.v;saveP();renderPerfil();break}
   case 'nota':{const n=el.dataset.n,i=P.notas.indexOf(n);i<0?P.notas.push(n):P.notas.splice(i,1);saveP();el.setAttribute('aria-pressed',i<0);break}
   case 'leida':{const i=P.lessons.indexOf(id);i<0?P.lessons.push(id):P.lessons.splice(i,1);saveP();const on=i<0,tk=$('#tk-'+id);tk.classList.toggle('on',on);tk.textContent=on?'✓':'';el.textContent=on?'Marcar como no leída':'Marcar como leída';const n=P.lessons.filter(x=>DB.lessons.some(l=>l.id===x)).length,t=DB.lessons.length||1;$('#lprog').textContent=`Llevas ${n} de ${t} lecciones`;$('#lpct').textContent=Math.round(n/t*100)+'%';$('#lbar').style.width=(n/t*100)+'%';break}
   case 'sug':sheetSug();break;
   case 'guardarSug':enviarSug(el);break;
   case 'notif':P.notif[el.dataset.k]=!P.notif[el.dataset.k];saveP();el.setAttribute('aria-checked',P.notif[el.dataset.k]);break;
   case 'exportar':sheetExport();break;
   case 'copiar':{const ta=$('#xport');const fb=()=>{ta.focus();ta.select()};try{navigator.clipboard.writeText(ta.value).then(()=>{el.textContent='Copiado'},fb)}catch(e){fb()}break}
   case 'borrar':sheetBorrar();break;
   case 'confirmarBorrar':P=EMPTY();saveP();DIAG=null;store.set('fruto.diag',null);state.loc=null;store.set('fruto.loc',null);applyTheme();renderLocBtn();closeSheet();show('hoy');break;
   case 'fuentes':sheetFuentes();break;
   case 'creditos':sheetCreditos();break;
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
document.addEventListener('change',e=>{const s=e.target.closest('[data-change]');if(s){P[s.dataset.change]=s.value;saveP()}});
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
