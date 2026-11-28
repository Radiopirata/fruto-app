/* Fruto de la tierra · prototipo funcional
   Contenido público: Supabase (tablas departamentos, lugares, historias, lecciones).
   Perfil, catas y guardados: por ahora en este dispositivo (localStorage). */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const seedOf=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- Temas por departamento ---------- */
const THEMES={cundinamarca:{seed:11,rec:'img/rec-cund.jpg'},huila:{seed:23},narino:{seed:37},eje:{seed:51}};
const THEME_BY_DEPT={'Cundinamarca':'cundinamarca','Bogotá, D.C.':'cundinamarca','Huila':'huila','Nariño':'narino','Quindio':'eje','Quindío':'eje','Risaralda':'eje','Caldas':'eje'};
const TIPOS={cafe:{one:'Café',many:'Cafés'},finca:{one:'Finca',many:'Fincas'},asociacion:{one:'Asociación',many:'Asociaciones'}};
const ESTADO={ejemplo:['ej','Ejemplo ilustrativo'],real_sin_visita:['re','Punto real · aún sin visita'],visitado:['vi','Visitado y verificado']};

/* ---------- Datos ---------- */
const DB={deps:{},places:[],stories:[],lessons:[]};
async function q(path){
  const r=await fetch(`${FRUTO_CONFIG.url}/rest/v1/${path}`,{headers:{apikey:FRUTO_CONFIG.key,Authorization:`Bearer ${FRUTO_CONFIG.key}`}});
  if(!r.ok)throw new Error('HTTP '+r.status);return r.json();
}
async function loadData(){
  const [deps,lug,his,lec]=await Promise.all([
    q('departamentos?select=*&order=orden'),
    q('lugares?select=*&publicado=eq.true'),
    q('historias?select=*&publicado=eq.true'),
    q('lecciones?select=*&publicado=eq.true&order=orden')]);
  deps.forEach(d=>DB.deps[d.id]={n:d.nombre,reg:d.region,alt:d.altitud,fr:d.frase,no:d.notas_taza,pueblo:d.pueblo,photo:d.foto_portada});
  DB.places=lug.map(p=>({id:p.id,d:p.departamento_id,t:p.tipo,n:p.nombre,m:p.municipio,la:p.lat,lo:p.lng,det:p.descripcion||'',estado:p.estado,ej:p.estado==='ejemplo',
    alt:p.altitud,var:p.variedad,proc:p.proceso,dir:p.compra_directa_pct,notes:p.notas_taza,why:p.por_que,foto:p.foto,ofrece:p.ofrece||[],horario:p.horario,wa:p.whatsapp}));
  DB.stories=his.map(h=>{const p=DB.places.find(x=>x.id===h.lugar_id)||{};return {id:h.id,pid:h.lugar_id,d:p.d,kind:p.t,m:p.m,lugar:p.n,nombre:h.persona||p.n,titulo:h.titulo,p:h.parrafos||[],img:h.foto,gal:h.galeria||[],borrador:h.es_borrador,aprobada:h.aprobada_por_familia,
    alt:p.alt,var:p.var,proc:p.proc,dir:p.dir,notas:p.notes}});
  DB.lessons=lec.map(l=>({id:l.id,t:l.titulo,tx:l.parrafos||[],ul:l.puntos||[],img:l.foto}));
}

