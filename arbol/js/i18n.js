/* Textos de la interfaz y de los datos en cada idioma. Cuál se usa lo decide
   compartido/plataforma.js; un enlace con ?lang=en se abre en inglés.
   Los textos del árbol salen de js/traducciones-en.js (generado al convertir
   el Markdown) y, si falta alguno, de MyMemory; los de la UI viven en este
   diccionario. */

(function (global) {
  'use strict';

  var Arbol = global.Arbol || (global.Arbol = {});
  var CLAVE_TRAD = 'arbol-posturas/traducciones/v1';
  var UI = {
    es: {
      tituloPagina: 'Análisis de posturas y creencias',
      ariaLienzo: 'Análisis interactivo de posturas y creencias',
      ajustarTitle: 'Ajustar el árbol a la ventana (F)',
      reorganizarTitle: 'Restaurar las posiciones automáticas (R)',
      recorridoTitle: 'Cómo se revelan las ramas (A para ciclar; Ctrl+← / Ctrl+→ en pantallas anchas)',
      recorridoAria: 'Modo de recorrido',
      cuestionario: 'Cuestionario',
      indagatorio: 'Indagatorio',
      limpio: 'Limpio',
      exploracion: 'Exploración libre',
      completo: 'Árbol completo',
      edicion: 'Edición',
      resaltados: 'resaltados',
      encuadrarResaltados: 'Encuadrar todos los nodos resaltados (H)',
      quitarResaltados: 'Quitar todos los resaltados',
      explorando: 'Explorando: {nombre}',
      explorandoCerrar: 'Dejar de explorar y volver a tu árbol',
      creencias: 'Creencias',
      creenciasTitle: 'Explorador de creencias (C / Ctrl+F)',
      exportar: 'Exportar',
      exportarTitle: 'Exportar, compartir o descargar una imagen',
      exportarUrl: 'Compartir vista actual (URL)',
      exportarMd: 'Markdown',
      exportarSvg: 'Imagen SVG',
      exportarPng: 'Imagen PNG',
      reiniciarTitle: 'Borrar respuestas, resaltados, anclajes y cambios locales del árbol',
      reiniciarTitulo: 'Reiniciar el árbol',
      reiniciarTexto: 'Se van a borrar <b>todos los cambios y personalizaciones</b> que hayas hecho a mano en el árbol '
        + '(nombres, preguntas, ramas, tamaños y posiciones), además de <b>{respuestas}</b>, '
        + '<b>{resaltados}</b> y <b>{anclajes}</b> del recorrido. También se olvidan en este navegador. '
        + 'El tema y el documento canónico no se tocan.',
      reiniciarAceptar: 'Borrar todo',
      nRespuesta: '{n} respuesta',
      nRespuestas: '{n} respuestas',
      nResaltado: '{n} resaltado',
      nResaltados: '{n} resaltados',
      nAnclaje: '{n} anclaje',
      nAnclajes: '{n} anclajes',
      pista: '<kbd>Rueda</kbd> zoom · <kbd>Arrastrar</kbd> mover o anclar · <kbd>Doble clic</kbd> ficha completa · <kbd>Ctrl</kbd>+<kbd>Clic</kbd> resaltar',
      detalle: 'Detalle',
      compararTab: 'Comparar',
      analisis: 'Análisis profundo',
      apVolverArbol: '◀ Árbol',
      apVolverArbolTitle: 'Contraer el análisis y volver al árbol',
      apCerrar: '✕ Cerrar',
      apCerrarTitle: 'Cerrar el análisis y volver al cuestionario',
      apAmpliar: 'Ampliar para leer',
      apReducir: 'Reducir',
      apPestana: 'Análisis',
      apPestanaTitle: 'Volver al análisis profundo',
      apFormaMarkdown: 'Markdown',
      apFormaArgdown: 'Argdown',
      apFormaDiagrama: 'Diagrama',
      apVerCodigo: '</> Ver código',
      apVerDocumento: '◀ Ver documento',
      apSinSeleccion: 'Selecciona una pregunta o una postura del árbol para estudiar su análisis.',
      apSinDocumento: 'Esta pregunta o postura todavía no tiene un documento de análisis.',
      apInvitaPadre: 'Esta postura responde a «{p}». ¿Quieres analizar esa disyuntiva?',
      apAbrirPadre: 'Analizar la disyuntiva',
      apVolverPostura: '◀ Volver a «{p}»',
      apAportarAnalisis: 'Aportar un análisis',
      apSinArgdown: 'Este documento todavía no tiene diagrama: su argumentación aún no sigue la estructura de la plantilla de análisis.',
      apAportarDocumento: 'Aportar en este documento',
      apSinIngles: 'Este documento todavía no tiene versión en inglés.',
      apRecursos: 'Recursos para profundizar',
      apLineaTiempo: 'En la línea del tiempo',
      apVerEnLinea: 'Ver en la línea del tiempo',
      apZoomMas: 'Acercar',
      apZoomMenos: 'Alejar',
      apZoomAjustar: 'Ajustar a la vista (doble clic)',
      panelCerrar: 'Cerrar panel',
      panelAsa: 'Arrastrar para cambiar el ancho',
      buscarPlaceholder: 'Buscar tradición, postura o pregunta…',
      modoCompacto: 'Modo compacto',
      limpiarSeleccion: 'Limpiar selección',
      religionesInertes: 'En el cuestionario las tradiciones quedan en pausa: '
        + 'su recorrido termina en una postura concreta y mezclarlo con el tuyo '
        + 'te plantearía preguntas de ramas opuestas.',
      explorarPostura: 'Explorar',
      explorarTodas: 'Explorar todas',
      filtrarPosturas: 'Filtrar posturas',
      posturasDe: 'Posturas de: {nombre}',
      quitarFiltro: 'Quitar filtro',
      irComparar: 'Comparar →',
      irAnalizar: 'Analizar →',
      tradicionesTitulo: 'Tradiciones y sistemas de creencias',
      posturasTitulo: 'Posturas',
      soloDesacuerdos: 'Solo desacuerdos',
      profundidad: 'Profundidad',
      toda: 'Toda',
      niveles3: '3 niveles',
      niveles5: '5 niveles',
      niveles8: '8 niveles',
      copiar: 'Copiar',
      csv: 'Exportar CSV',
      json: 'Exportar JSON',
      cancelar: 'Cancelar',
      eliminar: 'Eliminar',
      cargando: 'Cargando el árbol…',
      panelVacio: 'Selecciona un nodo del árbol para ver su ficha completa.',
      bienvenida: 'Lo importante es no dejar de hacerse preguntas. La curiosidad tiene su propia razón de existir.',
      bienvenidaFuente: 'Albert Einstein',
      tambien: 'También: {lista}',
      posturasSostenidas: '{n} postura sostenida',
      posturasSostenidasPlural: '{n} posturas sostenidas',
      ningunaTradicion: 'Ninguna tradición coincide con la búsqueda.',
      ningunaPosturaSuelta: 'Ninguna postura coincide con la búsqueda.',
      notaSinAfiliacion: 'Toda postura nombrada del árbol, con tradición o sin ella. Al elegirla se compara por el recorrido de respuestas que lleva de la raíz hasta ella, sin arrastrar las demás posturas de su tradición.',
      seleccionActiva: 'Selección activa',
      seleccionVacia: 'Selecciona una o varias tradiciones para desplegar su camino en el árbol e iluminarlo desde la raíz. Puedes combinarlas con posturas concretas para compararlas entre sí.',
      tambienAparece: 'También aparece como: {lista}',
      posturaSinTradicion: 'Postura sin tradición registrada; se compara por el recorrido de respuestas que la alcanza desde la raíz.',
      posturaDeTradicion: 'Postura sostenida por {lista}; aquí se compara sola, por el recorrido de respuestas que la alcanza desde la raíz.',
      adhesionTentativa: 'adhesión tentativa',
      respuestasHeredadas: '{n} respuestas heredadas hasta la raíz',
      notasHistoricas: 'Notas históricas',
      chincheta: 'Nodo anclado',
      asaNodo: 'Mover tarjeta',
      definicion: 'Definición',
      definicionBuscando: 'Consultando Wikipedia…',
      definicionVacia: 'Wikipedia no tiene (o no alcanzó) una ficha para este término.',
      definicionOffline: 'Sin conexión: no se pudo consultar Wikipedia.',
      fuenteWikipedia: 'Fuente: Wikipedia',
      religionesRama: 'Religiones y tradiciones de esta rama',
      posturasRama: 'Posturas de esta rama',
      ningunaRegistrada: 'ninguna registrada',
      sostenidaPor: 'Sostenida por',
      nodosDebajo: 'El número de la tarjeta son {n} nodos que cuelgan debajo.',
      nodosDebajoUno: 'El número de la tarjeta es 1 nodo que cuelga debajo.',
      nodosDebajoCero: 'Ningún nodo cuelga debajo: es una hoja del árbol.',
      ramaAbre: 'Abre {n} nodos del árbol.',
      ramaAbreUno: 'Abre 1 nodo del árbol.',
      quizProgreso: 'Pregunta {actual} · {respondidas} respondidas',
      quizDesde: 'Desde',
      quizAnalisis: 'Análisis de la pregunta',
      quizAnalisisVacio: 'Todavía no hay un análisis profundo vinculado a esta pregunta.',
      quizAnalisisAbrir: 'Abrir nota de análisis',
      quizAnalisisPanel: 'Abrir el análisis profundo',
      quizAclaraciones: 'Aclaraciones',
      quizAclaracionesVacio: 'No hay notas de aclaración vinculadas a estas posturas.',
      quizAclaracionAbrir: 'Abrir nota',
      mdCargando: 'Cargando nota…',
      mdError: 'No se pudo cargar esta nota. Prueba el enlace externo.',
      mdVacio: 'No hay contenido en esta nota.',
      mdDocumento: 'Documento',
      mdDocumentos: 'Documentos relacionados',
      mdExpandir: 'Nota',
      quizRespuestas: 'Elige una respuesta',
      quizTradicionesSi: 'Tradiciones que suelen tomar este camino',
      quizTradicionesTotal: '({n} en total)',
      quizPosturaDestino: 'Lleva a',
      quizSinTradicion: 'Sin tradición registrada en el documento',
      quizAtras: 'Anterior',
      quizSaltarArbol: 'Ver en el árbol',
      quizReiniciar: 'Empezar de nuevo',
      quizContinuar: 'Continuar',
      quizVerReporte: 'Ver mi recorrido',
      quizReporteTitulo: 'Tu mapa de posturas',
      quizReporteIntro: 'Según tus respuestas, estas son las posturas con las que más te identificas.',
      quizPosturasEspecificas: 'Posturas más específicas alcanzadas',
      quizSinPosturaNombrada: 'Ninguna postura con nombre en este recorrido.',
      quizPosturasCamino: 'Posturas que están alineadas con tus creencias',
      quizRelacion: 'Cómo llegaste aquí',
      quizRelacionDesde: 'Desciende de «{postura}».',
      quizRelacionRespuesta: 'Respondiste «{respuesta}» a: {pregunta}',
      quizRelacionPregunta: 'Vinculada a la pregunta: {pregunta}',
      quizTerminoSugerido: 'término sugerido',
      quizDenominacionDuda: 'denominación en duda',
      quizPasoCamino: 'Paso {n} del recorrido',
      quizReligionesEncaje: 'Tradiciones que encajan con tu postura',
      quizReligionesCercanas: 'Otras tradiciones afines',
      quizReligionesCercanasIntro: 'No sostienen exactamente tu postura, pero comparten parte de tus respuestas. La afinidad pondera cada coincidencia según qué tan segur@ respondiste.',
      quizCoincidencias: '{n} de {total} respuestas coinciden',
      quizAfinidad: 'afinidad {pct} %',
      quizSinCercanas: 'Ninguna otra tradición del documento comparte suficientes respuestas contigo.',
      quizGrupoSinNombre: 'Postura sin nombre: «{pregunta}» → {respuesta}',
      quizGrupoOtras: 'Otras posturas de tu recorrido',
      quizCercaTitulo: 'A una respuesta de distancia',
      quizCercaIntro: 'Coinciden contigo en todo su camino menos en una pregunta.',
      quizCercaRespuestas: 'Su respuesta: {suya} · la tuya: {tuya}',
      quizCercaDuda: 'aquí dudaste',
      quizDifierenEn: 'Difieren en',
      quizYMas: 'y {n} más',
      quizCopiarEnlace: 'Copiar enlace a este resultado',
      quizEnlaceCopiado: 'Enlace copiado',
      quizSinReligion: 'Ninguna tradición del documento sostiene exactamente esta postura.',
      quizExplorarArbol: 'Explorar en modo Indagatorio',
      quizExplorarPostura: 'Explorar esta postura en el árbol',
      quizExplorarTradicion: 'Explorar en el árbol',
      quizOtraVez: 'Repetir cuestionario',
      quizPaso: 'Paso {n}',
      quizDefinicion: 'Contexto',
      quizPesoRama: 'Abre {n} nodos más adelante',
      quizPesoRamaRotulo: 'Alcance',
      quizRevelar: 'Mostrar adelantos',
      quizRevelarTitle: 'Revela posturas, tradiciones y cuántos nodos abre cada respuesta. Por defecto está oculto para no anticipar el recorrido.',
      quizVariasRamas: 'Varias ramas abiertas',
      quizEligeRama: '¿Qué pregunta quieres responder ahora?',
      quizEligeRamaNota: 'Hay más de un eje abierto. Elige uno para continuar; los demás seguirán esperando hasta que llegues a sus hojas.',
      quizRamasAbiertas: '{n} ramas abiertas',
      quizRamaN: 'Rama {n}',
      quizRamaAbierta: 'Rama abierta',
      quizCambiarRama: 'Cambiar de rama',
      quizModoSeleccion: 'Modo simplificado',
      quizModoSeleccionTitle: 'Muestra una sola pregunta a la vez y avanza a la siguiente al responder.',
      quizAvisoMuchasRamas: 'Hay {n} ramas abiertas. Si se vuelve abrumador, activa «Modo simplificado» arriba.',
      quizPromptSimplificadaTitulo: 'Modo simplificado',
      quizPromptSimplificadaNota: 'Te mostraremos una pregunta a la vez. Si prefieres, también puedes ver todas las preguntas a la vez.',
      quizPromptSimplificadaSi: 'Ver una a la vez',
      quizPromptSimplificadaNo: 'Ver todas las preguntas a la vez',
      quizSinRespuesta: 'No responder',
      quizSinRespuestaNota: 'Cierra esta línea de cuestionamientos aquí y continúa con otras líneas, en caso de que tengas más de una pregunta abierta.',
      quizCertezaMin: 'Muy insegur@',
      quizCertezaMax: 'Completamente segur@',
      quizCertezaAria: '¿Qué tan segur@ estás de «{respuesta}»?',
      quizRelacionDudas: 'Respondiste «{respuesta}», sin certeza completa, a: {pregunta}',
      quizProblema: 'Tengo un problema con esta pregunta',
      quizProblemaNota: 'Si la pregunta te parece ambigua, mal planteada o fuera de orden, o crees que le falta una respuesta, puedes hacer el cambio directamente en el Modo de Edición y enviarlo como propuesta. Si prefieres solo describir el problema, usa el formulario.',
      quizProblemaEdicion: 'Proponer un cambio en el Modo de Edición',
      quizProblemaFormulario: 'Reportar el problema',
      quizProblemaSinFormulario: 'El formulario de avisos aún no está configurado.',
      quizFirmeza: 'Certeza del recorrido',
      quizFirmezaResumen: '{firmes} de {total} respuestas, con certeza completa.',
      quizFirmezaNota: 'En {n} no estabas completamente segur@: revisa «Tus puntos de duda».',
      quizDudas: 'Tus puntos de duda',
      quizDudasIntro: 'Preguntas en las que no estabas completamente segur@, de menor a mayor certeza. Aquí está a dónde te habría llevado otra respuesta y qué leer para decidir.',
      quizDudaEleccion: 'Respondiste: **{respuesta}**',
      quizDudaCertezaTitle: 'Tu certeza en esta respuesta',
      quizDudaAlternativa: 'Con «{respuesta}» llegarías a:',
      quizDudaSinNombre: 'una postura aún sin nombre',
      quizDudaLeer: 'Para decidir',
      quizDudaReconsiderar: 'Reconsiderar esta pregunta',
      quizNombreTitulo: '¿Cómo te llamamos?',
      quizNombreEmpezar: 'Empezar',
      quizNombreAviso: 'Un nombre o apodo; no hace falta el real. Se guarda junto con las posturas a las que llegues, y al final puedes borrar tu resultado.',
      quizNombreChipVacio: 'Tu nombre',
      quizNombreCambiar: 'Cambiar cómo te llamamos',
      quizResultadoBorrar: 'Borrar mi resultado guardado',
      quizResultadoBorrado: 'Pediste borrar tu resultado guardado.',
      volverTitle: 'Volver a la vista anterior',
      volverAria: 'Volver a la vista anterior',
      ramaMasPoblada: 'Es la rama más poblada de esta pregunta.',
      deshacer: 'Deshacer',
      deshacerDesc: 'Deshace esta respuesta y poda la rama que colgaba de ella.',
      chinchetaDesc: 'Este nodo está anclado a mano. Púlsala para devolverlo a la posición automática.',
      asaNodoDesc: 'Arrástrala para colocarla a mano. Al soltar queda anclada con una chincheta.',
      origen: 'ORIGEN',
      postura: 'POSTURA',
      convergencia: 'CONVERGENCIA',
      eje: 'EJE',
      posturaVarios: 'POSTURA · VARIOS EJES',
      mostrarRamas: '▸ Mostrar ramas',
      ocultarRamas: '▾ Ocultar ramas',
      expandirRamas: 'Expandir',
      colapsarRamas: 'Colapsar',
      expandirRamasTodo: 'Expandir todo',
      colapsarRamasTodo: 'Colapsar todo',
      recorridoAviso: 'Recorrido: {nombre}',
      svgListo: 'SVG descargado.',
      pngListo: 'PNG descargado.',
      exportaFallo: 'No se pudo exportar la imagen.',
      idiomaEn: 'English',
      idiomaEs: 'Español',
      agregarCampo: 'Agregar campo',
      agregarCampoDesc: 'Elige un campo que aún no está en la tarjeta para rellenarlo.',
      placeholderNombre: 'Nombre de la postura…',
      ejeIntegrado: 'Eje integrado',
      ejeIntegradoDesc: 'Esta tarjeta une una postura y su única pregunta. Al añadir un segundo eje, se parten en nodos distintos.',
      nuevoEje: 'Nuevo eje',
      nuevoEjeDesc: 'Añade un eje de pregunta. Si la pregunta estaba integrada, se extrae y el padre queda como postura.',
      nuevoNodoDesc: 'Crea una postura vacía como respuesta de esta pregunta. La etiqueta se edita en la línea.',
      ramasCompactasDesc: 'Muestra u oculta los hijos de esta tarjeta.',
      ramasTodoDesc: 'Muestra u oculta todo el subárbol de esta tarjeta de una vez.',
      eliminarNodo: 'Eliminar nodo',
      eliminarNodoDesc: 'Borra esta tarjeta y la rama que cuelga de ella, si no se alcanza por otro camino.',
      ayudaReligiones: 'Religiones o sistemas que sostienen esta postura. Separa con comas. Un ? marca adhesión tentativa.',
      ayudaNotas: 'Notas históricas o aclaraciones del documento.',
      ayudaEnlaces: 'Documentos de Unidad Doctrinal que tratan este tema. Escribe parte del título y elígelo de la lista.',
      ayudaEventos: 'Eventos de la línea del tiempo que tienen que ver con esto. Aparecen en su análisis.',
      buscarVinculo: 'Buscar por su título…',
      sinDocumentos: 'Ningún documento tiene ese título.',
      sinEventos: 'Ningún evento tiene ese título.',
      eventoSugerido: 'Se menciona en este texto',
      documentosFallo: 'No se pudo cargar la lista de documentos.',
      quitarVinculo: 'Quitar {nombre}',
      abrirDocumento: 'Documento de Unidad Doctrinal',
      proponerTitulo: 'Proponer un cambio',
      proponerNota: 'Lo que cambies se ve aquí de inmediato y se guarda en este navegador. Cuando termines, envíalo con «Enviar propuesta», abajo.',
      edicionPista: 'Edita las tarjetas o usa los + para agregar. Lo que cambies se podrá enviar aquí.',
      edicionPistaDirecta: 'Edita las tarjetas o usa los + para agregar. Lo que guardes aquí será oficial.',
      marcaSinEnviar: 'Cambio tuyo, sin enviar',
      marcaSinGuardar: 'Cambio tuyo, sin guardar',
      marcaEnviada: 'Enviado',
      marcaEnviadaEspera: 'Propuesta tuya, en espera de revisión',
      marcaPublicada: 'En revisión',
      marcaPublicadaPor: 'En revisión, propuesta de {nombre}',
      marcaNueva: 'Nuevo',
      marcaConCambio: 'Con el cambio',
      marcaHoy: 'Como está hoy',
      marcaBorraria: 'Se borraría',
      marcaProponeBorrar: 'Se propone borrar',
      marcaProponeBorrarPor: 'Se propone borrar, según {nombre}. Sigue siendo contenido oficial hasta que se decida.',
      marcaComparar: 'Toca para comparar con lo oficial.',
      marcaVerLista: 'Toca para verlo en la lista de tus cambios.',
      comparandoTitulo: 'Estás comparando',
      comparandoDesc: 'Cierra la revisión para seguir editando.',
      marcaOculta: 'Oculta',
      ocultar: 'Ocultar',
      ocultarDesc: 'Los visitantes dejan de verla, con lo que solo cuelga de ella. No se borra, y puedes volver a mostrarla.',
      mostrarOculto: 'Volver a mostrar',
      mostrarOcultoDesc: 'Solo tú la ves, y nada más aquí en Edición. Al mostrarla regresa con todo lo que tenía.',
      ocultoPorPadre: 'Está oculta porque cuelga de algo oculto.',
      enEsperaTitulo: 'En espera de revisión',
      enEsperaDesc: 'Esto es nuevo y todavía no se decide si queda, así que por ahora no se edita ni recibe nada dentro.',
      anonimo: 'anónimo',
      mdListo: 'Árbol descargado en Markdown.',
      ayudaFormal: 'Pregunta formal: el enunciado canónico del eje.',
      ayudaColoquial: 'Versión coloquial, más corta, de la misma pregunta.',
      huerfanoTitulo: 'Nodo huérfano',
      huerfanoTexto: '«{nombre}» quedaría sin padre. ¿Qué quieres hacer?',
      huerfanoAceptar: 'Eliminar',
      huerfanoEliminar: 'Eliminar',
      huerfanoAsignar: 'Asignar padre',
      padreInvalido: 'Ese nodo no puede ser el padre.',
      tocaLaPostura: 'Toca la postura que quieres unir a esta pregunta.',
      tocaLaPregunta: 'Toca la pregunta que quieres unir a esta postura.',
      convergenciaInvalida: 'Esa unión no es válida: revisa el tipo de tarjeta, un ciclo o una postura que ya es origen.',
      sumarOrigen: 'Sumar postura de origen',
      sumarOrigenDesc: 'Une esta pregunta a otra postura de origen: se vuelve compartida.',
      convergerPregunta: 'Converger con pregunta existente',
      convergerPreguntaDesc: 'Une esta postura, como origen adicional, a una pregunta que ya existe.',
      quitarUnion: 'Quitar unión',
      quitarUnionDesc: 'Quita esta postura como origen de la pregunta. Las demás uniones quedan intactas.',
      posturaConvergente: 'Pregunta compartida',
      posturaConvergenteDesc: 'Uno de los ejes de esta postura lleva a una pregunta que también origina otra(s) postura(s).',
      borrarNodoTitulo: 'Eliminar nodo',
      borrarNodoTexto: 'Se borrará «{nombre}» y su rama exclusiva ({detalle}).',
      noBorrarUltimaRaiz: 'No se puede borrar la última raíz del árbol.',
      continuar: 'Continuar',
      aliasReligiones: 'Religiones',
      aliasNotas: 'Notas',
      aliasEnlaces: 'Documentos',
      aliasEventos: 'Eventos',
      aliasFormal: 'Pregunta formal',
      aliasColoquial: 'Pregunta coloquial',
      respuestaEnLinea: 'Respuesta',
      aclaracionRespuesta: 'Aclaración',
      pistaEdicion: '<kbd>Rueda</kbd> zoom · <kbd>Arrastrar</kbd> mover · clic en campos para editar · arrastra los extremos de las líneas',
      contador: '{visibles} de {nodos} nodos · {respondidas} de {preguntas} preguntas',
      circuloImagen: 'El árbol completo con tu camino encendido',
      circuloVacio: 'Aquí se va a dibujar tu camino',
      circuloVacioTexto: 'Cada respuesta enciende una rama y apaga las que ya no van contigo. El árbol tiene {finales} finales posibles.',
      circuloCamino: 'Tu camino hasta ahora',
      circuloCaminoTexto: '{respuestas}. Quedan abiertos {abiertos} de {finales} finales posibles.',
      circuloReporte: 'Hasta aquí llegó tu camino',
      circuloReporteTexto: '{respuestas}. Es tu recorrido dentro del árbol completo.',
      tuRecorrido: 'Tu recorrido',
      terminoSugerido: 'término sugerido',
      sinNombreDocumentado: 'sin nombre documentado',
      nombreEnDuda: 'denominación en duda',
      tipoConvergente: 'Pregunta convergente',
      tipoEje: 'Pregunta de un eje',
      tipoVariosEjes: 'Postura con varios ejes',
      tipoTarjeta: 'Postura y su pregunta',
      notaConvergencia: 'Punto de convergencia: {n} posturas distintas desembocan en esta misma pregunta, que se dibuja como un nodo único con varias aristas entrantes.',
      comoSeLlega: 'Cómo se llega aquí',
      respuestaA: '{respuesta} a «{pregunta}»',
      desdePostura: 'desde {postura}',
      ejesQueAbre: 'Ejes que abre esta postura',
      preguntaSola: 'Pregunta',
      ejeCompartido: 'Compartida con otra postura (convergencia).',
      notasDocumento: 'Notas del documento',
      textoOriginal: 'Texto original en el documento',
      enlaceANota: 'Enlace a nota: [[{nota}]]',
      datoSituacion: 'En el árbol',
      datoProfundidad: 'Profundidad',
      datoDebajo: 'Nodos debajo',
      debajoUno: '1 nodo cuelga de aquí',
      debajoVarios: '{n} nodos cuelgan de aquí',
      debajoNinguno: 'ninguno: es una hoja del árbol',
      datoRespuesta: 'Tu respuesta',
      sinResponder: 'todavía sin responder',
      datoTradiciones: 'Tradiciones',
      ningunaTradicionRegistrada: 'ninguna registrada',
      datoPreguntas: 'Preguntas que abre',
      nEje: '1 eje',
      nEjes: '{n} ejes',
      datoRamas: 'Ramas hijas',
      nPostura: '1 postura',
      nPosturas: '{n} posturas',
      datoCambios: 'Cambios',
      datoAnclado: 'Anclado',
      ancladoSi: 'sí (pulsa la chincheta para soltarlo)',
      datoResaltado: 'Resaltado',
      resaltadoSi: 'sí (Ctrl + clic para quitarlo)',
      respuestaNo: 'no',
      fueraDelRecorrido: 'fuera del recorrido desde el origen',
      origenDelArbol: 'origen del árbol',
      nPaso: '1 paso desde el origen',
      nPasos: '{n} pasos desde el origen',
      yaRespondida: 'en tu recorrido (ya respondida)',
      ramaNoElegida: 'rama que no elegiste',
      esperaRespuesta: 'espera tu respuesta',
      enTuRecorrido: 'en tu recorrido',
      fueraDeTuRecorrido: 'visible, fuera de tu recorrido',
      nombrePostura: 'Nombre de la postura',
      posturaSinPregunta: 'Una postura puede quedarse como hoja, sin pregunta. La pregunta es opcional y se añade aparte si hace falta seguir ramificando.',
      ponerNombre: 'Poner nombre',
      guardarNombre: 'Guardar nombre',
      nuevaPregunta: 'Añadir una pregunta (opcional)',
      campoFormal: '¿Pregunta formal?',
      campoColoquial: '¿Versión coloquial? (opcional)',
      botonPregunta: 'Añadir pregunta',
      nuevaRespuesta: 'Nueva respuesta / postura',
      campoRespuesta: 'Etiqueta (Sí, No, …)',
      campoDestino: 'Nombre de la postura destino (? si no tiene)',
      botonRespuesta: 'Añadir respuesta',
      faltaNombre: 'Escribe un nombre para la postura.',
      faltaPregunta: 'Escribe la pregunta formal.',
      nombreGuardado: 'Nombre guardado. Todavía no se envía.',
      preguntaAnadida: 'Pregunta añadida. Todavía no se envía.',
      respuestaAnadida: 'Respuesta añadida. Todavía no se envía.',
      posturaAnadida: 'Postura añadida. Todavía no se envía.',
      ejeAnadido: 'Eje añadido. Todavía no se envía.',
      nodoEliminado: 'Nodo eliminado. Todavía no se envía.',
      nSujeto: '<b>1</b> sujeto',
      nSujetos: '<b>{n}</b> sujetos',
      nConRespuesta: '<b>1</b> pregunta con respuesta',
      nConRespuestas: '<b>{n}</b> preguntas con respuesta',
      nDesacuerdo: '<b>1</b> desacuerdo',
      nDesacuerdos: '<b>{n}</b> desacuerdos',
      recorridoEnLista: 'Recorrido en forma de lista',
      sinRecorrido: 'Todavía no hay recorrido: responde alguna pregunta del árbol o selecciona una tradición en la pestaña «Creencias».',
      ambasRamas: 'Ambas ramas desembocan en la misma postura (punto de convergencia), así que el árbol no distingue entre ellas.',
      convergenciaListada: '· convergencia ya listada',
      nadaQueComparar: 'No hay preguntas que comparar con este filtro.',
      comparacionPorPregunta: 'Comparación por pregunta',
      podarTitulo: 'Deshacer esta respuesta',
      podarTexto: '«{pregunta}» volverá a quedar sin responder. {detalle} La rama no reaparecerá al volver a responder.',
      podarUna: 'Con ella se borra <b>1 respuesta</b> más del subárbol que colgaba de ahí.',
      podarVarias: 'Con ella se borran <b>{n} respuestas</b> más del subárbol que colgaba de ahí.',
      podarNinguna: 'No hay respuestas más abajo que dependan de ella.',
      podarAceptar: 'Podar la rama',
      ramaPodada: 'Rama podada: {n} respuestas olvidadas.',
      respuestaDeshecha: 'Respuesta deshecha.',
      copiado: 'Copiado al portapapeles.',
      noCopiado: 'No se pudo copiar automáticamente.',
      csvListo: 'CSV generado.',
      jsonListo: 'JSON generado.',
      posicionesRestauradas: 'Posiciones automáticas restauradas.',
      arbolReiniciado: 'Árbol reiniciado.',
      nodoDevuelto: 'Nodo devuelto a su posición automática.',
      falloDatos: 'No se pudieron cargar los datos del árbol.',
      csvNivel: 'Nivel',
      csvPreguntaId: 'Pregunta (ID)',
      csvPostura: 'Postura',
      csvFormal: 'Pregunta formal',
      csvColoquial: 'Pregunta coloquial',
      csvAcuerdo: 'Acuerdo',
      csvNoOficial: 'No es oficial',
      acuerdo_ninguno: 'ninguno',
      acuerdo_unico: 'unico',
      acuerdo_consenso: 'consenso',
      acuerdo_divergencia: 'divergencia',
      multiple: '(múltiple)',
      textoSinRecorrido: '(sin recorrido: selecciona una tradición o responde alguna pregunta)',
      parte_postura: 'postura',
      parte_pregunta: 'pregunta',
      parte_respuesta: 'respuesta «{respuesta}»'
    },
    en: {
      tituloPagina: 'Analysis of postures and beliefs',
      ariaLienzo: 'Interactive analysis of postures and beliefs',
      ajustarTitle: 'Fit the tree to the window (F)',
      reorganizarTitle: 'Restore automatic positions (R)',
      recorridoTitle: 'How branches are revealed (A to cycle; Ctrl+← / Ctrl+→ on wide screens)',
      recorridoAria: 'Traversal mode',
      cuestionario: 'Questionnaire',
      indagatorio: 'Inquiry',
      limpio: 'Clean',
      exploracion: 'Free exploration',
      completo: 'Full tree',
      edicion: 'Edit',
      resaltados: 'highlighted',
      encuadrarResaltados: 'Frame all highlighted nodes (H)',
      quitarResaltados: 'Clear all highlights',
      explorando: 'Exploring: {nombre}',
      explorandoCerrar: 'Stop exploring and return to your tree',
      creencias: 'Beliefs',
      creenciasTitle: 'Beliefs explorer (C / Ctrl+F)',
      exportar: 'Export',
      exportarTitle: 'Export, share or download an image',
      exportarUrl: 'Share current view (URL)',
      exportarMd: 'Markdown',
      exportarSvg: 'SVG image',
      exportarPng: 'PNG image',
      reiniciarTitle: 'Clear answers, highlights, pins and local tree edits',
      reiniciarTitulo: 'Reset the tree',
      reiniciarTexto: 'This will delete <b>all changes and customizations</b> you made by hand to the tree '
        + '(names, questions, branches, sizes and positions), plus <b>{respuestas}</b>, '
        + '<b>{resaltados}</b> and <b>{anclajes}</b> from this traversal. They are also forgotten in this browser. '
        + 'The theme and the canonical document are left untouched.',
      reiniciarAceptar: 'Delete everything',
      nRespuesta: '{n} answer',
      nRespuestas: '{n} answers',
      nResaltado: '{n} highlight',
      nResaltados: '{n} highlights',
      nAnclaje: '{n} pin',
      nAnclajes: '{n} pins',
      pista: '<kbd>Wheel</kbd> zoom · <kbd>Drag</kbd> pan or pin · <kbd>Double-click</kbd> full card · <kbd>Ctrl</kbd>+<kbd>Click</kbd> highlight',
      detalle: 'Detail',
      compararTab: 'Compare',
      analisis: 'Deep analysis',
      apVolverArbol: '◀ Tree',
      apVolverArbolTitle: 'Collapse the analysis and return to the tree',
      apCerrar: '✕ Close',
      apCerrarTitle: 'Close the analysis and return to the questionnaire',
      apAmpliar: 'Expand to read',
      apReducir: 'Shrink',
      apPestana: 'Analysis',
      apPestanaTitle: 'Back to the deep analysis',
      apFormaMarkdown: 'Markdown',
      apFormaArgdown: 'Argdown',
      apFormaDiagrama: 'Diagram',
      apVerCodigo: '</> View code',
      apVerDocumento: '◀ View document',
      apSinSeleccion: 'Select a question or a position in the tree to study its analysis.',
      apSinDocumento: 'This question or position does not have an analysis document yet.',
      apInvitaPadre: 'This position answers “{p}”. Do you want to analyze that dilemma?',
      apAbrirPadre: 'Analyze the dilemma',
      apVolverPostura: '◀ Back to “{p}”',
      apAportarAnalisis: 'Contribute an analysis',
      apSinArgdown: 'This document does not have a diagram yet: its argumentation does not follow the analysis template structure yet.',
      apAportarDocumento: 'Contribute to this document',
      apSinIngles: 'This document has no English version yet; it is shown in Spanish.',
      apRecursos: 'Further resources',
      apLineaTiempo: 'On the timeline',
      apVerEnLinea: 'View on the timeline',
      apZoomMas: 'Zoom in',
      apZoomMenos: 'Zoom out',
      apZoomAjustar: 'Fit to view (double click)',
      panelCerrar: 'Close panel',
      panelAsa: 'Drag to resize',
      buscarPlaceholder: 'Search tradition, posture or question…',
      modoCompacto: 'Compact mode',
      limpiarSeleccion: 'Clear selection',
      religionesInertes: 'Traditions pause inside the questionnaire: each one '
        + 'ends at a single posture, and mixing that with your own path would '
        + 'ask you questions from opposite branches.',
      explorarPostura: 'Explore',
      explorarTodas: 'Explore all',
      filtrarPosturas: 'Filter postures',
      posturasDe: 'Postures of: {nombre}',
      quitarFiltro: 'Remove filter',
      irComparar: 'Compare →',
      irAnalizar: 'Analyze →',
      tradicionesTitulo: 'Traditions and belief systems',
      posturasTitulo: 'Postures',
      soloDesacuerdos: 'Disagreements only',
      profundidad: 'Depth',
      toda: 'All',
      niveles3: '3 levels',
      niveles5: '5 levels',
      niveles8: '8 levels',
      copiar: 'Copy',
      csv: 'Export CSV',
      json: 'Export JSON',
      cancelar: 'Cancel',
      eliminar: 'Delete',
      cargando: 'Loading the tree…',
      panelVacio: 'Select a node in the tree to see its full card.',
      bienvenida: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
      bienvenidaFuente: 'Albert Einstein',
      tambien: 'Also: {lista}',
      posturasSostenidas: '{n} posture held',
      posturasSostenidasPlural: '{n} postures held',
      ningunaTradicion: 'No tradition matches the search.',
      ningunaPosturaSuelta: 'No posture matches the search.',
      notaSinAfiliacion: 'Every named posture in the tree, with or without a tradition. Choosing one compares it by the chain of answers that reaches it from the root, without dragging along the other postures of its tradition.',
      seleccionActiva: 'Active selection',
      seleccionVacia: 'Select one or more traditions to unfold their path in the tree and light it from the root. You can combine them with individual postures to compare them.',
      tambienAparece: 'Also appears as: {lista}',
      posturaSinTradicion: 'Posture with no recorded tradition; it is compared by the chain of answers that reaches it from the root.',
      posturaDeTradicion: 'Posture held by {lista}; here it is compared on its own, by the chain of answers that reaches it from the root.',
      adhesionTentativa: 'tentative adherence',
      respuestasHeredadas: '{n} inherited answers back to the root',
      notasHistoricas: 'Historical notes',
      definicion: 'Definition',
      definicionBuscando: 'Looking up Wikipedia…',
      definicionVacia: 'Wikipedia has no entry (or none could be reached) for this term.',
      definicionOffline: 'Offline: Wikipedia could not be reached.',
      fuenteWikipedia: 'Source: Wikipedia',
      religionesRama: 'Religions and traditions in this branch',
      posturasRama: 'Postures in this branch',
      ningunaRegistrada: 'none recorded',
      sostenidaPor: 'Held by',
      nodosDebajo: 'The number on the card is {n} nodes hanging below.',
      nodosDebajoUno: 'The number on the card is 1 node hanging below.',
      nodosDebajoCero: 'No nodes hang below: it is a leaf of the tree.',
      ramaAbre: 'Opens {n} nodes of the tree.',
      ramaAbreUno: 'Opens 1 node of the tree.',
      quizProgreso: 'Question {actual} · {respondidas} answered',
      quizDesde: 'From',
      quizAnalisis: 'Question analysis',
      quizAnalisisVacio: 'There is no deep analysis linked to this question yet.',
      quizAnalisisAbrir: 'Open analysis note',
      quizAnalisisPanel: 'Open the deep analysis',
      quizAclaraciones: 'Clarifications',
      quizAclaracionesVacio: 'There are no clarification notes linked to these postures.',
      quizAclaracionAbrir: 'Open note',
      mdCargando: 'Loading note…',
      mdError: 'Could not load this note. Try the external link.',
      mdVacio: 'This note has no content.',
      mdDocumento: 'Document',
      mdDocumentos: 'Related documents',
      mdExpandir: 'Note',
      quizRespuestas: 'Choose one answer',
      quizTradicionesSi: 'Traditions that often take this path',
      quizTradicionesTotal: '({n} in total)',
      quizPosturaDestino: 'Leads to',
      quizSinTradicion: 'No tradition recorded in the document',
      quizAtras: 'Previous',
      quizSaltarArbol: 'View in the tree',
      quizReiniciar: 'Start over',
      quizContinuar: 'Continue',
      quizVerReporte: 'See my path',
      quizReporteTitulo: 'Your map of postures',
      quizReporteIntro: 'Based on your answers, these are the postures you most identify with.',
      quizPosturasEspecificas: 'Most specific postures reached',
      quizSinPosturaNombrada: 'No named posture on this path.',
      quizPosturasCamino: 'Postures aligned with your beliefs',
      quizRelacion: 'How you got here',
      quizRelacionDesde: 'Descends from “{postura}”.',
      quizRelacionRespuesta: 'You answered “{respuesta}” to: {pregunta}',
      quizRelacionPregunta: 'Linked to the question: {pregunta}',
      quizTerminoSugerido: 'suggested term',
      quizDenominacionDuda: 'uncertain label',
      quizPasoCamino: 'Step {n} of the path',
      quizReligionesEncaje: 'Traditions that match your posture',
      quizReligionesCercanas: 'Other related traditions',
      quizReligionesCercanasIntro: 'They don\'t hold exactly your posture, but they share some of your answers. Affinity weighs each match by how sure you were when answering.',
      quizCoincidencias: '{n} of {total} answers match',
      quizAfinidad: '{pct}% affinity',
      quizSinCercanas: 'No other tradition in the document shares enough answers with you.',
      quizGrupoSinNombre: 'Unnamed posture: “{pregunta}” → {respuesta}',
      quizGrupoOtras: 'Other postures on your path',
      quizCercaTitulo: 'One answer away',
      quizCercaIntro: 'They match you along their whole path except for one question.',
      quizCercaRespuestas: 'Their answer: {suya} · yours: {tuya}',
      quizCercaDuda: 'you hesitated here',
      quizDifierenEn: 'They differ on',
      quizYMas: 'and {n} more',
      quizCopiarEnlace: 'Copy link to this result',
      quizEnlaceCopiado: 'Link copied',
      quizSinReligion: 'No tradition in the document holds this posture exactly.',
      quizExplorarArbol: 'Explore in Inquiry mode',
      quizExplorarPostura: 'Explore this posture in the tree',
      quizExplorarTradicion: 'Explore in the tree',
      quizOtraVez: 'Retake questionnaire',
      quizPaso: 'Step {n}',
      quizDefinicion: 'Context',
      quizPesoRama: 'Opens {n} nodes ahead',
      quizPesoRamaRotulo: 'Reach',
      quizRevelar: 'Show upcoming details',
      quizRevelarTitle: 'Reveals postures, traditions and how many nodes each answer opens. Off by default so the path is not spoiled.',
      quizVariasRamas: 'Several open branches',
      quizEligeRama: 'Which question do you want to answer now?',
      quizEligeRamaNota: 'More than one axis is open. Pick one to continue; the others will wait until you reach their leaves.',
      quizRamasAbiertas: '{n} open branches',
      quizRamaN: 'Branch {n}',
      quizRamaAbierta: 'Open branch',
      quizCambiarRama: 'Switch branch',
      quizModoSeleccion: 'Simplified mode',
      quizModoSeleccionTitle: 'Shows one question at a time and moves to the next after you answer.',
      quizAvisoMuchasRamas: 'There are {n} open branches. If it feels crowded, turn on “Simplified mode” above.',
      quizPromptSimplificadaTitulo: 'Simplified mode',
      quizPromptSimplificadaNota: 'We will show one question at a time. Or you can view all questions at once.',
      quizPromptSimplificadaSi: 'One at a time',
      quizPromptSimplificadaNo: 'View all questions at once',
      quizSinRespuesta: 'Don\'t answer',
      quizSinRespuestaNota: 'Close this line of questioning here and continue with other lines, if you have more than one question open.',
      quizCertezaMin: 'Very unsure',
      quizCertezaMax: 'Completely sure',
      quizCertezaAria: 'How sure are you of «{respuesta}»?',
      quizRelacionDudas: 'You answered «{respuesta}», without full certainty, to: {pregunta}',
      quizProblema: 'I have a problem with this question',
      quizProblemaNota: 'If the question seems ambiguous, poorly framed or out of order, or you think an answer is missing, you can make the change directly in Edit Mode and send it as a proposal. If you would rather just describe the problem, use the form.',
      quizProblemaEdicion: 'Propose a change in Edit Mode',
      quizProblemaFormulario: 'Report the problem',
      quizProblemaSinFormulario: 'The feedback form is not configured yet.',
      quizFirmeza: 'Certainty along the path',
      quizFirmezaResumen: '{firmes} of {total} answers with full certainty.',
      quizFirmezaNota: 'On {n} you were not completely sure: see «Your points of doubt».',
      quizDudas: 'Your points of doubt',
      quizDudasIntro: 'Questions where you were not completely sure, from least to most certain. Here is where another answer would have taken you and what to read to decide.',
      quizDudaEleccion: 'You answered: **{respuesta}**',
      quizDudaCertezaTitle: 'Your certainty in this answer',
      quizDudaAlternativa: 'With «{respuesta}» you would reach:',
      quizDudaSinNombre: 'a position with no name yet',
      quizDudaLeer: 'To decide',
      quizDudaReconsiderar: 'Reconsider this question',
      quizNombreTitulo: 'What should we call you?',
      quizNombreEmpezar: 'Start',
      quizNombreAviso: 'A name or nickname; your real one is not needed. It is saved along with the positions you reach, and at the end you can delete your result.',
      quizNombreChipVacio: 'Your name',
      quizNombreCambiar: 'Change what we call you',
      quizResultadoBorrar: 'Delete my saved result',
      quizResultadoBorrado: 'You asked to delete your saved result.',
      volverTitle: 'Back to previous view',
      volverAria: 'Back to previous view',
      ramaMasPoblada: 'It is the most populated branch of this question.',
      deshacer: 'Undo',
      deshacerDesc: 'Undoes this answer and prunes the branch that hung from it.',
      chincheta: 'Pinned node',
      asaNodo: 'Move card',
      chinchetaDesc: 'This node is pinned by hand. Click to return it to the automatic layout.',
      asaNodoDesc: 'Drag to place it by hand. When you drop it, it stays pinned.',
      origen: 'ORIGIN',
      postura: 'POSTURE',
      convergencia: 'CONVERGENCE',
      eje: 'AXIS',
      posturaVarios: 'POSTURE · SEVERAL AXES',
      mostrarRamas: '▸ Show branches',
      ocultarRamas: '▾ Hide branches',
      expandirRamas: 'Expand',
      colapsarRamas: 'Collapse',
      expandirRamasTodo: 'Expand all',
      colapsarRamasTodo: 'Collapse all',
      recorridoAviso: 'Traversal: {nombre}',
      svgListo: 'SVG downloaded.',
      pngListo: 'PNG downloaded.',
      exportaFallo: 'The image could not be exported.',
      idiomaEn: 'English',
      idiomaEs: 'Español',
      agregarCampo: 'Add field',
      agregarCampoDesc: 'Pick a field that is not yet on the card and fill it in.',
      placeholderNombre: 'Posture name…',
      ejeIntegrado: 'Integrated axis',
      ejeIntegradoDesc: 'This card joins a posture and its only question. Adding a second axis splits them into separate nodes.',
      nuevoEje: 'New axis',
      nuevoEjeDesc: 'Adds a question axis. If the question was integrated in the card, it is extracted and the parent becomes a posture.',
      nuevoNodoDesc: 'Creates an empty posture as an answer to this question. The answer label is edited on the line.',
      ramasCompactasDesc: 'Show or hide this card’s children.',
      ramasTodoDesc: 'Shows or hides this card’s whole subtree at once.',
      eliminarNodo: 'Delete node',
      eliminarNodoDesc: 'Deletes this card and the branch that hangs from it, if it is not reached by another path.',
      ayudaReligiones: 'Religions or systems that hold this posture. Separate with commas. A ? marks tentative adherence.',
      ayudaNotas: 'Historical notes or clarifications from the document.',
      ayudaEnlaces: 'Doctrinal Unity documents on this subject. Type part of the title and pick it from the list.',
      ayudaEventos: 'Timeline events that have to do with this. They appear in its analysis.',
      buscarVinculo: 'Search by title…',
      sinDocumentos: 'No document has that title.',
      sinEventos: 'No event has that title.',
      eventoSugerido: 'Mentioned in this text',
      documentosFallo: 'The list of documents could not be loaded.',
      quitarVinculo: 'Remove {nombre}',
      abrirDocumento: 'Doctrinal Unity document',
      proponerTitulo: 'Propose a change',
      proponerNota: 'What you change shows here right away and is kept in this browser. When you finish, send it with “Send proposal”, below.',
      edicionPista: 'Edit the cards or use the + buttons to add. You can send your changes from here.',
      edicionPistaDirecta: 'Edit the cards or use the + buttons to add. What you save here becomes official.',
      marcaSinEnviar: 'Your change, not sent yet',
      marcaSinGuardar: 'Your change, not saved yet',
      marcaEnviada: 'Sent',
      marcaEnviadaEspera: 'Your proposal, waiting for review',
      marcaPublicada: 'Under review',
      marcaPublicadaPor: 'Under review, proposed by {nombre}',
      marcaNueva: 'New',
      marcaConCambio: 'With the change',
      marcaHoy: 'As it is today',
      marcaBorraria: 'Would be deleted',
      marcaProponeBorrar: 'Proposed for deletion',
      marcaProponeBorrarPor: 'Proposed for deletion by {nombre}. It is still official content until it is decided.',
      marcaComparar: 'Click to compare it with the official content.',
      marcaVerLista: 'Click to see it in the list of your changes.',
      comparandoTitulo: 'You are comparing',
      comparandoDesc: 'Close the review to go on editing.',
      marcaOculta: 'Hidden',
      ocultar: 'Hide',
      ocultarDesc: 'Visitors stop seeing it, with whatever hangs only from it. It is not deleted, and you can show it again.',
      mostrarOculto: 'Show again',
      mostrarOcultoDesc: 'Only you see it, and only here in Editing. When you show it, it comes back with everything it had.',
      ocultoPorPadre: 'It is hidden because it hangs from something hidden.',
      enEsperaTitulo: 'Waiting for review',
      enEsperaDesc: 'This is new and it has not been decided whether it stays, so for now it cannot be edited or receive anything inside.',
      anonimo: 'anonymous',
      mdListo: 'Tree downloaded in Markdown.',
      ayudaFormal: 'Formal question: the canonical wording of the axis.',
      ayudaColoquial: 'Shorter, colloquial version of the same question.',
      huerfanoTitulo: 'Orphan node',
      huerfanoTexto: '“{nombre}” would be left without a parent. What do you want to do?',
      huerfanoAceptar: 'Delete',
      huerfanoEliminar: 'Delete',
      huerfanoAsignar: 'Assign parent',
      padreInvalido: 'That node cannot be the parent.',
      tocaLaPostura: 'Tap the position you want to link to this question.',
      tocaLaPregunta: 'Tap the question you want to link to this position.',
      convergenciaInvalida: 'That union is not valid: check the card type, a cycle, or a posture that is already an origin.',
      sumarOrigen: 'Add origin posture',
      sumarOrigenDesc: 'Joins this question to another origin posture: it becomes shared.',
      convergerPregunta: 'Converge with existing question',
      convergerPreguntaDesc: 'Joins this posture, as an additional origin, to a question that already exists.',
      quitarUnion: 'Remove union',
      quitarUnionDesc: 'Removes this posture as an origin of the question. The other unions stay intact.',
      posturaConvergente: 'Shared question',
      posturaConvergenteDesc: 'One of this posture’s axes leads to a question that also originates from other posture(s).',
      borrarNodoTitulo: 'Delete node',
      borrarNodoTexto: 'This will delete “{nombre}” and its exclusive branch ({detalle}).',
      noBorrarUltimaRaiz: 'The last root of the tree cannot be deleted.',
      continuar: 'Continue',
      aliasReligiones: 'Religions',
      aliasNotas: 'Notes',
      aliasEnlaces: 'Documents',
      aliasEventos: 'Events',
      aliasFormal: 'Formal question',
      aliasColoquial: 'Colloquial question',
      respuestaEnLinea: 'Answer',
      aclaracionRespuesta: 'Clarification',
      pistaEdicion: '<kbd>Wheel</kbd> zoom · <kbd>Drag</kbd> pan · click fields to edit · drag the ends of the lines',
      contador: '{visibles} of {nodos} nodes · {respondidas} of {preguntas} questions',
      circuloImagen: 'The full tree with your path lit up',
      circuloVacio: 'Your path will be drawn here',
      circuloVacioTexto: 'Each answer lights up a branch and dims the ones you leave behind. The tree has {finales} possible endings.',
      circuloCamino: 'Your path so far',
      circuloCaminoTexto: '{respuestas}. {abiertos} of {finales} possible endings are still open.',
      circuloReporte: 'This is where your path led',
      circuloReporteTexto: '{respuestas}. This is your route within the full tree.',
      tuRecorrido: 'Your path',
      terminoSugerido: 'suggested term',
      sinNombreDocumentado: 'no documented name',
      nombreEnDuda: 'name in doubt',
      tipoConvergente: 'Convergent question',
      tipoEje: 'Question of an axis',
      tipoVariosEjes: 'Posture with several axes',
      tipoTarjeta: 'Posture and its question',
      notaConvergencia: 'Convergence point: {n} different postures lead to this same question, drawn as a single node with several incoming lines.',
      comoSeLlega: 'How to get here',
      respuestaA: '{respuesta} to “{pregunta}”',
      desdePostura: 'from {postura}',
      ejesQueAbre: 'Axes this posture opens',
      preguntaSola: 'Question',
      ejeCompartido: 'Shared with another posture (convergence).',
      notasDocumento: 'Notes in the document',
      textoOriginal: 'Original text in the document',
      enlaceANota: 'Link to a note: [[{nota}]]',
      datoSituacion: 'In the tree',
      datoProfundidad: 'Depth',
      datoDebajo: 'Nodes below',
      debajoUno: '1 node hangs from here',
      debajoVarios: '{n} nodes hang from here',
      debajoNinguno: 'none: it is a leaf of the tree',
      datoRespuesta: 'Your answer',
      sinResponder: 'not answered yet',
      datoTradiciones: 'Traditions',
      ningunaTradicionRegistrada: 'none recorded',
      datoPreguntas: 'Questions it opens',
      nEje: '1 axis',
      nEjes: '{n} axes',
      datoRamas: 'Child branches',
      nPostura: '1 posture',
      nPosturas: '{n} postures',
      datoCambios: 'Changes',
      datoAnclado: 'Pinned',
      ancladoSi: 'yes (click the pin to release it)',
      datoResaltado: 'Highlighted',
      resaltadoSi: 'yes (Ctrl + click to remove it)',
      respuestaNo: 'no',
      fueraDelRecorrido: 'outside the path from the origin',
      origenDelArbol: 'origin of the tree',
      nPaso: '1 step from the origin',
      nPasos: '{n} steps from the origin',
      yaRespondida: 'on your path (already answered)',
      ramaNoElegida: 'a branch you did not choose',
      esperaRespuesta: 'waiting for your answer',
      enTuRecorrido: 'on your path',
      fueraDeTuRecorrido: 'visible, outside your path',
      nombrePostura: 'Name of the posture',
      posturaSinPregunta: 'A posture can stay as a leaf, without a question. The question is optional and is added separately if more branches are needed.',
      ponerNombre: 'Set name',
      guardarNombre: 'Save name',
      nuevaPregunta: 'Add a question (optional)',
      campoFormal: 'Formal question?',
      campoColoquial: 'Colloquial version? (optional)',
      botonPregunta: 'Add question',
      nuevaRespuesta: 'New answer / posture',
      campoRespuesta: 'Label (Yes, No, …)',
      campoDestino: 'Name of the target posture (? if it has none)',
      botonRespuesta: 'Add answer',
      faltaNombre: 'Write a name for the posture.',
      faltaPregunta: 'Write the formal question.',
      nombreGuardado: 'Name saved. It has not been sent yet.',
      preguntaAnadida: 'Question added. It has not been sent yet.',
      respuestaAnadida: 'Answer added. It has not been sent yet.',
      posturaAnadida: 'Posture added. It has not been sent yet.',
      ejeAnadido: 'Axis added. It has not been sent yet.',
      nodoEliminado: 'Node deleted. It has not been sent yet.',
      nSujeto: '<b>1</b> subject',
      nSujetos: '<b>{n}</b> subjects',
      nConRespuesta: '<b>1</b> answered question',
      nConRespuestas: '<b>{n}</b> answered questions',
      nDesacuerdo: '<b>1</b> disagreement',
      nDesacuerdos: '<b>{n}</b> disagreements',
      recorridoEnLista: 'Path as a list',
      sinRecorrido: 'There is no path yet: answer a question in the tree or select a tradition in the “Beliefs” tab.',
      ambasRamas: 'Both branches lead to the same posture (convergence point), so the tree does not tell them apart.',
      convergenciaListada: '· convergence already listed',
      nadaQueComparar: 'There are no questions to compare with this filter.',
      comparacionPorPregunta: 'Comparison by question',
      podarTitulo: 'Undo this answer',
      podarTexto: '“{pregunta}” will be left unanswered again. {detalle} The branch will not come back when you answer again.',
      podarUna: 'It also deletes <b>1 more answer</b> from the subtree that hung from it.',
      podarVarias: 'It also deletes <b>{n} more answers</b> from the subtree that hung from it.',
      podarNinguna: 'No answers further down depend on it.',
      podarAceptar: 'Prune the branch',
      ramaPodada: 'Branch pruned: {n} answers forgotten.',
      respuestaDeshecha: 'Answer undone.',
      copiado: 'Copied to the clipboard.',
      noCopiado: 'It could not be copied automatically.',
      csvListo: 'CSV created.',
      jsonListo: 'JSON created.',
      posicionesRestauradas: 'Automatic positions restored.',
      arbolReiniciado: 'Tree reset.',
      nodoDevuelto: 'Node returned to its automatic position.',
      falloDatos: 'The data of the tree could not be loaded.',
      csvNivel: 'Level',
      csvPreguntaId: 'Question (ID)',
      csvPostura: 'Posture',
      csvFormal: 'Formal question',
      csvColoquial: 'Colloquial question',
      csvAcuerdo: 'Agreement',
      csvNoOficial: 'Not official',
      acuerdo_ninguno: 'none',
      acuerdo_unico: 'single',
      acuerdo_consenso: 'consensus',
      acuerdo_divergencia: 'divergence',
      multiple: '(multiple)',
      textoSinRecorrido: '(no path: select a tradition or answer a question)',
      parte_postura: 'posture',
      parte_pregunta: 'question',
      parte_respuesta: 'answer “{respuesta}”'
    }
  };

  var cacheTrad = {};
  var inflightTrad = {};
  var avisoTrad = null;
  var cola = [];
  var ocupado = false;
  var oyentes = [];

  function meterEnEN(clave, traducido) {
    var en = Arbol.EN || (Arbol.EN = {
      questions: {}, postures: {}, traditions: {}, yes: 'Yes', no: 'No', unnamed: '(unnamed)'
    });
    var partes = String(clave).split('.');
    if (partes[0] === 'q') {
      en.questions = en.questions || {};
      en.questions[partes[1]] = en.questions[partes[1]] || {};
      var q = en.questions[partes[1]];
      if (partes[2] === 'formal') q.formal = traducido;
      else if (partes[2] === 'coloquial') q.colloquial = traducido;
      else if (partes[3] === 'label') {
        q.answers = q.answers || {};
        q.answers[partes[2]] = q.answers[partes[2]] || {};
        q.answers[partes[2]].label = traducido;
      } else if (partes[3] === 'gloss') {
        q.answers = q.answers || {};
        q.answers[partes[2]] = q.answers[partes[2]] || {};
        q.answers[partes[2]].gloss = traducido;
      }
    } else if (partes[0] === 'p' && partes[2] === 'label') {
      en.postures = en.postures || {};
      en.postures[partes[1]] = traducido;
    } else if (partes[0] === 't') {
      en.traditions = en.traditions || {};
      en.traditions[clave.slice(2)] = traducido;
    }
  }

  function pedirTraduccion(clave, original) {
    if (!original || inflightTrad[original]) return;
    inflightTrad[original] = true;
    var url = 'https://api.mymemory.translated.net/get?q='
      + encodeURIComponent(String(original).slice(0, 450))
      + '&langpair=es|en';
    fetch(url).then(function (respuesta) { return respuesta.json(); }).then(function (datos) {
      var texto = datos && datos.responseData && datos.responseData.translatedText;
      if (!texto) { delete inflightTrad[original]; return; }
      cacheTrad[original] = texto;
      guardarCacheDisco();
      meterEnEN(clave, texto);
      global.clearTimeout(avisoTrad);
      avisoTrad = global.setTimeout(function () {
        oyentes.forEach(function (fn) { fn(I18n.idioma); });
      }, 450);
    }).catch(function () { delete inflightTrad[original]; });
  }

  function leerCacheDisco() {
    try {
      var crudo = global.localStorage.getItem(CLAVE_TRAD);
      if (crudo) cacheTrad = JSON.parse(crudo) || {};
    } catch (error) { cacheTrad = {}; }
    var hubo = false;
    if (cacheTrad.Existencia === 'Stock') {
      cacheTrad.Existencia = 'Existence';
      hubo = true;
    }
    var correcciones = {
      '¿Jesús es Dios?': 'Is Jesus God?',
      'Canon neotestamentario pleno*': 'Full New Testament Canon*',
      'Canon neotestamentario restringido*': 'Restricted New Testament Canon*',
      'Carismáticos': 'Charismatics',
      'Depravación Total del hombre': 'Total Depravity of Man',
      'Postura del Lunático': 'Lunatic View',
      'Miticismo': 'Mythicism',
      'Sin-nombre': 'Unnamed',
      'Modalismo / Unicitarismo / Unicitarianismo': 'Modalism / Oneness Theology'
    };
    Object.keys(correcciones).forEach(function (clave) {
      if (cacheTrad[clave] && cacheTrad[clave] !== correcciones[clave]) {
        cacheTrad[clave] = correcciones[clave];
        hubo = true;
      }
    });
    if (hubo) guardarCacheDisco();
  }

  function guardarCacheDisco() {
    try { global.localStorage.setItem(CLAVE_TRAD, JSON.stringify(cacheTrad)); }
    catch (error) { /* cuota */ }
  }

  function interpolar(plantilla, vars) {
    if (!vars) return plantilla;
    return String(plantilla).replace(/\{(\w+)\}/g, function (_, clave) {
      return vars[clave] == null ? '' : String(vars[clave]);
    });
  }

  var CLAVE_FRASE = 'arbol-posturas/frase-bienvenida';

  /* Citas sobre el asombro y la busca de la verdad — no conclusiones
     de una escuela ni lemas de un sistema. Se rotan en cada carga. */
  var FRASES_BIENVENIDA = [
    {
      es: 'El asombro es el principio de la filosofía.',
      en: 'Wonder is the beginning of philosophy.',
      fuente: 'Platón'
    },
    {
      es: 'Todos los hombres desean por naturaleza saber.',
      en: 'All men by nature desire to know.',
      fuente: 'Aristóteles'
    },
    {
      es: 'Prefiero la busca de la verdad a la verdad ya poseída.',
      en: 'I prefer the search for truth to truth already possessed.',
      fuente: 'Gotthold E. Lessing'
    },
    {
      es: 'La verdad es hija del tiempo.',
      en: 'Truth is the daughter of time.',
      fuente: 'Francis Bacon'
    },
    {
      es: 'Si no esperas lo inesperado, no lo hallarás.',
      en: 'If you do not expect the unexpected, you will not find it.',
      fuente: 'Heráclito'
    },
    {
      es: 'La naturaleza ama ocultarse.',
      en: 'Nature loves to hide.',
      fuente: 'Heráclito'
    },
    {
      es: 'Ama las preguntas mismas.',
      en: 'Love the questions themselves.',
      fuente: 'Rainer Maria Rilke'
    },
    {
      es: 'Busquemos como quienes han de hallar, y hallemos como quienes han de buscar.',
      en: 'Let us seek as those who are to find, and find as those who are to keep seeking.',
      fuente: 'San Agustín'
    },
    {
      es: 'El primer principio es no engañarte a ti mismo; y tú eres la persona más fácil de engañar.',
      en: 'The first principle is that you must not fool yourself—and you are the easiest person to fool.',
      fuente: 'Richard Feynman'
    },
    {
      es: 'No leas para contradecir ni para dar por sentado, sino para sopesar y considerar.',
      en: 'Read not to contradict and confute, nor to believe and take for granted, but to weigh and consider.',
      fuente: 'Francis Bacon'
    },
    {
      es: 'La lectura proporciona a la mente materiales de conocimiento; es el pensamiento el que hace nuestro lo leído.',
      en: 'Reading furnishes the mind only with materials of knowledge; it is thinking that makes what we read ours.',
      fuente: 'John Locke'
    },
    {
      es: 'Lo importante es no dejar de hacerse preguntas. La curiosidad tiene su propia razón de existir.',
      en: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
      fuente: 'Albert Einstein'
    },
    {
      es: 'Mientras vivas, sigue aprendiendo a vivir.',
      en: 'As long as you live, keep learning how to live.',
      fuente: 'Séneca'
    },
    {
      es: '¿No es acaso un placer aprender con perseverancia y poner en práctica lo aprendido?',
      en: 'Is it not pleasant to learn with constant perseverance and application?',
      fuente: 'Confucio'
    },
    {
      es: 'Cuanto más aprendemos sobre el mundo y más profundo es nuestro aprendizaje, más consciente, específico y articulado será nuestro conocimiento de lo que no sabemos.',
      en: 'The more we learn about the world, and the deeper our learning, the more conscious, specific, and articulate will be our knowledge of what we do not know.',
      fuente: 'Karl Popper'
    }
  ];

  // Los autores que en inglés se escriben de otra manera.
  var AUTORES_EN = {
    'Platón': 'Plato', 'Aristóteles': 'Aristotle', 'Heráclito': 'Heraclitus',
    'San Agustín': 'Saint Augustine', 'Séneca': 'Seneca', 'Confucio': 'Confucius'
  };

  var originales = null;   // los textos en español que tienen traducción

  var I18n = {
    idioma: 'es',

    iniciar: function () {
      leerCacheDisco();
      this.idioma = global.UnidadDoctrinal.idioma();
      this.aplicarDOM();
    },

    t: function (clave, vars) {
      var tabla = UI[this.idioma] || UI.es;
      var texto = tabla[clave] != null ? tabla[clave] : (UI.es[clave] || clave);
      return interpolar(texto, vars);
    },

    elegirBienvenida: function () {
      var n = FRASES_BIENVENIDA.length;
      var indice = 0;
      try {
        indice = Number(global.localStorage.getItem(CLAVE_FRASE)) || 0;
        if (indice < 0 || indice >= n) indice = 0;
        global.localStorage.setItem(CLAVE_FRASE, String((indice + 1) % n));
      } catch (error) {
        indice = Math.floor(Math.random() * n);
      }
      var frase = FRASES_BIENVENIDA[indice];
      return {
        texto: this.idioma === 'en' ? frase.en : frase.es,
        fuente: (this.idioma === 'en' && AUTORES_EN[frase.fuente]) || frase.fuente
      };
    },

    aplicarDOM: function () {
      var self = this;
      document.documentElement.setAttribute('lang', this.idioma);
      document.title = this.t('tituloPagina');
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = self.t(el.getAttribute('data-i18n'));
      });
      document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
        el.innerHTML = self.t(el.getAttribute('data-i18n-html'));
      });
      document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
        el.setAttribute('title', self.t(el.getAttribute('data-i18n-title')));
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
        el.setAttribute('aria-label', self.t(el.getAttribute('data-i18n-aria')));
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
        el.setAttribute('placeholder', self.t(el.getAttribute('data-i18n-placeholder')));
      });
    },

    fijar: function (idioma) {
      if (this.idioma === idioma) return;
      this.idioma = idioma;
      this.aplicarDOM();
      oyentes.forEach(function (fn) { fn(idioma); });
    },

    suscribir: function (fn) { oyentes.push(fn); },

    /* Texto de datos: en español se devuelve el original; en inglés se lee
       el overlay generado (Arbol.EN) y, si falta, se pide a MyMemory y se
       cachea. */
    dato: function (clave, original) {
      if (!original) return original;
      if (this.idioma !== 'en') return original;
      var en = Arbol.EN || {};
      if (clave === 'unnamed') return en.unnamed || '(unnamed)';
      var editado = textoEditado(clave, original, Arbol.Estado && Arbol.Estado.datos);
      if (editado) return editado;
      if (original === 'Sí') return en.yes || 'Yes';
      if (original === 'No') return en.no || 'No';
      if (cacheTrad[original]) {
        meterEnEN(clave, cacheTrad[original]);
        return cacheTrad[original];
      }
      var traducido = deOverlay(clave);
      if (traducido) return traducido;
      pedirTraduccion(clave, original);
      return original;
    },

    /* El árbol sin cambios, para saber qué textos ya no son los que se tradujeron. */
    fijarOriginales: function (datos) {
      originales = {};
      Object.keys(datos.questions).forEach(function (id) {
        var q = datos.questions[id];
        originales['q.' + id + '.formal'] = q.formal_text || '';
        originales['q.' + id + '.coloquial'] = q.colloquial_hint || '';
        (q.answers || []).forEach(function (r) {
          originales['q.' + id + '.' + r.key + '.label'] = r.label || '';
          originales['q.' + id + '.' + r.key + '.gloss'] = r.gloss || '';
        });
      });
      Object.keys(datos.postures).forEach(function (id) {
        originales['p.' + id + '.label'] = datos.postures[id].label || '';
      });
    },

    /* Un texto del contenido en inglés según esos datos, sea cual sea el idioma
       de la página y sin pedir ninguna traducción. */
    enIngles: function (clave, texto, datos) {
      if (!texto) return '';
      var editado = textoEditado(clave, texto, datos);
      if (editado) return editado;
      if (texto === 'Sí') return 'Yes';
      if (texto === 'No') return 'No';
      return cacheTrad[texto] || deOverlay(clave) || texto;
    }
  };

  /* Lo que se escribió en inglés para esa clave o, si el texto ya no es el que se
     tradujo, el texto nuevo tal como se escribió. */
  function textoEditado(clave, texto, datos) {
    if (datos && datos.en && datos.en[clave]) return datos.en[clave];
    if (!originales || clave.slice(0, 2) === 't.') return null;
    if (texto === 'Sí' || texto === 'No') return null;
    return originales[clave] === texto ? null : texto;
  }

  function deOverlay(clave) {
    var en = Arbol.EN || {};
    var partes = String(clave).split('.');
    var q = partes[0] === 'q' && en.questions && en.questions[partes[1]];
    if (q) {
      if (partes[2] === 'formal') return q.formal;
      if (partes[2] === 'coloquial') return q.colloquial;
      var r = q.answers && q.answers[partes[2]];
      return r && (partes[3] === 'label' ? r.label : partes[3] === 'gloss' ? r.gloss : null);
    }
    if (partes[0] === 'p' && partes[2] === 'label') return en.postures && en.postures[partes[1]];
    if (partes[0] === 't') return en.traditions && en.traditions[clave.slice(2)];
    return null;
  }

  Arbol.I18n = I18n;

})(window);
