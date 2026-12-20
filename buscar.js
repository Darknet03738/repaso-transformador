// Pestaña "Buscar": busca en todo el contenido de la web (documento, guías,
// tarjetas y Memorizar) y lleva al lugar donde está.
function BUSCAR(term=''){
 const sinTilde=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(!BUSCAR.idx){
  const idx=[],add=(tipo,donde,titulo,texto,ir)=>{if(texto&&String(texto).trim())idx.push({tipo,donde,titulo,texto:String(texto),n:sinTilde(titulo+' '+texto),ir})};
  // Documento (temas del Word)
  TEMAS.forEach((T,ti)=>T.s.forEach((S,si)=>{
   const donde=T.h+' › '+S.h;
   S.b.forEach((b,bi)=>{const ir=()=>openView('Estudiar',ti,si,bi);
    if(b.t==='p')add('Documento',donde,b.lead?b.lead.replace(/\.$/,''):S.h,b.x,ir);
    if(b.t==='tabla')b.rows.slice(1).forEach(r=>add('Documento',donde,r[0],r.slice(1).map((c,i)=>(b.rows[0][i+1]?b.rows[0][i+1]+': ':'')+c).join(' · '),ir));
   });
  }));
  // Guías de estudio
  if(typeof GUIAS!=='undefined')Object.entries(GUIAS).forEach(([h,g])=>{
   const ti=TEMAS.findIndex(T=>T.h===h),ir=ti>=0?()=>openView('Estudiar',ti,0,'guia'):null;
   add('Guía',h,'Explicación sencilla',[g.e,g.i].filter(Boolean).join(' '),ir);
   if(g.k)add('Guía',h,'Ideas clave',[].concat(g.k).join(' · '),ir);
   if(g.p)add('Guía',h,'Para pensar',g.p+(typeof PISTAS!=='undefined'&&PISTAS[h]?' → '+PISTAS[h]:''),ir);
  });
  // Tarjetas
  Object.entries(DECKS).forEach(([d,cs])=>cs.forEach(c=>add('Tarjeta',d,c[0],c[1],()=>openView('Tarjetas',d,c[0]))));
  // Memorizar
  if(typeof ACC!=='undefined'){
   const irM=(g,k)=>()=>openView('Memorizar',g,k);
   ACC.forEach((a,i)=>add('Memorizar','Accesorios de protección y medición',a.nombre,`Número IEEE ${a.num} · en planos: ${a.planos} · clase IEC ${a.iec} · contactos: ${a.contactos} · destino: ${a.destino}`,irM('prot',i)));
   COMP.forEach((c,i)=>add('Memorizar','Accesorios complementarios',c.corto,`${c.para}. ${c.que}${c.iec?' · clase IEC '+c.iec+' · ejemplo '+c.cod:''} · ${c.donde}`,irM('comp',i)));
   CODIGOS.forEach(([cod,ai,partes])=>add('Memorizar','Códigos de plano',cod,ACC[ai].corto+' · '+partes.map(([p,s])=>p+' = '+s).join(' · '),irM('prot',ai)));
   Object.entries(FAMILIAS).forEach(([n,[t,d]])=>add('Memorizar','Familias de números IEEE',n+' · '+t,d,irM('prot',Math.max(0,ACC.findIndex(a=>a.num.replace(/\D.*$/,'')==n)))));
   TEMAS_MARCA.forEach(T=>T.items.forEach((x,i)=>add('Memorizar',T.t,x.k,x.v+(x.d?' · ej.: '+x.d:''),irM(T.id,i))));
  }
  BUSCAR.idx=idx;
 }
 const idx=BUSCAR.idx,TIPOS=['Todo','Documento','Guía','Tarjeta','Memorizar'];
 let filtro='Todo',limite=40;
 app.innerHTML=`<div class="box"><h2 style="margin-top:0">Buscar</h2>
  <p class="mut" style="margin-top:0">Escribe lo que viste en un plano o en campo: un código (63BT, -XD1, 95-96), una sigla (OLTC, PRD) o una palabra (respirador, sílica). Busca en el documento, las guías, las tarjetas y Memorizar, sin importar tildes ni mayúsculas.</p>
  <input id="q" type="search" aria-label="Buscar" placeholder="¿Qué quieres buscar?" autocomplete="off" style="width:100%;box-sizing:border-box;font-size:17px;padding:12px 14px;border:2px solid var(--line);border-radius:12px">
  <div class="row" id="ft" style="margin-top:10px;gap:6px"></div></div><div id="res"></div>`;
 const q=$('#q');q.value=term;
 const tokens=t=>sinTilde(t).split(/\s+/).filter(Boolean);
 const rx=tok=>{const e=tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return tok.length<=3?new RegExp('(^|[^a-z0-9])'+e+'(?![a-z0-9])'):new RegExp(e)};
 const marcar=(txt,toks)=>{let h=esc(txt);toks.forEach(tok=>{const e=tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // resalta sin importar tildes: construye un patrón que acepta vocales con o sin tilde
  const p=e.replace(/a/g,'[aáà]').replace(/e/g,'[eéè]').replace(/i/g,'[iíì]').replace(/o/g,'[oóò]').replace(/u/g,'[uúüù]').replace(/n/g,'[nñ]');
  h=h.replace(new RegExp('('+p+')(?![^<]*>)','gi'),'<mark>$1</mark>')});return h};
 const recorte=(txt,toks)=>{const n=sinTilde(txt);let i=-1;for(const t of toks){i=n.indexOf(t);if(i>=0)break}
  if(txt.length<=260||i<0)return txt.length>260?txt.slice(0,260)+'…':txt;
  const a=Math.max(0,i-90);return(a?'…':'')+txt.slice(a,a+260)+(a+260<txt.length?'…':'')};
 const buscar=()=>{
  const toks=tokens(q.value);
  if(!toks.length){$('#ft').innerHTML='';$('#res').innerHTML=`<div class="box"><p style="margin-top:0"><b>Prueba con:</b></p><div class="row" style="gap:6px">${['Buchholz','63BT','OLTC','respirador','95-96','-XD1','sílica','WTI','grupo vectorial','presión súbita','86T','MOG'].map(s=>`<button class="btn" data-s="${s}">${s}</button>`).join('')}</div></div>`;
   $('#res').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{q.value=b.dataset.s;buscar()});return}
  const rs=toks.map(rx);
  const hits=idx.map(r=>{if(!rs.every(x=>x.test(r.n)))return null;const nt=sinTilde(r.titulo);
   let s=rs.filter(x=>x.test(nt)).length*3+(r.tipo==='Documento'?1:0)+(r.tipo==='Memorizar'?1:0);if(toks.every(t=>nt===t||nt.startsWith(t+' ')))s+=5;return[r,s]}).filter(Boolean).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const cuenta=t=>t==='Todo'?hits.length:hits.filter(h=>h.tipo===t).length;
  $('#ft').innerHTML=TIPOS.map(t=>`<button class="btn ${t===filtro?'p':''}" data-f="${t}" ${cuenta(t)||t==='Todo'?'':'disabled'}>${t} (${cuenta(t)})</button>`).join('');
  $('#ft').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filtro=b.dataset.f;limite=40;buscar()});
  const ver=hits.filter(h=>filtro==='Todo'||h.tipo===filtro);
  if(!ver.length){$('#res').innerHTML=`<div class="box"><b>No encontré «${esc(q.value)}».</b><p class="mut">Prueba con menos palabras, con la sigla o con el número (por ejemplo «63» en vez de «relé de gas»). Si no está en la página, anótalo para agregarlo al documento.</p></div>`;return}
  $('#res').innerHTML=`<p class="mut" style="margin:6px 4px">${ver.length} resultado(s)</p>`+ver.slice(0,limite).map((r,i)=>`<div class="box" style="padding:14px 16px">
    <div style="font-size:12px;color:var(--mut);margin-bottom:4px"><span style="background:var(--soft);color:var(--acc);border-radius:6px;padding:1px 7px;font-weight:600">${r.tipo}</span> ${esc(r.donde)}</div>
    <div style="font-weight:700;margin-bottom:4px">${marcar(r.titulo,toks)}</div>
    <div style="font-size:14px">${marcar(recorte(r.texto,toks),toks)}</div>
    ${r.ir?`<button class="btn" style="margin-top:8px;min-height:36px;padding:6px 12px" data-ir="${i}">${r.tipo==='Tarjeta'?'Ir a Tarjetas':r.tipo==='Memorizar'?'Ir a Memorizar':'Estudiar este tema'} →</button>`:''}</div>`).join('')+
   (ver.length>limite?`<p style="text-align:center"><button class="btn" id="mas">Ver más resultados</button></p>`:'');
  $('#res').querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{ver[b.dataset.ir].ir();window.scrollTo(0,0)});
  const m=$('#mas');if(m)m.onclick=()=>{limite+=40;buscar()};
 };
 let t;q.oninput=()=>{clearTimeout(t);filtro='Todo';limite=40;t=setTimeout(buscar,150)};
 buscar();q.focus();
}