/* ---------- Ubicación ---------- */
let MUNIS=null;
async function loadMunis(){if(!MUNIS){const r=await fetch('municipios.geojson');MUNIS=(await r.json()).features}return MUNIS}
function inRing(x,y,ring){let ins=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins}return ins}
function inPoly(x,y,coords){if(!inRing(x,y,coords[0]))return false;for(let k=1;k<coords.length;k++)if(inRing(x,y,coords[k]))return false;return true}
async function muniAt(la,lo){
  const fs=await loadMunis();
  for(const f of fs){const g=f.geometry,polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;if(polys.some(p=>inPoly(lo,la,p)))return f}
  let best=null,bd=1e9;for(const f of fs){const d=km(la,lo,f.properties.c[0],f.properties.c[1]);if(d<bd){bd=d;best=f}}return bd<25?best:null;
}
function km(a,b,c,d){const R=6371,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const fmtKm=k=>k<1?`${Math.round(k*1000/50)*50} m`:k<10?`${k.toFixed(1).replace('.',',')} km`:`${Math.round(k)} km`;

/* state.loc = {m, d, la, lo, src:'gps'|'manual'} */
const state={loc:store.get('fruto.loc'),f:'todos',tab:'hoy',sel:null,locBusy:false,locErr:''};
const themeKey=()=>state.loc?(THEME_BY_DEPT[state.loc.d]||'cundinamarca'):'cundinamarca';
function applyTheme(){const k=themeKey();if(k==='cundinamarca')delete $('#app').dataset.d;else $('#app').dataset.d=k}
function setLoc(l){state.loc=l;store.set('fruto.loc',l);applyTheme();state.f='todos';state.sel=null;closeSheet();refresh()}
function useGPS(){
  if(!('geolocation' in navigator)){state.locErr='Este navegador no permite compartir la ubicación. Elige tu municipio.';refresh();return}
  state.locBusy=true;state.locErr='';refresh();
  navigator.geolocation.getCurrentPosition(async pos=>{
    const {latitude:la,longitude:lo}=pos.coords;const f=await muniAt(la,lo);state.locBusy=false;
    if(f)setLoc({m:f.properties.m,d:f.properties.d,la,lo,src:'gps'});
    else{state.locErr='Parece que estás fuera de Colombia. Elige un municipio para explorar.';refresh()}
  },err=>{state.locBusy=false;state.locErr=err.code===1?'No diste permiso para usar tu ubicación. Puedes elegir el municipio a mano.':'No pudimos leer tu ubicación. Intenta de nuevo o elige el municipio.';refresh()},{enableHighAccuracy:false,timeout:12000,maximumAge:300000});
}
async function autoLocate(){
  if(state.loc&&state.loc.src==='manual')return;
  try{const p=await navigator.permissions.query({name:'geolocation'});if(p.state==='granted')useGPS()}catch(e){}
}
const QUICK=[['Tena','Cundinamarca'],['Zipacón','Cundinamarca'],['Bogotá, D.C.','Bogotá, D.C.'],['Pitalito','Huila'],['La Unión','Nariño'],['Salento','Quindio']];
async function openLocSheet(){
  openSheet(`<h2>¿Dónde estás?</h2><p class="meta">Usamos tu municipio para mostrarte cafés, fincas y asociaciones cercanas. La ubicación no se guarda en ningún servidor.</p>
   <button class="btn" data-act="gps">Usar mi ubicación actual</button>
   <div class="field"><label for="msearch">O busca un municipio</label><input class="search" id="msearch" type="search" placeholder="Ej.: Tena, Pitalito, Salento" autocomplete="off"></div>
   <div class="quick">${QUICK.map(([m,d])=>`<button class="tag" data-act="pickMuni" data-m="${esc(m)}" data-d="${esc(d)}">${esc(m)}</button>`).join('')}</div>
   <div class="mres" id="mres"></div>`);
  await loadMunis();
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  $('#msearch').addEventListener('input',e=>{const v=norm(e.target.value.trim());if(v.length<2){$('#mres').innerHTML='';return}
    const r=MUNIS.filter(f=>norm(f.properties.m).includes(v)).slice(0,30);
    $('#mres').innerHTML=r.length?r.map(f=>`<button data-act="pickMuni" data-m="${esc(f.properties.m)}" data-d="${esc(f.properties.d)}"><span>${esc(f.properties.m)}</span><small>${esc(f.properties.d)}</small></button>`).join(''):'<p class="meta" style="padding:12px 4px">No encontramos ese municipio.</p>'});
}
async function pickMuni(m,d){const fs=await loadMunis();const f=fs.find(x=>x.properties.m===m&&x.properties.d===d);if(!f)return;setLoc({m,d,la:f.properties.c[0],lo:f.properties.c[1],src:'manual'})}

/* ---------- Perfil local ---------- */
const NOTA_GRUPOS=[['Dulces',['Panela','Caramelo','Miel','Chocolate','Cacao']],['Frutales',['Cítricos','Frutos rojos','Durazno']],['Secas, florales y especiadas',['Nuez','Floral','Especias']]];
const NOTAS=NOTA_GRUPOS.flatMap(g=>g[1]);
const METODOS=['V60','Prensa francesa','Moka','Chemex','Espresso','Aeropress'];
const GUSTO=['','Poco','Bien','Mucho'];
const MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fmt=f=>{const [,m,d]=f.split('-');return +d+' '+MESES[+m-1]};
const DEF=()=>({nombre:'David',ciudad:'Bogotá',metodo:'V60',tostion:'Media',acidez:3,cuerpo:4,notas:['Panela','Chocolate','Cítricos'],explora:['Cundinamarca','Huila'],notif:{nuevas:true,semana:false},saved:['ej-tena'],lessons:['especialidad'],sugs:[],
 entries:[{id:'e1',f:'2026-11-22',pid:'la-ceiba',cafe:'Lavado, Castillo',notas:['Panela','Cítricos'],g:3,nota:'Dulzor limpio y final largo. El mirador vale la visita.'},
  {id:'e2',f:'2026-11-15',pid:'catalamonte',cafe:'Caturra de la casa',notas:['Panela','Nuez'],g:3,nota:'Cuerpo medio y mucha dulzura. Compré una bolsa directa.'},
  {id:'e3',f:'2026-11-08',pid:'ej-tena',cafe:'Filtrado del día',notas:['Cacao'],g:2,nota:'Buen cuerpo, un poco amargo al final.'}]});
let P=(()=>{const s=store.get('fruto.perfil');return s&&s.nombre&&Array.isArray(s.entries)?s:DEF()})();
const saveP=()=>store.set('fruto.perfil',P);
const byId=id=>DB.places.find(p=>p.id===id);
const toks=s=>(s||'').toLowerCase().split(/[^a-záéíóúñ]+/).filter(w=>w.length>3&&w!=='suaves');
/* Ilustración propia: cielo con cúmulos punteados, cordillera, cafetal con cerezas, plátano y pastos. Toma los colores del departamento. */
let ILN=0;
function ilus(w,h,seed){
  const r=rng(seed),id='il'+(ILN++)+'x',f=n=>n.toFixed(1),R=(a,b)=>a+r()*(b-a);
  let s=`<svg class="ilus" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<filter id="${id}r" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${seed%100}"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
<filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<pattern id="${id}d" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" class="i-dot"/></pattern>
<clipPath id="${id}c"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect class="i-sky" width="${w}" height="${h}"/>`;
  const nc=Math.max(2,Math.round(w/150));
  for(let c=0;c<nc;c++){
    const cw=R(.24,.36)*w,ch=R(.12,.19)*h,cx=(c+R(.2,.8))/nc*w,cy=R(.26,.4)*h;let blobs='',shade='';const n=11+Math.floor(r()*6);
    for(let i=0;i<n;i++){const t=i/(n-1),x=cx-cw/2+t*cw,top=Math.sin(t*Math.PI)*ch,rad=R(.3,.5)*ch+top*.3,y=cy-top*.55+R(-4,4);
      blobs+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}"/>`;shade+=`<circle cx="${f(x+rad*.15)}" cy="${f(y+rad*.45)}" r="${f(rad*.7)}"/>`}
    s+=`<g filter="url(#${id}r)"><g class="i-cloud">${blobs}<rect x="${f(cx-cw/2)}" y="${f(cy)}" width="${f(cw)}" height="${f(ch*.5)}" rx="${f(ch*.25)}"/></g><g fill="url(#${id}d)">${shade}</g></g>`;
  }
  const ridge=(base,amp,cls)=>{let d=`M0,${h}L0,${f(base)}`;const n=9;for(let i=1;i<=n;i++){const x=i/n*w,y=base-Math.abs(Math.sin(i*1.7+seed))*amp-R(0,amp*.4);d+=`Q${f(x-w/n/2)},${f(y-R(0,amp*.5))} ${f(x)},${f(y)}`}return `<path class="${cls}" d="${d}L${w},${h}Z"/>`};
  s+=`<g filter="url(#${id}r)">${ridge(h*.62,h*.14,'i-far')}${ridge(h*.72,h*.1,'i-near')}</g>`;
  let gr='';for(let i=0;i<Math.round(w/5.5);i++){const x=R(0,w),len=R(.12,.3)*h,bend=R(-14,14);gr+=`<path d="M${f(x)},${h}Q${f(x+bend*.3)},${f(h-len*.6)} ${f(x+bend)},${f(h-len)}" stroke-width="${f(R(1,2.2))}"/>`}
  s+=`<g class="i-grass">${gr}</g>`;
  let pl='';const np=Math.max(1,Math.round(w/200));
  for(let i=0;i<np;i++){const x=R(.05,.95)*w,top=h*R(.42,.55),sx=x,sy=top+20;
    pl+=`<path class="i-stem" d="M${f(x-3)},${h}L${f(x-2)},${f(sy)}L${f(x+2)},${f(sy)}L${f(x+3)},${h}Z"/>`;
    for(let k=0;k<5;k++){const ang=-Math.PI/2+R(-1.3,1.3),L=h*R(.22,.32),ex=sx+Math.cos(ang)*L,ey=sy+Math.sin(ang)*L*.75+L*.25,mx=(sx+ex)/2,my=(sy+ey)/2-L*.12,dx=ex-sx,dy=ey-sy,dl=Math.hypot(dx,dy)||1,nx=-dy/dl,ny=dx/dl,wd=L*.2;
      pl+=`<path class="${k%2?'i-l3':'i-l1'}" d="M${f(sx)},${f(sy)}Q${f(mx+nx*wd)},${f(my+ny*wd)} ${f(ex)},${f(ey)}Q${f(mx-nx*wd)},${f(my-ny*wd)} ${f(sx)},${f(sy)}Z"/><path class="i-rib" d="M${f(sx)},${f(sy)}Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}"/>`}}
  s+=`<g filter="url(#${id}r)">${pl}</g>`;
  let cf='',chs='',fl='';const ns=Math.max(4,Math.round(w/55));
  for(let i=0;i<ns;i++){const cx=(i+R(.1,.9))/ns*w,cy=h*R(.8,.93),rw=R(32,50),rh=R(28,40);
    cf+=`<ellipse class="i-l2" cx="${f(cx)}" cy="${f(cy+4)}" rx="${f(rw*.85)}" ry="${f(rh*.7)}"/>`;
    for(let k=0;k<58;k++){const a=R(0,Math.PI*2),d=Math.sqrt(r()),x=cx+Math.cos(a)*rw*d,y=cy+Math.sin(a)*rh*d*.8,rot=R(0,180),cls=['i-l1','i-l2','i-l3'][Math.floor(r()*3)];
      cf+=`<ellipse class="${cls}" cx="${f(x)}" cy="${f(y)}" rx="${f(R(6,11))}" ry="${f(R(2.8,4.6))}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"/>`}
    for(let k=0;k<7;k++){const x=cx+R(-rw*.7,rw*.7),y=cy+R(-rh*.4,rh*.4);for(let j=0;j<4;j++)chs+=`<circle cx="${f(x+R(-4,4))}" cy="${f(y+R(-3,3))}" r="${f(R(1.6,2.6))}"/>`}
    for(let k=0;k<3;k++)fl+=`<circle cx="${f(cx+R(-rw,rw))}" cy="${f(cy+R(-rh*.6,rh*.2))}" r="${f(R(1.5,3))}"/>`}
  s+=`<g filter="url(#${id}r)">${cf}</g><g class="i-ch">${chs}</g><g class="i-fl">${fl}</g><rect class="i-grain" width="${w}" height="${h}" filter="url(#${id}g)"/></g></svg>`;
  return s;
}
/* Caché: misma ilustración, ids únicos en cada uso */
const ILC={};const ilusC=(w,h,seed)=>{const k=w+'x'+h+'x'+seed;if(!ILC[k])ILC[k]=ilus(w,h,seed);const u='u'+(ILN++)+'_';return ILC[k].replace(/il\d+x/g,m=>u+m)};

/* ---------- Piezas comunes ---------- */
const PIN='<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ICON={
 hoy:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 mapa:'<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 historias:'<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
 aprende:'<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6z"/><path d="M12 15c0-3 2-5 5-5 0 3-2 5-5 5z"/>',
 perfil:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
 cafe:'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>',
 finca:'<path d="M12 21v-9"/><path d="M12 12c-4 0-6-3-6-7 4 0 6 3 6 7z"/><path d="M12 15c3 0 5-2 5-5-3 0-5 2-5 5z"/><path d="M5 21h14"/>',
 asociacion:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3 2.7-5 6-5s6 2 6 5"/><path d="M12.5 15.4c1-.3 2.2-.4 3.5-.4 3.3 0 6 2 6 5"/>'
};
const TABS=[['hoy','Hoy'],['mapa','Mapa'],['historias','Historias'],['aprende','Aprende'],['perfil','Perfil']];
const thumb=()=>`<svg viewBox="0 0 84 84" preserveAspectRatio="xMidYMid slice" class="land" aria-hidden="true"><rect width="84" height="84" style="fill:var(--hero)"/><circle class="sun" cx="62" cy="22" r="9"/><ellipse class="h1" cx="30" cy="78" rx="62" ry="34"/><ellipse class="h2" cx="64" cy="84" rx="48" ry="26"/><ellipse class="h3" cx="20" cy="96" rx="58" ry="26"/></svg>`;
const imgFor=p=>p.foto?`<img src="${esc(p.foto)}" alt="" loading="lazy">`:thumb();
const estado=p=>{const [c,l]=ESTADO[p.estado]||ESTADO.ejemplo;return `<span class="est ${c==='ej'?'ej':'re'}">${l}</span>`};
const distOf=p=>state.loc&&p.la!=null?km(state.loc.la,state.loc.lo,p.la,p.lo):null;
const near=(tipo)=>DB.places.filter(p=>tipo==='todos'||p.t===tipo).map(p=>({p,k:distOf(p)})).sort((a,b)=>(a.k??1e9)-(b.k??1e9));
const cardHTML=(p,k)=>`<button class="card" data-act="ficha" data-id="${p.id}"><span class="th">${imgFor(p)}</span><span class="tx"><span class="top2"><span class="tipo">${TIPOS[p.t].one} · ${esc(p.m)}</span>${k!=null?`<span class="km">${fmtKm(k)}</span>`:''}</span><h3>${esc(p.n)}</h3><p>${esc(p.det)}</p>${estado(p)}</span></button>`;
const chipsHTML=()=>[['todos','Todos'],['cafe','Cafés'],['finca','Fincas'],['asociacion','Asociaciones']].map(([k,l])=>`<button class="chip" data-act="filtro" data-f="${k}" aria-pressed="${state.f===k}">${l}</button>`).join('');
const locLabel=()=>state.loc?`${state.loc.m}${state.loc.d&&state.loc.d!==state.loc.m&&!state.loc.d.startsWith(state.loc.m)?', '+state.loc.d:''}`:'Elegir ubicación';
const topHTML=()=>`<div class="top"><div class="brand"><b>Fruto</b><span>de la tierra</span></div><button class="loc" data-act="loc" aria-label="Cambiar ubicación">${PIN}<span>${esc(locLabel())}</span></button></div>`;
const storyCard=s=>`<button class="story" data-act="story" data-id="${s.id}">${s.img?`<img src="${esc(s.img)}" alt="" loading="lazy">`:`<span class="art">${ilusC(210,280,seedOf(s.id))}</span>`}<span class="shade"></span><span class="cap"><small>${TIPOS[s.kind]?TIPOS[s.kind].one:''} · ${esc(s.m||'')}</small><b>${esc(s.nombre)}</b><i>${esc(s.lugar||'')}</i></span></button>`;

