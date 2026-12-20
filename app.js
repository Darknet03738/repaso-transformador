const $=s=>document.querySelector(s), app=$('#app');
const KEY='repasoTrafo_v1'; let P=studyStorage.read(KEY,{}); // id -> caja Leitner 0..4
const save=()=>studyStorage.write(KEY,P);
const id=(d,c)=>d+'|'+c[0];
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const deckSel=(v,all)=>`<select id="deck" aria-label="Mazo">${all?'<option value="*">Todos los mazos</option>':''}${Object.keys(DECKS).map(k=>`<option ${k==v?'selected':''}>${k}</option>`).join('')}</select>`;
const cards=d=>d=='*'?Object.entries(DECKS).flatMap(([k,v])=>v.map(c=>[k,c])):DECKS[d].map(c=>[d,c]);

function mountPractice(target){
 const frame=document.createElement('iframe');
 frame.title='Plano interactivo de regletas y bornas';
 frame.className='practice-frame';
 frame.src='plano/index.html';
 target.replaceChildren(frame);
}
window.addEventListener('message',({source,data})=>{
 if(data?.kind!=='practice-height'||!Number.isFinite(data.height)||data.height<=0||data.height>=5000)return;
 const frame=[...document.querySelectorAll('.practice-frame')].find(f=>f.contentWindow===source);
 if(frame)frame.style.height=Math.ceil(data.height)+'px';
});
const views={
 'Estudiar':ESTUDIO,
 'Memorizar':MEMORIZAR,
 'Tarjetas':()=>{let d=Object.keys(DECKS)[0],q=[],i=0,flip=false;
  const build=()=>{q=shuf(cards(d)).sort((a,b)=>(P[id(...a)]||0)-(P[id(...b)]||0));i=0;flip=false;draw()};
  const draw=()=>{const [k,c]=q[i]||[];if(!c){app.innerHTML='<div class="box">Mazo terminado. <button class="btn p" id="re">Otra vuelta</button></div>';$('#re').onclick=build;return}
   const box=P[id(k,c)]||0;
   app.innerHTML=`<div class="box row">${deckSel(d,true)}<span class="mut">Tarjeta ${i+1} de ${q.length} · caja ${box}/4</span></div>
   <div class="box flash ${flip?'back':''}" id="f">${esc(flip?c[1]:c[0])}</div>
   <div class="row">${flip?'<button class="btn bad" id="no">No la sabía</button><button class="btn ok" id="si">La sabía</button>':'<button class="btn p" id="ver">Ver respuesta<span class="kbd"> (espacio)</span></button>'}</div>
   <p class="mut">${esc(k)}. Las tarjetas que fallas vuelven a salir primero.</p>`;
   $('#deck').onchange=e=>{d=e.target.value;build()};
   const show=()=>{flip=true;draw()};$('#f').onclick=show;if($('#ver'))$('#ver').onclick=show;
   const mark=ok=>{P[id(k,c)]=ok?Math.min(4,box+1):0;save();i++;flip=false;draw()};
   if($('#si')){$('#si').onclick=()=>mark(1);$('#no').onclick=()=>mark(0)}
   document.onkeydown=e=>{if(e.code=='Space'&&e.target===document.body){e.preventDefault();flip?mark(1):show()}};};
  build()},
 'Examen':()=>{let d='*',n=10,qs=[],i=0,ok=0,missed=[];
  const start=(retry)=>{const all=retry||shuf(cards(d)).slice(0,n);qs=all.map(([k,c])=>{const pool=DECKS[k].filter((x,j,a)=>x[1]!==c[1]&&a.findIndex(y=>y[1]===x[1])===j);return{k,c,ops:shuf([c,...shuf(pool).slice(0,3)])}});i=0;ok=0;missed=[];draw()};
  const draw=()=>{document.onkeydown=null;if(i>=qs.length){app.innerHTML=`<div class="box"><h2>Resultado: ${ok} de ${qs.length}</h2><div class="bar"><i style="width:${ok/qs.length*100}%"></i></div><p class="row"><button class="btn p" id="re">Nuevo examen</button>${missed.length?'<button class="btn" id="retry">Repetir errores</button>':''}</p></div>
   ${missed.length?`<div class="box"><h3>Qué repasar</h3>${missed.map(({q,chosen},j)=>`<div class="missed"><strong>${esc(q.c[0])}</strong><p>Tu respuesta: ${esc(chosen[1])}</p><p>Respuesta correcta: ${esc(q.c[1])}</p><button class="btn" data-review="${j}">Consultar «${esc(q.k)}»</button></div>`).join('')}</div>`:''}`;
   $('#re').onclick=()=>start();
   if($('#retry'))$('#retry').onclick=()=>start(missed.map(({q})=>[q.k,q.c]));
   app.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{const q=missed[Number(b.dataset.review)].q;openView('Consulta',q.c[0],q.k)});
   return}
   const q=qs[i];app.innerHTML=`<div class="box row">${deckSel(d,true)}<select id="n" aria-label="Número de preguntas">${[10,20,40].map(x=>`<option ${x==n?'selected':''}>${x}</option>`).join('')}</select><span class="mut">Pregunta ${i+1} de ${qs.length} · aciertos ${ok}</span></div>
   <div class="box"><p class="mut">${esc(q.k)}</p><h3>${esc(q.c[0])}</h3>${q.ops.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o[1])}</button>`).join('')}</div>`;
   $('#deck').onchange=e=>{d=e.target.value;start()};$('#n').onchange=e=>{n=+e.target.value;start()};
   document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=q.ops[b.dataset.j],good=o===q.c;
    document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(q.ops[x.dataset.j]===q.c)x.classList.add('ok')});
    if(!good){b.classList.add('bad');missed.push({q,chosen:o})}else ok++;P[id(q.k,q.c)]=good?Math.min(4,(P[id(q.k,q.c)]||0)+1):0;save();
    const result=document.createElement('div');
    result.className='exam-result';result.setAttribute('role','status');
    result.innerHTML=`<p><strong>${good?'Correcto.':'Respuesta correcta.'}</strong> ${esc(q.c[1])}</p><button class="btn p" id="exam-next">${i+1===qs.length?'Ver resultado':'Siguiente pregunta'}</button>`;
    b.parentElement.append(result);
    $('#exam-next').onclick=()=>{i++;draw()};$('#exam-next').focus()})};
  start()},
 'Plano':()=>{
  app.innerHTML='<div class="box practice-box" id="practice"></div>';
  mountPractice($('#practice'));
 },
 'Decodificador':()=>{
  app.innerHTML=`<div class="box"><h3>Descompón una marcación</h3><p class="mut">Escribe un código IEEE (63BA, 26Q, 87T, 71LTC, 80RC) o una designación IEC (=T1+MK1-BT1:14, -XD1:16, 13-14).</p>
  <div class="row"><input id="c" aria-label="Marcación a interpretar" style="flex:1" value="=T1+MK1-BU1:14"><button class="btn p" id="go">Explicar</button></div></div><div id="out"></div>
  <div class="box"><p class="mut">Prueba: ${['X1','X01','X01:15','X02:15','11-12-14','63BA','26Q','49W','87T','86T','90','84LTC','=T1+MK1-BT1','-XD1:16','21-22','80RC','-X5:21/-PM8:W1'].map(x=>`<a href="#" class="ex">${x}</a>`).join(' · ')}</p></div>`;
  const SUF={A:'alarma',T:'disparo (trip) o transformador',Q:'aceite (oil)',O:'aceite (oil)',W:'devanado (winding)',B:'Buchholz',LTC:'cambiador de tomas bajo carga',F:'ventilador (fan)',P:'bomba (pump)',N:'neutro',G:'tierra (ground)',X:'auxiliar',Y:'auxiliar',SP:'presión súbita (sudden pressure)',BA:'Buchholz – alarma',BT:'Buchholz – disparo',PR:'alivio de presión',R:'subir (raise)',L:'bajar (lower)',H:'alto (high)'};
  const ex=c=>{c=c.trim();let h='';
   if(c.includes('/')){const parts=c.split('/').map(s=>s.trim());if(parts.length!==2||parts.some(x=>!x)){$('#out').textContent='Escribe dos referencias separadas por una barra.';return}const [a,b]=parts;ex(a);const A=$('#out').innerHTML;ex(b);const B=$('#out').innerHTML;$('#out').innerHTML=`<div class="box"><p><b>Marquilla con referencia cruzada:</b> la barra (/) es parte de la marquilla y se lee «hacia». Antes de la barra, dónde está este extremo del hilo; después, a dónde llega el otro extremo.</p><p class="mut">Este extremo (antes de la /):</p>${A}<p class="mut">Otro extremo (después de la /):</p>${B}</div>`;return}
   const strip=c.match(/^(X\d+)(?::([A-Z0-9]+))?$/i);
   const pair=c.match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/);
   const m=c.match(/^(\d{1,2})([A-Z]*)$/i);
   if(strip){
    const [,reg,borna]=strip;
    h=`<p><span class="piece">${esc(reg)}</span> Identificador de la regleta completa en esta convención.</p>`;
    if(borna)h+=`<p><span class="piece">${esc(borna)}</span> Borna dentro de ${esc(reg)}.</p>`;
    h+='<p class="mut">Conserva los ceros iniciales. Consulta la lista de regletas para comprobar equivalencias y señales. En pasatapas y TC, verifica el significado de X1 en el plano correspondiente.</p>';
   }
   else if(pair){
    const marks=pair.slice(1).filter(Boolean),order=marks[0].slice(0,-1),digits=marks.map(x=>x.slice(-1)).join('-');
    const contact={'1-2':'NC (normalmente cerrado)','3-4':'NA (normalmente abierto)','5-6':'NC de función especial','7-8':'NA de función especial','1-4':'trayecto NA de un contacto conmutado','1-2-4':'contacto conmutado: común, NC y NA'}[digits];
    h=marks.every(x=>x.length===2&&x.slice(0,-1)===order)&&contact
      ?`<p><span class="piece">${marks.join('–')}</span> ${contact}.</p><p>Número de orden del contacto: ${order}.</p><p class="mut">Comprueba la condición de referencia en el diagrama del fabricante.</p>`
      :'<p>Las marcas no coinciden con un solo contacto auxiliar de las convenciones del ejemplo. Consulta el diagrama del fabricante.</p>';
   }
   else if(m){
    const n=m[1],s=m[2].toUpperCase();
    h+=`<p><span class="piece">${n}</span> IEEE C37.2: <b>${esc(IEEE[n]||'número no encontrado')}</b></p>`;
    if(s)h+=`<p><span class="piece">${s}</span> Sufijo: ${SUF[s]?'lectura habitual: '+esc(SUF[s])+'; confirma en la leyenda.':'consulta su significado en la leyenda del proyecto o del fabricante.'}</p>`;
   }
   else{const re=/([=+\-:])([^=+\-:]+)/g;let r;const nm={'=':'Función (¿a qué sistema pertenece?)','+':'Ubicación (¿dónde está?)','-':'Producto (¿qué objeto es?)',':':'Borna (¿en qué terminal?)'};
    while(r=re.exec(c)){const v=r[2];let d='';
     if(r[1]=='-'){const L=v.match(/^([A-Z])([A-Z]?)(\d*)/);if(L){d=` · clase <b>${L[1]}</b>: ${esc(IEC[L[1]]||'?')}`;if(L[2])d+=` · subclase <b>${L[1]+L[2]}</b>`;if(L[3])d+=` · número de orden ${L[3]}`}}
     h+=`<p><span class="piece">${esc(r[1]+v)}</span> ${nm[r[1]]}${d}</p>`}}
   $('#out').innerHTML=`<div class="box">${h||'No reconozco el formato.'}</div>`};
  $('#go').onclick=()=>ex($('#c').value);$('#c').onkeydown=e=>{if(e.key=='Enter')ex($('#c').value)};
  document.querySelectorAll('.ex').forEach(a=>a.onclick=e=>{e.preventDefault();$('#c').value=a.textContent;ex(a.textContent)});ex($('#c').value)},
 'Consulta':(term='',deck='')=>{app.innerHTML=`<div class="box row"><input id="s" aria-label="Buscar término" style="flex:1" placeholder="Buscar en todos los mazos (p. ej. Buchholz, 63, OLTC)"></div><div class="box lookup" id="r"></div>`;
  const f=()=>{const t=$('#s').value.toLowerCase();const all=cards('*').filter(([k,c])=>(!deck||k===deck)&&(!t||(c[0]+' '+c[1]).toLowerCase().includes(t))).slice(0,200);
   $('#r').innerHTML=`<table><tr><th>Término</th><th>Respuesta</th><th>Mazo</th></tr>${all.map(([k,c])=>`<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td class="mut">${esc(k)}</td></tr>`).join('')}</table>`};
  $('#s').value=term;$('#s').oninput=()=>{deck='';f()};f()},
 'Progreso':()=>{app.innerHTML='<div class="box"><h3>Dominio por mazo</h3><p class="mut">Caja 4 = dominada. Cada acierto sube una caja; un fallo la devuelve a 0.</p>'+Object.entries(DECKS).map(([k,v])=>{const s=v.reduce((a,c)=>a+(P[id(k,c)]||0),0)/(v.length*4)*100;return`<p>${esc(k)} <span class="mut">(${v.length})</span></p><div class="bar"><i style="width:${s}%"></i></div>`}).join('')+'<p><button class="btn" id="rs">Borrar progreso</button></p></div>'+
  '<div class="box"><h3>Llevar tu progreso a otro PC</h3><p class="mut">El progreso se guarda solo en este navegador. Para continuar en otro equipo: 1) pulsa «Exportar progreso». En el PC se descarga <b>progreso-trafo.json</b> en <b>Descargas</b>; en el teléfono se abre el menú de compartir para enviarlo a OneDrive, Teams o correo. 2) Lleva el archivo al otro equipo (PC o teléfono). 3) Abre ahí esta web o la app, pulsa «Importar progreso» y elige el archivo desde Descargas, Archivos u OneDrive.</p><p class="row"><button class="btn p" id="exp">Exportar progreso</button><button class="btn" id="imp">Importar progreso</button><input type="file" id="impf" accept=".json,application/json" hidden></p><p class="mut" id="impmsg" role="status"></p></div>';
  $('#rs').onclick=()=>{if(confirm('¿Borrar todo el progreso?')){P={};save();views.Progreso()}};
  const KEYS=['repasoTrafo_v1','estudioTrafo_v1','memoTrafo_v1'];
  $('#exp').onclick=async()=>{const data={app:'repasoTrafo',version:1,fecha:new Date().toISOString(),datos:{}};KEYS.forEach(k=>data.datos[k]=studyStorage.read(k,null));
   const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),file=new File([blob],'progreso-trafo.json',{type:'application/json'});
   if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file],title:'Progreso – Repaso trafo'});$('#impmsg').textContent='Progreso enviado. Guárdalo donde lo puedas abrir en el otro equipo.';return}
    catch(err){if(err.name==='AbortError')return}}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='progreso-trafo.json';document.body.append(a);a.click();a.remove();
   $('#impmsg').textContent='Archivo progreso-trafo.json descargado. Búscalo en tu carpeta Descargas (en el teléfono: app Archivos → Descargas).'};
  $('#imp').onclick=()=>$('#impf').click();
  $('#impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;
   try{const data=JSON.parse(await f.text());if(data.app!=='repasoTrafo'||!data.datos)throw 0;
    const when=data.fecha?new Date(data.fecha).toLocaleString():'fecha desconocida';
    if(!confirm('Se reemplazará el progreso de este navegador por el del archivo (exportado el '+when+'). ¿Continuar?'))return;
    KEYS.forEach(k=>{if(data.datos[k]!=null)studyStorage.write(k,data.datos[k])});
    alert('Progreso importado. La página se recargará.');location.reload()}
   catch{$('#impmsg').textContent='Ese archivo no es un progreso válido de esta web. Elige el archivo progreso-trafo.json que exportaste.'}}}
};
const nav=$('#nav');
function openView(name,...args){
 for(const b of nav.querySelectorAll('button')){
  const current=b.textContent===name;
  b.classList.toggle('on',current);
  b.setAttribute('aria-pressed',String(current));
 }
 document.onkeydown=null;views[name](...args);
}
Object.keys(views).forEach(name=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;
 b.onclick=()=>openView(name);nav.appendChild(b);
});
openView('Estudiar');
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
