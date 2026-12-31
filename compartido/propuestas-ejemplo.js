/* Propuestas de ejemplo, para ver cómo se revisan mientras no hay de verdad.
   Se cargan la primera vez que se abre la plataforma en un navegador. El formato
   está en propuestas.js. */
(function (global) {
  'use strict';

  var ESPIRA = {
    es: '<strong>Antecedente:</strong> En 1526, una primera dieta en Espira permitió que cada príncipe del Sacro Imperio decidiera qué hacer con la Reforma en su territorio.<br><br>En 1529, <a href="https://es.wikipedia.org/wiki/Dieta_de_Espira_(1529)" target="_blank" rel="noopener" class="inline-link">una nueva dieta en la misma ciudad</a> anuló esa libertad. El 19 de abril, varios príncipes que seguían a <a href="#lutero" class="inline-link" data-event="lutero">Lutero</a> presentaron una protesta formal, y catorce ciudades libres se sumaron a ella.<br><br><strong>Lo que quedó:</strong><ul class="modal-list"><li><strong>El nombre:</strong> por esa protesta se les empezó a llamar «protestantes».</li><li><strong>El argumento:</strong> en los asuntos de Dios, cada uno responde por sí mismo ante él, y no por lo que decida una mayoría.</li></ul>',
    en: '<strong>Background:</strong> In 1526, a first diet at Speyer let each prince of the Holy Roman Empire decide what to do about the Reformation in his territory.<br><br>In 1529, <a href="https://en.wikipedia.org/wiki/Diet_of_Speyer_(1529)" target="_blank" rel="noopener" class="inline-link">a new diet in the same city</a> revoked that freedom. On April 19, several princes who followed <a href="#lutero" class="inline-link" data-event="lutero">Luther</a> presented a formal protest, and fourteen free cities joined it.<br><br><strong>What remained:</strong><ul class="modal-list"><li><strong>The name:</strong> because of that protest they began to be called “Protestants”.</li><li><strong>The argument:</strong> in the things of God, each one answers for himself before Him, and not for what a majority decides.</li></ul>'
  };

  function leido(html) {
    return html.replace(/<br>|<ul[^>]*>/g, '\n').replace(/<li>/g, '\n• ').replace(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '$2 [$1]')
      .replace(/<[^>]+>/g, '').replace(/\n{2,}/g, '\n').trim();
  }

  var LUTERO = {
    antes: {
      es: 'Lutero clava sus tesis en Wittenberg, encendiendo la chispa de la Reforma Protestante.',
      en: 'Luther nails his theses in Wittenberg, lighting the spark of the Protestant Reformation.'
    },
    despues: {
      es: 'Lutero publica en Wittenberg sus 95 tesis contra la venta de indulgencias, y con ellas empieza la Reforma Protestante.',
      en: 'In Wittenberg, Luther publishes his 95 theses against the sale of indulgences, and with them the Protestant Reformation begins.'
    }
  };

  // Se escribió cuando el resumen decía otra cosa: al revisarla hay que elegir.
  var OSO = {
    antes: {
      es: 'Casiodoro de Reina traduce la primera Biblia completa al español.',
      en: 'Casiodoro de Reina translates the first complete Bible into Spanish.'
    },
    despues: {
      es: 'Casiodoro de Reina publica en Basilea la primera Biblia completa traducida al español desde los idiomas originales.',
      en: 'In Basel, Casiodoro de Reina publishes the first complete Bible translated into Spanish from the original languages.'
    }
  };

  var REMONSTRANTES = {
    antes: {
      es: 'Los seguidores de Arminio expresan oficialmente sus desacuerdos y fuertes objeciones calvinistas.',
      en: 'The followers of Arminius officially state their disagreements and strong Calvinist objections.'
    },
    despues: {
      es: 'Los seguidores de Arminio expresan oficialmente, en cinco artículos, sus objeciones a la doctrina calvinista.',
      en: 'The followers of Arminius officially state, in five articles, their objections to Calvinist doctrine.'
    }
  };

  var ENTENDER = {
    es: '¿El hombre puede entender lo que la Biblia expresa sobre al menos una cosa?',
    en: 'Can man understand what the Bible says about at least one thing?'
  };
  var MIGUEL = { es: '¿Jesús es el arcángel Miguel?', en: 'Is Jesus the archangel Michael?' };
  var ADOPCION = { es: '¿Dios adoptó a Jesús como hijo?', en: 'Did God adopt Jesus as his son?' };
  var SIN_TEXTO = { es: '', en: '' };

  global.UnidadDoctrinal.propuestasDeEjemplo = [
    {
      id: 'ejemplo-coloquiales',
      herramienta: 'arbol',
      nombre: 'Raquel',
      comentario: {
        es: 'Estas dos preguntas no tenían su forma coloquial.',
        en: 'These two questions had no everyday wording.'
      },
      idioma: 'es',
      fecha: '2026-12-27T15:12:00.000Z',
      estado: 'espera',
      ejemplo: true,
      cambios: [
        { op: 'setQuestion', id: 'Q6', colloquial: MIGUEL.es },
        { op: 'setText', clave: 'q.Q6.coloquial', texto: MIGUEL.en },
        { op: 'setQuestion', id: 'Q7', colloquial: ADOPCION.es },
        { op: 'setText', clave: 'q.Q7.coloquial', texto: ADOPCION.en }
      ],
      resumen: [
        {
          tipo: 'cambiado',
          que: 'pregunta',
          titulo: { es: '¿Es Jesús identificado como el Arcángel Miguel?', en: 'Is Jesus identified as Archangel Michael?' },
          nodo: 'q:Q6',
          campos: [{ campo: 'coloquial', antes: SIN_TEXTO, despues: MIGUEL }]
        },
        {
          tipo: 'cambiado',
          que: 'pregunta',
          titulo: {
            es: '¿Dios adoptó a Jesucristo como hijo posteriormente (p. ej., en su bautismo)?',
            en: 'Did God later adopt Jesus Christ as his son (e.g., at his baptism)?'
          },
          nodo: 'q:Q7',
          campos: [{ campo: 'coloquial', antes: SIN_TEXTO, despues: ADOPCION }]
        }
      ]
    },
    {
      id: 'ejemplo-agnosticismo',
      herramienta: 'arbol',
      nombre: 'Tomás',
      comentario: {
        es: 'Falta quien piensa que no hay forma de saberlo.',
        en: 'It leaves out those who think there is no way to know.'
      },
      idioma: 'es',
      fecha: '2026-12-29T03:48:00.000Z',
      estado: 'espera',
      ejemplo: true,
      cambios: [
        {
          op: 'addAnswer', questionId: 'Q1', postureId: 'P-ejemplo-agnosticismo', key: 'C',
          answerLabel: 'No se puede saber', postureLabel: 'Agnosticismo histórico'
        },
        { op: 'setText', clave: 'q.Q1.C.label', texto: 'It cannot be known' },
        { op: 'setText', clave: 'p.P-ejemplo-agnosticismo.label', texto: 'Historical agnosticism' }
      ],
      resumen: [{
        tipo: 'agregado',
        que: 'postura',
        titulo: { es: 'Agnosticismo histórico', en: 'Historical agnosticism' },
        nodo: 'p:P-ejemplo-agnosticismo',
        campos: [
          { campo: 'pregunta', antes: '', despues: { es: '¿Jesucristo realmente existió?', en: 'Did Jesus Christ really exist?' } },
          { campo: 'respuesta', antes: '', despues: { es: 'No se puede saber', en: 'It cannot be known' } }
        ]
      }]
    },
    {
      id: 'ejemplo-espira',
      herramienta: 'tiempo',
      nombre: 'Marta',
      comentario: {
        es: 'Falta el origen de la palabra «protestante». Va entre Lutero y Calvino.',
        en: 'The origin of the word “Protestant” is missing. It goes between Luther and Calvin.'
      },
      idioma: 'es',
      fecha: '2026-12-27T17:20:00.000Z',
      estado: 'espera',
      ejemplo: true,
      cambios: [{
        id: 'dieta-de-espira',
        isNew: true,
        data: {
          title: 'La Dieta de Espira y los protestantes',
          year: '1529',
          tags: ['historia', 'doctrina'],
          shortDesc: 'Varios príncipes y ciudades protestan contra la decisión de frenar la Reforma, y de ahí viene el nombre de «protestantes».',
          fullDesc: ESPIRA.es
        },
        en: {
          title: 'The Diet of Speyer and the Protestants',
          shortDesc: 'Several princes and cities protest against the decision to halt the Reformation, and the name “Protestants” comes from there.',
          fullDesc: ESPIRA.en
        }
      }],
      resumen: [{
        tipo: 'agregado',
        que: 'evento',
        titulo: { es: 'La Dieta de Espira y los protestantes', en: 'The Diet of Speyer and the Protestants' },
        nodo: 'dieta-de-espira',
        campos: [
          { campo: 'fecha', antes: '', despues: '1529' },
          { campo: 'categorias', antes: '', despues: { es: 'Historia y Cultura, Teología y Doctrina', en: 'History and Culture, Theology and Doctrine' } },
          {
            campo: 'resumen',
            antes: '',
            despues: {
              es: 'Varios príncipes y ciudades protestan contra la decisión de frenar la Reforma, y de ahí viene el nombre de «protestantes».',
              en: 'Several princes and cities protest against the decision to halt the Reformation, and the name “Protestants” comes from there.'
            }
          },
          { campo: 'texto', antes: '', despues: { es: leido(ESPIRA.es), en: leido(ESPIRA.en) } }
        ]
      }]
    },
    {
      id: 'ejemplo-lutero',
      herramienta: 'tiempo',
      nombre: 'Daniel',
      comentario: {
        es: 'El resumen no dice contra qué protestaba.',
        en: 'The summary does not say what he was protesting against.'
      },
      idioma: 'es',
      fecha: '2026-12-28T02:05:00.000Z',
      estado: 'espera',
      ejemplo: true,
      cambios: [{ id: 'lutero', data: { shortDesc: LUTERO.despues.es }, en: { shortDesc: LUTERO.despues.en } }],
      resumen: [{
        tipo: 'cambiado',
        que: 'evento',
        titulo: { es: 'Martín Lutero y las 95 Tesis', en: 'Martin Luther and the 95 Theses' },
        nodo: 'lutero',
        campos: [{ campo: 'resumen', antes: LUTERO.antes, despues: LUTERO.despues }]
      }]
    },
    {
      id: 'ejemplo-oso',
      herramienta: 'tiempo',
      nombre: '',
      comentario: '',
      idioma: 'es',
      fecha: '2026-12-29T19:41:00.000Z',
      estado: 'espera',
      ejemplo: true,
      cambios: [{ id: 'biblia-del-oso', data: { shortDesc: OSO.despues.es }, en: { shortDesc: OSO.despues.en } }],
      resumen: [{
        tipo: 'cambiado',
        que: 'evento',
        titulo: { es: 'Casiodoro de Reina: La Biblia del Oso', en: 'Casiodoro de Reina: the Bear Bible' },
        nodo: 'biblia-del-oso',
        campos: [{ campo: 'resumen', antes: OSO.antes, despues: OSO.despues }]
      }]
    },
    // Dos publicadas bajo revisión: las ve cualquiera, marcadas. Una quiere borrar
    // una rama y la otra corregir un evento.
    {
      id: 'ejemplo-sin-nombre',
      herramienta: 'arbol',
      nombre: 'Esteban',
      comentario: {
        es: 'Sus dos respuestas llevan a posturas sin nombre, así que no distingue a nadie.',
        en: 'Both answers lead to unnamed postures, so it does not tell anyone apart.'
      },
      idioma: 'es',
      fecha: '2026-12-26T19:20:00.000Z',
      estado: 'publicada',
      ejemplo: true,
      cambios: [{ op: 'removeSubtree', postureIds: ['P114', 'P115'], questionIds: ['Q59'] }],
      resumen: [
        { tipo: 'quitado', que: 'pregunta', titulo: ENTENDER, nodo: 'q:Q59', campos: [] },
        { tipo: 'quitado', que: 'postura', titulo: { es: 'Sin nombre, respuesta «Sí»', en: 'Unnamed, answer “Yes”' }, nodo: 'p:P114', campos: [] },
        { tipo: 'quitado', que: 'postura', titulo: { es: 'Sin nombre, respuesta «No»', en: 'Unnamed, answer “No”' }, nodo: 'p:P115', campos: [] }
      ]
    },
    {
      id: 'ejemplo-remonstrantes',
      herramienta: 'tiempo',
      nombre: 'Elisa',
      comentario: {
        es: 'Las objeciones eran contra el calvinismo, no calvinistas.',
        en: 'The objections were against Calvinism, not Calvinist ones.'
      },
      idioma: 'es',
      fecha: '2026-12-26T21:05:00.000Z',
      estado: 'publicada',
      ejemplo: true,
      cambios: [{ id: 'remonstrantes', data: { shortDesc: REMONSTRANTES.despues.es }, en: { shortDesc: REMONSTRANTES.despues.en } }],
      resumen: [{
        tipo: 'cambiado',
        que: 'evento',
        titulo: { es: 'Los Artículos de los Remonstrantes', en: 'The Articles of the Remonstrants' },
        nodo: 'remonstrantes',
        campos: [{ campo: 'resumen', antes: REMONSTRANTES.antes, despues: REMONSTRANTES.despues }]
      }]
    }
  ];
})(window);