/* ---------- Hoy ---------- */
function recommend(){
  const visited=new Set(P.entries.map(e=>e.pid)),mine=P.notas.flatMap(toks);
  return near('todos').filter(x=>!visited.has(x.p.id)&&x.p.t!=='asociacion'&&(x.k==null||x.k<60))
    .map(x=>({...x,m:toks(x.p.notes).filter(w=>mine.includes(w)),s:(x.k??50)/10-toks(x.p.notes).filter(w=>mine.includes(w)).length*2-(x.p.ej?0:1)}))
    .sort((a,b)=>a.s-b.s)[0]||null;
}
function renderHoy(){
  const v=$('#v-hoy');
  if(!state.loc){
    v.innerHTML=`${topHTML()}<p class="hello">Hola, ${esc(P.nombre)}</p><h1 class="ask">¿Dónde quieres tomarte un buen café?</h1>
     <div class="locask"><h3>Empecemos por tu ubicación</h3><p>Con tu municipio te mostramos cafés de especialidad, fincas de pequeños productores y asociaciones cafeteras cercanas.</p>
     ${state.locErr?`<p style="color:var(--danger)">${esc(state.locErr)}</p>`:''}
     <div class="row"><button class="btn" data-act="gps">${state.locBusy?'Buscando…':'Usar mi ubicación'}</button><button class="btn alt" data-act="loc">Elegir municipio</button></div></div>
     ${renderStoriesBlock(DB.stories.slice(0,2))}`;
    return;
  }
  const L=state.loc,cnt=t=>near(t).filter(x=>x.k!=null&&x.k<40).length;
  const list=near(state.f),close=list.filter(x=>x.k!=null&&x.k<40),shown=(close.length?close:list).slice(0,8);
  const nearest=list[0],rec=recommend(),dk=themeKey(),D=DB.deps[dk],T=THEMES[dk];
  const sameDept=D&&(THEME_BY_DEPT[L.d]===dk);
  const intents=[['cafe','Tomar un café','Cafés y tostadoras'],['finca','Visitar una finca','Pequeños productores'],['asociacion','Asociaciones','Compra a varias familias']];
  const st=DB.stories.filter(s=>s.d===dk).slice(0,2);
  v.innerHTML=`${topHTML()}
   <p class="hello">Hola, ${esc(P.nombre)}${L.src==='gps'?'. Estás en '+esc(L.m):''}</p>
   <h1 class="ask">¿Qué café quieres probar ${L.src==='gps'?'hoy':'en <em>'+esc(L.m)+'</em>'}?</h1>
   <div class="intents">${intents.map(([t,b,s])=>`<button class="intent" data-act="filtro" data-f="${t}" aria-pressed="${state.f===t}"><span class="ic"><svg viewBox="0 0 24 24">${ICON[t]}</svg></span><b>${b}</b><small>${s}</small><span class="n">${cnt(t)} cerca</span></button>`).join('')}</div>
   ${rec?`<div class="rec ${T.rec&&rec.p.foto?'ph':''}"${rec.p.foto?` style="background-image:linear-gradient(to top,rgba(12,18,14,.85),rgba(12,18,14,.15) 70%),url(${esc(rec.p.foto)})"`:''}>
     <span class="eyebrow">${cap(new Date().toLocaleDateString('es-CO',{weekday:'long'}))} · a ${fmtKm(rec.k)} de ti</span>
     <h2>¿Antojo de un buen café, ${esc(P.nombre)}?</h2>
     <p>Te recomendamos <b>${esc(rec.p.n)}</b>${rec.m.length?`: tiene ${esc(rec.m.join(' y '))}, como te gusta.`:', es lo más cercano que aún no conoces.'}</p>
     <button class="btn" data-act="ficha" data-id="${rec.p.id}">Ver por qué →</button></div>`:''}
   <div class="sec"><h2>${state.f==='todos'?'Cerca de ti':TIPOS[state.f].many+' cerca de ti'}</h2><button class="link" data-act="tab" data-t="mapa">Ver mapa</button></div>
   <div class="chips" style="margin-top:0">${chipsHTML()}</div>
   ${!close.length&&nearest?`<p class="far">Todavía no tenemos ${state.f==='todos'?'lugares':TIPOS[state.f].many.toLowerCase()} registrados cerca de <b>${esc(L.m)}</b>. Lo más cercano está a <b>${fmtKm(nearest.k)}</b>, en ${esc(nearest.p.m)}. <button class="link" data-act="sug">¿Conoces uno aquí? Propónlo</button></p>`:''}
   <div class="list" style="margin-top:12px">${shown.map(x=>cardHTML(x.p,x.k)).join('')||'<div class="empty">No hay lugares de este tipo todavía.</div>'}</div>
   ${renderStoriesBlock(st)}
   ${sameDept?`<div class="terroir">${D.photo?`<img class="hphoto" src="${esc(D.photo)}" alt="">`:`<div class="bgart">${ilusC(390,190,T.seed)}</div>`}<div class="veil"></div><div class="txt"><span class="eyebrow">El café de ${esc(D.n)}</span><span class="t1">${esc(D.fr)}</span><span>${esc(D.alt)} · ${esc(D.no)}</span></div></div>`:''}
   <p class="note">Los puntos reales vienen de datos públicos y aún no los hemos visitado. Los ejemplos ilustrativos son inventados para mostrar cómo funcionará la app.</p>`;
}
const renderStoriesBlock=st=>st.length?`<div class="sec"><h2>Historias de la vereda</h2><button class="link" data-act="tab" data-t="historias">Ver todas</button></div><div class="stories">${st.map(storyCard).join('')}</div>`:'';

