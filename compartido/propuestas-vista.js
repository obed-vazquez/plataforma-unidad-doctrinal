/* Lo que se ve de las propuestas dentro del árbol y de la línea del tiempo: la
   barra de cambios sin enviar, el panel para enviarlos, el de revisión y el que
   abre cualquiera para comparar algo publicado bajo revisión con lo oficial. Es
   el mismo en las dos; cada herramienta pone su forma de editar y dice cómo se
   dibuja un cambio en su propia vista:

     UnidadDoctrinal.propuestas.montar({
       herramienta     «arbol» o «tiempo»
       borrador()      { cambios, resumen } sin enviar, o null si no hay
       vaciar()        quita el borrador, y recupera el que una corrección interrumpió
       ponBorrador(p)  pone como borrador los cambios de una propuesta, para
                       conservarla o, si se revisa, para corregirla
       quitar(cambio)  quita uno solo del borrador (opcional)
       editando()      true si la barra se queda aunque no haya cambios
       pista()         qué dice entonces
       acciones()      botones propios en la barra mientras se edita (opcional):
                       [{ id, texto, icono: «mas» o «ajustes», cuenta, hacer() }]
       criterios       { texto(), abrir() }: con qué criterios se cambia y se revisa,
                       con un botón en la barra y otro en la revisión (opcional)
       reservado(c)    true si ese cambio solo lo hace quien revisa (opcional)
       mostrar(p, v)   dibuja la propuesta «p» que se revisa o se compara; «v» es
                       «propuesta» o «hoy». Con null, vuelve a la vista de siempre
       irA(cambio)     lleva la vista a ese cambio
       actual(cambio, campo, idioma)   lo que dice hoy el contenido oficial, o
                                       null si ese contenido ya no existe
       sinCampos(p, quitados)          { cambios, resumen } sin esos campos
       alAbrirPanel(abierto)           el panel se abrió o se cerró (opcional)
     })

   Devuelve { refrescar(), abrirEnvio(nodo), abrirPublicada(id, nodo), cerrar() }:
   el primero, para cuando cambia el borrador; los que abren señalan ese cambio.
   Los estilos están en propuestas.css. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;
  var P = UD.propuestas;

  // La página de revisión abre aquí una propuesta con ?revisar=<id>. Se lee al
  // cargar, antes de que la herramienta escriba su propia dirección.
  var PEDIDA = /[?&]revisar=([\w-]+)/.exec(location.search + location.hash);

  var TEXTOS = {
    es: {
      hechos: function (n) { return n === 1 ? '1 cambio' : n + ' cambios'; },
      descartar: 'Descartar',
      confirmar: function (n) { return n === 1 ? '¿Descartar el cambio?' : '¿Descartar los ' + n + ' cambios?'; },
      siDescartar: 'Sí, descartar',
      no: 'No',
      enviar: 'Enviar propuesta',
      guardar: 'Guardar como oficial',
      revisarYEnviar: 'Revisar y enviar',
      revisarYGuardar: 'Revisar y guardar',
      corrigiendo: function (quien) { return 'Corriges la propuesta de ' + quien; },
      cancelar: 'Cancelar',
      guardarCorreccion: 'Guardar corrección',
      porRevisar: function (n) { return n === 1 ? '1 por revisar' : n + ' por revisar'; },
      cambios: 'Lo que cambia',
      ver: 'Ver',
      quitar: 'Quitar',
      propones: 'Propones como',
      cambiarApodo: 'Cambiar tu apodo. Se guarda con la propuesta y se muestra si se publica.',
      anonimo: 'Anónimo',
      tuyosSinEnviar: 'Tus cambios sin enviar',
      tuyosSinGuardar: 'Tus cambios sin guardar',
      comentario: 'Comentario para quien revisa (opcional)',
      comentarioEjemplo: 'Por qué conviene este cambio, o de dónde sale el dato',
      enviada: 'Propuesta enviada',
      enviadaTexto: 'La sigues viendo en tu vista, marcada como propuesta enviada, hasta que se revise.',
      listo: 'Listo',
      cerrar: 'Cerrar',
      revision: 'Revisión',
      de: function (i, n) { return i + ' de ' + n; },
      anterior: 'Propuesta anterior',
      siguiente: 'Propuesta siguiente',
      quedaria: 'Cómo quedaría',
      hoy: 'Cómo está hoy',
      publicada: 'Publicada bajo revisión',
      enRevision: 'En revisión',
      noOficial: 'Esto todavía no es contenido oficial.',
      corregida: 'Corregida',
      original: 'Ver cómo venía',
      conCorreccion: 'Ver la corrección',
      escritaEn: { es: 'Escrita en español', en: 'Escrita en inglés' },
      aprobar: 'Aprobar',
      publicar: 'Publicar bajo revisión',
      corregir: 'Corregir',
      rechazar: 'Rechazar',
      retirar: 'Retirar',
      choque: 'Esto cambió después de que se envió la propuesta. Elige con cuál te quedas.',
      estaba: 'Cómo estaba',
      esta: 'Cómo está hoy',
      propone: 'Qué se propone',
      eligeAntes: 'Falta elegir en los cambios marcados.',
      yaNoExiste: 'Este contenido ya se borró. Para aprobar la propuesta, recupéralo antes desde el historial.',
      nadaQueda: 'Con lo que elegiste no queda ningún cambio. Si no hace falta, recházala.',
      hecho: {
        aprobar: 'Aprobada: ya es contenido oficial.',
        publicar: 'Publicada bajo revisión: todos la ven, con su marca.',
        rechazar: 'Rechazada. Queda en el historial.',
        retirar: 'Retirada. Queda en el historial.',
        corregir: 'Corrección guardada.',
        guardar: 'Guardado: ya es contenido oficial.'
      },
      alHistorial: 'Ver el historial',
      nadaPorRevisar: 'No queda nada por revisar aquí.',
      seAprobo: 'Se aprobó tu propuesta y ya es contenido oficial.',
      noSeAprobo: 'Tu propuesta no se aprobó.',
      conservar: 'Conservar como borrador',
      entendido: 'Entendido',
      motivos: {
        vacia: 'Todavía no hay ningún cambio que enviar.',
        enorme: 'La propuesta es demasiado grande. Divídela en varias.',
        repetida: 'Ya enviaste esta misma propuesta y está en espera de revisión.',
        limite: 'Ese apodo ya tiene dos propuestas en espera. Usa otro o espera a que se revisen. Tus cambios se conservan.',
        'limite-anonimo': 'Ya tienes dos propuestas anónimas en espera. Escribe un apodo para enviar esta. Tus cambios se conservan.',
        'muchos-nombres': 'Hoy ya se usaron tres apodos distintos. Usa uno de ellos o envíala mañana. Tus cambios se conservan.',
        reservado: 'Hay cambios que solo puede hacer quien administra. Entra con esa cuenta para guardarlos, o quítalos para enviar los demás.'
      },
      tipos: {
        evento: { agregado: 'Evento nuevo', cambiado: 'Evento corregido', quitado: 'Evento borrado' },
        era: { agregado: 'Era nueva', cambiado: 'Era corregida', quitado: 'Era borrada' },
        categoria: { agregado: 'Categoría nueva', cambiado: 'Categoría cambiada', quitado: 'Categoría borrada' },
        guia: { agregado: 'Guía nueva', cambiado: 'Guía cambiada', quitado: 'Guía borrada' },
        linea: { agregado: 'Línea interna nueva', cambiado: 'Línea interna corregida', quitado: 'Línea interna borrada' },
        postura: { agregado: 'Postura nueva', cambiado: 'Postura cambiada', quitado: 'Postura borrada' },
        pregunta: { agregado: 'Pregunta nueva', cambiado: 'Pregunta cambiada', quitado: 'Pregunta borrada' },
        respuesta: { agregado: 'Respuesta nueva', cambiado: 'Respuesta cambiada', quitado: 'Respuesta quitada' },
        union: { agregado: 'Unión nueva', quitado: 'Unión quitada' }
      },
      campos: {
        nombre: 'Nombre', religiones: 'Religiones', documentos: 'Documentos', formal: 'Pregunta formal',
        coloquial: 'Pregunta coloquial', respuesta: 'Respuesta', aclaracion: 'Aclaración', lleva: 'Lleva a',
        pregunta: 'A la pregunta', desde: 'Sale de la postura',
        titulo: 'Título', fecha: 'Fecha', textoFecha: 'Texto de la fecha', categorias: 'Categorías', resumen: 'Resumen',
        texto: 'Texto', imagen: 'Imagen', credito: 'Crédito de la imagen',
        descripcion: 'Descripción', color: 'Color', categoria: 'Muestra la categoría',
        eventos: 'Eventos', orden: 'Lugar en la lista', pendiente: 'Revisión', traduccion: 'Traducción al inglés',
        visible: 'Para los visitantes', principales: 'Aparece en', principal: 'También en la línea principal',
        lineas: 'Orden de sus líneas internas'
      },
      vacio: '(vacío)'
    },
    en: {
      hechos: function (n) { return n === 1 ? '1 change' : n + ' changes'; },
      descartar: 'Discard',
      confirmar: function (n) { return n === 1 ? 'Discard the change?' : 'Discard the ' + n + ' changes?'; },
      siDescartar: 'Yes, discard',
      no: 'No',
      enviar: 'Send proposal',
      guardar: 'Save as official',
      revisarYEnviar: 'Review and send',
      revisarYGuardar: 'Review and save',
      corrigiendo: function (quien) { return 'You are correcting the proposal by ' + quien; },
      cancelar: 'Cancel',
      guardarCorreccion: 'Save correction',
      porRevisar: function (n) { return n + ' to review'; },
      cambios: 'What changes',
      ver: 'Show',
      quitar: 'Remove',
      propones: 'You propose as',
      cambiarApodo: 'Change your nickname. It is saved with the proposal and shown if it is published.',
      tuyosSinEnviar: 'Your changes, not sent yet',
      tuyosSinGuardar: 'Your changes, not saved yet',
      anonimo: 'Anonymous',
      comentario: 'Comment for the reviewer (optional)',
      comentarioEjemplo: 'Why this change helps, or where the information comes from',
      enviada: 'Proposal sent',
      enviadaTexto: 'You still see it in your view, marked as a sent proposal, until it is reviewed.',
      listo: 'Done',
      cerrar: 'Close',
      revision: 'Review',
      de: function (i, n) { return i + ' of ' + n; },
      anterior: 'Previous proposal',
      siguiente: 'Next proposal',
      quedaria: 'How it would be',
      hoy: 'How it is today',
      publicada: 'Published under review',
      enRevision: 'Under review',
      noOficial: 'This is not official content yet.',
      corregida: 'Corrected',
      original: 'See how it arrived',
      conCorreccion: 'See the correction',
      escritaEn: { es: 'Written in Spanish', en: 'Written in English' },
      aprobar: 'Approve',
      publicar: 'Publish under review',
      corregir: 'Correct',
      rechazar: 'Reject',
      retirar: 'Withdraw',
      choque: 'This changed after the proposal was sent. Choose which one to keep.',
      estaba: 'How it was',
      esta: 'How it is today',
      propone: 'What is proposed',
      eligeAntes: 'Some marked changes still need a choice.',
      yaNoExiste: 'This content was deleted. To approve the proposal, restore it first from the history.',
      nadaQueda: 'With those choices there is no change left. If it is not needed, reject it.',
      hecho: {
        aprobar: 'Approved: it is now official content.',
        publicar: 'Published under review: everyone sees it, with its mark.',
        rechazar: 'Rejected. It stays in the history.',
        retirar: 'Withdrawn. It stays in the history.',
        corregir: 'Correction saved.',
        guardar: 'Saved: it is now official content.'
      },
      alHistorial: 'See the history',
      nadaPorRevisar: 'Nothing left to review here.',
      seAprobo: 'Your proposal was approved and is now official content.',
      noSeAprobo: 'Your proposal was not approved.',
      conservar: 'Keep as a draft',
      entendido: 'Got it',
      motivos: {
        vacia: 'There is no change to send yet.',
        enorme: 'The proposal is too big. Split it into several.',
        repetida: 'You already sent this same proposal and it is waiting for review.',
        limite: 'That nickname already has two proposals waiting. Use another one or wait until they are reviewed. Your changes are kept.',
        'limite-anonimo': 'You already have two anonymous proposals waiting. Enter a nickname to send this one. Your changes are kept.',
        'muchos-nombres': 'Three different nicknames were already used today. Use one of them or send it tomorrow. Your changes are kept.',
        reservado: 'Some changes can only be made by the administrator. Sign in with that account to save them, or remove them to send the rest.'
      },
      tipos: {
        evento: { agregado: 'New event', cambiado: 'Corrected event', quitado: 'Deleted event' },
        era: { agregado: 'New era', cambiado: 'Corrected era', quitado: 'Deleted era' },
        categoria: { agregado: 'New category', cambiado: 'Changed category', quitado: 'Deleted category' },
        guia: { agregado: 'New guide', cambiado: 'Changed guide', quitado: 'Deleted guide' },
        linea: { agregado: 'New inner timeline', cambiado: 'Corrected inner timeline', quitado: 'Deleted inner timeline' },
        postura: { agregado: 'New posture', cambiado: 'Changed posture', quitado: 'Deleted posture' },
        pregunta: { agregado: 'New question', cambiado: 'Changed question', quitado: 'Deleted question' },
        respuesta: { agregado: 'New answer', cambiado: 'Changed answer', quitado: 'Removed answer' },
        union: { agregado: 'New link', quitado: 'Removed link' }
      },
      campos: {
        nombre: 'Name', religiones: 'Religions', documentos: 'Documents', formal: 'Formal question',
        coloquial: 'Everyday question', respuesta: 'Answer', aclaracion: 'Clarification', lleva: 'Leads to',
        pregunta: 'To the question', desde: 'Starts from the posture',
        titulo: 'Title', fecha: 'Date', textoFecha: 'Text of the date', categorias: 'Categories', resumen: 'Summary',
        texto: 'Text', imagen: 'Image', credito: 'Image credit',
        descripcion: 'Description', color: 'Color', categoria: 'Shows the category',
        eventos: 'Events', orden: 'Place in the list', pendiente: 'Review', traduccion: 'English translation',
        visible: 'For visitors', principales: 'Appears in', principal: 'Also in the main timeline',
        lineas: 'Order of its inner timelines'
      },
      vacio: '(empty)'
    }
  };

  function t() { return TEXTOS[UD.idioma()]; }

  function esc(texto) {
    return String(texto == null ? '' : texto).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function trazo(d) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var LAPIZ = trazo('M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4');
  var CERRAR = trazo('M17.5 6.5l-11 11M6.5 6.5l11 11');
  var ANTES = trazo('M14.5 6 8.5 12l6 6');
  var DESPUES = trazo('M9.5 6l6 6-6 6');
  var PALOMA = trazo('M5 12.5l4.5 4.5L19 7.5');
  var MAS = trazo('M12 5.5v13M5.5 12h13');
  var AJUSTES = trazo('M4 7.5h8M17 7.5h3M4 16.5h3M12 16.5h8M17 7.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM12 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z');
  var LIBRO = trazo('M12 7.2C10.2 5.7 7.4 5 4 5v13c3.4 0 6.2.7 8 2.2 1.8-1.5 4.6-2.2 8-2.2V5c-3.4 0-6.2.7-8 2.2zM12 7.2v13');
  var LISTA = trazo('M8.5 6.5H20M8.5 12H20M8.5 17.5H20M4 6.5h.01M4 12h.01M4 17.5h.01');

  // Un texto del resumen puede venir en los dos idiomas.
  function enIdioma(valor, idioma) {
    if (valor && typeof valor === 'object') return valor[idioma || UD.idioma()] || valor.es || '';
    return valor == null ? '' : String(valor);
  }

  function autor(propuesta) {
    return propuesta.nombre || t().anonimo;
  }

  function fecha(iso) {
    return new Date(iso).toLocaleDateString(UD.idioma() === 'en' ? 'en-US' : 'es-MX',
      { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ------------------------------------------- antes y después de un texto --- */

  function palabras(texto) { return texto.match(/\S+\s*/g) || []; }

  // Con las comas aparte: en una lista, la última cosa no cambia porque se agregue otra.
  function palabrasYComas(texto) { return texto.match(/[^\s,]+\s*|,\s*/g) || []; }

  /* Partes iguales, quitadas y agregadas, palabra por palabra (subsecuencia común
     más larga). Lo igual del principio y del final se aparta antes de comparar. */
  function comparar(antes, despues, partir) {
    var a = (partir || palabras)(antes);
    var b = (partir || palabras)(despues);
    var ini = 0;
    while (ini < a.length && ini < b.length && a[ini].trim() === b[ini].trim()) ini++;
    var fin = 0;
    while (fin < a.length - ini && fin < b.length - ini
      && a[a.length - 1 - fin].trim() === b[b.length - 1 - fin].trim()) fin++;
    var x = a.slice(ini, a.length - fin);
    var y = b.slice(ini, b.length - fin);
    var partes = [];
    function poner(tipo, palabra) {
      var ultima = partes[partes.length - 1];
      if (ultima && ultima.tipo === tipo) ultima.palabras.push(palabra);
      else partes.push({ tipo: tipo, palabras: [palabra] });
    }
    a.slice(0, ini).forEach(function (p) { poner('igual', p); });
    if (x.length * y.length > 4e6) {
      x.forEach(function (p) { poner('quitado', p); });
      y.forEach(function (p) { poner('agregado', p); });
    } else {
      var tabla = [];
      var i;
      var j;
      for (i = x.length; i >= 0; i--) {
        tabla[i] = new Uint16Array(y.length + 1);
        for (j = y.length - 1; i < x.length && j >= 0; j--) {
          tabla[i][j] = x[i].trim() === y[j].trim()
            ? tabla[i + 1][j + 1] + 1 : Math.max(tabla[i + 1][j], tabla[i][j + 1]);
        }
      }
      i = 0;
      j = 0;
      while (i < x.length || j < y.length) {
        if (i < x.length && j < y.length && x[i].trim() === y[j].trim()) { poner('igual', y[j]); i++; j++; }
        else if (j >= y.length || (i < x.length && tabla[i + 1][j] >= tabla[i][j + 1])) poner('quitado', x[i++]);
        else poner('agregado', y[j++]);
      }
    }
    a.slice(a.length - fin).forEach(function (p) { poner('igual', p); });
    return partes;
  }

  var ALREDEDOR = 9;

  // De un texto largo solo se muestra lo que cambia, con algunas palabras alrededor.
  function recortar(parte, primera, ultima) {
    var p = parte.palabras;
    if (parte.tipo !== 'igual' || p.length <= ALREDEDOR * 2 + 4) return p.join('');
    if (primera) return '… ' + p.slice(-ALREDEDOR).join('');
    if (ultima) return p.slice(0, ALREDEDOR).join('') + '…';
    return p.slice(0, ALREDEDOR).join('') + '… ' + p.slice(-ALREDEDOR).join('');
  }

  // Un color se muestra, además de escribirse.
  function muestra(valor) {
    return /^#[0-9a-f]{6}$/i.test(valor) ? '<i class="udp-color" style="background:' + valor + '"></i>' + valor : esc(valor);
  }

  function htmlDeCambio(antes, despues) {
    if (/^#[0-9a-f]{6}$/i.test(despues)) {
      return (antes ? '<p class="udp-viejo">' + muestra(antes) + '</p>' : '') + '<p class="udp-nuevo">' + muestra(despues) + '</p>';
    }
    if (!antes) return '<p class="udp-nuevo">' + esc(despues || t().vacio) + '</p>';
    if (!despues) return '<p class="udp-viejo">' + esc(antes) + '</p>';
    if (palabras(antes).length < 14 && palabras(despues).length < 14) {
      return '<p class="udp-viejo">' + esc(antes) + '</p><p class="udp-nuevo">' + esc(despues) + '</p>';
    }
    var partes = comparar(antes, despues, palabrasYComas);
    var iguales = 0;
    partes.forEach(function (parte) { if (parte.tipo === 'igual') iguales += parte.palabras.length; });
    // Si casi todo cambió, palabra por palabra no se entiende.
    if (iguales < Math.max(palabras(antes).length, palabras(despues).length) * .55) {
      return '<p class="udp-viejo">' + esc(antes) + '</p><p class="udp-nuevo">' + esc(despues) + '</p>';
    }
    return '<p class="udp-mixto">' + partes.map(function (parte, i) {
      var sigue = partes[i + 1];
      var texto = esc(recortar(parte, i === 0, !sigue).trim())
        + (sigue && sigue.palabras[0].charAt(0) !== ',' ? ' ' : '');
      if (parte.tipo === 'quitado') return '<del>' + texto + '</del>';
      if (parte.tipo === 'agregado') return '<ins>' + texto + '</ins>';
      return texto;
    }).join('') + '</p>';
  }

  function rotuloDeTipo(cambio) {
    return (t().tipos[cambio.que] || {})[cambio.tipo] || cambio.que;
  }

  function htmlDeCampos(cambio) {
    return (cambio.campos || []).map(function (campo) {
      return '<dt>' + esc(t().campos[campo.campo] || campo.campo) + '</dt><dd>'
        + htmlDeCambio(enIdioma(campo.antes), enIdioma(campo.despues)) + '</dd>';
    }).join('');
  }

  // También la usa la página de revisión, en su historial.
  function htmlDeResumen(resumen) {
    return '<ul class="udp-cambios">' + resumen.map(function (cambio) {
      return '<li class="udp-cambio ' + cambio.tipo + '"><div class="udp-cabeza"><span class="udp-tipo">'
        + esc(rotuloDeTipo(cambio)) + '</span><b>' + esc(enIdioma(cambio.titulo)) + '</b></div><dl>'
        + htmlDeCampos(cambio) + '</dl></li>';
    }).join('') + '</ul>';
  }

  /* ------------------------------------------------------------- montaje --- */

  function montar(herramienta) {
    var h = herramienta;
    var raiz = document.createElement('div');
    raiz.className = 'udp';
    raiz.setAttribute('data-herramienta', h.herramienta);
    raiz.innerHTML = '<div class="udp-abajo"><div class="udp-avisos" role="status"></div>'
      + '<div class="udp-barra ud-grupo" hidden></div></div>'
      + '<section class="udp-panel" role="dialog" hidden></section>';
    document.body.appendChild(raiz);
    var barra = raiz.querySelector('.udp-barra');
    var panel = raiz.querySelector('.udp-panel');
    var cajaAvisos = raiz.querySelector('.udp-avisos');
    // Lo que ocupa la barra, para que cada herramienta no ponga nada debajo.
    new ResizeObserver(function () {
      document.documentElement.style.setProperty('--udp-alto', barra.offsetHeight + 'px');
    }).observe(barra);

    var modo = null;          // null, «enviar», «enviada», «revisar» o «comparar»
    var motivo = null;        // por qué no se pudo enviar
    var confirmando = false;  // si se preguntó antes de descartar
    var corrigiendo = null;   // la propuesta que se corrige
    var revisada = null;     // la propuesta que se revisa o se compara
    var vista = 'propuesta';
    var original = false;
    var actual = -1;          // el cambio al que se llevó la vista
    var elecciones = {};
    var pintado = '';         // lo que muestra el panel
    var cambiandoApodo = false;
    var hecho = null;        // aviso de lo último que se hizo

    // Quien revisa recorre todas; los demás, solo las publicadas.
    function pendientes() {
      return P.lista(h.herramienta).filter(function (p) {
        return p.estado === 'publicada' || (p.estado === 'espera' && modo !== 'comparar');
      }).sort(function (a, b) {
        if (a.estado !== b.estado) return a.estado === 'espera' ? -1 : 1;
        return a.fecha < b.fecha ? -1 : 1;
      });
    }

    function borrador() {
      var b = h.borrador();
      return b && b.resumen.length ? b : null;
    }

    /* ------------------------------------------------------- la barra --- */

    function pintarBarra() {
      var b = borrador();
      var n = b ? b.resumen.length : 0;
      var revisando = P.revisando();
      var enEspera = revisando ? P.enEspera(h.herramienta).length : 0;
      var html = '';
      if (corrigiendo) {
        html = '<span class="udp-texto">' + LAPIZ + esc(t().corrigiendo(autor(corrigiendo))) + '</span>'
          + '<button type="button" class="ud-boton" data-hacer="cancelar-correccion">' + t().cancelar + '</button>'
          + '<button type="button" class="udp-oro" data-hacer="guardar-correccion"' + (n ? '' : ' disabled') + '>'
          + t().guardarCorreccion + '</button>';
      } else if (confirmando && n) {
        html = '<span class="udp-texto">' + esc(t().confirmar(n)) + '</span>'
          + '<button type="button" class="ud-boton" data-hacer="no-descartar">' + t().no + '</button>'
          + '<button type="button" class="ud-boton udp-peligro" data-hacer="descartar">' + t().siDescartar + '</button>';
      } else if (n || h.editando()) {
        var texto = n ? t().hechos(n) : h.pista();
        html = (h.editando() && h.acciones ? h.acciones() : []).map(function (a, i) {
          return '<button type="button" class="' + (i ? 'ud-boton' : 'udp-agregar') + '" data-hacer="propia" data-propia="' + a.id
            + '" title="' + esc(a.texto) + '">' + (a.icono === 'mas' ? MAS : AJUSTES) + '<span>' + esc(a.texto) + '</span>'
            + (a.cuenta ? '<small>' + a.cuenta + '</small>' : '') + '</button>';
        }).join('')
          + (texto ? '<span class="udp-texto' + (n ? '' : ' pista') + '">' + LAPIZ + esc(texto) + '</span>' : '')
          + (n ? '<button type="button" class="ud-boton" data-hacer="confirmar">' + t().descartar + '</button>'
            + '<button type="button" class="udp-oro" data-hacer="abrir-envio">'
            + (revisando ? t().revisarYGuardar : t().revisarYEnviar) + '</button>' : '');
      }
      if (h.editando() && !confirmando) html = botonDeCriterios() + html;
      if (enEspera && !corrigiendo) {
        html += '<button type="button" class="ud-boton udp-por-revisar" data-hacer="revisar">' + LISTA
          + esc(t().porRevisar(enEspera)) + '</button>';
      }
      barra.hidden = !html || !!modo;
      if (barra.innerHTML !== html) barra.innerHTML = html;
    }

    function botonDeCriterios() {
      return h.criterios ? '<button type="button" class="ud-boton udp-criterios" data-hacer="criterios" title="' + esc(h.criterios.texto()) + '">'
        + LIBRO + '<span>' + esc(h.criterios.texto()) + '</span></button>' : '';
    }

    /* ------------------------------------------------------ los avisos --- */

    function pintarAvisos() {
      var html = '';
      if (hecho) {
        html += '<div class="udp-aviso">' + PALOMA + '<span>' + esc(hecho.texto) + '</span>'
          + (hecho.historial ? '<a href="' + UD.direcciones.revision + '" data-plataforma>' + t().alHistorial + '</a>' : '')
          + '<button type="button" class="ud-boton" data-hacer="cerrar-aviso" aria-label="' + t().cerrar + '">' + CERRAR + '</button></div>';
      }
      if (!P.revisando() && !modo) {
        P.porAvisar(h.herramienta).forEach(function (p) {
          var aprobada = p.estado === 'aprobada';
          html += '<div class="udp-aviso" data-id="' + p.id + '"><span>'
            + esc(aprobada ? t().seAprobo : t().noSeAprobo) + '</span>'
            + (aprobada ? '' : '<button type="button" class="ud-boton udp-si" data-hacer="conservar">' + t().conservar + '</button>')
            + '<button type="button" class="ud-boton" data-hacer="entendido">'
            + (aprobada ? t().entendido : t().descartar) + '</button></div>';
        });
      }
      cajaAvisos.innerHTML = html;
    }

    var relojAviso = null;
    function avisar(texto, historial) {
      hecho = { texto: texto, historial: historial };
      clearTimeout(relojAviso);
      relojAviso = setTimeout(function () { hecho = null; pintarAvisos(); }, 7000);
      pintarAvisos();
    }

    /* ------------------------------------------------------- el panel --- */

    function encabezado(titulo, medio) {
      return '<header class="udp-encabezado"><h2>' + titulo + '</h2>' + (medio || '')
        + '<button type="button" class="ud-boton udp-cerrar" data-hacer="cerrar" title="' + t().cerrar
        + '" aria-label="' + t().cerrar + '">' + CERRAR + '</button></header>';
    }

    function listaDeCambios(resumen, extra) {
      return '<h3>' + t().cambios + '</h3><ul class="udp-cambios">' + resumen.map(function (cambio, i) {
        return '<li class="udp-cambio ' + cambio.tipo + (i === actual ? ' actual' : '') + '" data-i="' + i + '">'
          + '<div class="udp-cabeza"><span class="udp-tipo">' + esc(rotuloDeTipo(cambio)) + '</span>'
          + '<b>' + esc(enIdioma(cambio.titulo)) + '</b>'
          + '<button type="button" class="ud-boton" data-hacer="ir">' + t().ver + '</button>'
          + (extra && extra.quitar ? '<button type="button" class="ud-boton" data-hacer="quitar">' + t().quitar + '</button>' : '')
          + '</div><dl>' + (extra && extra.campos ? extra.campos(cambio, i) : htmlDeCampos(cambio)) + '</dl></li>';
      }).join('') + '</ul>';
    }

    /* El apodo se lee como una leyenda, para que nadie lo cambie sin querer; al
       tocarlo se vuelve un campo. */
    function htmlDeApodo() {
      if (cambiandoApodo) {
        return '<label class="udp-apodo"><span>' + t().propones + '</span>'
          + '<input type="text" name="nombre" maxlength="60" autocomplete="nickname" value="' + esc(P.nombre())
          + '" placeholder="' + t().anonimo + '"></label>';
      }
      return '<button type="button" class="udp-apodo" data-hacer="cambiar-apodo" title="' + t().cambiarApodo + '">'
        + '<span>' + t().propones + '</span> <b>' + esc(P.nombre() || t().anonimo) + '</b>' + LAPIZ + '</button>';
    }

    // Solo se repinta la leyenda: quien toca «Enviar» con el campo abierto no pierde su clic.
    function guardarApodo() {
      if (!cambiandoApodo) return;
      P.ponNombre(valor('nombre'));
      cambiandoApodo = false;
      motivo = null;
      panel.querySelector('.udp-apodo').outerHTML = htmlDeApodo();
      pintado = htmlDeEnvio();
    }

    function htmlDeEnvio() {
      var b = borrador();
      var directo = P.revisando();
      return encabezado(directo ? t().guardar : t().enviar) + (directo ? '' : htmlDeApodo())
        + '<div class="udp-cuerpo">' + listaDeCambios(b ? b.resumen : [], { quitar: !!h.quitar })
        + (directo ? '' : '<label class="udp-campo"><span>' + t().comentario + '</span>'
          + '<textarea name="comentario" rows="3" maxlength="1000" placeholder="' + t().comentarioEjemplo + '"></textarea></label>')
        + '</div><footer class="udp-pie">'
        + (motivo ? '<p class="udp-error" role="alert">' + t().motivos[motivo] + '</p>' : '')
        + '<button type="button" class="ud-boton" data-hacer="cerrar">' + t().cancelar + '</button>'
        + '<button type="button" class="udp-oro" data-hacer="' + (directo ? 'guardar' : 'enviar') + '"' + (b ? '' : ' disabled') + '>'
        + (directo ? t().guardar : t().enviar) + '</button></footer>';
    }

    function htmlDeEnviada() {
      return encabezado('')
        + '<div class="udp-cuerpo udp-enviada"><span class="udp-sello">' + PALOMA + '</span><h3>' + t().enviada + '</h3><p>'
        + t().enviadaTexto + '</p></div>'
        + '<footer class="udp-pie"><button type="button" class="udp-oro" data-hacer="cerrar">' + t().listo + '</button></footer>';
    }

    /* Los campos que ya no dicen lo mismo que cuando se hizo la propuesta. */
    function choques(p) {
      var encontrados = {};
      if (p.estado !== 'espera' && p.estado !== 'publicada') return encontrados;
      p.resumen.forEach(function (cambio, i) {
        if (cambio.tipo === 'agregado') return;
        (cambio.campos || []).forEach(function (campo) {
          var idioma = typeof campo.antes === 'object' ? 'es' : p.idioma;
          var hoy = h.actual(cambio, campo.campo, idioma);
          if (hoy === undefined) return;
          if (hoy === null) { encontrados[i + '.'] = { falta: true }; return; }
          var limpio = function (v) { return String(v || '').replace(/\s+/g, ' ').trim(); };
          if (limpio(hoy) === limpio(enIdioma(campo.antes, idioma))) return;
          if (limpio(hoy) === limpio(enIdioma(campo.despues, idioma))) return;
          var visto = typeof campo.antes === 'object' ? h.actual(cambio, campo.campo, UD.idioma()) : hoy;
          encontrados[i + '.' + campo.campo] = { hoy: visto, cambio: cambio, campo: campo.campo };
        });
      });
      return encontrados;
    }

    function camposConChoque(conflictos) {
      return function (cambio, i) {
        if (conflictos[i + '.']) return '<dd class="udp-choque">' + t().yaNoExiste + '</dd>';
        return (cambio.campos || []).map(function (campo) {
          var clave = i + '.' + campo.campo;
          var rotulo = '<dt>' + esc(t().campos[campo.campo] || campo.campo) + '</dt>';
          if (!conflictos[clave]) {
            return rotulo + '<dd>' + htmlDeCambio(enIdioma(campo.antes), enIdioma(campo.despues)) + '</dd>';
          }
          var opcion = function (valor, nombre, texto) {
            return '<label><input type="radio" name="e-' + esc(clave) + '" data-clave="' + esc(clave) + '" value="' + valor + '"'
              + (elecciones[clave] === valor ? ' checked' : '') + '><span><b>' + nombre + '</b>' + esc(texto || t().vacio) + '</span></label>';
          };
          return rotulo + '<dd class="udp-choque"><p>' + t().choque + '</p>'
            + '<div class="udp-estaba"><b>' + t().estaba + '</b>' + esc(enIdioma(campo.antes) || t().vacio) + '</div>'
            + opcion('actual', t().esta, conflictos[clave].hoy) + opcion('propuesto', t().propone, enIdioma(campo.despues)) + '</dd>';
        }).join('');
      };
    }

    // Lo propio que aún no se envía se ve en la gráfica junto con la propuesta, así
    // que también se dice aquí.
    function htmlDeLoPropio() {
      var b = borrador();
      if (!b) return '';
      return '<h3>' + (P.revisando() ? t().tuyosSinGuardar : t().tuyosSinEnviar) + '</h3><ul class="udp-cambios">'
        + b.resumen.map(function (cambio, i) {
          return '<li class="udp-cambio ' + cambio.tipo + '"><div class="udp-cabeza"><span class="udp-tipo">'
            + esc(rotuloDeTipo(cambio)) + '</span><b>' + esc(enIdioma(cambio.titulo)) + '</b>'
            + '<button type="button" class="ud-boton" data-hacer="ir-a-lo-propio" data-propio="' + i + '">' + t().ver + '</button></div><dl>'
            + htmlDeCampos(cambio) + '</dl></li>';
        }).join('') + '</ul>';
    }

    // Lo que se está leyendo: la propuesta, o cómo venía antes de corregirla.
    function leida() {
      if (!original || !revisada.original) return revisada;
      var como = Object.assign({}, revisada, revisada.original);
      return como;
    }

    // El panel lee la propuesta sobre la gráfica, para decidir o solo para comparar.
    function leyendo() { return modo === 'revisar' || modo === 'comparar'; }

    function htmlDePaso(p) {
      var todas = pendientes();
      var i = todas.findIndex(function (otra) { return otra.id === p.id; });
      return '<div class="udp-paso">'
        + '<button type="button" class="ud-boton" data-hacer="anterior" title="' + t().anterior + '"' + (i > 0 ? '' : ' disabled') + '>' + ANTES + '</button>'
        + '<span>' + t().de(i + 1, todas.length) + '</span>'
        + '<button type="button" class="ud-boton" data-hacer="siguiente" title="' + t().siguiente + '"' + (i < todas.length - 1 ? '' : ' disabled') + '>' + DESPUES + '</button></div>';
    }

    function htmlDeAutor(p, marcas) {
      return '<div class="udp-autor"><b>' + esc(autor(p)) + '</b><span>' + fecha(p.fecha) + ' · ' + t().escritaEn[p.idioma] + '</span>'
        + marcas.map(function (m) { return '<i>' + m + '</i>'; }).join('')
        + (revisada.original && modo === 'revisar' ? '<button type="button" class="ud-boton udp-si" data-hacer="original">' + (original ? t().conCorreccion : t().original) + '</button>' : '')
        + '</div>';
    }

    function htmlDeVistas() {
      return '<div class="udp-vistas" role="group">' + ['propuesta', 'hoy'].map(function (v) {
        return '<button type="button" data-hacer="vista" data-vista="' + v + '" aria-pressed="' + (vista === v) + '">'
          + (v === 'hoy' ? t().hoy : t().quedaria) + '</button>';
      }).join('') + '</div>';
    }

    /* Lo que ve cualquiera al tocar el sello de algo publicado bajo revisión: lo
       mismo que ve quien revisa, sin decidir. El comentario y cómo venía antes de
       corregirla son para quien revisa. */
    function htmlDeComparacion() {
      var p = leida();
      var enLista = p.estado === 'publicada' && pendientes().length > 1;
      return encabezado(t().enRevision, enLista ? htmlDePaso(p) : '')
        + '<div class="udp-cuerpo">' + htmlDeAutor(p, p.original && p.estado === 'publicada' ? [t().corregida] : [])
        + '<p class="udp-nota">' + t().noOficial + '</p>'
        + htmlDeVistas() + listaDeCambios(p.resumen) + htmlDeLoPropio() + '</div>';
    }

    function htmlDeRevision() {
      var p = leida();
      var conflictos = choques(p);
      var claves = Object.keys(conflictos);
      var falta = claves.some(function (c) { return conflictos[c].falta; });
      var sinElegir = claves.some(function (c) { return !elecciones[c]; });
      var marcas = [];
      if (p.estado === 'publicada') marcas.push(t().publicada);
      if (p.original) marcas.push(t().corregida);
      var boton = function (hacer, texto, clase, apagado) {
        return '<button type="button" class="' + clase + '" data-hacer="' + hacer + '"' + (apagado ? ' disabled' : '') + '>' + texto + '</button>';
      };
      return encabezado(t().revision, htmlDePaso(p))
        + '<div class="udp-cuerpo">' + htmlDeAutor(p, marcas)
        + (p.comentario ? '<blockquote>' + esc(enIdioma(p.comentario)) + '</blockquote>' : '')
        + htmlDeVistas() + botonDeCriterios()
        + listaDeCambios(p.resumen, { campos: camposConChoque(conflictos) }) + htmlDeLoPropio() + '</div>'
        + '<footer class="udp-pie udp-decidir">'
        + (motivo || (sinElegir && !falta) ? '<p class="udp-error">' + (motivo ? t()[motivo] : t().eligeAntes) + '</p>' : '')
        + boton('aprobar', t().aprobar, 'udp-oro', falta || sinElegir || original)
        + (p.estado === 'espera' ? boton('publicar', t().publicar, 'udp-borde', falta || original) : '')
        + boton('corregir', t().corregir, 'udp-borde', original)
        + boton(p.estado === 'espera' ? 'rechazar' : 'retirar', p.estado === 'espera' ? t().rechazar : t().retirar, 'udp-borde udp-peligro')
        + '</footer>';
    }

    function pintarPanel() {
      var cambia = panel.hidden === !!modo;
      panel.hidden = !modo;
      if (cambia && h.alAbrirPanel) h.alAbrirPanel(!!modo);
      var html = !modo ? '' : modo === 'enviar' ? htmlDeEnvio() : modo === 'enviada' ? htmlDeEnviada()
        : modo === 'comparar' ? htmlDeComparacion() : htmlDeRevision();
      // Sin cambios no se vuelve a pintar: alguien puede estar escribiendo.
      if (html === pintado) return;
      pintado = html;
      if (!modo) { panel.innerHTML = ''; return; }
      var previo = { nombre: valor('nombre'), comentario: valor('comentario') };
      var cuerpo = panel.querySelector('.udp-cuerpo');
      var alto = cuerpo ? cuerpo.scrollTop : 0;
      panel.innerHTML = html;
      panel.setAttribute('aria-label', modo === 'revisar' ? t().revision : modo === 'comparar' ? t().enRevision : t().enviar);
      cuerpo = panel.querySelector('.udp-cuerpo');
      if (cuerpo) cuerpo.scrollTop = alto;
      if (modo === 'enviar' && !P.revisando()) {
        var campo = panel.querySelector('[name="nombre"]');
        if (campo && previo.nombre != null) campo.value = previo.nombre;
        panel.querySelector('[name="comentario"]').value = previo.comentario || '';
      }
    }

    function valor(nombre) {
      var campo = panel.querySelector('[name="' + nombre + '"]');
      return campo ? campo.value : null;
    }

    function pintar() {
      pintarPanel();
      pintarBarra();
      pintarAvisos();
    }

    function cerrar() {
      var leia = leyendo();
      modo = null;
      motivo = null;
      revisada = null;
      actual = -1;
      pintar();
      if (leia) h.mostrar(null);
    }

    /* ---------------------------------------------- revisar y comparar --- */

    // Lo publicado lo compara cualquiera; lo que sigue en espera, solo quien lo envió.
    function comparable(p) { return p.estado === 'publicada' || (p.estado === 'espera' && p.mia); }

    // `nodo`: de cuál de sus cambios se parte; sin él, del primero.
    function abrirRevision(p, nodo) {
      if (!p) return;
      modo = P.revisando() ? 'revisar' : 'comparar';
      revisada = p;
      vista = 'propuesta';
      original = false;
      motivo = null;
      elecciones = {};
      actual = 0;
      pintar();
      h.mostrar(p, vista);
      llevarA(Math.max(0, p.resumen.findIndex(function (cambio) { return cambio.nodo === nodo; })));
    }

    function llevarA(i) {
      actual = i;
      panel.querySelectorAll('.udp-cambio').forEach(function (li, n) { li.classList.toggle('actual', n === i); });
      var cambio = (leyendo() ? leida() : borrador()).resumen[i];
      if (!cambio) return;
      // Lo borrado solo existe en la vista de hoy, y lo nuevo solo en la otra.
      if (leyendo() && cambio.tipo !== 'cambiado') {
        var necesaria = cambio.tipo === 'quitado' ? 'hoy' : 'propuesta';
        if (vista !== necesaria) ponVista(necesaria);
      }
      h.irA(cambio, leyendo() ? vista : 'propuesta');
    }

    // La lista de lo propio, desde el sello de uno de sus cambios o desde la barra.
    function abrirEnvio(nodo) {
      var b = borrador();
      if (corrigiendo || (leyendo() && !b)) return;
      if (leyendo()) cerrar();
      modo = 'enviar';
      motivo = null;
      cambiandoApodo = false;
      actual = nodo && b ? b.resumen.findIndex(function (cambio) { return cambio.nodo === nodo; }) : -1;
      pintar();
      var senalado = panel.querySelector('.udp-cambio.actual');
      if (senalado) senalado.scrollIntoView({ block: 'nearest' });
    }

    function ponVista(nueva) {
      vista = nueva;
      h.mostrar(leida(), vista);
      pintarPanel();
    }

    function vecina(salto) {
      var todas = pendientes();
      var i = todas.findIndex(function (p) { return p.id === revisada.id; });
      return todas[i + salto];
    }

    function decidir(accion) {
      var p = revisada;
      var conflictos = choques(p);
      var descartados = Object.keys(conflictos).filter(function (c) { return elecciones[c] === 'actual'; });
      if (accion === 'aprobar' && descartados.length) {
        var quedan = h.sinCampos(p, descartados.map(function (c) { return conflictos[c]; }));
        if (!quedan.resumen.length) { motivo = 'nadaQueda'; pintarPanel(); return; }
        P.decidir(p.id, 'corregir', quedan);
      }
      var otra = vecina(1) || vecina(-1);
      if (!P.decidir(p.id, accion)) return;
      if (accion === 'publicar') abrirRevision(P.una(p.id));
      else if (otra) abrirRevision(P.una(otra.id));
      else cerrar();
      avisar(t().hecho[accion] + (otra || accion === 'publicar' ? '' : ' ' + t().nadaPorRevisar), true);
    }

    function empezarCorreccion() {
      corrigiendo = revisada;
      modo = null;
      actual = -1;
      h.mostrar(null);
      h.ponBorrador(corrigiendo);
      pintar();
      h.irA(corrigiendo.resumen[0], 'propuesta');
    }

    function terminarCorreccion(guardar) {
      var p = corrigiendo;
      var b = borrador();
      corrigiendo = null;
      h.vaciar();
      if (guardar && b) P.decidir(p.id, 'corregir', b);
      abrirRevision(P.una(p.id));
      if (guardar) avisar(t().hecho.corregir);
    }

    /* ------------------------------------------------------- acciones --- */

    var ACCIONES = {
      'propia': function (el) {
        h.acciones().find(function (a) { return a.id === el.getAttribute('data-propia'); }).hacer();
      },
      'criterios': function () { h.criterios.abrir(); },
      'confirmar': function () { confirmando = true; pintarBarra(); },
      'no-descartar': function () { confirmando = false; pintarBarra(); },
      'descartar': function () { confirmando = false; h.vaciar(); pintar(); },
      'abrir-envio': function () { abrirEnvio(); },
      'ir-a-lo-propio': function (el) {
        var cambio = borrador().resumen[Number(el.getAttribute('data-propio'))];
        var necesaria = cambio.tipo === 'quitado' ? 'hoy' : cambio.tipo === 'agregado' ? 'propuesta' : vista;
        if (vista !== necesaria) ponVista(necesaria);
        h.irA(cambio, vista);
      },
      'cerrar': cerrar,
      'cerrar-aviso': function () { hecho = null; pintarAvisos(); },
      'revisar': function () { abrirRevision(pendientes()[0]); },
      'anterior': function () { abrirRevision(vecina(-1)); },
      'siguiente': function () { abrirRevision(vecina(1)); },
      'original': function () { original = !original; h.mostrar(leida(), vista); pintarPanel(); },
      'vista': function (el) { ponVista(el.getAttribute('data-vista')); },
      'ir': function (el, i) { llevarA(i); },
      'quitar': function (el, i) {
        h.quitar(borrador().resumen[i]);
        actual = -1;
        if (borrador()) pintar(); else cerrar();
      },
      'cambiar-apodo': function () {
        cambiandoApodo = true;
        pintarPanel();
        panel.querySelector('[name="nombre"]').select();
      },
      'enviar': function () {
        var b = borrador();
        if (!b) return;
        guardarApodo();
        // Quien administra pudo salir de su cuenta con el borrador a medias.
        motivo = h.reservado && b.resumen.some(h.reservado) ? 'reservado' : P.enviar({
          herramienta: h.herramienta, cambios: b.cambios, resumen: b.resumen,
          nombre: P.nombre(), comentario: valor('comentario')
        }).motivo || null;
        if (motivo) { pintarPanel(); return; }
        modo = 'enviada';
        h.vaciar();
        pintar();
      },
      'guardar': function () {
        var b = borrador();
        if (!b) return;
        P.guardarDirecto({ herramienta: h.herramienta, cambios: b.cambios, resumen: b.resumen });
        h.vaciar();
        cerrar();
        avisar(t().hecho.guardar, true);
      },
      'cancelar-correccion': function () { terminarCorreccion(false); },
      'guardar-correccion': function () { terminarCorreccion(true); },
      'aprobar': function () { decidir('aprobar'); },
      'publicar': function () { decidir('publicar'); },
      'rechazar': function () { decidir('rechazar'); },
      'retirar': function () { decidir('retirar'); },
      'corregir': empezarCorreccion,
      'conservar': function (el, i, id) { h.ponBorrador(P.una(id)); P.darPorVista(id); },
      'entendido': function (el, i, id) { P.darPorVista(id); }
    };

    raiz.addEventListener('click', function (evento) {
      var el = evento.target.closest('[data-hacer]');
      if (!el || el.disabled) return;
      var li = el.closest('[data-i]');
      var aviso = el.closest('[data-id]');
      ACCIONES[el.getAttribute('data-hacer')](el, li ? Number(li.getAttribute('data-i')) : -1,
        aviso && aviso.getAttribute('data-id'));
    });
    raiz.addEventListener('change', function (evento) {
      var clave = evento.target.getAttribute('data-clave');
      if (!clave) return;
      elecciones[clave] = evento.target.value;
      motivo = null;
      pintarPanel();
    });
    raiz.addEventListener('focusout', function (evento) {
      if (evento.target.name === 'nombre' && panel.contains(evento.target)) guardarApodo();
    });
    // Los atajos de la herramienta no funcionan mientras se escribe aquí.
    raiz.addEventListener('keydown', function (evento) {
      evento.stopPropagation();
      if (evento.target.name === 'nombre') {
        if (evento.key === 'Escape') evento.target.value = P.nombre();
        if (evento.key === 'Escape' || evento.key === 'Enter') evento.target.blur();
        return;
      }
      if (evento.key === 'Escape' && modo) cerrar();
    });

    P.alCambiar(function () {
      if (revisada) revisada = P.una(revisada.id) || revisada;
      // Si quien corrige sale de su cuenta, la propuesta queda como estaba.
      if (corrigiendo && !P.revisando()) { corrigiendo = null; h.vaciar(); }
      // Quien revisaba salió de su cuenta, o lo que se comparaba ya se decidió.
      if ((modo === 'revisar' && !P.revisando())
        || (modo === 'comparar' && (P.revisando() || !comparable(revisada)))) { cerrar(); return; }
      pintar();
    });
    UD.alCambiarIdioma(pintar);
    pintar();

    // Con ese enlace, quien no revisa solo puede comparar una ya publicada.
    var pedida = PEDIDA && P.una(PEDIDA[1]);
    if (pedida && pedida.herramienta === h.herramienta
      && (pedida.estado === 'publicada' || (pedida.estado === 'espera' && P.revisando()))) abrirRevision(pedida);

    return {
      refrescar: function () {
        pintarBarra();
        if (modo === 'enviar') pintarPanel();
      },
      abrirEnvio: abrirEnvio,
      abrirPublicada: function (id, nodo) { if (!corrigiendo) abrirRevision(P.una(id), nodo); },
      cerrar: cerrar
    };
  }

  /* Lo que el panel tapa de la pantalla, para que la vista se acomode al lado (o
     arriba, en un teléfono). */
  function tapado() {
    var panel = document.querySelector('.udp-panel:not([hidden])');
    if (!panel) return { derecha: 0, abajo: 0 };
    var caja = panel.getBoundingClientRect();
    return caja.width > innerWidth * .8
      ? { derecha: 0, abajo: innerHeight - caja.top } : { derecha: innerWidth - caja.left, abajo: 0 };
  }

  P.montar = montar;
  P.tapado = tapado;
  P.comparar = comparar;
  P.htmlDeResumen = htmlDeResumen;
  P.rotuloDeTipo = rotuloDeTipo;
})(window);
