// Pestaña "Memorizar": juegos para aprender de memoria los accesorios del
// transformador, su número IEEE C37.2, su clase IEC 81346 y sus códigos en planos.
const MKEY='memoTrafo_v1';

// Familias de números IEEE C37.2: el "porqué" de cada número
const FAMILIAS={
 '26':['Dispositivo térmico de aparato','Mide la temperatura de un equipo; en el trafo, la del aceite.'],
 '49':['Relé térmico de máquina o transformador','Protege contra el calentamiento por carga; en el trafo, el devanado.'],
 '63':['Interruptor de presión (o de gas)','Todo lo que reacciona a gas, presión o empuje del aceite: Buchholz, presión súbita, alivio de presión y relé RS del OLTC.'],
 '71':['Interruptor de nivel de líquido','Vigila el nivel del aceite.'],
 '80':['Interruptor de flujo','Vigila que circule aceite o agua en la refrigeración forzada.'],
 '84':['Mecanismo de operación','El motor y el accionamiento que mueven el cambiador de tomas.'],
 '86':['Relé de bloqueo','Dispara y no deja volver a cerrar hasta que alguien lo repone.'],
 '87':['Relé diferencial','Compara lo que entra con lo que sale; si no coincide, hay falla interna.'],
 '88':['Motor o contactor auxiliar','Arranca motores auxiliares: ventiladores y bombas.'],
 '90':['Dispositivo de regulación','Mantiene una magnitud en su valor; aquí, la tensión con el OLTC.'],
 '94':['Relé de disparo','Repite y multiplica las órdenes de disparo, sin quedar bloqueado.']
};
// Letras IEC 81346: primera letra = qué hace el objeto, segunda = qué magnitud
const LETRAS_IEC={B:'Sensor (capta una magnitud)',K:'Procesa señales (relés, IED)',M:'Mueve (motores, accionamientos)',Q:'Conmuta potencia (contactores, interruptores)',F:'Protege'};
const MAGNITUD={T:'temperatura',P:'presión',L:'nivel',F:'flujo (caudal)',U:'varias magnitudes',A:'motor',G:'posición'};

// Códigos que se ven en los planos y cómo se descomponen
const CODIGOS=[
 ['26Q',0,[['26','dispositivo térmico'],['Q','aceite (oil)']]],
 ['49W',1,[['49','térmico de transformador'],['W','devanado (winding)']]],
 ['49HV',1,[['49','térmico de transformador'],['HV','devanado de alta tensión']]],
 ['63BA',2,[['63','presión o gas'],['B','Buchholz'],['A','alarma']]],
 ['63BT',2,[['63','presión o gas'],['B','Buchholz'],['T','disparo (trip)']]],
 ['63SP',3,[['63','presión'],['SP','presión súbita (sudden pressure)']]],
 ['63SPX',3,[['63SP','presión súbita'],['X','relé auxiliar']]],
 ['63PR',4,[['63','presión'],['PR','alivio de presión (pressure relief)']]],
 ['63LTC',5,[['63','presión o flujo'],['LTC','cambiador bajo carga (load tap changer)']]],
 ['71QL',6,[['71','nivel'],['Q','aceite'],['L','bajo (low)']]],
 ['71QH',6,[['71','nivel'],['Q','aceite'],['H','alto (high)']]],
 ['80Q',7,[['80','flujo'],['Q','aceite']]],
 ['80W',7,[['80','flujo'],['W','agua (water)']]],
 ['84LTC',8,[['84','mecanismo de operación'],['LTC','cambiador bajo carga']]],
 ['86T',9,[['86','bloqueo'],['T','transformador']]],
 ['87T',10,[['87','diferencial'],['T','transformador']]],
 ['87N',11,[['87','diferencial'],['N','neutro (falla a tierra restringida)']]],
 ['88F',12,[['88','motor auxiliar'],['F','ventilador (fan)']]],
 ['88P',12,[['88','motor auxiliar'],['P','bomba (pump)']]],
 ['90V',13,[['90','regulación'],['V','tensión (voltage)']]],
 ['94T',14,[['94','disparo'],['T','transformador']]]
];
const CORTO=['Termómetro de aceite (OTI)','Imagen térmica de devanado (WTI)','Relé Buchholz','Relé de presión súbita','Válvula de alivio de presión','Relé RS del OLTC','Indicador de nivel (MOG)','Indicador de flujo','Mecanismo del OLTC (MDU)','Relé de bloqueo','Diferencial del trafo','Falla a tierra restringida (REF)','Motores de ventiladores y bombas','Regulador de tensión (AVR)','Relé de disparo rápido'];

const ACC=DECKS['Accesorio ↔ número'].map(([nombre,t],i)=>{
 const f={};t.split(' · ').forEach(p=>{const m=p.match(/^(Número|en planos:|clase IEC|contactos:|destino:)\s*(.*)$/);if(m)f[m[1]]=m[2]});
 return {i,nombre,corto:CORTO[i]||nombre,num:f['Número'],planos:f['en planos:'],iec:f['clase IEC'],contactos:f['contactos:'],destino:f['destino:']};
});