/* ---------- Historias ---------- */
function renderHistorias(){
  const dk=themeKey(),list=DB.stories.filter(s=>s.d===dk&&(state.f==='todos'||s.kind===state.f)),D=DB.deps[dk];
  $('#v-historias').innerHTML=`${topHTML()}
   <div class="banner-art">${ilusC(430,170,THEMES[dk].seed+5)}</div>
   <div class="pagehead" style="margin-top:14px"><div class="kick">Historias de la vereda</div><h2>${esc(D?D.n:'')}</h2></div>
   <p class="lead">Quién cultiva el café, cómo lo trabaja y cómo comprarlo directo, contado con sus fotos y sus palabras.</p>
   <div class="chips">${chipsHTML()}</div>
   <div class="stories" style="margin-top:14px">${list.map(storyCard).join('')||'<div class="empty" style="grid-column:1/-1">Todavía no hay historias de este tipo.</div>'}</div>
   <p class="note">Mientras una historia esté marcada como borrador, su texto es de ejemplo. Cada historia real se escribe con la familia después de la visita y con su aprobación.</p>
   <div class="panel" style="padding:14px;margin-top:14px"><h3 style="font:600 18px var(--display)">¿Conoces una finca, un café o una asociación para contar?</h3><p style="color:var(--text-muted);margin-top:4px;font-size:14px">Cuéntanos dónde queda y lo incluimos en la próxima ruta de visitas.</p><button class="btn alt" data-act="sug" style="width:auto;padding:10px 16px">Proponer un lugar</button></div>`;
}
function openStory(id){
  const s=DB.stories.find(x=>x.id===id);if(!s)return;const saved=P.saved.includes(s.pid);
  openSheet(`${s.img?`<img class="simg" src="${esc(s.img)}" alt="">`:`<div class="simg-art">${ilusC(360,270,seedOf(s.id))}</div>`}
   ${s.gal.length?`<div class="gal">${s.gal.map(g=>`<img src="${esc(g)}" alt="" loading="lazy">`).join('')}</div>`:''}
   <div class="tipo">${TIPOS[s.kind]?TIPOS[s.kind].one:''} · ${esc(s.m)}</div><h2>${esc(s.nombre)}${s.lugar&&s.lugar!==s.nombre?' · '+esc(s.lugar):''}</h2><p class="meta">${esc(s.titulo)}</p>
   ${s.borrador?'<div class="banner">Borrador de ejemplo. El texto definitivo se escribe con la familia después de la visita y con su aprobación.</div>':''}
   ${s.p.map(t=>`<p class="para">${esc(t)}</p>`).join('')}
   <div class="facts"><div class="fact"><small>Altitud</small><b>${esc(s.alt||'Por confirmar')}</b></div><div class="fact"><small>Variedad</small><b>${esc(s.var||'Por confirmar')}</b></div><div class="fact"><small>Proceso</small><b>${esc(s.proc||'Por confirmar')}</b></div><div class="fact"><small>Compra directa</small><b>${s.dir!=null?s.dir+'%':'Por confirmar'}</b></div></div>
   ${s.notas?`<div class="why"><small>En la taza</small>${esc(s.notas)}</div>`:''}
   <button class="btn" data-act="ficha" data-id="${s.pid}">Ver el lugar</button>
   <button class="btn alt" data-act="guardar" data-id="${s.pid}" data-from="story:${s.id}">${saved?'Quitar de guardados':'Guardar'}</button>`);
}

