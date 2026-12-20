// Modo Estudiar: aprender cada tema con el método que mejor le sirve.
const EKEY='estudioTrafo_v1';
let E=studyStorage.read(EKEY,{done:{},notas:{}});
const esave=()=>studyStorage.write(EKEY,E);
const DIAS=[1,3,7,14,30]; // repaso espaciado

// Método por tipo de tema
function tipo(h){
  if(/marcaci|bornas|Regletas|Ejemplo de lectura|Tabla resumen|Apéndice|Refrigeración, regulación/i.test(h))return'marcacion';
  if(/Seguridad|Transporte|mantenimiento|Operación|Pruebas|Ciclo de vida/i.test(h))return'proceso';
  if(/Fallas/i.test(h))return'casos';
  if(/Protección y medición|cambiadores|Pasatapas|TC\)|TP\)|Pararrayos|gabinetes|Equipos que|incendio|Digitaliz|complementarios|Cables|Puesta a tierra/i.test(h))return'accesorio';
  return'construccion';
}
const METODO={
  construccion:{n:'Construcción y materiales',pasos:['Leer','Recordar','Completar','Explicar'],
    d:'Lectura por bloques cortos, después recuerdo activo (respondes sin mirar), frases para completar y explicación con tus palabras (técnica Feynman). Así entiendes el porqué de cada material, no solo el nombre.'},
  accesorio:{n:'Accesorios',pasos:['Leer','Recordar','Completar','Explicar'],
    d:'Para cada accesorio piensa en tres preguntas: ¿qué detecta o hace?, ¿de qué está hecho?, ¿qué señal manda y a dónde? Lees, recuerdas sin mirar y luego lo explicas como si se lo contaras a un compañero.'},
  marcacion:{n:'Marcación en planos',pasos:['Leer','Ejemplo resuelto','Practicar','Recordar'],
    d:'Primero el ejemplo resuelto (ves cómo se descompone una marcación), luego práctica con el decodificador y por último recuerdo activo. La marcación se aprende usándola, no memorizando listas.'},
  proceso:{n:'Procedimientos',pasos:['Leer','Ordenar','Recordar','Explicar'],
    d:'Los procedimientos se aprenden por secuencia: lees, ordenas los pasos desordenados y explicas por qué va cada uno en ese lugar.'},
  casos:{n:'Diagnóstico',pasos:['Leer','Casos','Recordar','Explicar'],
    d:'Aprendizaje por casos: ves un síntoma y decides la causa probable antes de ver la respuesta. Así entrenas el razonamiento de diagnóstico.'}
};

const keyS=(t,s)=>t+'§'+s;
const hoy=()=>Math.floor(Date.now()/864e5);
function pendientes(){const r=[];TEMAS.forEach((T,ti)=>T.s.forEach((S,si)=>{const d=E.done[keyS(T.h,S.h)];if(d&&d.next<=hoy())r.push([ti,si])}));return r}

