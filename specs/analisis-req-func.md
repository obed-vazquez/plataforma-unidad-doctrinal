# Lo que comparte toda la plataforma: análisis

Este documento convierte [los requerimientos compartidos](requerimientos-prd-narrative.md) y [el issue de la plataforma](https://github.com/obed-vazquez/plataforma-unidad-doctrinal/issues/1) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código. La regla aplica a cualquier tema que se esté tratando, no solo a las etapas, y también a los LLM que apoyen en el proyecto.
- **No es un documento cerrado.** Lo que falte se busca primero en los repositorios anteriores: [Vault](https://github.com/obed-vazquez/unidad-doctrinal-vault), [Unidad Doctrinal](https://github.com/obed-vazquez/unidad-doctrinal) y [Scripture Timeline](https://github.com/obed-vazquez/scripture-timeline). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* o *(propuesta)* puede resolverse de otra manera si cumple lo mismo.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace la plataforma y `RNF` para la calidad con que lo hace. Cada análisis tiene su propia numeración, así que fuera de su documento un requisito se cita con el nombre del suyo, como «RF-B9 del análisis de los documentos».

## 1. Objetivo

Que todas las herramientas de Unidad Doctrinal se usen como un solo sitio, que cualquier persona pueda proponer mejoras desde la misma página, y que todo se pueda consultar aunque el servidor local esté apagado.

## 2. Alcance

**Incluye:** página de inicio, menú, direcciones, idioma y traducción, tema, música, nombre de la persona, base de datos, copia publicada, respaldos, propuestas y su revisión, el modo de edición y el de revisión, documentos en Markdown, lo que viene del Vault y el cambio de los sitios actuales a la plataforma.

**No incluye** lo propio de cada funcionalidad, que está en su análisis:

- [Árbol de posturas y creencias](../arbol/specs/analisis-req-func.md)
- [Línea del tiempo de las Escrituras](../linea-del-tiempo/specs/analisis-req-func.md)
- [Documentos de Unidad Doctrinal](../unidad-doctrinal/specs/analisis-req-func.md)
- [Libros de la Biblia](../libros-de-la-biblia/specs/analisis-req-func.md)
- [Tabla de inspiración](../recursos/tabla-inspiracion/specs/analisis-req-func.md)
- La Biblia (Truth and Bible), en [su propio repositorio](https://github.com/obed-vazquez/truth-and-bible/tree/current-stable/docs/web-app)

**Queda fuera por ahora:** que el autor de una propuesta consulte su estado o la retire, que los visitantes comenten lo que está publicado bajo revisión, y las mejoras que no hagan falta para igualar lo que hoy existe.

## 3. Términos

| Término | Significado |
|---|---|
| **Product Owner** | Dueño del proyecto. Es el único que aprueba contenido. |
| **Maintainer** | Quien mantiene funcionando la plataforma: actualizaciones, direcciones, servidor y respaldos. |
| **Visitante** | Cualquier persona que usa la plataforma, sin cuenta. |
| **Servidor local** | El servidor con la base de datos. Es inestable y puede estar apagado. |
| **Copia publicada** | El contenido oficial que se muestra siempre, esté o no disponible el servidor local. |
| **Contenido oficial** | Lo que el Product Owner ya aprobó. |
| **Borrador** | Cambios que alguien hizo y todavía no envía ni guarda como oficiales. Viven en su navegador. |
| **Propuesta** | Conjunto de cambios que envía un visitante para que se revisen. |
| **Publicada bajo revisión** | Propuesta que todos pueden ver, marcada como tal, sin ser oficial. |
| **Modo de edición** | Forma de usar el árbol o la línea del tiempo en la que su contenido se cambia en su lugar. |
| **Modo de revisión** | Forma de usarlos en la que el Product Owner ve una propuesta sobre ellos y decide. |
| **Marca** | Señal de que algo no es, o no es solo, contenido oficial: marco, sello y palabras subrayadas. |

## 4. Funciones actuales

Lista de lo compartido que existe hoy, para confirmar qué se queda.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Página de inicio del Vault, con «Recursos» y «Complementos» | **Cambia**: presenta Unidad Doctrinal y todas las funcionalidades | RF-A1 a RF-A5 |
| Menú para cambiar de sitio, en tres versiones distintas | **Cambia**: uno solo | RF-B1 a RF-B9 |
| Barra superior, distinta en cada sitio | **Cambia**: una sola, con la forma de la línea del tiempo | RF-B10 a RF-B13 |
| Direcciones largas en tres dominios | **Cambia**: cortas, y las anteriores llevan a las nuevas | RF-C1 a RF-C10 |
| Idioma elegido por separado en cada sitio | **Cambia**: uno para toda la plataforma | RF-D1 a RF-D6 |
| Traducciones hechas con programas distintos | **Cambia**: una sola forma de traducir | RF-D7 a RF-D18 |
| Tema elegido por separado en cada sitio | **Cambia**: uno para toda la plataforma | RF-E1 a RF-E4 |
| Música del árbol y de la línea del tiempo | Se queda, con un control común | RF-E5 a RF-E8 |
| Nombre opcional en el cuestionario del árbol | **Cambia**: sirve para toda la plataforma | RF-F1 a RF-F6 |
| Contenido en archivos de cada repositorio | **Cambia**: base de datos y copia publicada | Parte G |
| Edición, solo en el árbol | **Cambia**: un modo de edición igual en el árbol y en la línea del tiempo | Parte L |
| Descargar la propuesta y hacerla llegar por otro medio | **Cambia**: se envía desde la página | Partes H y L |
| Revisar cambios moviendo archivos | **Cambia**: se revisan en la página, sobre el mismo árbol o la misma línea | Partes I y L |
| Formularios de Google para resultados y avisos | Se queda | RF-H18 |
| Traer apologética en Markdown a mano, eligiendo pestañas | **Cambia**: se actualiza sola y recuerda las pestañas | Parte J |
| Abrir las notas en Obsidian | Se queda | RF-K2 |

---

# Parte A. Página de inicio y diseño común

## A.1 Requisitos

**Página de inicio**

- **RF-A1.** La página de inicio debe llevar a cada funcionalidad. Al abrirla, sin tener que bajar, debe haber un acceso a cada una con su ícono y su nombre. Más abajo se presenta cada una con una descripción corta y una imagen de cómo se ve.
- **RF-A2.** Quien llega por primera vez debe poder entender ahí qué es Unidad Doctrinal y para qué existe la plataforma, con las cuatro ideas del texto de los requerimientos: unificar, expandir y profundizar, fomentar la interconexión y abrir la participación.
- **RF-A3.** Las funcionalidades deben aparecer en este orden, que es también el del menú: *(propuesta)*
  1. Documentos de Unidad Doctrinal
  2. Árbol de posturas y creencias
  3. Línea del tiempo de las Escrituras
  4. Biblia
  5. Libros de la Biblia
  6. Recursos: tabla de inspiración
- **RF-A4.** «Libros de la Biblia» debe presentarse como funcionalidad propia. «Recursos» es el área de las herramientas pequeñas, y agregar otra no debe obligar a rediseñar la página.
- **RF-A5.** Una funcionalidad que aún no está lista no debe aparecer como si funcionara.
- **RF-A6.** La plataforma debe poder instalarse como aplicación (PWA) en el teléfono y en la computadora, desde el navegador y sin una tienda de aplicaciones. Abre en su propia ventana, con su ícono, y lo que ya se abrió se puede volver a ver sin conexión. En el teléfono debe haber un botón para instalarla, en la «Configuración» de la Biblia. Aparece solo donde se puede instalar, y desaparece cuando ya está instalada. En un iPhone, donde solo se puede desde el menú del navegador, el botón explica cómo hacerlo. En la computadora no hay botón, porque lo ofrece el propio navegador. Instalarla nunca es necesario para usarla.

**Diseño común**

- **RNF-A1.** Todas las funcionalidades deben sentirse como un mismo sitio: tipografía, botones, avisos, paneles, íconos y colores iguales para lo mismo.
- **RNF-A2.** Cada funcionalidad debe conservar su forma de verse y funcionar. Se unifica el diseño, no se cambia lo que hoy sirve.
- **RNF-A3.** Todo debe poder usarse en computadora y en teléfono, sin perder las versiones móviles actuales.
- **RNF-A4.** Debe funcionar en las versiones recientes de Chrome, Edge, Firefox y Safari.
- **RNF-A5.** Debe poder usarse con el teclado, y el texto debe tener contraste suficiente en los dos temas.
- **RNF-A7.** Al señalar con el puntero cualquier control de la barra, de un panel o de la configuración, o al llegar a él con el teclado, debe aparecer enseguida una leyenda corta que diga qué es. Se ve igual en todas las funcionalidades y no aparece al tocar con el dedo.
- **RNF-A6.** Todo debe responder sin trabarse, con todo el contenido real cargado: abrir una herramienta, moverse por la gráfica, acercarla, escribir y buscar. Lo que no se ve en pantalla no debe hacer lento lo que sí se ve.

## A.2 Criterios de aceptación

- **(RF-A1 a RF-A5)** Desde la página de inicio se llega a cada funcionalidad. Una persona que no conoce el proyecto la lee y puede decir para qué sirve.
- **(RF-A6)** En un teléfono Android y en una computadora se instala desde el navegador. Sin conexión abre el último capítulo leído.
- **(RNF-A7)** Al pasar el puntero por los controles de cada barra, todos dicen qué son.
- **(RNF-A1 a RNF-A5)** El Product Owner recorre todas las funcionalidades en computadora y en teléfono y las reconoce como un mismo sitio.
- **(RNF-A6)** Con el árbol completo y la línea del tiempo completa a la vista, moverse, acercarse y escribir se siente inmediato en una computadora común.

---

# Parte B. Menú y barra superior

## B.1 Requisitos

- **RF-B1.** Debe haber un solo menú, en el mismo lugar (arriba a la izquierda), con el mismo aspecto y comportamiento en todas las funcionalidades, incluidos los documentos y la Biblia.
- **RF-B2.** Debe empezar con el logo de Unidad Doctrinal, que siempre lleva a la página de inicio, y a su lado el ícono y el nombre de la funcionalidad en que está la persona, con una flecha.
- **RF-B3.** Al pulsar ese nombre o su flecha debe desplegarse, encima de la página y sin moverla, la lista con la página de inicio y todas las funcionalidades, cada una con su ícono, en el orden de RF-A3.
- **RF-B4.** La funcionalidad en que está la persona debe aparecer marcada. Elegirla solo cierra la lista.
- **RF-B5.** La lista debe cerrarse con `Esc`, con un clic fuera o volviendo a pulsar el nombre o su flecha.
- **RF-B6.** Debe recorrerse con `←`, `→`, `↑` y `↓` y elegirse con `Enter`.
- **RF-B7.** Con la lista abierta, los atajos de teclado de la página no deben funcionar. Al cerrarla vuelven a funcionar.
- **RF-B8.** Donde no quepa el nombre de la funcionalidad, como en un teléfono, debe quedar solo su ícono. La flecha sigue a la vista.
- **RF-B9.** En los documentos debe haber además un botón «Subir» junto al menú, como dice [su análisis](../unidad-doctrinal/specs/analisis-req-func.md).

**Barra superior**

- **RF-B10.** La barra de arriba debe ser la misma en todas las funcionalidades: grupos de controles que flotan sobre la página, con la forma que ya tiene en la línea del tiempo y las mismas medidas en todas.
- **RF-B11.** Debe llevar el menú a la izquierda, lo que se está viendo al centro (la era, la vista del árbol, el capítulo) y, a la derecha, los controles propios de la funcionalidad.
- **RF-B12.** Idioma, música y tema deben ir siempre en ese orden y en la esquina superior derecha. Donde no hay música, no aparece su control.
- **RF-B13.** En un teléfono debe ocupar a lo más dos renglones fijos: arriba el menú, el idioma, la música y el tema; abajo, lo que se está viendo y los controles propios. Sin nada que poner abajo, queda solo el primero. La Biblia es la excepción: para dejarle el espacio al texto usa un solo renglón, con el menú sin el nombre de la funcionalidad y lo que se está leyendo, y el idioma y el tema pasan a su configuración.

## B.2 Reglas y casos límite

- El clic que cierra la lista no activa lo que hay debajo.
- `Esc` cierra primero la lista, y no lo que esté abierto en la página.
- Las flechas pasan del último elemento al primero y al revés.

## B.3 Criterios de aceptación

- **(RF-B1 a RF-B4)** Se pasa del árbol a la línea del tiempo y de ahí a un documento sin volver al inicio. El menú no cambia de lugar ni de aspecto.
- **(RF-B5 a RF-B7)** En el árbol, con la lista abierta, `T` y `R` no hacen nada. Al cerrarla, sí.
- **(RF-B8, RF-B9)** En un teléfono, el menú cabe en la barra sin tapar los demás botones. En un documento, el logo lleva a la página de inicio y «Subir», al documento que lo contiene.
- **(RF-B10 a RF-B13)** Al pasar por todas las funcionalidades, en computadora y en teléfono, el menú y el control del tema caen en el mismo punto de la pantalla, salvo el tema de la Biblia en un teléfono. Ningún grupo se encima con otro ni se sale.

---

# Parte C. Direcciones

## C.1 Requisitos

- **RF-C1.** Las direcciones deben ser estas:

| Funcionalidad | Dirección | Dirección anterior |
|---|---|---|
| Página de inicio | `unidad.whiteweb.mx` | `doctrinal.whiteweb.mx` |
| Documentos | `doctrinal.whiteweb.mx` | `unidad.whiteweb.mx` |
| Árbol | `unidad.whiteweb.mx/tree` | `doctrinal.whiteweb.mx/recursos/diagramas/arbol-web/` |
| Línea del tiempo | `unidad.whiteweb.mx/timeline` | `timeline.whiteweb.mx` |
| Biblia | `unidad.whiteweb.mx/bible` | No tiene |
| Libros de la Biblia | `unidad.whiteweb.mx/bible-books` | `doctrinal.whiteweb.mx/recursos/diagramas/libros-biblia/` |
| Recursos | `unidad.whiteweb.mx/resources` | No tiene |
| Tabla de inspiración | `unidad.whiteweb.mx/inspiration` | `doctrinal.whiteweb.mx/recursos/diagramas/tabla-inspiracion/` |
| Página de revisión, solo para el Product Owner (RF-L35) | `unidad.whiteweb.mx/review` | No tiene |

- **RF-C2.** Los nombres que ve la persona deben seguir en su idioma, aunque la dirección esté en inglés.
- **RF-C3.** Las direcciones anteriores deben llevar a la nueva que les corresponde, también las de cada documento y con lo que lleven después, como el evento de un código QR o la vista de una gráfica.
- **RF-C4.** `timeline.whiteweb.mx` debe conservarse y llevar a cada evento en su dirección nueva, por los códigos QR ya impresos.
- **RF-C5.** Los enlaces anteriores del árbol deben traducirse a la dirección nueva con la vista que guardaban, como lo detalla [el análisis del árbol](../arbol/specs/analisis-req-func.md) (RF-J10).
- **RF-C6.** Los buscadores deben enterarse de que las direcciones cambiaron de forma definitiva, para no perder lo ganado.
- **RF-C7.** Antes del cambio, el maintainer debe recibir la lista completa de direcciones anteriores y nuevas, y lo que debe ajustar fuera del repositorio: dominios, buscadores y medición de visitas.
- **RF-C8.** El menú, el idioma, el tema y el nombre deben seguir iguales al pasar de `unidad` a `doctrinal` y al revés.
- **RF-C9.** Una dirección que no existe debe mostrar una página que lo diga y lleve al inicio.
- **RF-C10.** Cada página debe tener título, descripción e imagen para cuando se comparte su enlace, y aparecer en los buscadores en los dos idiomas.

## C.2 Reglas y casos límite

- **Los dos dominios se intercambian el mismo día.** `unidad.whiteweb.mx/<un documento>` era un documento y debe llevar a `doctrinal`. `doctrinal.whiteweb.mx/recursos/…` era una herramienta y debe llevar a `unidad`. Las raíces no redirigen: muestran su contenido nuevo.
- Una dirección anterior nunca debe terminar en un ciclo entre los dos dominios.
- Ninguna dirección de documento puede chocar con las de las funcionalidades.

## C.3 Criterios de aceptación

- **(RF-C1, RF-C2)** Cada dirección abre su funcionalidad.
- **(RF-C3 a RF-C6)** Se prueba la lista completa de direcciones anteriores y todas llegan a su lugar, sin ciclos y como cambio definitivo. Un código QR impreso abre su evento.
- **(RF-C7)** El maintainer tiene la lista y los pasos antes del cambio.
- **(RF-C8)** Se elige inglés y tema claro en `unidad`, se pasa a `doctrinal`, y siguen igual.
- **(RF-C9, RF-C10)** Una dirección inventada ofrece ir al inicio. Al compartir un enlace se ve su título e imagen.

---

# Parte D. Idioma y traducción

## D.1 Requisitos

**Idioma**

- **RF-D1.** Todo debe poder verse en español y en inglés.
- **RF-D2.** La primera vez debe usarse el idioma del navegador: inglés si está en inglés, y español en cualquier otro caso.
- **RF-D3.** El idioma que la persona elija debe recordarse en todas las funcionalidades.
- **RF-D4.** Si un enlace indica un idioma, debe abrirse en ese.
- **RF-D5.** Cambiar el idioma no debe recargar la página, mover a la persona ni perder lo que estaba haciendo.
- **RF-D6.** La página debe indicar en qué idioma está, para que la lean bien los buscadores y los lectores de pantalla.

**Cómo se traduce**

- **RF-D7.** Lo escrito en español se traduce al inglés, y lo escrito originalmente en inglés, al español, de la misma manera.
- **RF-D8.** Cuando alguien escribe o propone algo, o llega un documento nuevo, un servicio externo debe traducirlo en ese momento.
- **RF-D9.** Cuando el Product Owner aprueba el cambio, o el documento ya está publicado, la inteligencia artificial debe hacer la traducción definitiva y reemplazar a la automática.
- **RF-D10.** Cada texto debe llevar una marca con el estado de su traducción:

| Estado | Significado | Qué se muestra |
|---|---|---|
| Pendiente | Aún no se traduce, o el servicio falló | El original |
| Automática | La hizo el servicio externo | La automática |
| Con inteligencia artificial | Es la definitiva | La definitiva |
| Escrita o revisada por una persona | No se reemplaza | La de la persona |

- **RF-D11.** Debe poder verse en cualquier momento cuántos textos hay en cada estado y cuáles son, por funcionalidad.
- **RF-D12.** Si cambia el original, solo la traducción de ese fragmento deja de estar al día y vuelve a empezar. Las demás se conservan.
- **RF-D13.** Mientras se rehace, no debe mostrarse como vigente una traducción que ya no corresponde al original.
- **RF-D14.** Si el servicio externo falla, el texto se muestra en su idioma original, queda pendiente y se vuelve a intentar solo. Un texto nunca aparece vacío.
- **RF-D15.** Una traducción que falla no debe impedir enviar, aprobar ni publicar.
- **RF-D16.** Las traducciones que ya existen deben conservarse, sobre todo las escritas a mano o revisadas.
- **RF-D17.** Los términos doctrinales y los nombres propios deben traducirse siempre igual, a partir de una sola lista que se puede corregir y que también guía a la inteligencia artificial.
- **RF-D18.** La traducción debe conservar formato, enlaces, fechas y citas bíblicas. Un versículo citado usa el texto de una versión existente en ese idioma cuando la funcionalidad ya la tiene, y no una traducción de la cita.

## D.2 Reglas y casos límite

- El idioma en que está escrito un texto o un documento se reconoce solo, sin que nadie lo marque.
- Si un texto mezcla idiomas, cuenta como del idioma en que está la mayor parte, y las palabras citadas en otro (griego, hebreo, latín) no se traducen.
- Si el original cambia y tenía una traducción escrita por una persona, se vuelve a traducir y la anterior queda en el historial.
- Cambiar un término de la lista no reescribe todo de golpe: señala los textos que lo usan para volver a traducirlos.
- Al servicio de traducción solo se le manda el texto, nunca el nombre de quien lo escribió.

## D.3 Criterios de aceptación

- **(RF-D1 a RF-D6)** Con el navegador en francés abre en español. Se elige inglés en el árbol y la tabla abre en inglés. Un enlace en español abre en español.
- **(RF-D7 a RF-D11)** Una propuesta en español se ve en inglés al enviarla, marcada como automática. Al aprobarla, pasa a definitiva. El conteo coincide.
- **(RF-D12, RF-D13)** Se cambia un párrafo de un documento largo y solo ese vuelve a traducirse.
- **(RF-D14, RF-D15)** Con el servicio de traducción apagado se envía una propuesta. Se ve en su idioma original y se traduce sola cuando vuelve.
- **(RF-D16)** Ninguna traducción revisada cambia con el traslado.
- **(RF-D17, RF-D18)** Un mismo término se lee igual en el árbol, en la línea del tiempo y en un documento.

---

# Parte E. Tema y música

## E.1 Requisitos

- **RF-E1.** La plataforma debe abrir siempre en tema oscuro, sin importar el del dispositivo.
- **RF-E2.** En cualquier funcionalidad debe poder cambiarse a claro, y el navegador lo recuerda para todas.
- **RF-E3.** Debe haber un solo tema oscuro y uno solo claro. Los tonos los elige quien lo diseñe, no hace falta conservar los actuales. El claro debe ser cálido, en tonos de papel que van de un crema a un café claro, sin azules ni grises fríos en los fondos. *(Está a prueba: si no convence, se regresa a los tonos anteriores.)* No debe ser un blanco plano: el fondo lleva matices o degradados suaves, los mismos en toda la plataforma, que se notan en toda la pantalla, igual en un teléfono que en un monitor grande. En el oscuro, el fondo detrás de un texto largo es parejo, para que se lea igual en cualquier zona.
- **RF-E4.** Al cargar una página no debe verse un destello del otro tema. Cambiarlo no recarga la página ni mueve a la persona, y el cambio es progresivo: del oscuro al claro tarda poco más de un segundo, para no deslumbrar, y del claro al oscuro es más corto.
- **RF-E5.** El árbol y la línea del tiempo deben conservar cada uno su música. Las demás funcionalidades siguen sin música.
- **RF-E6.** El control para encenderla, apagarla y ajustar el volumen debe ser igual y estar en el mismo lugar en las dos.
- **RF-E7.** Al pasar a otra funcionalidad, la música debe cambiar por la suya o detenerse. Nunca suenan dos a la vez.
- **RF-E8.** Nunca debe empezar sola, salvo que un enlace lo pida.

## E.2 Criterios de aceptación

- **(RF-E1 a RF-E4)** En un dispositivo en modo claro abre en oscuro. Se cambia a claro en la tabla y un documento abre en claro, sin destello.
- **(RF-E5 a RF-E8)** Con la música del árbol encendida, al pasar a la línea del tiempo deja de sonar. El control está en el mismo lugar.

---

# Parte F. Nombre de la persona

## F.1 Requisitos

- **RF-F1.** Dar el nombre debe ser opcional. Quien no lo da aparece como «anónimo».
- **RF-F2.** Debe pedirse de forma discreta, sin interrumpir, solo al empezar un cuestionario o al enviar una propuesta, y una sola vez en cada navegador. Se vuelve a pedir únicamente si se borran los datos del navegador.
- **RF-F3.** Debe ser el mismo en toda la plataforma, recordarse en ese navegador y poder cambiarse o borrarse.
- **RF-F4.** Al pedirlo debe decirse para qué se usa: se guarda con el resultado o la propuesta, y se muestra si la propuesta se publica. Vale un apodo.
- **RF-F5.** Cambiar el nombre no debe cambiar el de las propuestas ya enviadas.
- **RF-F6.** Donde se proponen cambios debe aparecer siempre hasta arriba, como una leyenda y no como un campo más: «Propones como Ana». Solo al tocarla se vuelve editable, para que nadie lo cambie sin querer. Es igual en todas las herramientas donde se edita.

## F.2 Criterios de aceptación

- **(RF-F1 a RF-F4)** El nombre dado en el cuestionario aparece ya lleno al proponer un evento, y no se vuelve a pedir al recargar. Sin nombre también se puede enviar.
- **(RF-F5)** Una propuesta enviada conserva el nombre con que se envió.
- **(RF-F6)** En el árbol y en la línea del tiempo el nombre se lee como leyenda. Se toca, se cambia, y el nuevo aparece en las dos.

---

# Parte G. Dónde vive la información

## G.1 Requisitos

**Qué se guarda y dónde**

- **RF-G1.** Una base de datos en el servidor local debe guardar el árbol, la línea del tiempo, las propuestas, el historial y las traducciones de todo ello.
- **RF-G2.** Los documentos de Unidad Doctrinal y los de Markdown no forman parte de ese traslado. La base de datos de la Biblia es otra, separada.
- **RF-G3.** Debe existir siempre una copia publicada de todo el contenido oficial, en un lugar que no dependa del servidor local.
- **RF-G4.** La copia debe incluir el contenido oficial y lo publicado bajo revisión, con su marca y sus dos idiomas. Nunca incluye propuestas sin publicar ni datos de quien las envió.

**Paso a paso: cuando alguien visita la página**

- **RF-G5.** Debe ocurrir lo siguiente:
  1. La página muestra la copia publicada, sin esperar al servidor local.
  2. Mientras la persona ya la usa, pregunta al servidor local si hay algo más nuevo.
  3. Si lo hay, lo muestra sin mover a la persona ni interrumpir lo que hace.
  4. Si no lo hay, si no responde o si responde mal, se queda con la copia, sin mostrar un error.
  5. Si el servidor está disponible, se habilita enviar propuestas. Si no, se dice de forma discreta que por ahora no se pueden enviar y que lo escrito se conserva.
- **RF-G6.** Si la persona está escribiendo o contestando algo, lo nuevo no debe borrar ni cambiar lo que tiene a medias.

**Paso a paso: cuando el contenido oficial cambia**

- **RF-G7.** Cada vez que el Product Owner aprueba, publica, cambia, borra o deshace algo, debe ocurrir lo siguiente:
  1. El cambio se guarda en la base de datos, completo o nada, junto con su registro en el historial.
  2. Desde ese momento lo ve quien visite la página con el servidor disponible.
  3. El servidor prepara una copia nueva y completa.
  4. La revisa: que esté entera, que no falte contenido y que no incluya nada sin publicar.
  5. La publica reemplazando a la anterior de una sola vez. Nadie ve una mezcla de las dos.
  6. El Product Owner puede ver que la copia ya está al día.
- **RF-G8.** Si falla cualquier paso después del primero, la copia anterior sigue publicada, el cambio no se pierde, se vuelve a intentar solo y se avisa al Product Owner.
- **RF-G9.** Varios cambios seguidos pueden juntarse en una sola publicación, siempre que el último quede incluido.
- **RF-G10.** También debe actualizarse la copia cuando termina una traducción definitiva.

**Paso a paso: cuando el servidor se apaga y vuelve**

- **RF-G11.** Debe ocurrir lo siguiente:
  1. Todo se sigue consultando con la copia publicada.
  2. Se suspenden enviar y revisar propuestas, y editar el contenido oficial.
  3. Lo que un visitante quiso enviar se conserva en su navegador, marcado como «sin enviar».
  4. Al volver, el servidor termina lo que quedó pendiente: publicar la copia y traducir.
  5. Las propuestas sin enviar se envían cuando su autor tiene abierta la página, o al volver a abrirla, y se le confirma.
- **RF-G12.** Reintentar un envío no debe crear dos veces la misma propuesta.

**Traslado de los datos actuales**

- **RF-G13.** El contenido actual del árbol y de la línea del tiempo debe pasar completo a la base de datos, con sus traducciones, identificadores y enlaces.
- **RF-G14.** Los archivos originales no deben modificarse, y el traslado debe poder repetirse desde cero mientras los sitios actuales sigan cambiando.
- **RF-G15.** Al terminar debe entregarse una comparación entre lo que había y lo que quedó.

**Respaldos**

- **RF-G16.** Debe hacerse un respaldo automático de toda la base de datos, incluidas las propuestas y el historial, guardado fuera del servidor local. *(Propuesta: al menos uno al día si hubo cambios, y uno antes de cada traslado.)*
- **RF-G17.** Los respaldos deben ser privados, porque contienen propuestas sin publicar.
- **RF-G18.** Deben conservarse varios, para volver a un momento anterior al problema. *(Propuesta: los de los últimos 30 días y uno de cada mes.)*
- **RF-G19.** Debe existir un procedimiento escrito para recuperar la base de datos en otro equipo, y probarse antes de poner la plataforma en uso.
- **RF-G20.** Si un respaldo falla, el maintainer debe enterarse.

**Seguridad**

- **RNF-G1.** Solo el Product Owner, con su cuenta, debe poder ver propuestas sin publicar y cambiar contenido oficial. Se comprueba en el servidor, no solo escondiendo botones.
- **RNF-G2.** Ninguna contraseña, clave ni dirección privada debe quedar en el repositorio ni en lo que recibe el navegador.
- **RNF-G3.** Lo que escribe un visitante debe mostrarse siempre como texto, sin ejecutarse.

## G.2 Reglas y casos límite

- Si la copia publicada es más nueva que lo que responde el servidor, por ejemplo tras recuperar un respaldo, se le avisa al Product Owner y no se reemplaza sola.
- Si el navegador guarda una copia anterior, debe reconocer que hay una nueva.
- Si no se puede leer la copia publicada pero sí el servidor, se muestra lo del servidor.
- Los datos propios de la persona, como respuestas o vistas guardadas, viven en su navegador y no dependen de nada de esto.

## G.3 Criterios de aceptación

- **(RF-G1 a RF-G4)** Se revisa la copia publicada después de enviar una propuesta y no aparece ni su texto ni su autor.
- **(RF-G5, RF-G6)** Con el servidor apagado, lento o respondiendo mal, la página abre igual de rápido y sin errores. Con un cambio nuevo, aparece sin mover la vista ni borrar un texto a medio escribir.
- **(RF-G7 a RF-G10)** Al aprobar, el cambio se ve de inmediato y poco después también con el servidor apagado. Si se interrumpe la publicación a la mitad, sigue la copia anterior y se completa al volver.
- **(RF-G11, RF-G12)** Se apaga el servidor, se intenta enviar una propuesta y se enciende de nuevo: llega una sola vez y con su autor avisado.
- **(RF-G13 a RF-G15)** Las cuentas del árbol y de la línea del tiempo coinciden con las de sus análisis.
- **(RF-G16 a RF-G20)** Se recupera un respaldo en un equipo limpio siguiendo solo lo escrito, y el contenido coincide.
- **(RNF-G1 a RNF-G3)** Sin la cuenta no se obtiene ninguna propuesta, ni pidiéndola directo al servidor. Un texto con código se ve como texto.

---

# Parte H. Proponer cambios

Cómo se edita sobre la página, qué marcas se ven y cómo es el panel para enviar está en la parte L.

## H.1 Requisitos

**Editar y enviar**

- **RF-H1.** Cualquier visitante debe poder proponer cambios al árbol y a la línea del tiempo, sin cuenta y sin descargar nada. Las demás funcionalidades no reciben propuestas.
- **RF-H2.** Debe ver sus cambios de inmediato en su propia vista, y conservarlos en su navegador hasta enviarlos o descartarlos.
- **RF-H3.** Antes de enviar debe ver un resumen de lo que cambia. Puede agregar un comentario para quien revisa. *(El comentario es una propuesta.)*
- **RF-H4.** Una propuesta puede reunir varios cambios relacionados de una misma funcionalidad, y se revisa completa.
- **RF-H5.** Debe guardarse con ella: los cambios, cómo estaba el contenido cuando se hicieron, el nombre si se dio, el idioma y la fecha.
- **RF-H6.** Las dos funcionalidades deben compartir una sola forma de enviar, limitar, guardar y revisar propuestas, y un mismo modo de edición: su barra, su borrador y sus marcas (parte L). Solo los controles con que se cambia cada cosa son propios de cada una, porque una son tarjetas unidas por líneas y la otra, eventos con fecha.

**Después de enviar**

- **RF-H7.** Su autor debe seguir viendo sus cambios en su propia vista, marcados como **propuesta enviada**.
- **RF-H8.** Si se aprueba, debe pasar a verla como contenido oficial, sin marca y sin duplicarse. Si se corrigió antes de aprobarla, ve la versión aprobada.
- **RF-H9.** Si se rechaza, la próxima vez que abra la página sus cambios dejan de mostrarse como enviados. Se le dice en una línea y puede conservarlos como borrador o descartarlos. *(Propuesta: sin esto, su autor la vería marcada como enviada para siempre.)*
- **RF-H10.** Si borra los datos de su navegador deja de verla, pero la propuesta no se pierde.
- **RF-H11.** Mientras no se publique, solo la ven su autor y el Product Owner.

**Protección contra el spam**

- **RF-H12.** Cada nombre puede tener **dos propuestas en espera**. No se distinguen mayúsculas, acentos ni espacios de más. «Anónimo» cuenta por navegador.
- **RF-H13.** Al intentar enviar la tercera debe volver a pedirse el nombre. Si es uno que ya llegó a su límite, se avisa que tiene demasiadas en espera. Si es nuevo, puede enviar otras dos.
- **RF-H14.** Debe limitarse cuántos nombres distintos pueden usarse desde una misma conexión. *(Propuesta: tres al día.)*
- **RF-H15.** Una propuesta deja de contar cuando se aprueba, se rechaza o se publica.
- **RF-H16.** Un envío detenido por el límite no debe perderse: queda como borrador.
- **RF-H17.** Deben rechazarse los envíos vacíos, los idénticos a uno ya en espera y los de tamaño desproporcionado, diciendo por qué.

**Lo que sigue igual**

- **RF-H18.** Los resultados del cuestionario y los avisos de problemas deben seguir llegando a los formularios de Google actuales.

## H.2 Reglas y casos límite

- Si cambia el contenido oficial en algo que el visitante tiene editado sin enviar, conserva su cambio y se le avisa.
- Dos visitantes pueden proponer cambios distintos a lo mismo. Son dos propuestas.
- Varias personas pueden compartir una conexión, como en una iglesia. Por eso el límite por conexión es sobre nombres distintos y debe poder ajustarse.
- Para aplicar el límite no se muestra ni se publica la conexión de nadie, y no se guarda más tiempo del necesario.

### ¿Hay una protección mejor?

El Product Owner pidió valorarlo. La recomendación es **empezar con su idea**: no molesta a quien participa de buena fe. Su límite es que un programa automático puede inventar nombres, y eso lo contiene RF-H14.

Si aun así llega spam, el siguiente paso sería una comprobación invisible de que quien envía es una persona, sin pedirle resolver nada. No se recomienda desde el inicio, porque agrega otro servicio externo.

## H.3 Criterios de aceptación

- **(RF-H1 a RF-H6)** Un visitante propone un cambio en el árbol y otro en la línea del tiempo, los ve antes de enviarlos y los envía de la misma manera.
- **(RF-H7 a RF-H11)** Tras enviarla la ve marcada. Desde otro navegador no se ve. Al aprobarla, desaparece la marca. Al rechazarla, puede conservarla como borrador.
- **(RF-H12 a RF-H16)** La tercera con el mismo nombre se detiene, con un nombre nuevo se envía, y con un cuarto nombre el mismo día se rechaza sin perderse.
- **(RF-H17)** Enviar dos veces lo mismo da un aviso.
- **(RF-H18)** Un cuestionario terminado llega al formulario.

---

# Parte I. Revisar y administrar

Cómo se ve una propuesta sobre la página, y cómo se pasa de revisarla a corregirla en el modo de edición, está en la parte L.

## I.1 Requisitos

**Entrar**

- **RF-I1.** El Product Owner debe entrar con su cuenta, y al hacerlo ver cuántas propuestas hay sin revisar en cada funcionalidad.
- **RF-I2.** La entrada no debe distraer a los visitantes. Es una leyenda muy discreta al pie de la página de inicio, «Administradores», que lleva a iniciar sesión y de ahí a la página de revisión. En el menú, el acceso a la revisión de propuestas aparece solo dentro de esa página. En las demás no se ve, para que nadie crea que es para los visitantes.
- **RF-I3.** La cuenta debe hacerse de forma que después pueda unirse con las cuentas de usuario que empiezan en la Biblia.

**Ver**

- **RF-I4.** Cada propuesta debe mostrarse sobre el mismo árbol o la misma línea del tiempo, con lo que hay hoy y lo que cambiaría.
- **RF-I5.** Debe distinguirse lo agregado, lo cambiado y lo eliminado, y poder ir de un cambio al siguiente. Las marcas son las mismas en todas las funcionalidades, y las mismas que ve quien propone (RF-L16 a RF-L22).
- **RF-I6.** Deben verse el nombre de su autor, la fecha, el comentario y los dos idiomas.

**Decidir**

- **RF-I7.** Con cada propuesta debe poder hacerse lo siguiente:

| Acción | Resultado |
|---|---|
| **Aprobar** | Se vuelve contenido oficial sola, sin mover archivos |
| **Rechazar** | No se publica. Queda en el historial |
| **Publicar bajo revisión** | Todos la ven, marcada claramente como propuesta y con el nombre de su autor si lo dio |
| **Corregir** | Se ajusta antes de aprobarla o publicarla |

- **RF-I8.** Una propuesta corregida debe indicar que fue ajustada, conservar el crédito de su autor y permitir consultar cómo venía.
- **RF-I9.** Una publicada bajo revisión debe poder aprobarse, corregirse o retirarse después.
- **RF-I10.** Lo publicado bajo revisión no debe confundirse con lo oficial en ninguna vista, búsqueda, impresión, descarga ni exportación.
- **RF-I11.** Nada debe volverse oficial sin la aprobación del Product Owner.

**Cuando el contenido ya cambió**

- **RF-I12.** Si lo que se quería cambiar ya es distinto de como estaba al hacer la propuesta, debe avisarse antes de aprobar, mostrando tres textos: cómo estaba, cómo está y qué se propone.
- **RF-I13.** En ese caso nunca se sobrescribe solo. El Product Owner elige lo actual, lo propuesto o una versión corregida.
- **RF-I14.** Los cambios de la misma propuesta que no chocan no deben perderse.

**Administrar**

- **RF-I15.** El Product Owner debe poder agregar, corregir y eliminar contenido directamente, sin propuesta.
- **RF-I16.** Eliminar debe pedir confirmación, decir qué más se afecta y poder recuperarse.

**Historial**

- **RF-I17.** Debe poder verse qué se cambió, cuándo, quién lo propuso, quién lo aprobó y cómo estaba antes.
- **RF-I18.** Debe poder deshacerse cualquier cambio, no solo el último. Si algo posterior depende de él, se avisa antes.
- **RF-I19.** Deshacer también debe quedar en el historial, y poder deshacerse.

**Notas reportadas**

- **RF-I20.** En la página de revisión debe haber una sección con las notas públicas de la Biblia que alguien reportó, y decir cuántas faltan por revisar. De cada una se ve el texto, su autor, los versículos a los que está ligada y cuántas personas la reportaron.
- **RF-I21.** Con cada nota reportada debe poder decidirse si se deja publicada o se quita para todos. La decisión puede cambiarse después.

**Tópicos que se sugieren**

- **RF-I22.** En la página de revisión debe haber una sección con los temas que la Biblia puede sugerir como tópicos, que salen de los títulos de los documentos. El Product Owner decide cuáles no deben sugerirse. De cada uno se ve de qué documentos sale, y se pueden buscar y filtrar. La decisión puede cambiarse después. Las reglas están en el análisis de la Biblia (RF-D23).

## I.2 Estados de una propuesta

| Estado | Quién la ve | Puede pasar a |
|---|---|---|
| Borrador o sin enviar | Su autor | En espera |
| En espera | Su autor y el Product Owner | Aprobada, rechazada, publicada bajo revisión |
| Publicada bajo revisión | Todos, con su marca | Aprobada, retirada |
| Aprobada | Todos, como contenido oficial | Deshecha, desde el historial |
| Deshecha | El Product Owner, en el historial | Aprobada, si el Product Owner la vuelve a aprobar |
| Rechazada o retirada | El Product Owner, en el historial | En espera, si el Product Owner la reabre |

Corregirla no es un estado: es una marca que la acompaña.

## I.3 Reglas y casos límite

- Aprobar dos veces la misma propuesta, por un doble clic o por tener dos ventanas abiertas, la aplica una vez.
- Si dos propuestas cambian lo mismo, al aprobar la primera la otra pasa a RF-I12.
- Si una propuesta se refiere a algo que ya se eliminó, se dice y se puede recuperar lo eliminado o rechazarla.
- Una propuesta que dejaría el árbol roto (un ciclo o una segunda raíz) o un evento sin fecha no se puede aprobar hasta corregirla.

## I.4 Criterios de aceptación

- **(RF-I1 a RF-I6)** El Product Owner entra, ve el número correcto y revisa una propuesta de cada funcionalidad sobre su propia vista.
- **(RF-I7 a RF-I11)** Se prueban las cuatro acciones. Una corregida muestra la marca, el crédito y su versión original. Una publicada bajo revisión se distingue en todas las vistas y descargas.
- **(RF-I12 a RF-I14)** Se cambia un texto después de recibida una propuesta sobre él: al aprobar aparecen las tres versiones y nada se sobrescribe.
- **(RF-I15, RF-I16)** Se elimina un evento y se recupera completo.
- **(RF-I17 a RF-I19)** Se deshace un cambio que no es el último, y después se deshace eso. Todo aparece en el historial.
- **(RF-I20, RF-I21)** Se reporta una nota en la Biblia y aparece por revisar. Al quitarla, otra persona deja de verla.
- **(RF-I22)** Se bloquea un tema, y en la Biblia deja de sugerirse.

---

# Parte J. Documentos en Markdown

La plataforma trae de Google Docs la carpeta de apologética y la convierte a Markdown. Es una copia distinta de la que se lee en `doctrinal.whiteweb.mx`, que se trae en HTML y está en [su análisis](../unidad-doctrinal/specs/analisis-req-func.md). Con esta se generan los Argdown del árbol, según [su análisis](../arbol/specs/analisis-req-func.md).

## J.1 Requisitos

- **RF-J1.** La plataforma debe revisar la carpeta periódicamente y traer los cambios por su cuenta, si es posible y no implica demasiados problemas.
- **RF-J2.** El maintainer debe poder pedir una actualización en el momento.
- **RF-J3.** El original de Google Docs siempre manda y nunca se modifica. La copia no se corrige a mano.
- **RF-J4.** Por ahora solo se trae apologética. Agregar otra carpeta debe ser cuestión de indicarla, no de cambiar el programa.
- **RF-J5.** Los cambios a un documento ya publicado deben publicarse solos, aunque esté a medio editar.
- **RF-J6.** Un documento nuevo, o uno que ya no está en Google Docs, debe esperar a que el maintainer decida si se publica o se quita.
- **RF-J7.** De un documento con varias pestañas solo deben publicarse las elegidas. Una pestaña nueva queda oculta hasta que se decida, y la decisión se recuerda aunque la pestaña cambie de nombre.
- **RF-J8.** Las decisiones sobre pestañas que ya existen deben conservarse.
- **RF-J9.** Si un documento falla, los demás se actualizan y ese conserva la copia que tenía.
- **RF-J10.** El maintainer debe poder ver qué es nuevo, qué cambió, qué se movió, qué ya no está, qué falló y qué pestañas esperan decisión.
- **RF-J11.** La copia debe conservar títulos, listas en varios niveles, tablas, notas, enlaces, negritas y cursivas. Si se pueden conservar los colores, mejor, pero no es indispensable.
- **RF-J12.** Al actualizarse un documento deben actualizarse también su Argdown y sus traducciones, solo en lo que cambió.
- **RF-J13.** La copia debe conservar las carpetas y los nombres de Google Docs, para poder recorrerla en Obsidian.
- **RF-J14.** Las dos copias, HTML y Markdown, se actualizan por separado: si una falla, la otra sigue.

## J.2 Reglas y casos límite

- Un documento movido o renombrado sigue siendo el mismo, con sus pestañas elegidas y su vínculo con el árbol.
- Si un documento que tenía una sola pestaña gana otra, la que ya se mostraba se sigue mostrando.
- Un acceso directo dentro de la carpeta trae el documento al que apunta.
- Un nombre con caracteres que no admite un archivo se ajusta, sin que dos documentos queden con el mismo.

## J.3 Criterios de aceptación

- **(RF-J1 a RF-J6)** Se cambia un documento y llega solo. Uno nuevo espera la decisión. Uno borrado sigue publicado hasta decidir.
- **(RF-J7, RF-J8)** Se agrega una pestaña a un documento y no aparece. Las que hoy están ocultas siguen ocultas.
- **(RF-J9, RF-J10, RF-J14)** Se provoca un fallo en un documento: los demás se actualizan, y el resumen dice cuál falló y por qué.
- **(RF-J11 a RF-J13)** Se compara con su original un documento con listas y tablas. Su Argdown refleja el cambio. La carpeta se recorre en Obsidian.

---

# Parte K. Lo que viene del Vault y el cambio

## K.1 Requisitos

**Lo que pasa a la raíz**

- **RF-K1.** Debe pasar a la raíz de la plataforma lo que no es de ninguna funcionalidad:

| Qué | Contenido actual |
|---|---|
| Página de inicio y menú | Se rehacen según las partes A y B |
| Apologética en Markdown | 55 documentos y las decisiones sobre sus pestañas |
| Definiciones | Diotelitismo, naturalezas de Cristo y tipos de inspiración bíblica |
| Otras notas | Las dos sobre la depravación total del humano |
| Guía para contribuir | Se ajusta: ya se puede proponer desde la página |

- **RF-K2.** Los documentos en Markdown deben poder abrirse en Obsidian, con sus enlaces entre notas funcionando.
- **RF-K3.** Los README deben describir el proyecto terminado, no cómo se llegó a él.

**El cambio**

- **RF-K4.** Los sitios actuales deben seguir funcionando mientras se construye la plataforma.
- **RF-K5.** Solo se reemplazan cuando el Product Owner confirme que lo nuevo está listo.
- **RF-K6.** Antes de cambiar deben cumplirse estos puntos:
  1. Las funciones que se quedan están comprobadas en cada funcionalidad.
  2. El contenido se trasladó con los cambios más recientes, y las cuentas coinciden.
  3. Las direcciones anteriores llevan a las nuevas.
  4. Hay un respaldo, y se probó recuperarlo.
  5. El maintainer tiene los pasos del cambio y los de volver atrás.
- **RF-K7.** Debe poder volverse a los sitios anteriores si algo sale mal.

## K.2 Reglas y casos límite

- La Biblia no reemplaza a ningún sitio, así que puede publicarse después sin detener lo demás.

## K.3 Criterios de aceptación

- **(RF-K1 a RF-K3)** Todo lo de la tabla está en la plataforma y se abre en Obsidian.
- **(RF-K4 a RF-K7)** El cambio y el regreso se ensayan antes del día definitivo.

---

# Parte L. Modo de edición y modo de revisión

Las partes H e I dicen qué pasa con una propuesta desde que se envía hasta que se decide. Esta dice cómo se trabaja sobre la página en esos dos momentos y cómo se pasa de uno al otro. Vale igual para el árbol y para la línea del tiempo. Qué se puede cambiar en cada uno y con qué controles está en la parte G [del análisis del árbol](../arbol/specs/analisis-req-func.md) y en la parte H [del análisis de la línea del tiempo](../linea-del-tiempo/specs/analisis-req-func.md).

## L.1 Cómo se relacionan

Son dos formas de trabajar sobre el mismo árbol o la misma línea del tiempo. En el modo de edición alguien cambia el contenido en su lugar. En el modo de revisión, el Product Owner ve esos mismos cambios, en ese mismo lugar y con las mismas marcas, y decide.

| | Modo de edición | Modo de revisión |
|---|---|---|
| **Para qué** | Cambiar el contenido | Decidir sobre lo que alguien propuso |
| **Quién** | Cualquier visitante, y el Product Owner | Solo el Product Owner, con su cuenta |
| **Qué se ve sobre el contenido oficial** | El borrador propio, lo que esa persona ya envió y lo publicado bajo revisión | Solo la propuesta que se revisa y, aparte, los cambios propios sin guardar |
| **Se puede escribir** | Sí | No. Para cambiar algo está «Corregir» |
| **Con qué termina** | El visitante envía una propuesta. El Product Owner guarda como oficial | Aprobar, publicar bajo revisión, rechazar o retirar |
| **Cómo lleva al otro** | Lo que un visitante envía llega a revisión | «Corregir» abre la propuesta en el modo de edición. Lo rechazado puede volver al borrador de su autor |

**El recorrido completo de un cambio:**

1. Un visitante entra al modo de edición y cambia algo. Es su **borrador**: solo lo ve esa persona, marcado, en su propia vista.
2. Revisa el resumen de lo que cambió y lo envía. Pasa a ser una **propuesta en espera**. Su autor la sigue viendo, con la marca de enviada.
3. El Product Owner la abre en el modo de revisión. Ve los cambios donde el visitante los hizo, y compara cómo quedaría con cómo está hoy.
4. Si está bien, la **aprueba** o la **publica bajo revisión**.
5. Si es buena pero trae un error, elige **corregir**. Pasa al modo de edición con la propuesta cargada, la ajusta, guarda la corrección y regresa a revisar esa misma propuesta.
6. Si no conviene, la **rechaza**. Su autor puede conservarla como borrador, y entonces vuelve al paso 1.

El Product Owner también usa el modo de edición para sus propios cambios. En ese caso no hay propuesta: los pasos 2 a 6 se reemplazan por guardar como oficial (RF-L31).

## L.2 Requisitos

**Entrar y salir del modo de edición**

- **RF-L1.** El árbol y la línea del tiempo deben tener un modo de edición que se enciende y se apaga desde su barra superior. En el árbol es una de sus vistas. No pide cuenta ni nombre para entrar.
- **RF-L2.** Fuera de él, ningún clic ni atajo debe cambiar el contenido.
- **RF-L3.** Debe notarse que está encendido: su control aparece activo y abajo está la barra de cambios (RF-L6).
- **RF-L4.** Salir no debe enviar ni descartar nada.
- **RF-L5.** Un enlace debe poder abrir la herramienta con el modo de edición ya encendido. Lo usan la página de revisión y «Tengo un problema con esta pregunta», del Cuestionario.

**La barra de cambios**

- **RF-L6.** Abajo, al centro, debe haber una barra con lo que se puede hacer con los cambios, igual en las dos herramientas. Muestra lo siguiente:

| Situación | Qué muestra |
|---|---|
| En edición, sin cambios | Una línea que dice cómo empezar, y las acciones propias de la herramienta, como «Evento nuevo» |
| Con cambios sin enviar | Cuántos son, «Descartar» y «Revisar y enviar». Para el Product Owner, «Revisar y guardar» |
| Al pulsar «Descartar» | La pregunta, con cuántos cambios se pierden, y «No» o «Sí, descartar» |
| Al corregir una propuesta | De quién es, «Cancelar» y «Guardar corrección» |
| El Product Owner tiene propuestas en espera | Además de lo anterior, «N por revisar», que abre el modo de revisión. Al corregir no aparece |

- **RF-L7.** Si hay cambios sin enviar, la barra debe verse también fuera del modo de edición, para que nadie los olvide.
- **RF-L8.** Debe ocultarse mientras está abierto el panel de envío o el de revisión, y no aparecer al imprimir. Tampoco debe tapar los demás paneles de la herramienta: se pone a un lado, y si no cabe espera a que se cierren.

**El borrador**

- **RF-L9.** Cada cambio debe guardarse solo en el navegador, en el momento de hacerlo, sin un botón para guardar. Sigue ahí al recargar, al cerrar la página y sin conexión.
- **RF-L10.** Debe haber un borrador por herramienta. El del árbol y el de la línea del tiempo no se mezclan ni se envían juntos.
- **RF-L11.** El borrador debe verse en todas las vistas de esa herramienta, no solo en el modo de edición.
- **RF-L12.** Los cambios deben contarse por lo que se tocó, no por campo. Corregir el título y la fecha de un evento es un solo cambio. La cuenta y la lista se actualizan mientras se escribe, con todos los tipos de cambio: lo nuevo, lo que cambió y lo que se quita.
- **RF-L13.** Si un campo vuelve a decir lo mismo que antes, deja de contar como cambio y pierde su marca.
- **RF-L14.** Debe poder quitarse un cambio sin perder los demás. Al quitar algo nuevo, lo que dependía de ello también se quita o se acomoda, y nada queda suelto.
- **RF-L15.** Descartar todo debe pedir confirmación. No afecta el contenido oficial ni lo que ya se envió.

**Las marcas**

- **RF-L16.** Todo lo que cambia debe marcarse en su lugar, con un marco punteado alrededor, un sello redondo en la esquina y, dentro de un texto, solo las palabras que cambiaron subrayadas. El marco punteado quiere decir siempre lo mismo: esto no es oficial. Lo llevan el borrador, lo enviado, lo que se revisa y lo publicado bajo revisión. El contenido oficial no lo lleva, salvo en «Cómo está hoy», donde señala lo que la propuesta cambiaría.
- **RF-L17.** El color y el dibujo del sello deben decir qué pasó, y ser los mismos en las dos herramientas y en los dos modos:

| Qué pasó | Color | Sello |
|---|---|---|
| Es nuevo | Verde | Un más |
| Cambió | Dorado | Un lápiz |
| Se quita | Rojo | Un menos |

- **RF-L18.** El sello debe distinguir además en qué punto va el cambio:

| Qué es | Quién lo ve marcado | Sello | Leyenda junto al sello | Al poner el cursor |
|---|---|---|---|---|
| Borrador propio | Su autor | Lleno | Ninguna | «Cambio tuyo, sin enviar». Para el Product Owner, «sin guardar» |
| Propuesta propia en espera | Su autor | Hueco | «Enviado» | «Propuesta tuya, en espera de revisión» |
| Publicada bajo revisión | Todos | Lleno, y al tocarlo se compara (RF-L64) | «En revisión», o «Se propone borrar» | El nombre de su autor, y que puede compararse |
| Propuesta que se revisa, cómo quedaría | El Product Owner | Lleno | «Nuevo» o «Con el cambio» | Lo mismo |
| Propuesta que se revisa, cómo está hoy | El Product Owner | Lleno | «Como está hoy» o «Se borraría» | Lo mismo |

- **RF-L19.** El borrador propio no debe llevar leyenda sobre la gráfica, para no estorbar a quien escribe. Lo demás sí, porque no lo está cambiando quien lo ve.
- **RF-L20.** Si algo tiene un cambio enviado y encima otro sin enviar, debe verse la marca del que no se ha enviado.
- **RF-L21.** Lo que se quita debe verse distinto según quién lo mira:
  - **Quien lo quitó** ya no lo ve en su gráfica, y lo tiene en el resumen. Sigue así después de enviarlo.
  - **Al revisar** se ve en «Cómo está hoy», marcado en rojo.
  - **Publicado bajo revisión**, todos lo siguen viendo en su lugar, en rojo y con «Se propone borrar», porque sigue siendo oficial hasta que se apruebe. *(Propuesta: si se viera ya borrado, nadie notaría qué se quiere quitar.)*
- **RF-L22.** Al aprobarse, el cambio debe perder toda marca.
- **RF-L70.** Todo sello debe responder igual al tocarlo, sea del borrador, de lo enviado o de lo publicado bajo revisión: abre la lista donde está ese cambio, y lo señala en ella. En el borrador es la del resumen (RF-L23), y en lo demás, la de su propuesta.

**Enviar**

- **RF-L23.** «Revisar y enviar» debe abrir un panel al lado, sin tapar la gráfica completa, con la lista de lo que cambia. De cada cambio dice qué es («Evento corregido», «Postura nueva»), su nombre y, campo por campo, qué decía y qué dice ahora. De un texto largo se ve solo lo que cambia, con algunas palabras alrededor.
- **RF-L24.** En cada cambio de esa lista debe haber «Ver», que lleva la vista hasta él, y «Quitar» (RF-L14).
- **RF-L25.** Ahí mismo van el nombre, como leyenda hasta arriba (RF-F6), y el comentario, los dos opcionales (partes F y H). Cancelar cierra el panel y conserva el borrador.
- **RF-L26.** Si no se puede enviar, el panel debe decir por qué y qué hacer: no hay cambios, es demasiado grande, ya se envió la misma, se llegó a un límite (RF-H12 a RF-H17) o el servidor no está disponible (RF-G5). El borrador, el nombre y el comentario se conservan.
- **RF-L27.** Al enviarla debe confirmarse, vaciarse el borrador y quedar los cambios a la vista con la marca de enviados.
- **RF-L28.** Lo enviado ya no se modifica. Lo que su autor cambie después es un borrador nuevo y se envía como otra propuesta.
- **RF-L29.** *(Propuesta)* Lo que es nuevo en una propuesta en espera o publicada bajo revisión debe verse, pero no editarse ni recibir nada dentro hasta que se decida. Así ninguna propuesta depende de otra que quizá no se apruebe. El contenido oficial que esa propuesta corrige sí se puede seguir editando.

**El modo de edición del Product Owner**

- **RF-L30.** Con su cuenta, el Product Owner debe usar el mismo modo de edición, con los mismos controles y marcas, y además lo que solo él puede hacer:

| Cambio | Visitante | Product Owner |
|---|---|---|
| Árbol: textos, religiones y vínculos; crear, unir, mover y borrar posturas y preguntas | Lo propone | Lo guarda |
| Árbol: ocultar una respuesta, una rama o una raíz | No | Lo guarda |
| Línea del tiempo: evento nuevo, en la línea o dentro de otro evento | Lo propone | Lo guarda |
| Línea del tiempo: textos, fecha, categorías e imagen de un evento | Lo propone | Lo guarda |
| Línea del tiempo: una categoría nueva | La propone, al ponérsela a un evento | La guarda |
| Línea del tiempo: borrar un evento | No | Lo guarda |
| Línea del tiempo: una línea interna nueva, con su nombre y los eventos en los que aparece | La propone | La guarda |
| Línea del tiempo: agregar a una línea interna un evento, nuevo o que ya existe | Lo propone | Lo guarda |
| Línea del tiempo: corregir el nombre de una línea interna y en qué eventos aparece | Lo propone | Lo guarda |
| Línea del tiempo: que un evento nuevo de una línea interna esté también en la línea principal | Lo sugiere | Lo guarda |
| Línea del tiempo: pasar a la línea principal un evento interno que ya existe, o al revés | No | Lo guarda |
| Línea del tiempo: ordenar las líneas internas de un evento, sacar un evento de una y borrarlas | No | Lo guarda |
| Línea del tiempo: eras y guías, y cambiar, ordenar o borrar categorías | No | Lo guarda |
| Línea del tiempo: dar por revisado un texto, una traducción o un dato | No | Lo guarda |
| Línea del tiempo: gráficas, videos y pasos | No | No se hacen desde la página |
| Documentos, Biblia, Libros de la Biblia y tabla de inspiración | No reciben propuestas | No tienen modo de edición |

- **RF-L31.** En lugar de enviar, debe **guardar como oficial**, después de ver el mismo resumen. No se le piden nombre ni comentario. El cambio queda en el historial como suyo, y se puede deshacer como cualquier otro (RF-I17 a RF-I19).
- **RF-L32.** Mientras no lo guarde, su cambio debe ser un borrador como el de cualquiera: solo está en su navegador y nadie más lo ve.
- **RF-L33.** Si su sesión se cierra o vence, el borrador se conserva. Lo que solo puede hacer el Product Owner no se puede enviar como propuesta, así que para guardarlo debe volver a entrar.

**Entrar al modo de revisión**

- **RF-L34.** Debe poder llegarse desde dos lugares, y los dos abren la propuesta sobre el árbol o la línea del tiempo:
  - la **página de revisión**, en su propia dirección, que reúne lo que espera una decisión en toda la plataforma;
  - **«N por revisar»**, en la barra de cambios de cada herramienta.
- **RF-L35.** La página de revisión debe ser solo para el Product Owner. Quien no ha entrado con esa cuenta ve únicamente cómo entrar. Los visitantes no tienen una página de estado: lo que pasó con su propuesta se les dice en la misma herramienta (RF-H8 y RF-H9). No aparece en los buscadores, y en el menú solo dentro de ella misma (RF-I2).
- **RF-L36.** Por cada propuesta debe mostrar su autor, la fecha, qué cambia, con el color y el nombre de cada tipo de cambio, y si está publicada bajo revisión o corregida. Desde ahí también se llega al modo de edición para cambiar algo directamente, y al historial.
- **RF-L37.** Las propuestas deben ordenarse así: primero las que están en espera, de la más antigua a la más reciente, y después las publicadas bajo revisión. El número «por revisar» cuenta solo las que están en espera.

**Ver una propuesta**

- **RF-L38.** Mientras se revisa, sobre el contenido oficial debe verse solo esa propuesta. Las demás se apartan, y vuelven al terminar. Si quien revisa tiene cambios propios sin guardar, también se ven, con su propia marca y en una lista aparte del panel (RF-L72). Decidir sobre la propuesta no los toca.
- **RF-L39.** A un lado debe haber un panel con el autor, la fecha, el idioma en que se escribió, el comentario, si está publicada o corregida, y la misma lista de cambios que vio su autor antes de enviarla (RF-L23).
- **RF-L40.** Debe poder alternarse entre **«Cómo quedaría»** y **«Cómo está hoy»** sin que la vista se mueva. En la primera se señalan las palabras nuevas, y en la segunda, las que se quitarían.
- **RF-L41.** Al abrirla, la vista debe ir al primer cambio. «Ver» lleva a cualquier otro, y si algo solo existe en una de las dos vistas, cambia a esa.
- **RF-L42.** Debe poder pasarse a la propuesta anterior o siguiente, con la posición («2 de 5»), sin decidir sobre la actual.
- **RF-L43.** La gráfica debe poder recorrerse como siempre: moverse, acercarse y abrir ramas o eventos. Nada se puede editar en ella.
- **RF-L44.** Encender el modo de edición durante una revisión debe cerrarla sin decidir nada. La propuesta queda como estaba.

**Decidir**

- **RF-L45.** Deben ofrecerse solo las acciones que corresponden a su estado:

| Estado | Acciones |
|---|---|
| En espera | Aprobar, publicar bajo revisión, corregir, rechazar |
| Publicada bajo revisión | Aprobar, corregir, retirar |
| Rechazada o retirada, desde el historial | Volver a revisar |
| Aprobada, desde el historial | Deshacer |
| Deshecha, desde el historial | Volver a aprobar |

- **RF-L46.** Al decidir debe decirse qué pasó, con un acceso al historial, y abrirse la siguiente propuesta. Al publicarla bajo revisión se queda en la misma, que ya puede aprobarse o retirarse. Si no queda ninguna, el modo de revisión se cierra y lo dice.
- **RF-L47.** Una propuesta se aprueba completa. Para aprobar solo una parte se corrige antes, quitándole los cambios que no.
- **RF-L48.** Si algo cambió después de enviada (RF-I12), los tres textos deben aparecer en ese mismo campo de la lista. No se puede aprobar hasta elegir en cada uno, pero sí publicarla bajo revisión, corregirla o rechazarla. Dejar lo actual en un campo lo saca de la propuesta, que queda como corregida.
- **RF-L49.** Si con lo elegido no queda ningún cambio, no se puede aprobar, y se sugiere rechazarla.
- **RF-L50.** Si la propuesta cambia algo que ya se borró, no se puede aprobar ni publicar hasta recuperarlo desde el historial.

**Corregir: de la revisión a la edición, y de regreso**

- **RF-L51.** «Corregir» debe abrir el modo de edición con los cambios de la propuesta ya puestos, como si fueran un borrador, y la vista en el primero. Se usan los mismos controles que usó su autor.
- **RF-L52.** Todo el tiempo debe decir de quién es la propuesta que se corrige.
- **RF-L53.** Al corregir debe poder cambiarse cualquier campo, agregar algo más y quitar cada cambio por separado. No se puede guardar una corrección que deje la propuesta vacía.
- **RF-L54.** El borrador propio del Product Owner debe apartarse mientras corrige, sin mezclarse, y volver tal como estaba al terminar.
- **RF-L55.** «Guardar corrección» no debe aprobar ni publicar nada. Regresa a revisar la misma propuesta, en el mismo estado y con la marca de corregida. «Cancelar» regresa a ella como estaba.
- **RF-L56.** En una propuesta corregida debe poder alternarse entre cómo venía y la corrección, en el panel y sobre la gráfica. Mientras se ve cómo venía no se puede aprobar ni publicar. Aunque se corrija varias veces, «cómo venía» es siempre lo que envió su autor.
- **RF-L57.** *(Propuesta)* Mientras siga en espera, su autor debe ver lo que envió, y no la corrección. La corrección la ve cuando se aprueba o se publica.

**De regreso a quien la propuso**

- **RF-L58.** Si se rechaza o se retira, «Conservar como borrador» debe llevar a su autor al modo de edición con esos cambios puestos. Se suman al borrador que ya tenga, y si los dos cambian lo mismo, queda lo que recuperó.
- **RF-L59.** Conservarla como borrador no reabre la propuesta. Si la vuelve a enviar, es una nueva y cuenta para los límites.

**Comparar lo publicado bajo revisión**

- **RF-L64.** Cualquier visitante debe poder comparar lo publicado bajo revisión con lo oficial, tocando su sello. Se abre un panel con el autor, la fecha, el idioma en que se escribió, si fue corregida y que todavía no es oficial.
- **RF-L65.** El panel debe tener «Cómo quedaría», «Cómo está hoy» y la misma lista de cambios que se ve al revisar (RF-L40 y RF-L41), y empezar por el cambio que se tocó. No ofrece ninguna decisión.
- **RF-L66.** El comentario que el autor escribió al enviarla y cómo venía antes de corregirse son solo para el Product Owner.
- **RF-L67.** Mientras se compara no se edita, y la barra superior, la búsqueda y el recorrido siguen funcionando. Encender el modo de edición cierra el panel.
- **RF-L71.** Comparar desde el modo de edición no debe sacar a la persona de él: al cerrar el panel sigue editando, en el mismo lugar.
- **RF-L72.** Si quien compara tiene cambios sin enviar, deben seguir a la vista en la gráfica con su propia marca, y en el panel en una lista aparte, «Tus cambios sin enviar». Nunca se mezclan con los de la propuesta.
- **RF-L68.** Debe haber un enlace que abra esa comparación. Si la propuesta ya se decidió o todavía no se publica, el enlace abre la herramienta sin el panel.
- **RF-L69.** Si el Product Owner decide mientras alguien compara, el panel se cierra y queda a la vista lo que se decidió.

**Idioma, teclado y teléfono**

- **RF-L60.** Un texto debe editarse en el idioma en que se está viendo. Si es el original, su traducción deja de estar al día (RF-D12). Si es la traducción, cambia solo ella, y al aprobarse cuenta como escrita por una persona (RF-D10).
- **RF-L61.** Cambiar el idioma de la página a media edición no debe perder lo escrito, que se guarda en el idioma en que se escribió. Al revisar, cambiarlo muestra la propuesta en el otro idioma.
- **RF-L62.** Mientras se escribe, en la gráfica o en un panel, los atajos de la herramienta no deben funcionar. `Esc` cierra un panel sin enviar ni decidir.
- **RF-L63.** En un teléfono los dos modos deben poder hacer lo mismo que en computadora. Los paneles suben desde abajo y dejan a la vista el cambio del que hablan.
- **RNF-L1.** Las marcas no deben depender solo del color. El dibujo del sello y un texto, que también leen los lectores de pantalla, dicen lo mismo.
- **RNF-L2.** El servidor debe comprobar por su cuenta que cada propuesta trae solo cambios que un visitante puede proponer (RF-L30), aunque se envíe sin pasar por la página.

## L.3 Reglas y casos límite

- **Lo que decía antes es siempre el contenido oficial**, no una propuesta sin aprobar. Contra eso se compara al enviar, al revisar y para avisar que algo cambió.
- **Con el servidor apagado**, el modo de edición sigue funcionando sobre la copia publicada y el borrador se conserva. No se puede enviar, guardar como oficial ni entrar al modo de revisión. Una corrección a medias no se pierde mientras la página siga abierta.
- **Si se cierra la página a media corrección**, la propuesta queda como estaba y el borrador propio del Product Owner se conserva.
- **Si llega contenido oficial nuevo mientras alguien edita**, su borrador no cambia, y se aplica la regla de H.2.
- **Dos ventanas de la misma herramienta.** Una decisión tomada en una se refleja en la otra. *(Propuesta)* Las dos trabajan sobre el mismo borrador: lo que se cambia en una aparece en la otra, y ninguna borra lo de la otra.
- **Dos propuestas que crean algo nuevo** nunca deben confundirse entre sí, aunque se hayan hecho al mismo tiempo y se llamen igual.
- **Un cambio inválido no entra al borrador.** Una fecha que no se entiende o una unión que formaría un ciclo se señalan en el momento, y queda lo que había.
- **Si el Product Owner reabre una propuesta rechazada**, su autor la vuelve a ver como enviada.
- **Imprimir, descargar o compartir.** Lo que no es oficial sale con su leyenda, también el borrador propio. Un enlace compartido nunca lleva el borrador.
- **«Por revisar» no es lo mismo que los textos pendientes de la línea del tiempo.** Lo primero son propuestas de visitantes. Lo segundo son textos, traducciones y datos dudosos que ya son oficiales y esperan que el Product Owner los confirme. Se cuentan y se muestran por separado.

## L.4 Criterios de aceptación

- **(RF-L1 a RF-L5)** Un visitante sin cuenta enciende el modo de edición en las dos herramientas. Al apagarlo, sus cambios siguen ahí y nada se envió. Fuera de él no encuentra forma de cambiar un texto.
- **(RF-L6 a RF-L8)** Se recorren las cinco situaciones de la barra y dice lo de la tabla. Con un cambio sin enviar se ve también fuera del modo de edición, y no tapa el panel de Creencias.
- **(RF-L9 a RF-L15)** Se corrigen el título y la fecha de un evento y el nombre de una postura: cada herramienta dice «1 cambio». Se recarga y siguen. Se regresa el título y la fecha a como estaban, y el cambio desaparece. De tres cambios se quita uno y quedan dos.
- **(RF-L16 a RF-L22, RNF-L1)** Se agrega, se cambia y se quita algo en cada herramienta, y las marcas son iguales en las dos. En blanco y negro se siguen distinguiendo. El Product Owner ve las mismas al revisar. Al aprobar desaparecen. Nada oficial lleva marco punteado.
- **(RF-L21)** Se publica bajo revisión una propuesta que borra una rama. Un visitante la ve en su lugar, en rojo y con «Se propone borrar». Al aprobarla desaparece.
- **(RF-L23 a RF-L29)** Desde el resumen se llega a cada cambio y se quita uno. Un envío detenido conserva el borrador, el nombre y el comentario. Tras enviar, los cambios siguen a la vista con el sello hueco.
- **(RF-L30 a RF-L33, RNF-L2)** Un visitante no encuentra cómo borrar un evento ni cambiar una era, y el servidor rechaza esa propuesta si se le manda directo. El Product Owner sí puede, y lo que guarda aparece en el historial. Si cierra su sesión con un evento borrado en el borrador, no se puede enviar como propuesta.
- **(RF-L34 a RF-L37)** Se abre la misma propuesta desde la página de revisión y desde la herramienta. Sin la cuenta, la página de revisión solo ofrece entrar.
- **(RF-L38 a RF-L44)** Con un borrador propio, el Product Owner abre una propuesta: los dos se ven, cada uno con su marca y en su lista. Alterna las dos vistas sin moverse de lugar. Al encender el modo de edición se cierra la revisión, la propuesta sigue en espera y su borrador está intacto.
- **(RF-L45 a RF-L50)** Se decide sobre cada estado y solo aparecen sus acciones. Con un texto que ya cambió no se puede aprobar hasta elegir. Si se deja lo actual en todo, se sugiere rechazar.
- **(RF-L51 a RF-L57)** El Product Owner, con un borrador a medias, corrige una propuesta de tres cambios: ajusta uno y quita otro. Al guardar regresa a revisarla, dice «Corregida», se puede ver cómo venía, y su borrador está intacto. Cancelar otra corrección no cambia nada.
- **(RF-L58, RF-L59)** El autor de una rechazada la conserva como borrador, la cambia y la envía de nuevo. En revisión aparece como otra propuesta, y la rechazada sigue en el historial.
- **(RF-L12, RF-L70)** En el árbol se corrige el texto de una pregunta y se borra una postura: la cuenta sube al escribir, sin salir de la edición. Al tocar el lápiz se abre la lista con los dos cambios y el de la pregunta señalado.
- **(RF-L71, RF-L72)** En el modo de edición, con un cambio propio, se compara una propuesta publicada: se ven los dos, cada uno con su marca. Al cerrar se sigue en edición.
- **(RF-L64 a RF-L69)** Un visitante sin cuenta toca el sello del segundo cambio de una propuesta publicada bajo revisión: el panel abre en ese cambio, alterna las dos vistas y no encuentra cómo decidir ni ve el comentario. Con el panel abierto, el Product Owner la aprueba: el panel se cierra y el cambio queda sin marca.
- **(RF-L60, RF-L61)** Con la página en inglés se corrige un título ya traducido y el español no cambia. A media edición se cambia de idioma y lo escrito se conserva.
- **(RF-L62, RF-L63)** En un teléfono se propone un cambio en cada herramienta, y el Product Owner lo revisa, lo corrige y lo aprueba. Al escribir una «t» en un campo del árbol no cambia el tema.