/* ---------- Aprende ---------- */
function renderAprende(){
  const n=P.lessons.filter(id=>DB.lessons.some(l=>l.id===id)).length,tot=DB.lessons.length||1;
  $('#v-aprende').innerHTML=`<div class="top"><div class="brand"><b>Fruto</b><span>de la tierra</span></div></div>
   <div class="pagehead"><div class="kick">Aprende</div><h2>Lo básico para tomar mejor café</h2></div>
   <div class="panel" style="padding:14px;margin-top:12px"><div style="display:flex;justify-content:space-between;font-weight:500"><span id="lprog">Llevas ${n} de ${tot} lecciones</span><span style="color:var(--text-muted)" id="lpct">${Math.round(n/tot*100)}%</span></div><div class="bar"><i id="lbar" style="width:${n/tot*100}%"></i></div></div>
   ${DB.lessons.map(l=>{const on=P.lessons.includes(l.id);return `<details class="les"><summary><span class="tick ${on?'on':''}" id="tk-${l.id}">${on?'✓':''}</span>${esc(l.t)}</summary><div class="in">${l.img?`<img src="${esc(l.img)}" alt="" loading="lazy">`:''}${l.tx.map(t=>`<p>${esc(t)}</p>`).join('')}${l.ul.length?`<ul>${l.ul.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<button class="btn alt" data-act="leida" data-id="${l.id}">${on?'Marcar como no leída':'Marcar como leída'}</button></div></details>`}).join('')}
   <div class="sec"><h2>Rueda de sabores</h2></div>
   <p class="lead" style="margin-top:0">Toca las notas que te gustan. Se guardan en tu perfil y afinan las recomendaciones.</p>
   ${NOTA_GRUPOS.map(([g,ns])=>`<div class="fam"><h3>${g}</h3><div class="tags">${ns.map(x=>`<button class="tag" data-act="nota" data-n="${x}" aria-pressed="${P.notas.includes(x)}">${x}</button>`).join('')}</div></div>`).join('')}`;
}

/* ---------- Perfil ---------- */
function renderPerfil(){
  const visD=new Set(P.entries.map(e=>(byId(e.pid)||{}).d).filter(Boolean));
  const ent=[...P.entries].sort((a,b)=>b.f.localeCompare(a.f));
  const dots=n=>`<span class="dots" aria-label="${n} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
  $('#v-perfil').innerHTML=`<div class="top"><div class="brand"><b>Fruto</b><span>de la tierra</span></div><button class="link" data-act="editPerfil">Editar perfil</button></div>
   <div class="banner-art pf">${ilusC(430,150,THEMES[themeKey()].seed+9)}</div>
   <div class="phead"><div class="avatar" aria-hidden="true">${esc(P.nombre.trim().charAt(0).toUpperCase()||'?')}</div><div><h2>${esc(P.nombre)}</h2><p>Probando café desde ${esc(P.ciudad)}</p></div></div>
   <p class="note" style="margin-top:14px">Por ahora tu perfil y tu bitácora se guardan solo en este celular. En la próxima versión podrás entrar con tu correo y tenerlos en cualquier dispositivo.</p>
   <div class="stats"><div class="stat"><b>${P.entries.length}</b><small>catas</small></div><div class="stat"><b>${new Set(P.entries.map(e=>e.pid)).size}</b><small>lugares</small></div><div class="stat"><b>${visD.size}/4</b><small>departamentos</small></div></div>
   <div class="sec"><h2>Pasaporte cafetero</h2></div>
   <div class="passport">${Object.entries(DB.deps).map(([k,D])=>`<div class="stamp ${visD.has(k)?'on':''}"><span>${esc(D.n.charAt(0))}</span>${esc(D.n)}</div>`).join('')}</div>
   <div class="sec"><h2>Mi gusto</h2><button class="link" data-act="editPerfil">Editar</button></div>
   <div class="panel">
    <div class="rowline" style="align-items:flex-start"><small>Notas favoritas</small><span class="tags" style="justify-content:flex-end">${P.notas.length?P.notas.map(n=>`<span class="tag ro">${n}</span>`).join(''):'<small>Sin elegir</small>'}</span></div>
    <div class="rowline"><small>Acidez</small>${dots(P.acidez)}</div><div class="rowline"><small>Cuerpo</small>${dots(P.cuerpo)}</div>
    <div class="rowline"><small>Método</small><span>${esc(P.metodo)}</span></div><div class="rowline"><small>Tostión</small><span>${esc(P.tostion)}</span></div>
    <div class="rowline"><small>Quiero explorar</small><span style="text-align:right">${esc(P.explora.join(', ')||'Sin elegir')}</span></div></div>
   <div class="sec"><h2>Bitácora de catas</h2><button class="link" data-act="nuevaCata">Nueva cata</button></div>
   <div class="panel">${ent.length?ent.map(e=>{const p=byId(e.pid);return `<div class="entry"><div class="eh"><h3>${esc(p?p.n:'Lugar')}</h3><time>${fmt(e.f)}</time></div><div class="meta2"><span>${esc(e.cafe)}</span><span>Me gustó: ${GUSTO[e.g]}</span></div>${e.notas.length?`<div class="tags">${e.notas.map(n=>`<span class="tag ro">${n}</span>`).join('')}</div>`:''}${e.nota?`<p>${esc(e.nota)}</p>`:''}<div><button class="mini danger" data-act="delEntry" data-id="${e.id}">Borrar</button></div></div>`}).join(''):'<div class="empty" style="margin:14px 0">Aún no tienes catas. Registra la primera desde una ficha o con "Nueva cata".</div>'}</div>
   <div class="sec"><h2>Guardados</h2></div>
   <div class="list">${P.saved.map(byId).filter(Boolean).map(p=>cardHTML(p,distOf(p))).join('')||'<div class="empty">Guarda lugares desde su ficha y quedarán aquí.</div>'}</div>
   <div class="sec"><h2>Privacidad y datos</h2></div>
   <div class="panel">
    <div class="sw2"><span>Avisarme de lugares nuevos<br><small>Cuando se sume una finca, un café o una asociación cerca</small></span><button role="switch" aria-checked="${P.notif.nuevas}" aria-label="Avisarme de lugares nuevos" data-act="notif" data-k="nuevas"></button></div>
    <div class="sw2"><span>Resumen semanal<br><small>Un correo con tus catas y una sugerencia</small></span><button role="switch" aria-checked="${P.notif.semana}" aria-label="Resumen semanal" data-act="notif" data-k="semana"></button></div>
    <div class="rowline"><span>Exportar mi bitácora</span><button class="mini" data-act="exportar">Ver y copiar</button></div>
    <div class="rowline"><span>Borrar mis datos</span><button class="mini danger" data-act="borrar">Borrar</button></div></div>
   <p class="note">Tu bitácora es tuya. Puedes exportarla o borrarla cuando quieras, y no se comparte con fincas, cafés ni asociaciones.</p>`;
}

