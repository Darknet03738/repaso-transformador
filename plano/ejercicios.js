/* Banco del módulo basado en el Word revisado. Mantén los IDs del plano al cambiar una pregunta. */
const moduleData = {
  routes: [
    { name: "63BA / Alarma por gas", rows: [
      ["-BU1:13", "101", "-X01:14", "Común"],
      ["-BU1:14", "102", "-X01:15", "Alarma"],
    ]},
    { name: "63BT / Disparo por flujo", rows: [
      ["-BU1:23", "201", "-X02:14", "Común"],
      ["-BU1:24", "202", "-X02:15", "Disparo"],
    ]},
  ],
  guide: [
    {id:"-BU1:14", title:"Ubica el terminal de origen", text:"Toca -BU1:14 en la columna Accesorio. Pertenece al contacto de alarma 63BA.", explain:"-BU1 identifica el Buchholz y 14 es el terminal de fábrica de este ejemplo."},
    {id:"102", title:"Sigue el conductor", text:"Toca el hilo 102 en la misma fila.", explain:"102 identifica el hilo. Sus marquillas son -BU1:14/-X01:15 en el extremo del accesorio y -X01:15/-BU1:14 en el extremo de la regleta: cada una dice dónde está y, después de la barra, a dónde va."},
    {id:"-X01:15", title:"Localiza la borna del gabinete", text:"Toca -X01:15 bajo Regleta.", explain:"X01 identifica la regleta completa y 15 la borna. La columna Destino confirma que la ruta corresponde a la alarma."},
  ],
  quiz: [
    {id:"-X01:15", title:"Localiza -X01:15", text:"La lista de conexiones indica -X01:15. Selecciona esa borna en el plano.", hint:"Lee primero el rótulo de la regleta y después el número de borna.", explain:"Es la borna 15 de X01. -X02:15 tiene el mismo número y pertenece a la otra regleta."},
    {id:"-X02:15", title:"Sigue la ruta de disparo", text:"Desde el terminal -BU1:24, ¿a qué borna del gabinete llega el circuito de disparo? Tócala.", hint:"Busca -BU1:24 y sigue su fila hasta la columna Regleta.", explain:"El hilo 202 lleva esa conexión desde -BU1:24 hasta -X02:15."},
    {id:"102", title:"Identifica el hilo", text:"Selecciona el número de hilo que conecta -BU1:14 con -X01:15.", hint:"El identificador del conductor está en la columna central.", explain:"102 identifica el hilo. En la regleta su marquilla dice -X01:15/-BU1:14: borna local, barra y borna remota."},
    {id:"-BU1:13", title:"Lee de gabinete a accesorio", text:"Empieza en -X01:14 y sigue el hilo 101 hacia el accesorio. Selecciona el terminal de origen.", hint:"Lee la fila de derecha a izquierda.", explain:"El hilo 101 une -X01:14 con -BU1:13. La numeración de ambos extremos puede ser distinta."},
    {id:"lista", title:"Interpreta el cero inicial", text:"En otro proyecto aparecen X1 y X01. ¿Cómo confirmas si son la misma regleta?", choices:[
      ["lista","Consultar la lista de regletas y la equivalencia documentada"],
      ["cero","Quitar el cero inicial y tratar las dos marcas como iguales"],
      ["alarma","Asumir que X01 siempre identifica alarmas"],
    ],hint:"Busca el documento que registra las etiquetas del gabinete.", explain:"La lista de regletas permite verificar ambas etiquetas. Conserva la escritura que figure en el plano."},
    {id:"marq", title:"Lee una marquilla", text:"En la borna -X02:15 el hilo lleva la marquilla «-X02:15/-BU1:24». ¿Qué significa?", choices:[
      ["marq","Este extremo está en -X02:15 y el otro extremo llega a -BU1:24"],
      ["div","Son dos hilos distintos separados por la barra"],
      ["num","-BU1:24 es el número del hilo"],
    ],hint:"La barra va impresa en la marquilla y se lee «hacia».", explain:"Formato borna local/borna remota: antes de la barra, dónde está este extremo; después, a dónde va el otro. En el accesorio, la marquilla del mismo hilo dice -BU1:24/-X02:15."},
  ],
};