// Accesorios complementarios (capítulo «Accesorios complementarios y lista de verificación»).
// iec/cod: clase IEC 81346 y un código de ejemplo; '' cuando el accesorio no lleva designación eléctrica.
const COMP=[
 {corto:'Sonda PT100 o de fibra óptica',para:'Medir la temperatura con salida analógica',iec:'BT',cod:'-BT3',que:'Sensor de temperatura del aceite o del devanado que entrega 4–20 mA o la propia resistencia, además de los termómetros de esfera.',donde:'Lista de entradas analógicas; monitoreo o SCADA.'},
 {corto:'Transmisor de posición de tomas',para:'Informar en qué toma está el OLTC',iec:'BG',cod:'-BG1',que:'Lo lleva el mando a motor. Envía la posición por contactos codificados, cadena de resistencias o 4–20 mA.',donde:'Regulador de tensión (90) y sistema de supervisión.'},
 {corto:'Mando a motor del OLTC (MD)',para:'Mover el cambiador una toma por orden',iec:'MA',cod:'-MA1 (función 84LTC)',que:'Motor con eje y reenvío angular, contactores de subir y bajar, guardamotor, finales de carrera, selector local/remoto, contador de operaciones, manivela que bloquea el motor y calefacción.',donde:'Recibe órdenes del regulador 90 o de SCADA; envía posición, cambio en curso y fallas.'},
 {corto:'Nivel del conservador del OLTC',para:'Vigilar el aceite del compartimento del OLTC',iec:'BL',cod:'-BL2',que:'El OLTC puede tener su propio conservador, nivel, respirador y alivio de presión, separados de los del tanque principal.',donde:'Anunciador (alarma por nivel).'},
 {corto:'Calefacción anticondensación',para:'Evitar la humedad dentro del gabinete',iec:'EB',cod:'-EB1',que:'Resistencia controlada por un termostato dentro del gabinete de control.',donde:'Esquema de servicios auxiliares.'},
 {corto:'Iluminación del gabinete',para:'Dar luz para trabajar en el gabinete',iec:'EA',cod:'-EA1',que:'Lámpara del gabinete, a menudo con interruptor de puerta, junto al tomacorriente de servicio.',donde:'Esquema de servicios auxiliares.'},
 {corto:'Interruptores de circuitos auxiliares',para:'Proteger los circuitos auxiliares',iec:'FC',cod:'-FC1',que:'Magnetotérmicos o fusibles de la calefacción, la iluminación, los motores y el control.',donde:'Esquema de servicios auxiliares.'},
 {corto:'Relé de ruptura de membrana',para:'Avisar si se rompe la bolsa del conservador',iec:'',cod:'',que:'En conservadores con bolsa o membrana que separa el aceite del aire. Tiene contacto de alarma.',donde:'Anunciador (alarma).'},
 {corto:'Válvula de cierre automático',para:'Cerrar el paso entre tanque y conservador',iec:'',cod:'',que:'Va en la tubería del conservador y se cierra sola si el aceite fluye de golpe, para que el conservador no se vacíe sobre una falla.',donde:'Plano de disposición general.'},
 {corto:'Colector de gases del Buchholz',para:'Tomar muestras del gas desde el suelo',iec:'',cod:'',que:'Tubo y válvula que bajan desde el relé Buchholz hasta una altura cómoda.',donde:'Plano de disposición general; muestra para análisis de gases.'},
 {corto:'Bornas de tierra de núcleo y tanque',para:'Aterrizar y medir el aislamiento del núcleo',iec:'',cod:'',que:'Bornas o pasatapas accesibles del tanque, el núcleo y el bastidor.',donde:'Plano de disposición general; pruebas de aislamiento.'},
 {corto:'Monitor DGA y de humedad',para:'Vigilar gases y humedad del aceite en línea',iec:'',cod:'',que:'Monitoreo en línea; también hay monitores de pasatapas, sensores de hidrógeno, de descargas parciales (UHF) y de vibración, reunidos en un IED.',donde:'Lista de señales; comunicación IEC 61850 o Modbus.'},
 {corto:'Pasatapas de neutro',para:'Sacar el neutro del devanado en estrella',iec:'',cod:'',que:'Además de las fases puede haber pasatapas de neutro y de terciario. Un TC de neutro alimenta la falla a tierra restringida.',donde:'Unifilar; protección 87N o 64.'},
 {corto:'Resistencia o reactancia de neutro',para:'Limitar la corriente de falla a tierra',iec:'',cod:'',que:'El neutro va a tierra directo, por resistencia o por reactancia. Se instala fuera del transformador.',donde:'Unifilar.'},
 {corto:'Aguja de máxima del termómetro',para:'Guardar la temperatura más alta alcanzada',iec:'',cod:'',que:'Aguja de arrastre de los termómetros de esfera; se reinicia a mano.',donde:'En el propio indicador.'},
 {corto:'Válvulas de los radiadores',para:'Desmontar un radiador sin vaciar el tanque',iec:'',cod:'',que:'Válvulas de cierre arriba y abajo de cada radiador, con tapones de purga de aire y de drenaje.',donde:'Plano de disposición general.'},
 {corto:'Tubo de descarga dirigida del PRD',para:'Llevar el aceite expulsado lejos de las personas',iec:'',cod:'',que:'Conduce el aceite del dispositivo de alivio de presión hacia el suelo o el foso. El PRD además tiene un indicador mecánico visible tras actuar.',donde:'Plano de disposición general.'},
 {corto:'Termopozos',para:'Alojar las sondas de temperatura',iec:'',cod:'',que:'Vainas en la tapa del tanque donde se meten los bulbos o sondas.',donde:'Plano de disposición general.'},
 {corto:'Manómetro',para:'Medir la presión en trafos sellados',iec:'',cod:'',que:'Se usa en transformadores sellados o con colchón de nitrógeno.',donde:'Plano de disposición general.'},
 {corto:'Placas de características y de conexiones',para:'Identificar el trafo y su esquema',iec:'',cod:'',que:'Datos nominales, grupo vectorial, tomas y esquema de conexiones.',donde:'Plano de disposición general.'}
].map((c,i)=>({...c,i}));

// Temas de marcación: k = lo que hay que memorizar (código), v = su significado corto, d = detalle opcional
const TEMAS_MARCA=[
 {id:'letras',t:'Letras IEC 81346 (primera letra)',intro:'La primera letra dice QUÉ HACE el objeto, no qué es.',items:[
  ['B','Sensor: capta una magnitud','TC, TT, termómetros, Buchholz, niveles'],['C','Almacena','Condensadores, baterías, tanques'],['E','Emite luz o calor','Iluminación, calefacción'],['F','Protege','Fusibles, magnetotérmicos, descargadores'],['G','Genera un flujo','Generadores, fuentes'],['H','Procesa materia','Equipos de proceso'],['K','Procesa información','Relés, temporizadores, IED, PLC'],['M','Acciona: da movimiento','Motores, accionamientos'],['N','Envuelve','Envolventes, cubiertas'],['P','Presenta información','Pilotos, medidores, indicadores'],['Q','Controla un flujo o acceso','Interruptores, contactores, seccionadores'],['R','Limita','Resistencias, diodos de bloqueo'],['S','Interacción humana','Pulsadores, selectores'],['T','Transforma','Transformadores, convertidores'],['U','Sujeta','Soportes, bastidores, aisladores'],['W','Guía o conduce','Cables, barras'],['X','Interfaz: interconecta','Regletas de bornes, conectores']]},
 {id:'subclases',t:'Subclases IEC habituales',intro:'Segunda letra: precisa la magnitud o el tipo dentro de la clase.',items:[
  ['BA','Sensor de tensión (TT)'],['BC','Sensor de corriente (TC)'],['BT','Sensor de temperatura'],['BL','Sensor de nivel'],['BP','Sensor de presión'],['BF','Sensor de flujo'],['BG','Sensor de posición'],['BU','Sensor multimagnitud (Buchholz)'],['CC','Batería'],['EA','Iluminación'],['EB','Calefacción'],['FA','Descargador (pararrayos)'],['FC','Fusible o magnetotérmico'],['KF','Relé, IED o temporizador'],['MA','Motor eléctrico'],['PF','Piloto o indicador'],['QA','Interruptor o contactor de potencia'],['QB','Seccionador'],['SF','Pulsador o selector'],['TA','Transformador de potencia o de control'],['WD','Cable de potencia'],['WG','Cable de señal'],['XD','Regleta de bornes']]},
 {id:'prefijos',t:'Prefijos IEC',intro:'El signo delante del código dice qué aspecto se está nombrando.',items:[
  ['=','Función: ¿a qué sistema pertenece?','=T1 transformador 1'],['+','Ubicación: ¿dónde está?','+MK1 gabinete de control'],['-','Producto: ¿qué objeto es?','-QA1, -KF3, -BT2'],[':','Borne: ¿qué terminal?','-KF3:A1, -XD1:15'],['/','Marcación cruzada: «hacia» la borna remota','-X5:21/-PM8:W1']]},
 {id:'sufijos',t:'Sufijos IEEE',intro:'Letras después del número IEEE que precisan la función.',items:[
  ['A','Alarma'],['B','Bloqueo'],['BF','Falla de interruptor'],['BU','Respaldo'],['C','Cierre'],['O','Apertura'],['CC','Bobina de cierre'],['TC','Bobina de disparo'],['GP','Presión de gas'],['H','Alto o caliente'],['L','Bajo o local'],['HR','Reposición manual'],['M','Motor de accionamiento'],['X','Relé auxiliar'],['T','Transformador o disparo (según contexto)']]},
 {id:'bornas',t:'Bornas y contactos',intro:'La última cifra dice la función del contacto; la primera, su número de orden.',items:[
  ['A1-A2','Bobina de contactor o relé'],['1-2','Contacto NC (abre al actuar)','11-12, 21-22'],['3-4','Contacto NA (cierra al actuar)','13-14, 43-44'],['1-2-4','Conmutado: común 1, NC 2, NA 4','11-12-14'],['5-6','NC con función especial (temporizado)','55-56, 15-16'],['7-8','NA con función especial (temporizado)','67-68, 17-18'],['5-6-8','Conmutado con función especial','15-16-18'],['95-96','Relé de sobrecarga: NC de disparo'],['97-98','Relé de sobrecarga: NA de señal'],['L1-T1','Contactos principales de potencia','1-2, 3-4, 5-6']]},
 {id:'antiguos',t:'Códigos antiguos → IEC',intro:'Lo que verás en planos viejos y su equivalente IEC 81346 actual. Escribe el código nuevo.',items:[
  ['BC','Antes TA: TC de medida'],['BA','Antes TV: TT de medida'],['CC','Antes GB: batería'],['QA','Antes KM (contactor) o QF (interruptor)'],['QB','Antes QS: seccionador'],['KF','Antes KA, KT: relé auxiliar, temporizador'],['PF','Antes H, HL: piloto'],['SF','Antes SB, SA: pulsador, selector'],['FC','Antes FU: fusible'],['XD','Antes XT: regleta de bornes']]}
].map(T=>({...T,items:T.items.map(([k,v,d],i)=>({i,k,v,d:d||''}))}));