/* ---------- Mapa real (Leaflet + OpenStreetMap) ---------- */
let LM=null,LLayer=null,LMe=null,LMuni=null;
const pinSvg=(t,ej)=>{const fill=t==='finca'?'var(--primary)':t==='cafe'?'var(--accent)':'var(--text-muted)';return `<svg viewBox="0 0 28 36"><path d="M14 35C9 28 2 22 2 14a12 12 0 1 1 24 0c0 8-7 14-12 21z" style="fill:${fill};${ej?'fill-opacity:.6;stroke:var(--text);stroke-width:1.4;stroke-dasharray:3 2.5':'stroke:#fff;stroke-width:2'}"/><circle cx="14" cy="14" r="4.5" fill="#fff"/></svg>`};
async function renderMap(){
  $('#mapChips').innerHTML=chipsHTML();$('#v-mapa .loc span').textContent=locLabel();
  if(!window.L){$('#maperr').hidden=false;return}
  if(!LM){
    LM=L.map('lmap',{zoomControl:false,attributionControl:true});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(LM);
    LM.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');LLayer=L.layerGroup().addTo(LM);
    $('#zin').onclick=()=>LM.zoomIn();$('#zout').onclick=()=>LM.zoomOut();
  }
  setTimeout(()=>LM.invalidateSize(),50);
  LLayer.clearLayers();
  const ps=DB.places.filter(p=>p.la!=null&&(state.f==='todos'||p.t===state.f));
  ps.forEach(p=>{const m=L.marker([p.la,p.lo],{icon:L.divIcon({className:'lpin',html:pinSvg(p.t,p.ej),iconSize:[28,36],iconAnchor:[14,35]}),title:p.n,keyboard:true});m.on('click',()=>openFicha(p.id));LLayer.addLayer(m)});
  if(LMe){LM.removeLayer(LMe);LMe=null}
  if(LMuni){LM.removeLayer(LMuni);LMuni=null}
  if(state.loc){
    if(state.loc.src==='gps')LMe=L.marker([state.loc.la,state.loc.lo],{icon:L.divIcon({className:'',html:'<div class="me-dot"></div>',iconSize:[16,16],iconAnchor:[8,8]}),interactive:false}).addTo(LM);
    const fs=await loadMunis(),f=fs.find(x=>x.properties.m===state.loc.m&&x.properties.d===state.loc.d);
    if(f){LMuni=L.geoJSON(f,{style:{color:getComputedStyle($('#app')).getPropertyValue('--primary').trim()||'#2F4A3A',weight:2,dashArray:'6 4',fillOpacity:.06},interactive:false}).addTo(LM)}
  }
  recenter();
}
function recenter(){
  if(!LM)return;
  if(state.loc){
    const close=near(state.f).filter(x=>x.k!=null&&x.k<25).slice(0,12).map(x=>[x.p.la,x.p.lo]);
    if(LMuni&&!close.length){LM.fitBounds(LMuni.getBounds(),{padding:[30,30]});return}
    const b=L.latLngBounds([[state.loc.la,state.loc.lo],...close]);LM.fitBounds(b,{padding:[50,50],maxZoom:14});
  }else LM.setView([4.65,-74.4],10);
}