const SIG=Object.fromEntries((DECKS['Glosario de siglas']||[]).flatMap(([k,v])=>k.split(/\s*[\/,]\s*/).filter(x=>x.length>1).map(x=>[x.trim(),v])));
const SIGRE=new RegExp('\\b('+Object.keys(SIG).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','g');
function sig(t,html){const s=html?t:esc(t);return Object.keys(SIG).length?s.replace(/(<[^>]+>)|([^<]+)/g,(m,tag,tx)=>tag?tag:tx.replace(SIGRE,k=>`<abbr title="${esc(SIG[k])}">${k}</abbr>`)):s}
function bloqueHTML(b){
  if(b.t==='img')return`<p style="text-align:center"><img src="${b.src}" style="max-width:100%;border:1px solid var(--line);border-radius:6px"></p>`;
  if(b.t==='tabla')return'<div style="overflow:auto"><table>'+b.rows.map((r,i)=>'<tr>'+r.map(c=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')+'</tr>').join('')+'</table></div>';
  let x=esc(b.x);if(b.lead&&b.x.startsWith(b.lead))x='<b>'+esc(b.lead)+'</b>'+esc(b.x.slice(b.lead.length));
  return b.t==='li'?`<p style="padding-left:14px">• ${x}</p>`:`<p>${x}</p>`;
}
// Preguntas de recuerdo: a partir de los párrafos con término en negrita
function recuerdos(S){
  const r=S.b.filter(b=>b.lead&&b.x.length>b.lead.length+15).map(b=>({q:b.lead.replace(/[.:]\s*$/,''),a:b.x.slice(b.lead.length).trim()}));
  S.b.filter(b=>b.t==='tabla'&&b.rows.length>1).forEach(t=>t.rows.slice(1).forEach(row=>{if(row[0]&&row.length>1)r.push({q:t.rows[0][0]+': '+row[0],a:row.slice(1).map((c,i)=>(t.rows[0][i+1]||'')+': '+c).join(' · ')})}));
  return r;
}
// Frases para completar: oculta números con unidad, siglas o el término en negrita
function huecos(S){
  const out=[];const re=/\b(\d+(?:[,.]\d+)?(?:\s?[–-]\s?\d+(?:[,.]\d+)?)?\s?(?:°C|kV|kA|%|mm|m\/s|cm³|psi\/s|Hz|MVA|kW|años|h)\b|\b[A-Z]{2,}[0-9A-Z]*\b)/;
  S.b.filter(b=>typeof b.x==='string').forEach(b=>{b.x.split(/(?<=\.)\s+/).forEach(f=>{if(f.length<40||f.length>260)return;
    let m=b.lead&&f.includes(b.lead.replace(/[.:]\s*$/,''))&&!f.startsWith(b.lead)?[b.lead.replace(/[.:]\s*$/,'')]:f.match(re);
    if(m&&m[0].length>1&&!/^(IEC|IEEE|ISO|NTC|EN|RETIE|NFPA|ANSI|UL)$/.test(m[0]))out.push({f,w:m[0]})})});
  return shuf(out).slice(0,8);
}
function listas(S){ // grupos de viñetas consecutivas para ordenar
  const g=[];let c=[];S.b.forEach(b=>{if(b.t==='li')c.push(b.x);else{if(c.length>=3)g.push(c);c=[]}});if(c.length>=3)g.push(c);
  const num=S.b.filter(b=>/^\d+[.)]/.test(b.lead||b.x)).map(b=>(b.lead||b.x.split('. ').slice(0,2).join('. ')).replace(/^\d+[.)]\s*/,'').replace(/[.:]\s*$/,''));if(num.length>=3)g.unshift(num);
  if(!g.length){const t=S.b.find(b=>b.t==='tabla'&&b.rows.length>=4);if(t)g.push(t.rows.slice(1).map(r=>r.join(' – ')))}
  return g;
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'').replace(/–/g,'-');

function ESTUDIO(t0,s0,b0){
  let ti=null,si=0,paso=0,foco=null;
  const inicio=()=>{const pend=pendientes();
    app.innerHTML=`<div class="box"><h2 style="margin-top:0">Estudiar por temas</h2>
     <div class="row"><button class="btn p" id="begin">Empezar desde cero</button><button class="btn" id="review-today">Repasar hoy (${pend.length})</button><button class="btn" id="open-practice">Practicar con el plano</button></div>
     <p>Cada tema tiene su método. Estudia un subtema, marca que lo terminaste y la herramienta te lo devuelve para repasar a los ${DIAS.join(', ')} días (repaso espaciado).</p>
     <div id="today-list" tabindex="-1" hidden>${pend.length?`<ul>${pend.map(([a,b])=>`<li><a href="#" class="go" data-t="${a}" data-s="${b}">${esc(TEMAS[a].h)} · ${esc(TEMAS[a].s[b].h)}</a></li>`).join('')}</ul>`:'<p class="mut">Hoy no tienes repasos pendientes.</p>'}</div></div>`+
     Object.entries(METODO).map(([k,m])=>{const ts=TEMAS.map((T,i)=>[T,i]).filter(([T])=>tipo(T.h)===k);if(!ts.length)return'';
      return`<div class="box"><h3 style="margin:0 0 4px">${m.n}</h3><p class="mut">${m.d}</p>`+ts.map(([T,i])=>{const n=T.s.filter(S=>E.done[keyS(T.h,S.h)]).length;
       return`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:6px 0"><a href="#" class="go" data-t="${i}" data-s="0">${esc(T.h)}</a><span class="mut">${n}/${T.s.length} subtemas</span></div>`}).join('')+'</div>'}).join('');
    $('#begin').onclick=()=>{ti=0;si=0;paso=0;tema()};
    $('#review-today').onclick=()=>{const list=$('#today-list');list.hidden=!list.hidden;if(!list.hidden)list.focus()};
    $('#open-practice').onclick=()=>openView('Plano');
    document.querySelectorAll('.go').forEach(a=>a.onclick=e=>{e.preventDefault();ti=+a.dataset.t;si=+a.dataset.s;paso=0;tema()})};
  const tema=()=>{const T=TEMAS[ti],S=T.s[si],k=tipo(T.h),M=METODO[k],dn=E.done[keyS(T.h,S.h)];
    app.innerHTML=`<div class="box"><a href="#" id="vol">← Temas</a> <span class="mut">· Método: ${M.n}</span>
      <h2 style="margin:6px 0">${esc(T.h)}</h2>
      <select id="sub">${T.s.map((x,j)=>`<option value="${j}" ${j==si?'selected':''}>${E.done[keyS(T.h,x.h)]?'✓ ':''}${esc(x.h)}</option>`).join('')}</select>
      <nav style="padding:10px 0 0;border:0">${M.pasos.map((p,j)=>`<button class="${j==paso?'on':''}" data-p="${j}">${j+1}. ${p}</button>`).join('')}</nav></div>
      <div class="box" id="zona"></div>
      <div class="row"><button class="btn" id="ant">← Paso anterior</button><button class="btn p" id="sig">${paso<M.pasos.length-1?'Siguiente paso →':'Terminé este subtema ✓'}</button>
      ${dn?`<span class="mut">Estudiado · próximo repaso en ${Math.max(0,dn.next-hoy())} día(s)</span>`:''}</div>`;
    $('#vol').onclick=e=>{e.preventDefault();inicio()};
    $('#sub').onchange=e=>{si=+e.target.value;paso=0;tema()};
    app.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{paso=+b.dataset.p;tema()});
    $('#ant').onclick=()=>{if(paso>0){paso--;tema()}};
    $('#sig').onclick=()=>{if(paso<M.pasos.length-1){paso++;tema()}else{const d=E.done[keyS(T.h,S.h)]||{n:-1};d.n=Math.min(DIAS.length-1,d.n+1);d.next=hoy()+DIAS[d.n];E.done[keyS(T.h,S.h)]=d;esave();
      if(si<T.s.length-1){si++;paso=0;tema()}else inicio()}};
    paint(M.pasos[paso],T,S)};
  const paint=(p,T,S)=>{const z=$('#zona');
    if(p==='Leer'){const G=GUIAS[T.h]||{},first=S===T.s[0];
      const guia=G.e?(first?`<div class="guia"><div class="gtag">🎯 Objetivo</div><p>${esc(G.o)}</p><div class="gtag">📖 Explicación sencilla</div><p>${sig(G.e)}</p><div class="gtag">💡 Para imaginarlo</div><p><i>${esc(G.a)}</i></p><div class="gtag">✅ Ideas clave</div><ul>${G.k.map(k=>`<li>${sig(k)}</li>`).join('')}</ul></div>`:`<div class="guia mini"><b>🎯 En este tema:</b> ${esc(G.o)}</div>`):'';
      const bl=S.b,R=shuf(recuerdos(S)),N=3;let shown=Math.min(N,bl.length),q=0;const f=foco;foco=null;if(typeof f==='number')shown=Math.max(shown,Math.min(bl.length,f+1));
      const dr=()=>{let h=`<h3 style="margin-top:0">${esc(S.h==='Introducción'?T.h:S.h)}</h3>`+guia+`<div class="bar"><i style="width:${shown/bl.length*100}%"></i></div><p class="mut">Leído ${shown} de ${bl.length} bloques</p>`+bl.slice(0,shown).map((b,i)=>`<div data-b="${i}">${bloqueHTML(b)}</div>`).join('');
        if(shown<bl.length){const RR=recuerdos({b:bl.slice(Math.max(0,shown-N),shown)});const c=RR.length?RR[Math.floor(Math.random()*RR.length)]:null;
          h+=c?`<div class="check"><div class="gtag">🧠 Antes de seguir, ¿lo recuerdas?</div><p><b>${esc(c.q)}</b></p><button class="btn" id="cv">Ver respuesta</button><p id="ca" style="display:none">${sig(c.a)}</p></div>`:'';
          h+=`<p><button class="btn p" id="mas">Continuar leyendo ↓</button></p>`}
        else h+=`<div class="check"><div class="gtag">🤔 Para pensar</div><p>${esc(G.r||'Resume en voz alta las 2 o 3 ideas principales de este subtema.')}</p>${PISTAS[T.h]?`<button class="btn" id="pv">Ver respuesta orientativa</button><p id="pa" style="display:none"><i>${esc(PISTAS[T.h])}</i></p>`:''}<p class="mut">Cuando lo tengas claro, pasa al siguiente paso.</p></div>`;
        z.innerHTML=h;z.querySelectorAll('p,li,td').forEach(e=>{if(!e.querySelector('abbr'))e.innerHTML=sig(e.innerHTML,true)});
        if($('#cv'))$('#cv').onclick=()=>{$('#ca').style.display='block';$('#cv').remove()};
        if($('#pv'))$('#pv').onclick=()=>{$('#pa').style.display='block';$('#pv').remove()};
        if($('#mas'))$('#mas').onclick=()=>{shown=Math.min(bl.length,shown+N);q++;dr()}};
      dr();
      if(f!=null){const el=typeof f==='number'?z.querySelector(`[data-b="${f}"]`):z.querySelector('.guia');if(el){el.classList.add('foco');setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),50);setTimeout(()=>el.classList.remove('foco'),2600)}}
      return}
    if(p==='Recordar'){const R=shuf(recuerdos(S));if(!R.length){z.innerHTML='<p>Escribe sin mirar las ideas principales de este subtema y luego compáralas con el texto.</p><textarea id="t" rows="6" style="width:100%"></textarea><p><button class="btn" id="v">Ver el texto</button></p><div id="o"></div>';$('#v').onclick=()=>$('#o').innerHTML=S.b.map(bloqueHTML).join('');return}
      let i=0;const dr=()=>{if(i>=R.length){z.innerHTML='<p>Terminaste el recuerdo activo de este subtema.</p>';return}
        z.innerHTML=`<p class="mut">Recuerdo activo ${i+1} de ${R.length}. Responde en tu cabeza (o escribe) antes de ver la respuesta.</p><h3>${esc(R[i].q)}</h3><textarea rows="3" style="width:100%" placeholder="Tu respuesta…"></textarea><p><button class="btn p" id="v">Ver respuesta</button></p><div id="o"></div>`;
        $('#v').onclick=()=>{$('#o').innerHTML=`<div class="box flash back" style="min-height:0;justify-content:flex-start;text-align:left">${esc(R[i].a)}</div><button class="btn bad" id="n">No la sabía</button> <button class="btn ok" id="s">La sabía</button>`;
          $('#n').onclick=()=>{R.push(R[i]);i++;dr()};$('#s').onclick=()=>{i++;dr()}}};dr();return}
    if(p==='Completar'){const H=huecos(S);if(!H.length){z.innerHTML='<p class="mut">Este subtema no tiene frases para completar. Pasa al siguiente paso.</p>';return}
      z.innerHTML='<p class="mut">Escribe la palabra o el valor que falta y pulsa Enter.</p>'+H.map((h,j)=>`<p>${esc(h.f).replace(esc(h.w),`<input data-j="${j}" size="${Math.max(4,h.w.length)}" style="padding:2px 4px">`)}</p><p class="mut" id="r${j}"></p>`).join('');
      z.querySelectorAll('input').forEach(inp=>inp.onkeydown=e=>{if(e.key!=='Enter')return;const h=H[inp.dataset.j],ok=norm(inp.value)===norm(h.w);inp.style.borderColor=ok?'var(--ok)':'var(--bad)';$('#r'+inp.dataset.j).textContent=ok?'Correcto':'Respuesta: '+h.w});return}
    if(p==='Explicar'){const k=keyS(T.h,S.h);z.innerHTML=`<h3 style="margin-top:0">Explícalo con tus palabras (técnica Feynman)</h3><p class="mut">Escribe cómo le explicarías «${esc(S.h==="Introducción"?T.h:S.h)}» a alguien que empieza: qué es, para qué sirve y por qué es así. Donde te trabes, ahí está lo que debes releer.</p>
      <textarea id="t" rows="8" style="width:100%">${esc(E.notas[k]||'')}</textarea><p><button class="btn p" id="g">Guardar mi explicación</button> <button class="btn" id="v">Comparar con el texto</button> <span class="mut" id="ok"></span></p><div id="o"></div>`;
      $('#g').onclick=()=>{E.notas[k]=$('#t').value;esave();$('#ok').textContent='Guardada'};$('#v').onclick=()=>$('#o').innerHTML=S.b.map(bloqueHTML).join('');return}
    if(p==='Ordenar'){const G=listas(S);if(!G.length){z.innerHTML='<p class="mut">Este subtema no tiene una secuencia para ordenar. Pasa al siguiente paso.</p>';return}
      const g=G[0];let rest=shuf(g.map((x,j)=>j)),sel=[];
      const dr=()=>{z.innerHTML=`<p class="mut">Toca los pasos en el orden correcto (${sel.length}/${g.length}).</p>`+sel.map((j,n)=>`<p style="color:${j===n?'var(--ok)':'var(--bad)'}">${n+1}. ${esc(g[j])}</p>`).join('')+rest.map(j=>`<button class="opt" data-j="${j}">${esc(g[j])}</button>`).join('')+(rest.length?'':`<p><b>${sel.every((j,n)=>j===n)?'¡Orden correcto!':'Revisa los pasos en rojo; abajo está el orden correcto.'}</b></p>`+g.map((x,n)=>`<p>${n+1}. ${esc(x)}</p>`).join('')+'<button class="btn" id="re">Otra vez</button>');
        z.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;sel.push(j);rest=rest.filter(x=>x!==j);dr()});if($('#re'))$('#re').onclick=()=>{rest=shuf(g.map((x,j)=>j));sel=[];dr()}};dr();return}
    if(p==='Casos'){const R=recuerdos(S);if(R.length<2){paint('Recordar',T,S);return}
      const c=shuf(R)[0],ops=shuf([c,...shuf(R.filter(x=>x!==c)).slice(0,3)]);
      z.innerHTML=`<p class="mut">Caso: lee la descripción y elige de qué se trata.</p><div class="box flash back" style="min-height:0;text-align:left">${esc(c.a)}</div>`+ops.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o.q)}</button>`).join('')+'<p><button class="btn" id="otro">Otro caso</button></p>';
      z.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{z.querySelectorAll('.opt').forEach(x=>{if(ops[x.dataset.j]===c)x.classList.add('ok')});if(ops[b.dataset.j]!==c)b.classList.add('bad')});$('#otro').onclick=()=>paint('Casos',T,S);return}
    if(p==='Ejemplo resuelto'){z.innerHTML=`<h3 style="margin-top:0">Ejemplo resuelto</h3><p>Así se lee una marcación completa, pieza por pieza:</p>
      <p><span class="piece">=T1</span>función: transformador 1 · <span class="piece">+MK1</span>ubicación: gabinete de control · <span class="piece">-BU1</span>producto: B sensor, U varias magnitudes, n.º 1 (el Buchholz) · <span class="piece">:14</span>borna 14 del relé (contacto NA)</p>
      <p><span class="piece">63BA</span>63 = presión o gas (IEEE C37.2) + B = Buchholz + A = alarma</p>
      <p><span class="piece">-XD1:16</span>X = objeto de interconexión (regleta de bornas), n.º 1, borna 16 (la subclase XD la fija la biblioteca del proyecto)</p>
      <p class="mut">Lectura en voz alta: «El contacto NA 13–14 del Buchholz del transformador 1, en su gabinete, da la alarma 63BA y llega a la borna 16 de la regleta XD1».</p>
      <p>Ahora busca en el texto de este subtema (paso 1) otra marcación y descompónla igual en el siguiente paso.</p>`;return}
    if(p==='Practicar'){
      z.innerHTML='<p class="mut">Sigue una señal en el plano y completa los seis retos antes de pasar al siguiente paso.</p><div id="practice"></div>';
      mountPractice($('#practice'));return
    }
  };
  if(t0!=null&&TEMAS[t0]){ti=t0;si=s0||0;paso=0;foco=b0==null?null:b0;tema();if(foco==null)window.scrollTo(0,0)}else inicio();
}
