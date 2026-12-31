/* Propuestas de cambios al árbol y a la línea del tiempo: quién las envió, en qué
   estado están y qué se decidió. Se guardan en este navegador. Lo que se ve de
   ellas está en propuestas-vista.js.

   Una propuesta:
     id, herramienta («arbol» o «tiempo»), nombre, comentario, idioma, fecha
     estado      espera, publicada, aprobada, rechazada, retirada o deshecha
     cambios     lo que la herramienta necesita para aplicarla
     resumen     lo que cambia, para leerlo:
                 [{ tipo: agregado | cambiado | quitado, que, titulo, nodo,
                    campos: [{ campo, antes, despues }] }]
     original    { cambios, resumen } como llegó, si se corrigió
     mia         se envió desde este navegador
     directa     la guardó quien revisa, sin pasar por una propuesta

   Un texto del resumen puede venir en los dos idiomas: { es, en }. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;
  var CLAVE = 'unidad-doctrinal.propuestas';
  var CLAVE_NOMBRE = 'unidad-doctrinal.nombre';
  var CLAVE_NOMBRES = 'unidad-doctrinal.nombres-de-hoy';
  var CLAVE_REVISION = 'unidad-doctrinal.revision';

  var EN_ESPERA_POR_NOMBRE = 2;
  var NOMBRES_POR_DIA = 3;
  var LETRAS = 60000;

  /* Lo que se puede hacer en cada estado y en cuál queda. */
  var PASOS = {
    aprobar: { espera: 'aprobada', publicada: 'aprobada' },
    publicar: { espera: 'publicada' },
    rechazar: { espera: 'rechazada' },
    retirar: { publicada: 'retirada' },
    reabrir: { rechazada: 'espera', retirada: 'espera' },
    deshacer: { aprobada: 'deshecha' },
    rehacer: { deshecha: 'aprobada' },
    corregir: { espera: 'espera', publicada: 'publicada' }
  };

  var avisos = [];
  var datos = null;

  function leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave)); } catch (error) { return null; }
  }

  function escribir(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { /* sin almacenamiento */ }
  }

  function copia(valor) { return JSON.parse(JSON.stringify(valor)); }

  function todo() {
    if (datos) return datos;
    datos = leer(CLAVE);
    if (!datos || !Array.isArray(datos.lista)) datos = { lista: [], historial: [] };
    // Las de ejemplo que este navegador todavía no tenía.
    (UD.propuestasDeEjemplo || []).forEach(function (ejemplo) {
      if (!datos.lista.some(function (p) { return p.id === ejemplo.id; })) datos.lista.push(copia(ejemplo));
    });
    return datos;
  }

  function avisar() { avisos.forEach(function (aviso) { aviso(); }); }

  function guardar() {
    escribir(CLAVE, datos);
    avisar();
  }

  function nuevoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function anotar(propuesta, accion) {
    todo().historial.unshift({ id: propuesta.id, accion: accion, fecha: new Date().toISOString() });
  }

  function lista(herramienta) {
    return todo().lista.filter(function (p) { return !herramienta || p.herramienta === herramienta; });
  }

  function una(id) { return todo().lista.find(function (p) { return p.id === id; }) || null; }

  function enEstado(herramienta, estados) {
    return lista(herramienta).filter(function (p) { return estados.indexOf(p.estado) !== -1; });
  }

  function porFecha(campo) {
    return function (a, b) { return a[campo] < b[campo] ? -1 : a[campo] > b[campo] ? 1 : 0; };
  }

  /* Lo que se ve encima del contenido original: primero lo aprobado, en el orden
     en que se aprobó, y después lo que lleva marca. Mientras una propuesta espera,
     su autor la ve como la envió, aunque ya se haya corregido. */
  function capas(herramienta) {
    return {
      oficiales: enEstado(herramienta, ['aprobada']).sort(porFecha('decidida')),
      marcadas: enEstado(herramienta, ['espera', 'publicada']).filter(function (p) {
        return p.estado === 'publicada' || p.mia;
      }).sort(porFecha('fecha')).map(function (p) {
        return p.estado === 'espera' && p.original ? Object.assign({}, p, p.original) : p;
      })
    };
  }

  /* ----------------------------------------------------------- nombre --- */

  function nombre() {
    var guardado = leer(CLAVE_NOMBRE);
    return (guardado && guardado.valor) || '';
  }

  function ponNombre(valor) {
    escribir(CLAVE_NOMBRE, { valor: String(valor || '').replace(/\s+/g, ' ').trim() });
  }

  // «  Áña  Ruiz» y «ana ruiz» son el mismo nombre.
  function claveDeNombre(valor) {
    return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function nombresDeHoy() {
    var hoy = new Date().toDateString();
    var guardado = leer(CLAVE_NOMBRES);
    return guardado && guardado.dia === hoy ? guardado : { dia: hoy, nombres: [] };
  }

  /* ----------------------------------------------------------- enviar --- */

  /* Por qué no se puede enviar, o null si se puede. */
  function impedimento(borrador) {
    if (!borrador.resumen.length) return 'vacia';
    var firma = JSON.stringify(borrador.cambios);
    if (firma.length > LETRAS) return 'enorme';
    var enEspera = enEstado(null, ['espera']);
    if (enEspera.some(function (p) { return p.mia && JSON.stringify(p.cambios) === firma; })) return 'repetida';

    var clave = claveDeNombre(borrador.nombre);
    var suyas = enEspera.filter(function (p) {
      return claveDeNombre(p.nombre) === clave && (clave || p.mia);
    });
    if (suyas.length >= EN_ESPERA_POR_NOMBRE) return clave ? 'limite' : 'limite-anonimo';
    var nombres = nombresDeHoy().nombres;
    if (clave && nombres.indexOf(clave) === -1 && nombres.length >= NOMBRES_POR_DIA) return 'muchos-nombres';
    return null;
  }

  function nueva(borrador, estado) {
    return {
      id: nuevoId(),
      herramienta: borrador.herramienta,
      nombre: String(borrador.nombre || '').replace(/\s+/g, ' ').trim(),
      comentario: String(borrador.comentario || '').trim(),
      idioma: UD.idioma(),
      fecha: new Date().toISOString(),
      estado: estado,
      cambios: copia(borrador.cambios),
      resumen: copia(borrador.resumen)
    };
  }

  /* Devuelve { propuesta } o { motivo }. */
  function enviar(borrador) {
    var motivo = impedimento(borrador);
    if (motivo) return { motivo: motivo };
    var propuesta = nueva(borrador, 'espera');
    propuesta.mia = true;

    var clave = claveDeNombre(propuesta.nombre);
    var hoy = nombresDeHoy();
    if (clave && hoy.nombres.indexOf(clave) === -1) {
      hoy.nombres.push(clave);
      escribir(CLAVE_NOMBRES, hoy);
    }
    ponNombre(propuesta.nombre);

    todo().lista.push(propuesta);
    guardar();
    return { propuesta: propuesta };
  }

  /* Un cambio de quien revisa: es oficial al guardarlo. */
  function guardarDirecto(borrador) {
    if (!borrador.resumen.length) return null;
    var propuesta = nueva(borrador, 'aprobada');
    propuesta.directa = true;
    propuesta.decidida = propuesta.fecha;
    todo().lista.push(propuesta);
    anotar(propuesta, 'directa');
    guardar();
    return propuesta;
  }

  /* ---------------------------------------------------------- decidir --- */

  /* Devuelve false si en su estado ya no se puede: así un doble clic, u otra
     ventana abierta, no la aplica dos veces. */
  function decidir(id, accion, corregida) {
    var propuesta = una(id);
    var estado = propuesta && PASOS[accion] && PASOS[accion][propuesta.estado];
    if (!estado) return false;
    if (corregida) {
      if (!propuesta.original) {
        propuesta.original = { cambios: propuesta.cambios, resumen: propuesta.resumen };
      }
      propuesta.cambios = copia(corregida.cambios);
      propuesta.resumen = copia(corregida.resumen);
    }
    propuesta.estado = estado;
    if (accion === 'aprobar') propuesta.decidida = new Date().toISOString();
    if (accion === 'reabrir') delete propuesta.vista;
    anotar(propuesta, accion);
    guardar();
    return true;
  }

  function nodosDe(propuesta) {
    return propuesta.resumen.map(function (cambio) { return cambio.nodo; });
  }

  /* Lo aprobado después que toca lo mismo: cambia si se deshace esta. */
  function dependientes(id) {
    var propuesta = una(id);
    var nodos = nodosDe(propuesta);
    return enEstado(propuesta.herramienta, ['aprobada']).filter(function (p) {
      return p.decidida > propuesta.decidida
        && nodosDe(p).some(function (nodo) { return nodos.indexOf(nodo) !== -1; });
    });
  }

  /* Las mías que ya se decidieron y de las que todavía no se avisa. */
  function porAvisar(herramienta) {
    return enEstado(herramienta, ['aprobada', 'rechazada', 'retirada']).filter(function (p) {
      return p.mia && !p.vista;
    });
  }

  function darPorVista(id) {
    una(id).vista = true;
    guardar();
  }

  /* --------------------------------------------------------- revisión --- */

  function revisando() { return leer(CLAVE_REVISION) === true; }

  function ponRevision(si) {
    escribir(CLAVE_REVISION, !!si);
    avisar();
  }

  addEventListener('storage', function (evento) {
    if (evento.key !== CLAVE && evento.key !== CLAVE_REVISION) return;
    datos = null;
    avisar();
  });

  UD.propuestas = {
    lista: lista,
    una: una,
    capas: capas,
    enEspera: function (herramienta) { return enEstado(herramienta, ['espera']); },
    historial: function () { return todo().historial; },
    nombre: nombre,
    ponNombre: ponNombre,
    impedimento: impedimento,
    enviar: enviar,
    guardarDirecto: guardarDirecto,
    decidir: decidir,
    dependientes: dependientes,
    porAvisar: porAvisar,
    darPorVista: darPorVista,
    revisando: revisando,
    ponRevision: ponRevision,
    alCambiar: function (aviso) { avisos.push(aviso); }
  };
})(window);