/* ---------- Hojas ---------- */
function openSheet(html){const sh=$('#sheet');sh.innerHTML=`<div class="grab"></div>${html}`;sh.classList.add('on');$('#scrim').classList.add('on');sh.scrollTop=0;const f=sh.querySelector('button,a,input,select');f&&f.focus({preventScroll:true})}
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');state.sel=null}
function openFicha(id){
  const p=byId(id);if(!p)return;state.sel=id;const k=distOf(p);
  const gm='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.n+', '+p.m+', Colombia');
  const go=p.la!=null?`https://www.google.com/maps/dir/?api=1&destination=${p.la},${p.lo}`:gm;
  const facts=p.ej||p.estado==='visitado'?`<div class="fact"><small>Altitud</small><b>${esc(p.alt||'Por confirmar')}</b></div><div class="fact"><small>Variedad</small><b>${esc(p.var||'Por confirmar')}</b></div><div class="fact"><small>Compra directa</small><b>${p.dir!=null?p.dir+'%':'Por confirmar'}</b></div><div class="fact"><small>En la taza</small><b>${esc(p.notes||'Por confirmar')}</b></div>`
    :`<div class="fact"><small>Municipio</small><b>${esc(p.m)}</b></div><div class="fact"><small>Estado</small><b>Por visitar</b></div>`;
  openSheet(`${p.foto?`<img class="simg" src="${esc(p.foto)}" alt="">`:''}
   <div class="tipo">${TIPOS[p.t].one} · ${esc(p.m)}${k!=null?' · a '+fmtKm(k):''}</div><h2>${esc(p.n)}</h2>${estado(p)}
   <p class="meta" style="margin-top:10px">${esc(p.det)}</p>
   ${p.ofrece.length?`<div class="pill-o">${p.ofrece.map(o=>`<span>${esc(o)}</span>`).join('')}</div>`:''}
   ${p.horario?`<p class="meta" style="margin-top:8px;font-size:13px">Horario: ${esc(p.horario)}</p>`:''}
   <div class="facts">${facts}</div>
   <div class="why"><small>Por qué este lugar para ti</small>${esc(p.why||'Es uno de los lugares que visitaremos primero en campo. Cuando haya visita, aquí irán su historia y su café.')}</div>
   ${p.ej?'<p class="meta" style="font-size:13px">Los datos de esta ficha son de ejemplo. En el piloto el contacto será directo por WhatsApp, sin comisión.</p><a class="btn" aria-disabled="true" href="#">Escribir por WhatsApp</a>'
     :`${p.wa?`<a class="btn" href="https://wa.me/${esc(p.wa)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`:''}<a class="btn${p.wa?' alt':''}" href="${go}" target="_blank" rel="noopener">Cómo llegar</a><p class="meta" style="font-size:13px;margin-top:8px">Verifica horarios antes de ir.</p>`}
   <button class="btn alt" data-act="guardar" data-id="${p.id}">${P.saved.includes(p.id)?'Quitar de guardados':'Guardar'}</button>
   <button class="btn alt" data-act="cataLugar" data-id="${p.id}">Registrar una cata aquí</button>
   <button class="btn alt" data-act="cerrar">Cerrar</button>`);
}
const tg=(grp,arr,sel)=>`<div class="tags" data-grp="${grp}">${arr.map(x=>`<button type="button" class="tag" data-act="tgl" aria-pressed="${sel.includes(x)}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
const selVals=g=>[...$('#sheet').querySelectorAll(`[data-grp="${g}"] [aria-pressed="true"]`)].map(b=>b.dataset.v);
function sheetCata(pid){
  const opts=near('todos').map(x=>x.p);
  openSheet(`<h2>Nueva cata</h2><p class="meta">Anota lo que tomaste mientras lo recuerdas.</p>
   <div class="field"><label for="c-lugar">Lugar</label><select id="c-lugar">${opts.map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.n)} · ${esc(p.m)}</option>`).join('')}</select></div>
   <div class="field"><label for="c-cafe">Qué tomaste</label><input type="text" id="c-cafe" placeholder="Ej.: Filtrado, lavado, Castillo" maxlength="80"></div>
   <div class="field"><span class="lb">Notas que sentiste</span>${tg('c-notas',NOTAS,[])}</div>
   <div class="field"><span class="lb">Me gustó</span><div class="seg" id="c-g">${[1,2,3].map(i=>`<button type="button" class="tag" data-act="gusto" data-v="${i}" aria-pressed="${i===2}">${GUSTO[i]}</button>`).join('')}</div></div>
   <div class="field"><label for="c-nota">Tu nota</label><textarea id="c-nota" maxlength="300" placeholder="Qué te llamó la atención"></textarea></div>
   <button class="btn" data-act="guardarCata">Guardar cata</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}