function MEMORIZAR(g0,k0){
 if(!document.getElementById('memo-css')){const s=document.createElement('style');s.id='memo-css';s.textContent=`
 .mm-modes{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
 .mm-modes .btn.on,#mm .btn.on{background:var(--acc);border-color:var(--acc);color:#fff}
 .mm-num{font-size:44px;font-weight:800;color:var(--acc);line-height:1}
 .mm-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
 .mm-chip{display:inline-flex;flex-direction:column;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:#fff;min-width:44px}
 .mm-chip b{font-size:18px;color:var(--ink)}.mm-chip small{color:var(--mut);font-size:11px;text-align:center;max-width:120px}
 .mm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
 .mm-tile{min-height:86px;border:2px solid var(--line);border-radius:12px;background:#fff;font:600 13px inherit;font-family:inherit;color:var(--ink);padding:8px;cursor:pointer;transition:.15s}
 .mm-tile.sel{border-color:var(--acc);background:var(--soft)}.mm-tile.ok{border-color:var(--ok);background:#ecfdf3;color:#067647;cursor:default}
 .mm-tile.bad{border-color:var(--bad);animation:mmx .3s}
 @keyframes mmx{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
 .mm-bar{height:8px;border-radius:99px;background:var(--line);overflow:hidden}.mm-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ok),#4ade80)}
 .mm-row{display:grid;grid-template-columns:1fr 90px;gap:10px;align-items:center;margin:6px 0;font-size:14px}
 .mm-big{font-size:22px;font-weight:700;margin:6px 0 12px}
 .mm-in{font:600 18px inherit;font-family:inherit;padding:10px 12px;border:2px solid var(--line);border-radius:10px;width:160px;text-transform:uppercase}
 .mm-in:focus{outline:none;border-color:var(--acc)}
 .mm-fb{margin-top:12px;padding:12px;border-radius:10px}.mm-fb.ok{background:#ecfdf3}.mm-fb.bad{background:#fef3f2}
 .mm-timer{font-size:28px;font-weight:800}`;document.head.append(s)}

 let M=studyStorage.read(MKEY,{cajas:{},records:{}});
 const save=()=>studyStorage.write(MKEY,M);
 const caja=k=>M.cajas[k]||0;
 const marcar=(k,bien)=>{M.cajas[k]=bien?Math.min(4,caja(k)+1):0;save()};
 const dominio=a=>(caja('n'+a.i)+caja('c'+a.i)+caja('p'+a.i))/12;
 const normal=t=>String(t).toUpperCase().replace(/\s|-/g,'');
 const pick=(arr,n)=>shuf(arr).slice(0,n);
 const MODOS=['Aprender','Parejas','Escribir','Descifra el código','Contrarreloj','Mi dominio'];
 let modo='Aprender',grupo=g0||'prot',k0f=typeof k0==='number'?k0:null;
 const kIni=n=>{const v=k0f;k0f=null;return v!=null&&v<n?v:0};

 function pintar(){
  const temaSel=TEMAS_MARCA.find(T=>T.id==grupo);
  app.innerHTML=`<div class="box"><h2 style="margin-top:0">Memorizar</h2>
   <label style="display:block;font-weight:600;margin-bottom:6px" for="mm-tema">Tema</label>
   <select id="mm-tema" style="font:600 15px inherit;font-family:inherit;padding:10px 12px;border:2px solid var(--line);border-radius:10px;max-width:100%;margin-bottom:12px">
    <optgroup label="★ Principal: accesorios"><option value="prot">Accesorios de protección y medición (${ACC.length})</option><option value="comp">Accesorios complementarios (${COMP.length})</option></optgroup>
    <optgroup label="Marcación">${TEMAS_MARCA.map(T=>`<option value="${T.id}">${esc(T.t)} (${T.items.length})</option>`).join('')}</optgroup>
   </select>
   <p style="color:var(--mut);margin-top:0">${grupo=='prot'?'Aprende de memoria el número IEEE, la clase IEC y los códigos de plano de cada accesorio.':grupo=='comp'?'Aprende para qué sirve cada accesorio complementario y, si la tiene, su clase IEC.':esc(temaSel.intro)} Empieza por <b>Aprender</b>, juega en <b>Parejas</b> y fija con <b>Escribir</b>.</p>
   <div class="mm-modes">${MODOS.map(m=>`<button class="btn ${m==modo?'on':''}" data-m="${m}">${m}</button>`).join('')}</div>
   <div id="mm"></div></div>`;
  $('#mm-tema').value=grupo;
  $('#mm-tema').onchange=e=>{grupo=e.target.value;pintar()};
  app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{modo=b.dataset.m;pintar()});
  document.onkeydown=null;
  if(temaSel)return ({'Aprender':tAprender,'Parejas':tParejas,'Escribir':tEscribir,'Descifra el código':tDescifra,'Contrarreloj':tContrarreloj,'Mi dominio':tDominio})[modo]($('#mm'),temaSel);
  if(grupo=='comp')return ({'Aprender':cAprender,'Parejas':cParejas,'Escribir':cEscribir,'Descifra el código':cDescifra,'Contrarreloj':cContrarreloj,'Mi dominio':cDominio})[modo]($('#mm'));
  ({'Aprender':aprender,'Parejas':parejas,'Escribir':escribir,'Descifra el código':descifra,'Contrarreloj':contrarreloj,'Mi dominio':dominioVista})[modo]($('#mm'));
 }

 // 1. Aprender: ficha por accesorio con el porqué del número y de la letra IEC
 function aprender(el){
  let k=kIni(ACC.length);
  const ficha=()=>{const a=ACC[k],fam=FAMILIAS[a.num.replace(/\D.*$/,'')]||['',''];
   const l1=a.iec[0],l2=a.iec[1];
   const codigos=CODIGOS.filter(c=>c[1]==a.i);
   el.innerHTML=`<div style="display:flex;justify-content:space-between;color:var(--mut);font-size:13px"><span>Accesorio ${k+1} de ${ACC.length}</span><span>Dominio ${Math.round(dominio(a)*100)} %</span></div>
    <div class="mm-big">${esc(a.nombre)}</div>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
     <div><div style="font-size:12px;color:var(--mut)">IEEE C37.2</div><div class="mm-num">${esc(a.num)}</div></div>
     <div><div style="font-size:12px;color:var(--mut)">Clase IEC 81346</div><div class="mm-num" style="color:var(--ink)">${esc(a.iec.split(' ')[0])}</div></div>
    </div>
    <p><b>¿Por qué ${esc(a.num.replace(/\D.*$/,''))}?</b> Es la familia «${esc(fam[0])}». ${esc(fam[1])}</p>
    <p><b>¿Por qué ${esc(a.iec.split(' ')[0])}?</b> ${l1&&LETRAS_IEC[l1]?`<b>${l1}</b> = ${esc(LETRAS_IEC[l1])}`:''}${l1=='B'&&MAGNITUD[l2]?`; <b>${l2}</b> = ${esc(MAGNITUD[l2])}`:''}.${a.iec.includes('(')||a.iec.includes('/')?' <span style="color:var(--mut)">('+esc(a.iec)+')</span>':''}</p>
    ${codigos.length?`<p style="margin-bottom:4px"><b>Cómo se lee en el plano:</b></p>${codigos.map(c=>`<div style="margin-bottom:6px"><b style="font-size:16px">${c[0]}</b><div class="mm-chips">${c[2].map(([p,s])=>`<span class="mm-chip"><b>${p}</b><small>${esc(s)}</small></span>`).join('')}</div></div>`).join('')}`:''}
    <p style="font-size:14px"><b>Otras marcas:</b> ${esc(a.planos)}<br><b>Contactos:</b> ${esc(a.contactos)}<br><b>Destino de la señal:</b> ${esc(a.destino)}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="ant">← Anterior</button><button class="btn p" id="sig">Siguiente →</button></div>`;
   $('#ant').onclick=()=>{k=(k+ACC.length-1)%ACC.length;ficha()};$('#sig').onclick=()=>{k=(k+1)%ACC.length;ficha()};
   document.onkeydown=e=>{if(e.key=='ArrowRight')$('#sig').click();if(e.key=='ArrowLeft')$('#ant').click()};
  };ficha();
 }

 // 2. Parejas: unir accesorio con su número, su clase IEC o un código de plano
 function parejas(el){
  const tipos={'Número IEEE':a=>a.num,'Clase IEC':a=>a.iec.split(' ')[0],'Código de plano':a=>(CODIGOS.find(c=>c[1]==a.i)||[a.planos.split(',')[0]])[0]};
  let tipo=Object.keys(tipos)[0];
  const jugar=()=>{
   const usados=new Set(),ronda=[];
   for(const a of shuf(ACC)){const v=tipos[tipo](a);if(!usados.has(v)){usados.add(v);ronda.push(a)}if(ronda.length==6)break}
   const fichas=shuf([...ronda.map(a=>({a,t:a.corto})),...ronda.map(a=>({a,t:tipos[tipo](a)}))]);
   let sel=null,hechos=0,errores=0;const t0=Date.now();
   el.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">Unir con: ${Object.keys(tipos).map(t=>`<button class="btn ${t==tipo?'on':''}" data-t="${t}">${t}</button>`).join('')}</div>
    <p style="color:var(--mut);margin:0 0 10px">Toca un accesorio y luego su pareja.</p>
    <div class="mm-grid">${fichas.map((f,i)=>`<button class="mm-tile" data-i="${i}">${esc(f.t)}</button>`).join('')}</div><div id="pfin"></div>`;
   el.querySelectorAll('[data-t]').forEach(b=>{b.classList.toggle('on',b.dataset.t==tipo);b.onclick=()=>{tipo=b.dataset.t;jugar()}});
   el.querySelectorAll('.mm-tile').forEach(b=>b.onclick=()=>{
    const f=fichas[b.dataset.i];if(b.classList.contains('ok'))return;
    if(!sel){sel=b;b.classList.add('sel');return}
    if(sel===b){b.classList.remove('sel');sel=null;return}
    const g=fichas[sel.dataset.i];
    if(g.a===f.a&&g.t!==f.t){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok')});hechos++;
     marcar((tipo=='Número IEEE'?'n':tipo=='Clase IEC'?'c':'p')+f.a.i,true)}
    else{errores++;const s=sel;[s,b].forEach(x=>x.classList.add('bad'));setTimeout(()=>[s,b].forEach(x=>x.classList.remove('bad','sel')),350)}
    sel=null;
    if(hechos==6){const seg=Math.round((Date.now()-t0)/1000),rk='parejas '+tipo,mejor=M.records[rk];
     if(!errores&&(!mejor||seg<mejor)){M.records[rk]=seg;save()}
     $('#pfin').innerHTML=`<div class="mm-fb ok" style="margin-top:14px">¡Completo en ${seg} s con ${errores} error(es)! ${M.records[rk]?'Mejor tiempo sin errores: '+M.records[rk]+' s.':''} <button class="btn p" id="otra">Otra ronda</button></div>`;$('#otra').onclick=jugar}
   });
  };jugar();
 }

 // 3. Escribir: recuerdo activo, se repiten más los que fallas
 function escribir(el){
  const preguntas=()=>ACC.flatMap(a=>[
   {k:'n'+a.i,q:`¿Qué número IEEE tiene: <b>${esc(a.corto)}</b>?`,ok:[a.num],ver:a.num,a},
   {k:'c'+a.i,q:`¿Qué clase IEC 81346 tiene: <b>${esc(a.corto)}</b>?`,ok:a.iec.replace(/\(.*\)/,'').split(/[\/ ]+/).filter(x=>/^[A-Z]{1,2}$/.test(x)),ver:a.iec,a}
  ]).sort((x,y)=>caja(x.k)-caja(y.k)||Math.random()-.5);
  let q=preguntas().slice(0,10),i=0,bien=0;
  const una=()=>{
   if(i>=q.length){el.innerHTML=`<div class="mm-fb ${bien>=8?'ok':'bad'}"><b>${bien} de ${q.length}</b> correctas. ${bien>=8?'¡Muy bien!':'Repite: las que fallaste saldrán primero.'}</div><p><button class="btn p" id="otra">Otra tanda</button></p>`;$('#otra').onclick=()=>{q=preguntas().slice(0,10);i=0;bien=0;una()};return}
   const p=q[i];
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Pregunta ${i+1} de ${q.length} · caja ${caja(p.k)}/4</div>
    <div class="mm-big">${p.q}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><input class="mm-in" id="r" autocomplete="off" autocapitalize="characters" aria-label="Respuesta"><button class="btn p" id="ok">Comprobar</button><button class="btn" id="nose">No sé</button></div><div id="fb"></div>`;
   const r=$('#r');r.focus();
   const fin=correcto=>{marcar(p.k,correcto);if(correcto)bien++;
    const fam=FAMILIAS[p.a.num.replace(/\D.*$/,'')];
    $('#fb').innerHTML=`<div class="mm-fb ${correcto?'ok':'bad'}">${correcto?'✅ ¡Correcto!':'❌ Era <b>'+esc(p.ver)+'</b>.'} ${fam?'<br>Recuerda: '+esc(p.a.num.replace(/\D.*$/,''))+' = '+esc(fam[0].toLowerCase())+'.':''}</div><p><button class="btn p" id="sig">Siguiente (Enter)</button></p>`;
    $('#ok').disabled=$('#nose').disabled=r.disabled=true;$('#sig').onclick=()=>{i++;una()};$('#sig').focus()};
   $('#ok').onclick=()=>{if(!r.value.trim())return;fin(p.ok.some(o=>normal(o)==normal(r.value)))};
   $('#nose').onclick=()=>fin(false);
   r.onkeydown=e=>{if(e.key=='Enter')$('#ok').click()};
  };una();
 }

 // 4. Descifra el código: del código del plano al accesorio, con la explicación
 function descifra(el){
  let ronda=pick(CODIGOS,8),i=0,bien=0;
  const una=()=>{
   if(i>=ronda.length){el.innerHTML=`<div class="mm-fb ${bien>=6?'ok':'bad'}"><b>${bien} de ${ronda.length}</b> códigos descifrados.</div><p><button class="btn p" id="otra">Otra ronda</button></p>`;$('#otra').onclick=()=>{ronda=pick(CODIGOS,8);i=0;bien=0;una()};return}
   const [cod,ai,partes]=ronda[i],a=ACC[ai];
   const ops=shuf([a,...pick(ACC.filter(x=>x!==a),3)]);
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Código ${i+1} de ${ronda.length}</div>
    <p style="margin:6px 0">En un plano ves la marca:</p><div class="mm-num" style="margin-bottom:12px">${cod}</div>
    <p style="margin:0 0 8px">¿Qué accesorio es?</p>
    <div style="display:grid;gap:8px">${ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(o.corto)}</button>`).join('')}</div><div id="fb"></div>`;
   el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{
    const o=ops[b.dataset.j],ok=o===a;if(ok)bien++;marcar('p'+a.i,ok);
    el.querySelectorAll('[data-j]').forEach(x=>{x.disabled=true;if(ops[x.dataset.j]===a)x.classList.add('ok');else if(x===b)x.classList.add('bad')});
    $('#fb').innerHTML=`<div class="mm-fb ${ok?'ok':'bad'}">${ok?'✅':'❌'} <b>${cod}</b> = ${esc(a.corto)}<div class="mm-chips">${partes.map(([p,s])=>`<span class="mm-chip"><b>${p}</b><small>${esc(s)}</small></span>`).join('')}</div></div><p><button class="btn p" id="sig">Siguiente</button></p>`;
    $('#sig').onclick=()=>{i++;una()}});
  };una();
 }

 // 5. Contrarreloj: 60 segundos, preguntas mezcladas
 function contrarreloj(el){
  const gen=()=>{const a=pick(ACC,1)[0],t=Math.floor(Math.random()*4);
   if(t==0){const nums=[...new Set(ACC.map(x=>x.num))];return {q:`Número IEEE de <b>${esc(a.corto)}</b>`,ops:shuf([a.num,...pick(nums.filter(n=>n!=a.num),3)]),ok:a.num}}
   if(t==1){const c=pick(CODIGOS,1)[0],b=ACC[c[1]];return {q:`¿Qué es <b>${c[0]}</b>?`,ops:shuf([b.corto,...pick(ACC.filter(x=>x!==b).map(x=>x.corto),3)]),ok:b.corto}}
   if(t==2){const cl=x=>x.iec.split(' ')[0];const cls=[...new Set(ACC.map(cl))];return {q:`Clase IEC de <b>${esc(a.corto)}</b>`,ops:shuf([cl(a),...pick(cls.filter(n=>n!=cl(a)),3)]),ok:cl(a)}}
   const n=pick(Object.keys(FAMILIAS),1)[0];return {q:`¿Qué familia es el número <b>${n}</b>?`,ops:shuf([FAMILIAS[n][0],...pick(Object.keys(FAMILIAS).filter(x=>x!=n).map(x=>FAMILIAS[x][0]),3)]),ok:FAMILIAS[n][0]}};
  el.innerHTML=`<p>Responde todas las que puedas en <b>60 segundos</b>. Cada acierto suma 1 punto; cada error resta 1.</p><p>Récord: <b>${M.records.contrarreloj||0}</b> puntos</p><button class="btn p" id="go">¡Empezar!</button>`;
  $('#go').onclick=()=>{let pts=0,fin=Date.now()+60000,p;
   const tick=setInterval(()=>{const s=Math.max(0,Math.ceil((fin-Date.now())/1000));const t=$('#tt');if(!t){clearInterval(tick);return}t.textContent=s+' s';if(s<=0){clearInterval(tick);terminar()}},250);
   const terminar=()=>{const r=pts>(M.records.contrarreloj||0);if(r){M.records.contrarreloj=pts;save()}
    el.innerHTML=`<div class="mm-fb ${pts>0?'ok':'bad'}"><b>${pts} puntos.</b> ${r?'🏆 ¡Nuevo récord!':'Récord: '+M.records.contrarreloj}</div><p><button class="btn p" id="otra">Otra vez</button></p>`;$('#otra').onclick=()=>contrarreloj(el)};
   const una=()=>{if(Date.now()>fin)return;p=gen();
    el.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="mm-timer" id="tt">60 s</span><span style="font-size:20px;font-weight:700">${pts} pts</span></div>
     <div class="mm-big">${p.q}</div><div style="display:grid;gap:8px">${p.ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{if(Date.now()>fin)return;const ok=p.ops[b.dataset.j]==p.ok;pts+=ok?1:-1;b.classList.add(ok?'ok':'bad');setTimeout(una,ok?150:600)});
   };una();
  };
 }

 // 6. Mi dominio: cuánto sabes de cada accesorio
 function dominioVista(el){
  const filas=ACC.map(a=>[a,dominio(a)]).sort((x,y)=>x[1]-y[1]);
  const total=Math.round(filas.reduce((s,[,d])=>s+d,0)/ACC.length*100);
  el.innerHTML=`<p>Dominio total: <b>${total} %</b>. Cada accesorio tiene 3 cosas que recordar (número, clase IEC y código de plano), y cada una sube de caja 0 a 4 con tus aciertos.</p>
   ${filas.map(([a,d])=>`<div class="mm-row"><span>${esc(a.corto)} <b style="color:var(--acc)">${esc(a.num)}</b></span><div class="mm-bar" title="${Math.round(d*100)} %"><i style="width:${Math.round(d*100)}%"></i></div></div>`).join('')}
   <p style="color:var(--mut);font-size:13px">Récords: ${Object.entries(M.records).map(([k,v])=>esc(k)+': '+v+(k.startsWith('parejas')?' s':' pts')).join(' · ')||'todavía ninguno'}</p>
   <button class="btn" id="reset">Reiniciar mi dominio</button>`;
  $('#reset').onclick=()=>{if(confirm('¿Borrar el dominio y los récords de Memorizar?')){M={cajas:{},records:{}};save();dominioVista(el)}};
 }

 // ===== Grupo «Complementarios» =====
 const CON=COMP.filter(c=>c.iec);
 const cdom=c=>c.iec?(caja('xp'+c.i)+caja('xc'+c.i))/8:caja('xp'+c.i)/4;
 function cAprender(el){
  let k=kIni(COMP.length);
  const ficha=()=>{const c=COMP[k];
   el.innerHTML=`<div style="display:flex;justify-content:space-between;color:var(--mut);font-size:13px"><span>Complementario ${k+1} de ${COMP.length}</span><span>Dominio ${Math.round(cdom(c)*100)} %</span></div>
    <div class="mm-big">${esc(c.corto)}</div>
    <p style="font-size:18px;margin:0 0 10px">🎯 <b>${esc(c.para)}</b></p>
    ${c.iec?`<div style="display:flex;gap:18px;align-items:flex-end;margin-bottom:8px"><div><div style="font-size:12px;color:var(--mut)">Clase IEC 81346</div><div class="mm-num">${c.iec}</div></div><div style="color:var(--mut)">ejemplo: <b>${esc(c.cod)}</b></div></div>
     <p><b>¿Por qué ${c.iec}?</b> <b>${c.iec[0]}</b> = ${esc(({B:'sensor (capta una magnitud)',M:'mueve (motor)',E:'emite (luz o calor)',F:'protege'})[c.iec[0]]||'')}; <b>${c.iec[1]}</b> = ${esc(({BT:'temperatura',BG:'posición',BL:'nivel',MA:'motor eléctrico',EA:'iluminación',EB:'calefacción',FC:'protección contra sobrecorriente'})[c.iec]||'')}.</p>`
    :`<p style="color:var(--mut)">Sin designación eléctrica propia: se identifica en el plano de disposición general o en la lista de materiales.</p>`}
    <p><b>Qué es:</b> ${esc(c.que)}<br><b>Dónde aparece:</b> ${esc(c.donde)}</p>
    <div style="display:flex;gap:8px"><button class="btn" id="ant">← Anterior</button><button class="btn p" id="sig">Siguiente →</button></div>`;
   $('#ant').onclick=()=>{k=(k+COMP.length-1)%COMP.length;ficha()};$('#sig').onclick=()=>{k=(k+1)%COMP.length;ficha()};
   document.onkeydown=e=>{if(e.key=='ArrowRight')$('#sig').click();if(e.key=='ArrowLeft')$('#ant').click()};
  };ficha();
 }
 function cParejas(el){
  let tipo='Para qué sirve';
  const jugar=()=>{
   const base=tipo=='Para qué sirve'?COMP:CON,val=c=>tipo=='Para qué sirve'?c.para:c.iec;
   const ronda=pick(base,6);
   const fichas=shuf([...ronda.map(a=>({a,t:a.corto})),...ronda.map(a=>({a,t:val(a)}))]);
   let sel=null,hechos=0,errores=0;const t0=Date.now();
   el.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">Unir con: ${['Para qué sirve','Clase IEC'].map(t=>`<button class="btn ${t==tipo?'on':''}" data-t="${t}">${t}</button>`).join('')}</div>
    <p style="color:var(--mut);margin:0 0 10px">Toca un accesorio y luego su pareja.</p>
    <div class="mm-grid">${fichas.map((f,i)=>`<button class="mm-tile" data-i="${i}">${esc(f.t)}</button>`).join('')}</div><div id="pfin"></div>`;
   el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tipo=b.dataset.t;jugar()});
   el.querySelectorAll('.mm-tile').forEach(b=>b.onclick=()=>{
    const f=fichas[b.dataset.i];if(b.classList.contains('ok'))return;
    if(!sel){sel=b;b.classList.add('sel');return}
    if(sel===b){b.classList.remove('sel');sel=null;return}
    const g=fichas[sel.dataset.i];
    if(g.a===f.a&&g.t!==f.t){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok')});hechos++;marcar((tipo=='Clase IEC'?'xc':'xp')+f.a.i,true)}
    else{errores++;const s=sel;[s,b].forEach(x=>x.classList.add('bad'));setTimeout(()=>[s,b].forEach(x=>x.classList.remove('bad','sel')),350)}
    sel=null;
    if(hechos==ronda.length){const seg=Math.round((Date.now()-t0)/1000),rk='parejas complementarios '+tipo,mejor=M.records[rk];
     if(!errores&&(!mejor||seg<mejor)){M.records[rk]=seg;save()}
     $('#pfin').innerHTML=`<div class="mm-fb ok" style="margin-top:14px">¡Completo en ${seg} s con ${errores} error(es)! ${M.records[rk]?'Mejor tiempo sin errores: '+M.records[rk]+' s.':''} <button class="btn p" id="otra">Otra ronda</button></div>`;$('#otra').onclick=jugar}
   });
  };jugar();
 }
 function cEscribir(el){
  const preguntas=()=>CON.map(c=>({k:'xc'+c.i,c})).sort((x,y)=>caja(x.k)-caja(y.k)||Math.random()-.5);
  let q=preguntas(),i=0,bien=0;
  const una=()=>{
   if(i>=q.length){el.innerHTML=`<div class="mm-fb ${bien>=q.length-1?'ok':'bad'}"><b>${bien} de ${q.length}</b> correctas.</div><p><button class="btn p" id="otra">Otra tanda</button></p>`;$('#otra').onclick=()=>{q=preguntas();i=0;bien=0;una()};return}
   const p=q[i];
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Pregunta ${i+1} de ${q.length} · caja ${caja(p.k)}/4 · solo los complementarios que llevan designación eléctrica</div>
    <div class="mm-big">¿Qué clase IEC 81346 tiene: <b>${esc(p.c.corto)}</b>?</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><input class="mm-in" id="r" autocomplete="off" autocapitalize="characters" aria-label="Respuesta"><button class="btn p" id="ok">Comprobar</button><button class="btn" id="nose">No sé</button></div><div id="fb"></div>`;
   const r=$('#r');r.focus();
   const fin=ok=>{marcar(p.k,ok);if(ok)bien++;
    $('#fb').innerHTML=`<div class="mm-fb ${ok?'ok':'bad'}">${ok?'✅ ¡Correcto!':'❌ Era <b>'+p.c.iec+'</b>.'} Ejemplo en plano: <b>${esc(p.c.cod)}</b>. Sirve para: ${esc(p.c.para.toLowerCase())}.</div><p><button class="btn p" id="sig">Siguiente (Enter)</button></p>`;
    $('#ok').disabled=$('#nose').disabled=r.disabled=true;$('#sig').onclick=()=>{i++;una()};$('#sig').focus()};
   $('#ok').onclick=()=>{if(!r.value.trim())return;fin(normal(r.value)==p.c.iec)};
   $('#nose').onclick=()=>fin(false);
   r.onkeydown=e=>{if(e.key=='Enter')$('#ok').click()};
  };una();
 }
 function cDescifra(el){
  let ronda=pick(COMP,8),i=0,bien=0;
  const una=()=>{
   if(i>=ronda.length){el.innerHTML=`<div class="mm-fb ${bien>=6?'ok':'bad'}"><b>${bien} de ${ronda.length}</b> correctas.</div><p><button class="btn p" id="otra">Otra ronda</button></p>`;$('#otra').onclick=()=>{ronda=pick(COMP,8);i=0;bien=0;una()};return}
   const c=ronda[i],inv=Math.random()<.5;
   const ops=shuf([c,...pick(COMP.filter(x=>x!==c),3)]);
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Pregunta ${i+1} de ${ronda.length}</div>
    <div class="mm-big">${inv?`¿Qué accesorio sirve para: <b>${esc(c.para.toLowerCase())}</b>?`:`¿Para qué sirve: <b>${esc(c.corto)}</b>?`}</div>
    <div style="display:grid;gap:8px">${ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(inv?o.corto:o.para)}</button>`).join('')}</div><div id="fb"></div>`;
   el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{
    const ok=ops[b.dataset.j]===c;if(ok)bien++;marcar('xp'+c.i,ok);
    el.querySelectorAll('[data-j]').forEach(x=>{x.disabled=true;if(ops[x.dataset.j]===c)x.classList.add('ok');else if(x===b)x.classList.add('bad')});
    $('#fb').innerHTML=`<div class="mm-fb ${ok?'ok':'bad'}">${ok?'✅':'❌'} <b>${esc(c.corto)}</b>: ${esc(c.para.toLowerCase())}.<br>${esc(c.que)}</div><p><button class="btn p" id="sig">Siguiente</button></p>`;
    $('#sig').onclick=()=>{i++;una()}});
  };una();
 }
 function cContrarreloj(el){
  const gen=()=>{const c=pick(COMP,1)[0],t=Math.floor(Math.random()*3);
   if(t==0)return {q:`¿Para qué sirve <b>${esc(c.corto)}</b>?`,ops:shuf([c.para,...pick(COMP.filter(x=>x!==c).map(x=>x.para),3)]),ok:c.para};
   if(t==1)return {q:`¿Qué sirve para <b>${esc(c.para.toLowerCase())}</b>?`,ops:shuf([c.corto,...pick(COMP.filter(x=>x!==c).map(x=>x.corto),3)]),ok:c.corto};
   const d=pick(CON,1)[0],cls=[...new Set(CON.map(x=>x.iec))];return {q:`Clase IEC de <b>${esc(d.corto)}</b>`,ops:shuf([d.iec,...pick(cls.filter(x=>x!=d.iec),3)]),ok:d.iec}};
  const rk='contrarreloj complementarios';
  el.innerHTML=`<p>Responde todas las que puedas en <b>60 segundos</b>. Acierto +1, error −1.</p><p>Récord: <b>${M.records[rk]||0}</b> puntos</p><button class="btn p" id="go">¡Empezar!</button>`;
  $('#go').onclick=()=>{let pts=0,fin=Date.now()+60000,p;
   const tick=setInterval(()=>{const s=Math.max(0,Math.ceil((fin-Date.now())/1000));const t=$('#tt');if(!t){clearInterval(tick);return}t.textContent=s+' s';if(s<=0){clearInterval(tick);terminar()}},250);
   const terminar=()=>{const r=pts>(M.records[rk]||0);if(r){M.records[rk]=pts;save()}
    el.innerHTML=`<div class="mm-fb ${pts>0?'ok':'bad'}"><b>${pts} puntos.</b> ${r?'🏆 ¡Nuevo récord!':'Récord: '+M.records[rk]}</div><p><button class="btn p" id="otra">Otra vez</button></p>`;$('#otra').onclick=()=>cContrarreloj(el)};
   const una=()=>{if(Date.now()>fin)return;p=gen();
    el.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="mm-timer" id="tt">60 s</span><span style="font-size:20px;font-weight:700">${pts} pts</span></div>
     <div class="mm-big">${p.q}</div><div style="display:grid;gap:8px">${p.ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{if(Date.now()>fin)return;const ok=p.ops[b.dataset.j]==p.ok;pts+=ok?1:-1;b.classList.add(ok?'ok':'bad');setTimeout(una,ok?150:600)});
   };una();
  };
 }
 function cDominio(el){
  const filas=COMP.map(c=>[c,cdom(c)]).sort((x,y)=>x[1]-y[1]);
  const total=Math.round(filas.reduce((s,[,d])=>s+d,0)/COMP.length*100);
  el.innerHTML=`<p>Dominio de los complementarios: <b>${total} %</b>. Cuenta saber para qué sirve cada uno y, si lleva designación eléctrica, su clase IEC.</p>
   ${filas.map(([c,d])=>`<div class="mm-row"><span>${esc(c.corto)}${c.iec?` <b style="color:var(--acc)">${c.iec}</b>`:''}</span><div class="mm-bar" title="${Math.round(d*100)} %"><i style="width:${Math.round(d*100)}%"></i></div></div>`).join('')}`;
 }

 // ===== Temas de marcación (genérico) =====
 const tk=(T,x)=>'t'+T.id+':'+x.k;
 function tAprender(el,T){
  let k=kIni(T.items.length);
  const ficha=()=>{const x=T.items[k];
   el.innerHTML=`<div style="display:flex;justify-content:space-between;color:var(--mut);font-size:13px"><span>${k+1} de ${T.items.length}</span><span>caja ${caja(tk(T,x))}/4</span></div>
    <div class="mm-num" style="margin:10px 0">${esc(x.k)}</div><div class="mm-big">${esc(x.v)}</div>${x.d?`<p style="color:var(--mut)">Ejemplos: ${esc(x.d)}</p>`:''}
    <details style="margin:10px 0"><summary style="cursor:pointer;font-weight:600">Ver todo el tema</summary><div style="margin-top:8px">${T.items.map(y=>`<div class="mm-row" style="grid-template-columns:70px 1fr"><b style="color:var(--acc)">${esc(y.k)}</b><span>${esc(y.v)}</span></div>`).join('')}</div></details>
    <div style="display:flex;gap:8px"><button class="btn" id="ant">← Anterior</button><button class="btn p" id="sig">Siguiente →</button></div>`;
   $('#ant').onclick=()=>{k=(k+T.items.length-1)%T.items.length;ficha()};$('#sig').onclick=()=>{k=(k+1)%T.items.length;ficha()};
   document.onkeydown=e=>{if(e.key=='ArrowRight')$('#sig').click();if(e.key=='ArrowLeft')$('#ant').click()};
  };ficha();
 }
 function tParejas(el,T){
  const jugar=()=>{
   const ronda=pick(T.items,Math.min(6,T.items.length));
   const fichas=shuf([...ronda.map(a=>({a,t:a.k,c:1})),...ronda.map(a=>({a,t:a.v,c:0}))]);
   let sel=null,hechos=0,errores=0;const t0=Date.now();
   el.innerHTML=`<p style="color:var(--mut);margin:0 0 10px">Une cada código con su significado.</p>
    <div class="mm-grid">${fichas.map((f,i)=>`<button class="mm-tile" data-i="${i}" style="${f.c?'font-size:20px':''}">${esc(f.t)}</button>`).join('')}</div><div id="pfin"></div>`;
   el.querySelectorAll('.mm-tile').forEach(b=>b.onclick=()=>{
    const f=fichas[b.dataset.i];if(b.classList.contains('ok'))return;
    if(!sel){sel=b;b.classList.add('sel');return}
    if(sel===b){b.classList.remove('sel');sel=null;return}
    const g=fichas[sel.dataset.i];
    if(g.a===f.a&&g.c!==f.c){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok')});hechos++;marcar(tk(T,f.a),true)}
    else{errores++;const s2=sel;[s2,b].forEach(x=>x.classList.add('bad'));setTimeout(()=>[s2,b].forEach(x=>x.classList.remove('bad','sel')),350)}
    sel=null;
    if(hechos==ronda.length){const seg=Math.round((Date.now()-t0)/1000),rk='parejas '+T.t,mejor=M.records[rk];
     if(!errores&&(!mejor||seg<mejor)){M.records[rk]=seg;save()}
     $('#pfin').innerHTML=`<div class="mm-fb ok" style="margin-top:14px">¡Completo en ${seg} s con ${errores} error(es)! ${M.records[rk]?'Mejor tiempo sin errores: '+M.records[rk]+' s.':''} <button class="btn p" id="otra">Otra ronda</button></div>`;$('#otra').onclick=jugar}
   });
  };jugar();
 }
 function tEscribir(el,T){
  const preguntas=()=>[...T.items].sort((x,y)=>caja(tk(T,x))-caja(tk(T,y))||Math.random()-.5).slice(0,10);
  let q=preguntas(),i=0,bien=0;
  const una=()=>{
   if(i>=q.length){el.innerHTML=`<div class="mm-fb ${bien>=q.length*.8?'ok':'bad'}"><b>${bien} de ${q.length}</b> correctas. Las que fallaste saldrán primero.</div><p><button class="btn p" id="otra">Otra tanda</button></p>`;$('#otra').onclick=()=>{q=preguntas();i=0;bien=0;una()};return}
   const x=q[i];
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Pregunta ${i+1} de ${q.length} · caja ${caja(tk(T,x))}/4</div>
    <div class="mm-big">Escribe el código: <b>${esc(x.v)}</b></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><input class="mm-in" id="r" autocomplete="off" autocapitalize="characters" aria-label="Respuesta"><button class="btn p" id="ok">Comprobar</button><button class="btn" id="nose">No sé</button></div><div id="fb"></div>`;
   const r=$('#r');r.focus();
   const fin=ok=>{marcar(tk(T,x),ok);if(ok)bien++;
    $('#fb').innerHTML=`<div class="mm-fb ${ok?'ok':'bad'}">${ok?'✅ ¡Correcto!':'❌ Era <b>'+esc(x.k)+'</b>.'}${x.d?' Ejemplos: '+esc(x.d)+'.':''}</div><p><button class="btn p" id="sig">Siguiente (Enter)</button></p>`;
    $('#ok').disabled=$('#nose').disabled=r.disabled=true;$('#sig').onclick=()=>{i++;una()};$('#sig').focus()};
   $('#ok').onclick=()=>{const v=r.value.trim();if(!v)return;fin(normal(v)==normal(x.k)||(x.k.length==1&&v==x.k))};
   $('#nose').onclick=()=>fin(false);
   r.onkeydown=e=>{if(e.key=='Enter')$('#ok').click()};
  };una();
 }
 function tDescifra(el,T){
  let ronda=pick(T.items,Math.min(8,T.items.length)),i=0,bien=0;
  const una=()=>{
   if(i>=ronda.length){el.innerHTML=`<div class="mm-fb ${bien>=ronda.length*.75?'ok':'bad'}"><b>${bien} de ${ronda.length}</b> correctas.</div><p><button class="btn p" id="otra">Otra ronda</button></p>`;$('#otra').onclick=()=>{ronda=pick(T.items,Math.min(8,T.items.length));i=0;bien=0;una()};return}
   const x=ronda[i],ops=shuf([x,...pick(T.items.filter(y=>y!==x),3)]);
   el.innerHTML=`<div style="color:var(--mut);font-size:13px">Pregunta ${i+1} de ${ronda.length}</div>
    <p style="margin:6px 0">En el plano ves:</p><div class="mm-num" style="margin-bottom:12px">${esc(x.k)}</div><p style="margin:0 0 8px">¿Qué significa?</p>
    <div style="display:grid;gap:8px">${ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(o.v)}</button>`).join('')}</div><div id="fb"></div>`;
   el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{
    const ok=ops[b.dataset.j]===x;if(ok)bien++;marcar(tk(T,x),ok);
    el.querySelectorAll('[data-j]').forEach(y=>{y.disabled=true;if(ops[y.dataset.j]===x)y.classList.add('ok');else if(y===b)y.classList.add('bad')});
    $('#fb').innerHTML=`<div class="mm-fb ${ok?'ok':'bad'}">${ok?'✅':'❌'} <b>${esc(x.k)}</b> = ${esc(x.v)}${x.d?'<br>Ejemplos: '+esc(x.d):''}</div><p><button class="btn p" id="sig">Siguiente</button></p>`;
    $('#sig').onclick=()=>{i++;una()}});
  };una();
 }
 function tContrarreloj(el,T){
  const gen=()=>{const x=pick(T.items,1)[0],otros=pick(T.items.filter(y=>y!==x),3);
   return Math.random()<.5?{q:`¿Qué significa <b>${esc(x.k)}</b>?`,ops:shuf([x.v,...otros.map(y=>y.v)]),ok:x.v}:{q:`¿Qué código es: <b>${esc(x.v)}</b>?`,ops:shuf([x.k,...otros.map(y=>y.k)]),ok:x.k}};
  const rk='contrarreloj '+T.t;
  el.innerHTML=`<p>Responde todas las que puedas en <b>60 segundos</b>. Acierto +1, error −1.</p><p>Récord: <b>${M.records[rk]||0}</b> puntos</p><button class="btn p" id="go">¡Empezar!</button>`;
  $('#go').onclick=()=>{let pts=0,fin=Date.now()+60000,p;
   const tick=setInterval(()=>{const sg=Math.max(0,Math.ceil((fin-Date.now())/1000));const t=$('#tt');if(!t){clearInterval(tick);return}t.textContent=sg+' s';if(sg<=0){clearInterval(tick);terminar()}},250);
   const terminar=()=>{const r=pts>(M.records[rk]||0);if(r){M.records[rk]=pts;save()}
    el.innerHTML=`<div class="mm-fb ${pts>0?'ok':'bad'}"><b>${pts} puntos.</b> ${r?'🏆 ¡Nuevo récord!':'Récord: '+M.records[rk]}</div><p><button class="btn p" id="otra">Otra vez</button></p>`;$('#otra').onclick=()=>tContrarreloj(el,T)};
   const una=()=>{if(Date.now()>fin)return;p=gen();
    el.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="mm-timer" id="tt">60 s</span><span style="font-size:20px;font-weight:700">${pts} pts</span></div>
     <div class="mm-big">${p.q}</div><div style="display:grid;gap:8px">${p.ops.map((o,j)=>`<button class="btn" style="text-align:left" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{if(Date.now()>fin)return;const ok=p.ops[b.dataset.j]==p.ok;pts+=ok?1:-1;b.classList.add(ok?'ok':'bad');setTimeout(una,ok?150:600)});
   };una();
  };
 }
 function tDominio(el,T){
  const filas=T.items.map(x=>[x,caja(tk(T,x))/4]).sort((a,b)=>a[1]-b[1]);
  const total=Math.round(filas.reduce((s2,[,d])=>s2+d,0)/T.items.length*100);
  el.innerHTML=`<p>Dominio de «${esc(T.t)}»: <b>${total} %</b>.</p>
   ${filas.map(([x,d])=>`<div class="mm-row"><span><b style="color:var(--acc)">${esc(x.k)}</b> ${esc(x.v)}</span><div class="mm-bar" title="${Math.round(d*100)} %"><i style="width:${Math.round(d*100)}%"></i></div></div>`).join('')}`;
 }

 pintar();
}