function sheetPerfil(){
  openSheet(`<h2>Editar perfil</h2>
   <div class="field"><label for="p-nombre">Nombre</label><input type="text" id="p-nombre" value="${esc(P.nombre)}" maxlength="40"></div>
   <div class="field"><label for="p-ciudad">Ciudad</label><input type="text" id="p-ciudad" value="${esc(P.ciudad)}" maxlength="40"></div>
   <div class="row2"><div class="field"><label for="p-metodo">Método</label><select id="p-metodo">${METODOS.map(m=>`<option ${m===P.metodo?'selected':''}>${m}</option>`).join('')}</select></div>
   <div class="field"><label for="p-tostion">Tostión</label><select id="p-tostion">${['Clara','Media','Oscura'].map(m=>`<option ${m===P.tostion?'selected':''}>${m}</option>`).join('')}</select></div></div>
   <div class="field"><label for="p-acidez">Acidez que prefiero</label><input type="range" id="p-acidez" min="1" max="5" value="${P.acidez}"></div>
   <div class="field"><label for="p-cuerpo">Cuerpo que prefiero</label><input type="range" id="p-cuerpo" min="1" max="5" value="${P.cuerpo}"></div>
   <div class="field"><span class="lb">Notas favoritas</span>${tg('p-notas',NOTAS,P.notas)}</div>
   <div class="field"><span class="lb">Quiero explorar</span>${tg('p-explora',Object.values(DB.deps).map(d=>d.n),P.explora)}</div>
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
  const out={perfil:{nombre:P.nombre,ciudad:P.ciudad,metodo:P.metodo,tostion:P.tostion,acidez:P.acidez,cuerpo:P.cuerpo,notas:P.notas,explora:P.explora},catas:P.entries.map(e=>({fecha:e.f,lugar:(byId(e.pid)||{}).n,cafe:e.cafe,notas:e.notas,megusto:GUSTO[e.g],nota:e.nota})),guardados:P.saved.map(id=>(byId(id)||{}).n)};
  openSheet(`<h2>Exportar mi bitácora</h2><p class="meta">Copia este texto y pégalo donde quieras guardarlo.</p><textarea class="xport" id="xport" readonly>${esc(JSON.stringify(out,null,2))}</textarea><button class="btn" data-act="copiar">Copiar</button><button class="btn alt" data-act="cerrar">Cerrar</button>`);
}
function sheetBorrar(){
  openSheet(`<h2>Borrar mis datos</h2><p class="meta">Se borran de este celular tus catas, guardados, lecciones leídas, gustos y ubicación. Tu nombre se mantiene. No se puede deshacer.</p><button class="btn warn" data-act="confirmarBorrar">Sí, borrar todo</button><button class="btn alt" data-act="restablecer">Volver a los datos de ejemplo</button><button class="btn alt" data-act="cerrar">Cancelar</button>`);
}

/* ---------- Navegación ---------- */
function renderNav(){$('#nav').innerHTML=TABS.map(([k,l])=>`<button data-act="tab" data-t="${k}" ${state.tab===k?'aria-current="page"':''}><span class="pill"><svg viewBox="0 0 24 24">${ICON[k]}</svg></span>${l}</button>`).join('')}
function refresh(){
  if(!DB.places.length&&!DB.err)return;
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
   case 'ficha':openFicha(id);break;
   case 'story':openStory(id);break;
   case 'cerrar':closeSheet();break;
   case 'recentrar':recenter();break;
   case 'retry':boot();break;
   case 'guardar':{const i=P.saved.indexOf(id);i<0?P.saved.push(id):P.saved.splice(i,1);saveP();const f=el.dataset.from;f&&f.startsWith('story:')?openStory(f.slice(6)):openFicha(id);if(state.tab==='perfil')renderPerfil();break}
   case 'cataLugar':sheetCata(id);break;
   case 'nuevaCata':sheetCata(null);break;
   case 'tgl':el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');break;
   case 'gusto':el.parentElement.querySelectorAll('.tag').forEach(b=>b.setAttribute('aria-pressed',b===el));break;
   case 'guardarCata':{const g=$('#c-g [aria-pressed="true"]');P.entries.push({id:'e'+Date.now(),f:new Date().toISOString().slice(0,10),pid:$('#c-lugar').value,cafe:$('#c-cafe').value.trim()||'Sin detalle',notas:selVals('c-notas'),g:g?+g.dataset.v:2,nota:$('#c-nota').value.trim()});saveP();closeSheet();refresh();break}
   case 'delEntry':if(el.dataset.arm==='1'){P.entries=P.entries.filter(e=>e.id!==id);saveP();renderPerfil()}else{el.dataset.arm='1';el.textContent='Toca otra vez para borrar'}break;
   case 'editPerfil':sheetPerfil();break;
   case 'guardarPerfil':{P.nombre=$('#p-nombre').value.trim()||'David';P.ciudad=$('#p-ciudad').value.trim()||'Bogotá';P.metodo=$('#p-metodo').value;P.tostion=$('#p-tostion').value;P.acidez=+$('#p-acidez').value;P.cuerpo=+$('#p-cuerpo').value;P.notas=selVals('p-notas');P.explora=selVals('p-explora');saveP();closeSheet();refresh();break}
   case 'nota':{const n=el.dataset.n,i=P.notas.indexOf(n);i<0?P.notas.push(n):P.notas.splice(i,1);saveP();el.setAttribute('aria-pressed',i<0);break}
   case 'leida':{const i=P.lessons.indexOf(id);i<0?P.lessons.push(id):P.lessons.splice(i,1);saveP();const on=i<0,tk=$('#tk-'+id);tk.classList.toggle('on',on);tk.textContent=on?'✓':'';el.textContent=on?'Marcar como no leída':'Marcar como leída';const n=P.lessons.filter(x=>DB.lessons.some(l=>l.id===x)).length,t=DB.lessons.length||1;$('#lprog').textContent=`Llevas ${n} de ${t} lecciones`;$('#lpct').textContent=Math.round(n/t*100)+'%';$('#lbar').style.width=(n/t*100)+'%';break}
   case 'sug':sheetSug();break;
   case 'guardarSug':enviarSug(el);break;
   case 'notif':P.notif[el.dataset.k]=!P.notif[el.dataset.k];saveP();el.setAttribute('aria-checked',P.notif[el.dataset.k]);break;
   case 'exportar':sheetExport();break;
   case 'copiar':{const ta=$('#xport');const fb=()=>{ta.focus();ta.select()};try{navigator.clipboard.writeText(ta.value).then(()=>{el.textContent='Copiado'},fb)}catch(e){fb()}break}
   case 'borrar':sheetBorrar();break;
   case 'confirmarBorrar':{const nm=P.nombre;P=Object.assign(DEF(),{nombre:nm,notas:[],explora:[],saved:[],lessons:[],entries:[],sugs:[]});saveP();state.loc=null;store.set('fruto.loc',null);applyTheme();closeSheet();refresh();break}
   case 'restablecer':P=DEF();saveP();closeSheet();refresh();break;
  }
}
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('a[aria-disabled="true"]')){e.preventDefault();return}
  const a=t.closest('[data-act]');if(a){if(a.getAttribute('aria-disabled')==='true')return;act(a.dataset.act,a);return}
  if(t.closest('#scrim'))closeSheet();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));

async function boot(){
  applyTheme();renderNav();
  $('#v-hoy').innerHTML='<div class="loading">Cargando cafés, fincas y asociaciones…</div>';
  try{await loadData();DB.err=null}catch(e){
    DB.err=e;$('#v-hoy').innerHTML=`<div class="top"><div class="brand"><b>Fruto</b><span>de la tierra</span></div></div><div class="errbox"><b>No pudimos cargar los lugares.</b><span>Revisa tu conexión. Si el problema sigue, puede que la base de datos esté en pausa por inactividad: ábrela desde el panel de Supabase para reactivarla.</span><button class="btn" data-act="retry">Intentar de nuevo</button></div>`;return}
  show(location.hash.slice(1)||'hoy');autoLocate();
}
boot();
