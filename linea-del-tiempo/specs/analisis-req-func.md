# Línea del tiempo de las Escrituras: análisis

Este documento convierte [los requerimientos de la línea del tiempo](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- **La referencia es el sitio actual, [timeline.whiteweb.mx](https://timeline.whiteweb.mx).** Al Product Owner le gusta cómo quedó. Cuando este documento describe un comportamiento, es para que se conserve, y una versión que lo resuelva peor o que lo omita no está terminada.
- **No es un documento cerrado.** Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/scripture-timeline), sobre todo en `requerimientos/requerimiento-zoom-reveal-reconstruccion.md`. Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Quien implementa puede proponer algo mejor**, explicando por qué lo es. Lo que cambie algo de aquí lo aprueba el Product Owner antes de hacerse.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace la línea del tiempo y `RNF` para la calidad con que lo hace.

## 1. Objetivo

Que cualquier persona pueda explorar la historia de la Biblia, la doctrina, las iglesias, los acontecimientos que las rodearon y los temas que se vayan sumando, en una línea del tiempo que revela más información conforme se acerca, y que además pueda presentarse, imprimirse y compartirse. También debe poder proponer eventos nuevos y correcciones desde la misma página.

## 2. Alcance

**Incluye:** el aspecto, la línea a escala, el acercamiento que revela, el movimiento, la orientación, la presentación, las guías, los eventos y su contenido, el traslado de lo que existe, la búsqueda, los filtros, la impresión, los enlaces, las propuestas y la edición del Product Owner.

**No incluye:**

- Lo que comparten todas las funcionalidades: base de datos, copia publicada, envío y revisión de propuestas, menú, direcciones, traducción, idioma, tema, control de música y nombre de la persona. Está en [el análisis compartido](../../specs/analisis-req-func.md).
- Más idiomas que español e inglés, ni traducir el audio de los videos.
- Que los visitantes coloquen gráficas, videos o presentaciones propias, o propongan borrar eventos.
- Un editor visual para colocar objetos.
- Girar la vista.
- Herramientas de orador: notas, temporizador, control remoto o audiencia en vivo.
- Audio suelto dentro de los eventos.

### Cambios agregados

**[Líneas internas](lineas-internas/analisis-req-func.md)** cambia la forma en que un evento contiene a otros. Donde los dos documentos digan algo distinto, vale el de las líneas internas. Esto es lo que cambia aquí:

| Aquí | Qué cambia |
|---|---|
| RF-B2, RF-B3, RF-E1 y las reglas de E.2 | Un evento ya no está «dentro de otro»: es parte de una o varias líneas internas |
| RF-C22 | «Volver a…» también funciona al pasar de un evento a otro por la línea interna |
| RF-D2, RF-D4 | «Siguiente» recorre la línea interna con una parada por evento |
| RF-F4, RF-F10, RF-F15, RF-F20 | Búsqueda, filtros, impresión y enlace de los eventos internos |
| RF-H1, RF-H3, RF-H9, RF-H11 y las reglas de H.2 | Los visitantes pueden proponer líneas internas, y cambia cómo se administran y se borran |

## 3. Términos

| Término | Significado |
|---|---|
| **Era** | Rango del nivel más alto. Agrupa los eventos que empiezan dentro de él. |
| **Evento** | Un hecho con fecha o con un rango de fechas. Puede contener a otros eventos. |
| **Vista general** | El diagrama completamente alejado. |
| **Zoom Reveal** | Forma de explorar en la que acercarse no solo agranda: los objetos aparecen, desaparecen y se transforman. |
| **Encabezado** | Primera parada en un evento: año, título, imagen, categorías y resumen. |
| **Lectura completa** | Segunda parada: el texto completo del evento. |
| **Categoría** | Tema de un evento. Sirve para filtrar, resaltar y armar guías. |
| **Guía** | Menú temático con una lista de eventos. |
| **Recorrido** | Secuencia que siguen «siguiente» y «anterior». |
| **Paso** | Parada propia de un evento, después de su lectura completa. |
| **Presentación propia** | Gráficas y pasos hechos especialmente para un evento. |

## 4. Funciones y contenido actuales

### 4.1 Funciones

Lista de lo que hace hoy el sitio, para confirmar qué se queda. **Se queda** significa que funciona igual que hoy.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Línea a escala con eras, puntos, barras y carriles | Se queda | RF-B1 a RF-B9 |
| Detalle que aparece por niveles al acercarse | Se queda | RF-B10 a RF-B18 |
| Arrastre, rueda, panel táctil, gestos y límites del diagrama | Se queda | RF-C1 a RF-C6 |
| Clic para entrar, clic derecho y `Esc` para salir | Se queda | RF-C7 a RF-C10 |
| Botones de inicio, subir, acercar y alejar, y teclado | Se queda | RF-C11, RF-C12 |
| Barra inferior con ruta, minilínea y posición | Se queda | RF-C16 a RF-C20 |
| Nombre de la era arriba, con número romano | Se queda | RF-C21 |
| Botón «Volver a…» al seguir un enlace | Se queda | RF-C22 |
| Versión para teléfono, vertical y con hoja de lectura | Se queda | RF-C23 a RF-C28 |
| Panel de información con la ayuda para moverse | Se queda | RF-C15 |
| Pantalla completa | Se queda. Hoy no está disponible en teléfono | RF-C14 |
| Recorrido con «siguiente» y «anterior» | Se queda | RF-D1 a RF-D8 |
| Cuatro guías | Se queda | RF-D9 a RF-D15 |
| Siete tipos de gráficas y presentaciones propias | Se queda | RF-E14 a RF-E25 |
| Videos dentro del diagrama y en una esquina | Se queda | RF-E26 a RF-E31 |
| Enlaces entre eventos | Se queda | RF-E7 |
| Buscador por título o año | Se queda | RF-F1 a RF-F5 |
| Filtrar y resaltar por categoría | Se queda | RF-F6 a RF-F13 |
| Imprimir con códigos QR | Se queda. Hoy no está disponible en teléfono | RF-F14 a RF-F19 |
| Enlace que guarda la vista | Se queda | RF-F20 a RF-F22 |
| QR impresos y direcciones de la primera versión | Se queda | RF-F23 a RF-F25 |
| Modo de revisión con textos pendientes y datos dudosos | Se queda, solo para el Product Owner, como lista de pendientes. «Modo de revisión» es ahora el de las propuestas | RF-H13 a RF-H15 |
| Español e inglés | Se queda, pero la elección vale para toda la plataforma | RF-G1 a RF-G4 |
| Diseño: colores, letra, menú y controles | **Cambia**: se unifica con el resto de la plataforma | Parte A, y parte A del [análisis compartido](../../specs/analisis-req-func.md) |
| Tema claro y oscuro | **Cambia**: abre siempre en oscuro. Hoy sigue el tema del dispositivo | RF-G5 |
| Música de fondo | Se queda la misma, con el control común | RF-G6 a RF-G9 |
| Eventos escritos en archivos del repositorio | **Cambia**: pasan a la base de datos | RF-E32 a RF-E35 |
| Proponer y administrar eventos desde la página, en un modo de edición | **Nuevo** | Parte H |

### 4.2 Contenido

Es lo que debe existir después del traslado. Si el contenido cambia antes, se vuelve a contar.

| Qué | Cuánto |
|---|---|
| Eras | 9: Antes de Cristo; Vida de Cristo; La iglesia de los apóstoles; Iglesias Primitivas; Iglesia Imperial y Edad Media; Renacimiento y Pre-Reforma; La Reforma Protestante; Ortodoxia Protestante; Bautistas Primitivos y Revisiones Hispanas |
| Eventos | 58, de los que 41 tienen textos pendientes de revisión y 5 no tienen imagen |
| Categorías | 5: Versiones de la Biblia (20 eventos), Teología y Doctrina (7), Historia y Cultura (23), Iglesia Católica Romana (27) e Historia landmarquista (11). Un evento puede tener varias |
| Datos marcados como dudosos | 14 |
| Textos traducidos al inglés | 393, todos pendientes de revisión |
| Guías | 4: «La Biblia y sus versiones», «Teología y doctrina», «Historia y cultura» y «La Iglesia Católica Romana» |
| Identificadores antiguos | 26, con su equivalencia en `src/app/data/legacy-ids.ts` |

Eventos con presentación propia:

| Evento | Qué contiene |
|---|---|
| Sínodo de Roma (251) | Puntos conectados: lo que pasó en el año 251 |
| Teodoro de Beza | Puntos conectados: la línea del Textus Receptus, con 3 pasos |
| Biblia del Oso | Grupo con video, portada con marcas numeradas y crónica de 18 entradas, con 8 pasos |
| Biblia del Cántaro | Puntos conectados: la familia Reina-Valera, con 3 pasos |
| Lutero | Mapa con 8 ciudades |
| Sínodo de Dort | Relaciones y pares: los cinco artículos y los cinco puntos que les responden |
| Reina-Valera 1960 | Comparación de 7 lecturas en 5 testigos, con 2 pasos |

El evento «Constantino» contiene a otros cinco: el sueño, el edicto de Milán, los obispos como jueces, Constantinopla y su muerte.

---

# Parte A. Aspecto

El atractivo visual es la prioridad de esta funcionalidad. El contenido es denso y nadie lo recorre por obligación: si se ve mal, no se lee.

## A.1 Requisitos

- **RNF-A1.** El resultado debe verse muy bien. Una versión que funciona pero se ve pobre, genérica o improvisada no está terminada. Cuando haya que elegir, la calidad visual y la fluidez van antes que una función secundaria.
- **RNF-A2.** La vista general debe invitar a explorar. No debe parecer una tabla, un diagrama técnico ni el cronograma de un proyecto.
- **RNF-A3.** Las transiciones deben ser fluidas, con arranques y frenados naturales. Lo que se revela no debe saltar a la pantalla ni encenderse de golpe.
- **RNF-A4.** En cualquier punto donde la persona se detenga, también en los intermedios, la vista debe parecer compuesta a propósito: ni vacía ni amontonada.
- **RNF-A5.** El contenido no debe ir en cajas, tarjetas ni bordes. Las únicas excepciones son los videos, los controles y las tarjetas de una gráfica que relaciona eventos.
- **RNF-A6.** Nada debe encimarse, y el texto debe leerse bien y verse nítido en cualquier acercamiento. Mientras la vista se mueve puede perder nitidez, pero al detenerse debe recuperarla.
- **RNF-A7.** No deben agregarse marcas para avisar que algo tiene más detalle.
- **RNF-A8.** Las gráficas, la presentación estándar y los controles deben compartir un mismo estilo. Los controles acompañan y no compiten con el contenido.
- **RNF-A9.** El color de un evento debe salir de su primera categoría, y ser el mismo en la línea, los filtros y las guías.
- **RNF-A10.** Moverse por el diagrama debe sentirse fluido con todos los eventos cargados, también en un teléfono.
- **RNF-A11.** Todo lo anterior debe cumplirse en computadora, en teléfono y en los dos temas.

## A.2 Criterios de aceptación

El Product Owner comprueba esta parte mirando el producto con los datos reales, en computadora y en teléfono, en rondas de corrección. Antes de entregarlo, quien implementa revisa su propio resultado en pantalla y lo compara con el sitio actual.

- **(RNF-A1 a RNF-A4)** En la vista general, en cada era, en el encabezado y en la lectura completa de un evento, la vista no se ve peor que la del sitio actual.
- **(RNF-A5 a RNF-A8)** Se recorren todos los eventos y no aparece ninguna caja fuera de las excepciones, ningún texto encimado ni ninguna marca de «hay más».
- **(RNF-A9)** Un evento con dos categorías usa el color de la primera en todas partes.
- **(RNF-A10, RNF-A11)** El recorrido completo se hace en un teléfono sin pausas visibles.

---

# Parte B. La línea y lo que se revela al acercarse

## B.1 Requisitos

**Tiempo**

- **RF-B1.** La línea debe representar el tiempo a escala real, desde la fecha más antigua hasta la más reciente.
- **RF-B2.** Cada era debe tener año de inicio y de fin. Un evento pertenece a la era en la que cae su año de inicio, salvo que esté dentro de otro evento.
- **RF-B3.** Un evento puede contener a otros, que solo se ven al acercarse. Cómo funciona está en [líneas internas](lineas-internas/analisis-req-func.md).
- **RF-B4.** Un evento de un solo año debe dibujarse como un punto y uno con inicio y fin, como una barra, con su nombre al lado.
- **RF-B5.** Las barras que coinciden en el tiempo deben ir en carriles distintos, y cada una ocupa el primer carril libre. Si una va del año 1 al 5, otra del 3 al 7 y otra del 6 al 8, la primera y la tercera comparten carril y la segunda va aparte.
- **RF-B6.** Una fecha aproximada debe llevar `~` en el texto, y su barra debe desvanecerse de ese lado.
- **RF-B7.** Un evento puede seguir vigente («2020+»), y su barra llega hasta el presente.
- **RF-B8.** Un evento o una era puede mostrar un texto de fecha distinto del que usa para ubicarse, como «hasta ~4 a. C.».
- **RF-B9.** Al poner el cursor sobre un punto o una barra debe resaltarse. Debe poder acertarse aunque el cursor quede un poco fuera de ella.

**Revelar**

- **RF-B10.** En la vista general solo deben verse las eras y los menús de las guías.
- **RF-B11.** Al acercarse deben aparecer los eventos y después su detalle, en este orden: año y título; imagen; categorías y resumen; texto completo. Al alejarse desaparecen en el orden contrario.
- **RF-B12.** El texto completo solo debe abrirse en el evento que está al centro de la vista, no en sus vecinos.
- **RF-B13.** La profundidad debe poder variar: en unos eventos basta un acercamiento y en otros se puede entrar una y otra vez.
- **RF-B14.** Cualquier objeto debe poder responder al acercamiento o al clic, sin importar su tamaño.
- **RF-B15.** Un texto solo debe mostrarse cuando ya se puede leer.
- **RF-B16.** El título no debe cambiar de tamaño de golpe al pasar de un nivel a otro.
- **RF-B17.** El texto largo debe leerse moviendo el diagrama. No debe haber cuadros con barra de desplazamiento propia.
- **RF-B18.** Con «reducir movimiento» activado en el sistema, las transiciones se simplifican.

## B.2 Reglas y casos límite

- Dentro de una era, los eventos siguen el orden de su año de inicio.
- Una imagen que no carga no deja un hueco ni rompe la composición del evento.
- Un evento sin imagen pasa del título al resumen sin un nivel vacío.

## B.3 Criterios de aceptación

- **(RF-B1, RF-B2)** La distancia entre dos eventos corresponde a los años que los separan, y cada evento está en la era de su año de inicio.
- **(RF-B3)** Los cinco eventos de Constantino solo se ven al acercarse a él.
- **(RF-B4, RF-B5)** El ejemplo de las tres barras ocupa dos carriles.
- **(RF-B6 a RF-B8)** Un año con `~` se ve difuminado de ese lado. Un evento vigente llega al presente. Uno con texto de fecha propio lo muestra y sigue en su lugar.
- **(RF-B9)** Un clic a pocos píxeles de un punto lo abre.
- **(RF-B10 a RF-B12)** Desde la vista general hasta el texto completo, cada parte aparece en orden, y con dos eventos cercanos solo se abre el del centro.
- **(RF-B13 a RF-B16)** En la Biblia del Oso se puede entrar a cada parte de su grupo. Ningún texto aparece antes de poder leerse.
- **(RF-B17, RF-B18)** Ningún evento tiene barra de desplazamiento. Con movimiento reducido no hay vuelos largos.

---

# Parte C. Moverse y ubicarse

El comportamiento de referencia es [Prezi](https://support.prezi.com/hc/en-us/articles/360003498793-How-to-use-zoom-in-Prezi-Present). Sus controles hacen que este tipo de diagrama se sienta natural, y en intentos anteriores se omitieron. Aquí **todos son obligatorios**.

## C.1 Requisitos

**Gestos**

- **RF-C1.** Debe poder moverse el diagrama arrastrando con el botón izquierdo desde cualquier punto, también encima de un texto, una imagen, una gráfica o un video, y distinguirse de un clic.
- **RF-C2.** La rueda del ratón debe acercar y alejar hacia el cursor, sin otra tecla y sin saltos. También con los ratones de rueda libre, que mandan pasos tan finos como los de un panel táctil. Con la tecla Ctrl debe acercar igual, no más rápido.
- **RF-C3.** En un panel táctil, dos dedos mueven y el pellizco acerca y aleja.
- **RF-C4.** En teléfono y tableta, un dedo mueve y el pellizco acerca y aleja.
- **RF-C5.** Al terminar un pellizco, el diagrama no debe seguir moviéndose solo.
- **RF-C6.** Nadie debe poder perderse fuera del diagrama ni acercarse o alejarse sin fin.

**Entrar y salir**

- **RF-C7.** Un clic en una era, un evento o una parte de una gráfica debe llevar la vista hasta ella.
- **RF-C8.** En un evento, el primer clic debe mostrar su encabezado y el segundo, su lectura completa. También se entra con un clic en su punto o su barra.
- **RF-C9.** Un clic fuera del elemento debe regresar al nivel anterior.
- **RF-C10.** El clic derecho debe salir un nivel, salvo sobre un enlace, un campo o un texto seleccionado, donde se conserva el menú del navegador.
- **RF-C29.** El botón de **regresar** del navegador o del teléfono debe salir primero de lo que está abierto, una cosa a la vez, empezando por la de encima: la lista de herramientas, una ventana, el buscador, los filtros, un panel, y después cada nivel, del texto al evento, a su era y a la vista general. Si se llegó por un enlace de otro evento, regresa a ese. Solo desde la vista general sale de la página. Lo escrito en la ventana de un evento que se cierra así sigue ahí al volver a abrirla.

**Botones y teclado**

- **RF-C11.** Debe haber botones para ir al inicio, subir un nivel, acercar y alejar.
- **RF-C12.** Deben funcionar estas teclas, salvo al escribir en un campo:

| Acción | Teclas |
|---|---|
| Siguiente | `→`, `AvPág`, espacio |
| Anterior | `←`, `RePág` |
| Subir un nivel | `Esc`, `Retroceso` |
| Inicio | `Inicio` |
| Acercar y alejar | `+` y `-` |
| Buscar | `Ctrl`+`F` (`Cmd`+`F` en Mac) |

- **RF-C13.** El diagrama debe ocupar toda la página, con los controles flotando encima.
- **RF-C14.** Debe poder verse en la pantalla completa del navegador.
- **RF-C15.** Debe haber una ayuda breve que explique cómo moverse, con los gestos del dispositivo que se está usando.

**Dónde estoy**

- **RF-C16.** Una barra inferior fija debe decir en qué época, año y evento está la persona, por más adentro que haya entrado.
- **RF-C17.** Debe incluir la ruta (era, evento, detalle), y cada nivel debe poder pulsarse para volver a él.
- **RF-C18.** Debe incluir una línea del tiempo pequeña, a escala, con una marca del lugar actual. Un clic en ella salta a otra época.
- **RF-C19.** Debe incluir «anterior» y «siguiente» con la posición («3 / 40»).
- **RF-C20.** En la vista general esa barra debe quedar vacía y conservar su espacio.
- **RF-C21.** Dentro de una era, su número romano y su nombre deben verse arriba. Un clic ahí lleva a la era completa.
- **RF-C22.** Al seguir un enlace de un evento a otro debe aparecer un botón «Volver a…» con el evento de origen. Se puede cerrar, y desaparece al salir del evento.

**Teléfono**

- **RF-C23.** En una pantalla alta y angosta la línea debe ir en vertical.
- **RF-C24.** El teléfono debe ofrecer los mismos gestos y funciones que la computadora.
- **RF-C25.** El texto del evento debe leerse en una hoja del ancho de la pantalla.
- **RF-C26.** La hoja no debe tapar las gráficas del evento: mientras está abierta, las gráficas se ocultan, y al llegar a ellas la hoja se retira.
- **RF-C27.** Los controles que no caben en la barra deben pasar a un menú.
- **RF-C28.** Al girar el dispositivo o cambiar el tamaño de la ventana, la persona debe seguir en el mismo punto.

## C.2 Reglas y casos límite

- Arrastrar desde un enlace o un botón mueve el diagrama y no lo activa.
- Un gesto que empieza durante un vuelo de la vista lo interrumpe y toma el control desde ahí.
- Con el menú de la plataforma abierto, las teclas de la tabla no actúan.

## C.3 Criterios de aceptación

- **(RF-C1 a RF-C5)** Cada gesto se prueba sobre el fondo, un texto, una imagen, una gráfica y un video, en computadora, panel táctil y teléfono.
- **(RF-C6)** No se puede dejar la pantalla vacía.
- **(RF-C7 a RF-C10)** Dos clics llevan del punto de un evento a su texto. El clic derecho y `Esc` salen un nivel. Sobre un enlace, el clic derecho abre el menú del navegador.
- **(RF-C29)** En un teléfono se entra a un evento y se abren los filtros. Regresar los cierra, después sale del evento, nivel por nivel, y desde la vista general sale de la página. Se escribe un título en «Evento nuevo», se regresa y se abre otra vez: el título sigue ahí.
- **(RF-C11, RF-C12)** Cada botón y cada tecla de la tabla funciona. Al escribir en el buscador, las teclas no mueven el diagrama.
- **(RF-C13 a RF-C15)** El diagrama llena la ventana y la pantalla completa. La ayuda describe los gestos.
- **(RF-C16 a RF-C21)** En una gráfica dentro de un evento, la barra indica era, año, evento y detalle, y cada nivel se puede pulsar. En la vista general está vacía.
- **(RF-C22)** Desde «Lutero» se sigue un enlace a otro evento, y el botón regresa a «Lutero».
- **(RF-C23 a RF-C28)** Una persona hace en un teléfono lo mismo que en computadora, lee un texto largo completo y ve las gráficas sin que nada las tape. Girarlo no la mueve de evento.

---

# Parte D. Presentar y guías

## D.1 Requisitos

**Recorrido**

- **RF-D1.** «Siguiente» y «anterior» deben llevar al punto que sigue acercando, alejando o desplazando la vista, para poder usar el diagrama como presentación.
- **RF-D2.** El orden debe ser cronológico: cada era y, dentro de ella, sus eventos.
- **RF-D3.** El Product Owner debe poder definir otro orden y otros puntos.
- **RF-D4.** Cada evento debe tener al menos dos paradas, su encabezado y su lectura completa, y después sus pasos, si los tiene.
- **RF-D5.** Un paso debe poder mostrar u ocultar objetos, acercarse a una parte de una gráfica o empezar un video.
- **RF-D6.** El recorrido debe saltar lo que el filtro oculta.
- **RF-D7.** Si la persona exploró por su cuenta, «siguiente» debe continuar desde el último punto del recorrido que visitó.
- **RF-D8.** Después del último punto debe poder volver a empezar.

**Guías**

- **RF-D9.** En la vista general debe haber un menú por cada guía, uno junto a otro, con su tema y la lista de sus puntos.
- **RF-D10.** Un clic en un punto debe llevar suavemente hasta él, por más adentro que esté.
- **RF-D11.** En ese punto debe haber un botón para volver al menú de la guía y otro para salir de ella.
- **RF-D12.** Dentro de una guía, «siguiente» y «anterior» deben recorrer solo sus puntos, con sus pasos.
- **RF-D13.** El Product Owner debe poder definir una guía como una lista de eventos en el orden que él elija, o como todos los de una categoría en orden cronológico.
- **RF-D14.** Una guía por categoría debe incluir sola los eventos nuevos de esa categoría.
- **RF-D15.** Las guías no sustituyen a los filtros, y salir de una guía no debe cambiarlos.

## D.2 Reglas y casos límite

- Si el filtro oculta el evento al que lleva una guía, el punto se salta igual que en el recorrido.
- Si se borra un evento de una guía, la guía sigue funcionando sin él.

## D.3 Criterios de aceptación

- **(RF-D1 a RF-D4)** Avanzar desde el inicio recorre cada era y sus eventos en orden, con dos paradas por evento.
- **(RF-D5)** En la Biblia del Oso, sus 8 pasos aparecen en orden y el video empieza en el suyo.
- **(RF-D6 a RF-D8)** Con una categoría oculta, el recorrido no se detiene en ella. Después de explorar libremente continúa donde iba. Al final se puede volver a empezar.
- **(RF-D9 a RF-D12)** Desde un punto de una guía se vuelve a su menú y se elige otro. «Siguiente» no sale de la guía.
- **(RF-D13 a RF-D15)** Un evento nuevo aparece solo en la guía de su categoría. Al salir de la guía, los filtros están como antes.

---

# Parte E. Eventos y contenido

## E.1 Requisitos

**Datos de un evento**

- **RF-E1.** Un evento debe tener año o rango, título, resumen de una o dos líneas y texto completo. Puede tener categorías, imagen, el evento que lo contiene y un texto de fecha propio.
- **RF-E2.** Las fechas deben poder escribirse como hoy: `1517`, `~250 a.C.`, `382 – 405`, `1545 – 1563`, `2020+` y «presente».
- **RF-E3.** Solo los años antes de Cristo llevan la indicación. En inglés se escriben como «c. 250 BC».
- **RF-E4.** El texto completo debe admitir negritas, cursivas, listas, enlaces e imágenes.
- **RF-E5.** Debe poder marcarse un dato como **dudoso** dentro del texto.
- **RF-E6.** Una cita bíblica debe llevar su versión, de preferencia la 1602 Purificada, fuera de la referencia y entre paréntesis: `Hch 15.1 (1602P)`. Las citas actuales que dicen `(Hch 15.1, 1602P)` se corrigen en el traslado, en los dos idiomas.
- **RF-E7.** El texto debe poder enlazar a otro evento, y el clic lleva la vista a él. Los enlaces a otros sitios se abren en otra ventana.
- **RF-E8.** Cada evento debe tener un identificador que no cambie aunque cambien su fecha, su título o su lugar.
- **RF-E9.** El Product Owner debe poder agregar categorías. Las cinco actuales se conservan.

**Presentación estándar**

- **RF-E10.** Un evento nuevo debe verse completo y diseñado solo con sus datos, sin trabajo adicional, con textos, imagen y animaciones sencillas.
- **RF-E11.** Un evento sin imagen también debe verse terminado.
- **RF-E12.** Las imágenes que lo requieran deben mostrar su crédito.

**Presentación propia**

- **RF-E13.** Un evento debe poder tener gráficas, recursos y pasos propios. Los hace quien implementa, con las instrucciones del Product Owner, y los visitantes no.
- **RF-E14.** Todas las presentaciones propias de la sección 4.2 deben conservarse, con su contenido, su lugar, sus niveles de profundidad y sus pasos.
- **RF-E15.** Deben conservarse estos tipos de contenido, y poder usarse en cualquier evento:

| Tipo | Qué muestra |
|---|---|
| Video | Video de YouTube que se ve dentro del diagrama |
| Puntos conectados | No es una línea interna: es un dibujo hecho para un solo evento, sin escala de tiempo. Puntos con nombre y año, unidos por líneas para mostrar de dónde viene cada uno o qué pasó después. Por ejemplo, «La familia Reina-Valera» une la de Reina (1569) con la de Valera (1602) y sus revisiones. También puede ser un mapa o una imagen con marcas numeradas. Cada punto tiene su detalle y puede llevar a su evento |
| Comparación | Tabla de lecturas bíblicas en varios manuscritos o versiones |
| Crónica | Cronología corta en dos columnas |
| Relaciones | Mapa de eventos unidos por flechas |
| Pares | Dos listas enfrentadas |
| Grupo | Sección cerrada con una portada que se abre al acercarse |

- **RF-E16.** En una gráfica de puntos conectados, un punto debe poder llevar a su evento.
- **RF-E17.** Una comparación debe distinguir cada lectura: igual, falta, falta una parte, cambiada, agregada o no se conserva.
- **RF-E18.** Las relaciones deben distinguir si un evento llevó a otro, si uno respondió en contra o si coinciden sin provenir uno del otro.
- **RF-E19.** Un grupo cerrado debe mostrar solo su portada, y su contenido no debe verse hasta entrar.
- **RF-E20.** Un evento debe poder tener varias gráficas de distintos tipos.
- **RF-E21.** El texto de las gráficas debe ser texto y no parte de una imagen, para poder leerlo y traducirlo.
- **RF-E22.** Las gráficas deben poder leerse en un teléfono.
- **RF-E23.** Corregir los datos de un evento con presentación propia debe conservar sus gráficas y sus pasos.
- **RF-E24.** Si una gráfica menciona un evento que ya no existe, debe mostrarse sin ese enlace.
- **RF-E25.** Las gráficas deben poder leerse también sin distinguir los colores: el tipo de lectura o de relación se dice además con texto o con el trazo.

**Videos**

- **RF-E26.** El video debe cargarse solo cuando la persona lo pida. Antes se ve su imagen y su título.
- **RF-E27.** Reproducirlo no debe impedir mover el diagrama.
- **RF-E28.** Solo debe sonar un video a la vez.
- **RF-E29.** Si la persona se aleja de un video en reproducción, debe seguir en una esquina, con opciones para volver a él y para cerrarlo.
- **RF-E30.** Si había varios videos abiertos, deben poder estar en la esquina a la vez, aunque solo suene uno.
- **RF-E31.** Un video que no carga debe mostrar su enlace.

**Traslado de lo actual**

- **RF-E32.** Todos los eventos, eras, categorías, traducciones, gráficas, videos, guías y pasos deben pasar a la plataforma sin pérdida, también los que están pendientes de revisión.
- **RF-E33.** Cada evento debe conservar su identificador.
- **RF-E34.** Las marcas de texto pendiente, traducción pendiente y dato dudoso deben conservarse.
- **RF-E35.** Si algo no se puede leer, el traslado debe detenerse, decir qué evento es y no dejar los datos a medias.

**Textos generados**

- **RF-E36.** Cuando de un evento solo se tenga el año, el nombre y una idea, debe poder generarse el texto completo con el formato y el tono de los actuales, que tienen una postura definida.
- **RF-E37.** Un texto generado no debe inventar fechas, nombres ni citas. Lo que no se pueda sustentar se marca como dudoso. Los enlaces y las imágenes deben ser reales y estar comprobados.
- **RF-E38.** Un texto generado debe quedar pendiente de revisión hasta que el Product Owner lo apruebe.

## E.2 Reglas y casos límite

- Un evento sin categoría es válido y usa un color neutro.
- Un evento no puede estar dentro de sí mismo, ni de uno que él contiene.
- Dos eventos pueden tener el mismo título o el mismo año.
- Las imágenes de otros sitios pueden dejar de funcionar. El Product Owner debe poder saber cuáles fallan.

## E.3 Criterios de aceptación

- **(RF-E1 a RF-E3)** Se crea un evento con cada formato de fecha y queda en su lugar, con su texto correcto en los dos idiomas.
- **(RF-E4 a RF-E7)** Un texto con negritas, lista, dato dudoso, cita y enlace a otro evento se ve completo, y el enlace vuela hasta él.
- **(RF-E8)** Al corregir el año y el título de un evento, su enlace y su QR siguen funcionando.
- **(RF-E9 a RF-E12)** Un evento con una categoría nueva y solo sus datos básicos, con y sin imagen, se ve terminado.
- **(RF-E13 a RF-E22)** Los siete eventos con presentación propia se comparan uno por uno con el sitio actual, en los dos idiomas y en teléfono, y no les falta nada.
- **(RF-E23 a RF-E25)** Al corregir el año de «Lutero», su mapa sigue ahí. En gris se distinguen las lecturas de la Reina-Valera 1960.
- **(RF-E26 a RF-E31)** Se inicia un video, se aleja la vista y sigue en la esquina. Iniciar otro silencia el primero.
- **(RF-E32 a RF-E35)** Las cuentas de la sección 4.2 coinciden entre el sitio actual y la plataforma, también las de pendientes y dudosos.
- **(RF-E36 a RF-E38)** Un texto generado aparece como pendiente y deja de estarlo cuando se aprueba.

---

# Parte F. Buscar, filtrar, imprimir y compartir

## F.1 Requisitos

**Buscar**

- **RF-F1.** Debe poder buscarse un evento o una era por título o por año, en cualquiera de los dos idiomas, sin distinguir acentos ni mayúsculas, y volar hasta el resultado.
- **RF-F2.** `Ctrl`+`F` debe abrir el buscador. `↑` y `↓` recorren los resultados, `Enter` elige y `Esc` lo cierra.
- **RF-F3.** Los resultados deben incluir los eventos que el filtro oculta, atenuados y con el aviso.
- **RF-F4.** Al elegir un evento que está dentro de otro, la vista debe llegar hasta él.
- **RF-F5.** Si no hay resultados, debe decirlo. *(Forma actual: 12 resultados como máximo.)*

**Filtrar y resaltar**

- **RF-F6.** Debe poder filtrarse por categorías: activar y desactivar cada una, todas o ninguna.
- **RF-F7.** Debe poder elegirse si un evento debe tener **alguna** o **todas** las categorías activas.
- **RF-F8.** Debe verse cuántos filtros hay activos aunque el panel esté cerrado.
- **RF-F9.** Ocultar un evento no debe mover los demás, y las eras siempre deben verse.
- **RF-F10.** Los eventos de una línea interna se ocultan como lo dice [su análisis](lineas-internas/analisis-req-func.md) (parte M). Un evento sin categoría se ve siempre, salvo que no haya ninguna activa.
- **RF-F11.** Si se oculta el evento que se está viendo, la vista debe volver a su era.
- **RF-F12.** Deben poder resaltarse una o varias categorías sin ocultar las demás, que se atenúan, y quitarse el resaltado.
- **RF-F13.** Resaltar debe poder hacerse en computadora y en teléfono con una opción visible, y en computadora también con clic derecho sobre la categoría.

**Imprimir**

- **RF-F14.** Debe poder imprimirse la lista de los eventos visibles según los filtros, en tamaño carta o A4, en orden cronológico y en el idioma activo.
- **RF-F15.** Cada evento debe llevar su fecha, título, categorías, imagen, texto, el evento que lo contiene y un código QR que lo abre. Los resaltados se distinguen.
- **RF-F16.** La impresión debe llevar además un QR de la vista completa.
- **RF-F17.** Un video debe imprimirse con su título, su enlace y su QR.
- **RF-F18.** Si el navegador impide abrir la impresión, debe avisarse.
- **RF-F19.** Si falla un código QR, debe imprimirse todo lo demás.

**Compartir**

- **RF-F20.** El enlace debe guardar los filtros, el resaltado, el evento o punto que se ve, la guía, el idioma y la música, y restaurarlos al abrirlo.
- **RF-F21.** Debe haber un botón para copiarlo, con confirmación, también en teléfono.
- **RF-F22.** Un enlace a un evento que ya no existe debe abrir la línea del tiempo sin error y decir que ese evento ya no está.
- **RF-F23.** Los códigos QR ya impresos deben seguir abriendo su evento en la dirección nueva, con su idioma, sus filtros y su resaltado si los llevan.
- **RF-F24.** También deben funcionar los de la primera versión del sitio, que usan los 26 identificadores antiguos.
- **RF-F25.** Los códigos QR nuevos deben usar la dirección nueva.

## F.2 Reglas y casos límite

- Con «todas» y categorías que ningún evento reúne, solo se ven las eras y los eventos sin categoría.
- Un enlace que indica una categoría que ya no existe la ignora.
- Imprimir sin ningún evento visible lo avisa y no abre una hoja vacía.

## F.3 Criterios de aceptación

- **(RF-F1 a RF-F5)** Buscar un título en inglés con el sitio en español lo encuentra. Buscar un año encuentra sus eventos. Uno oculto por el filtro aparece señalado.
- **(RF-F6 a RF-F11)** Con dos categorías, «alguna» y «todas» dan resultados distintos y nada cambia de lugar.
- **(RF-F12, RF-F13)** Se resalta una categoría en un teléfono y las demás se atenúan.
- **(RF-F14 a RF-F19)** La impresión contiene exactamente los eventos visibles, y sus QR abren cada evento en ese idioma. Sin conexión para generar los QR, se imprime lo demás.
- **(RF-F20 a RF-F22)** El enlace abierto en otro navegador muestra la misma vista. Uno a un evento inventado abre la vista general y lo avisa.
- **(RF-F23 a RF-F25)** Se prueban los 26 identificadores antiguos y un QR impreso de `timeline.whiteweb.mx`, y todos llegan a su evento.

---

# Parte G. Idioma, tema y música

Las reglas generales están en [el análisis compartido](../../specs/analisis-req-func.md). Aquí va lo propio de la línea del tiempo.

## G.1 Requisitos

- **RF-G1.** Todo lo que se ve debe estar en español y en inglés, incluidas las fechas, las gráficas, las guías, la impresión y los títulos de los videos.
- **RF-G2.** Cambiar de idioma no debe mover a la persona del punto en que está, aunque esté dentro de una gráfica o en medio de una guía.
- **RF-G3.** Quien edita debe escribir en un solo idioma. Al cambiar un texto, solo la traducción de ese texto deja de estar al día.
- **RF-G4.** Un texto sin traducción debe mostrarse en su idioma original, nunca como un espacio vacío.
- **RF-G5.** Debe abrir en tema oscuro y poder cambiarse al claro.
- **RF-G6.** La línea del tiempo debe conservar su propia música, con volumen ajustable que se recuerda y empieza en 30 %.
- **RF-G7.** Un enlace puede pedir que la música empiece. Si el navegador no lo permite, empieza con la primera acción de la persona.
- **RF-G8.** La música debe pausarse mientras suena un video y continuar después.
- **RF-G9.** Si la persona apagó la música, un video que termina no debe encenderla.

## G.2 Criterios de aceptación

- **(RF-G1, RF-G2)** Dentro de una gráfica, cambiar de idioma traduce todo sin mover la vista.
- **(RF-G3, RF-G4)** Al editar el título de un evento, su resumen conserva su traducción. Un texto sin traducir se ve en su idioma original.
- **(RF-G5)** En un dispositivo en modo claro, el sitio abre en oscuro.
- **(RF-G6 a RF-G9)** El enlace con música suena tras la primera acción. Al iniciar un video la música se detiene y al terminar vuelve, salvo que la persona la hubiera apagado.

---

# Parte H. Proponer, administrar y revisar

El envío, los límites, la revisión y la publicación de las propuestas están en las partes H e I del [análisis compartido](../../specs/analisis-req-func.md). La barra de cambios, el borrador, las marcas y cómo se pasa del modo de edición al de revisión y de regreso, en su parte L. Aquí está lo que es propio de la línea del tiempo.

## H.1 Requisitos

**Proponer**

- **RF-H1.** Cualquier visitante debe poder proponer un **evento nuevo** o la **corrección** de uno, sin cuenta y desde la misma página, en un **modo de edición** de la línea del tiempo.
- **RF-H2.** Antes de enviar debe ver su cambio en su propia línea del tiempo, tal como quedaría.
- **RF-H3.** Las propuestas deben usar el formato estándar (RF-E1 y RF-E10). Pueden incluir una categoría nueva. No pueden incluir gráficas, videos ni pasos.
- **RF-H4.** Corregir un evento con presentación propia debe cambiar sus datos y conservar lo demás (RF-E23).
- **RF-H5.** Los visitantes no deben poder proponer que se borre un evento.
- **RF-H6.** El formulario debe guiar a quien propone: partes del texto, citas con su versión, qué es obligatorio, qué es opcional y qué falta. No debe exigir que se escriba código.
- **RF-H7.** La fecha debe elegirse con un control: un año o un periodo, antes o después de Cristo, y si es exacta o aproximada. Si no es válida, debe decirlo en el momento.
- **RF-H16.** En el modo de edición, los textos, la fecha, las categorías y la imagen de un evento deben cambiarse en su lugar, dentro del mismo evento.
- **RF-H17.** Un evento nuevo debe agregarse desde la gráfica. El que es parte de otro se agrega desde ese otro, así que el formulario no pregunta a cuál pertenece.
- **RF-H18.** Todo lo que cambió debe marcarse sobre la gráfica, y distinguirse lo nuevo, lo corregido y lo quitado. Al revisar se ven las mismas marcas.

**El modo de edición sobre la gráfica**

- **RF-H19.** Encender o apagar el modo de edición no debe mover a la persona de donde está. La línea se recorre igual que siempre: el primer clic en un evento entra en él, y solo estando dentro un clic en un dato sirve para cambiarlo.
- **RF-H20.** Al pasar el cursor debe notarse qué se puede cambiar. Cada cosa se cambia así:

| Qué | Cómo se cambia |
|---|---|
| Título y resumen | Se escribe sobre el mismo texto. `Enter` o un clic fuera lo guardan |
| Texto completo | Se escribe sobre el mismo texto, con negrita, cursiva, lista, enlace a un sitio o a otro evento, imagen y dato por confirmar. Un clic fuera lo guarda, y `Enter` agrega una línea |
| Fecha | Una ventana pequeña junto a ella, con el control de RF-H7. El año se escribe o se elige sobre una línea con las eras, y dice en qué era queda. Ahí mismo se puede poner un texto de fecha propio (RF-B8) |
| Categorías | Una ventana pequeña para poner y quitar las que existen, o crear una con su nombre y su color |
| Imagen | Una ventana pequeña con su dirección, cómo se ve y su crédito |

- **RF-H21.** Esas ventanas deben flotar junto a lo que cambian y seguirlo si la gráfica se mueve. «Listo», `Enter` o un clic fuera guardan. «Cancelar» y `Esc` dejan lo que había, también en los textos.
- **RF-H22.** El título, el resumen y el texto completo no pueden quedar vacíos: si se borran, vuelven a decir lo de antes. Una fecha que no es válida o una imagen que no carga no se guardan.
- **RF-H23.** Al pasar el cursor sobre la línea, la principal o la de dentro de un evento, debe aparecer un **«+»** con el año de ese lugar, más preciso mientras más cerca se esté. Un clic abre la ventana de un evento nuevo con esa fecha. También se puede abrir con «Evento nuevo», en la barra de cambios, y con «Evento dentro de este», en cada evento. En una pantalla táctil basta tocar la línea.
- **RF-H24.** Un evento nuevo debe escribirse en una ventana al centro, sobre la gráfica. Son obligatorios el título, la fecha, el resumen y el texto completo, y opcionales las categorías, la imagen y su crédito. Si falta algo, dice qué. Al terminar, la vista va al evento, ya en su lugar y marcado como nuevo, y desde ahí se cambia como cualquier otro.
- **RF-H25.** Dentro de un evento debe haber acceso a su texto completo, a su imagen, a agregar un evento dentro de él y, si tiene cambios sin enviar, a deshacer solo los suyos. El Product Owner tiene además dar por revisado (RF-H14) y borrar.
- **RF-H26.** La marca de un evento debe verse en su tarjeta y también de lejos, en su nombre y en su punto o su barra. La fecha, las categorías y la imagen se señalan aparte cuando son lo que cambió.
- **RF-H27.** En un teléfono, donde no se puede escribir con comodidad sobre la tarjeta, «Editar este evento» debe abrir todos sus datos en una ventana como la de RF-H24. Con el modo de edición encendido, tocar un evento abre esa misma ventana en lugar de acercarse a él, y para acercarse se pellizca. Un evento que esa persona no puede corregir se abre como siempre.
- **RF-H29.** En la barra, en el resumen y al revisar debe contar como un cambio cada evento, era, categoría o guía que se agregó, se corrigió o se borró. De un evento se dice qué cambió de su título, fecha, texto de la fecha, categorías, resumen, texto, imagen, crédito y a qué evento pertenece.
- **RF-H30.** Al revisar, la vista debe ir al evento, la era o la guía de cada cambio. Una categoría no tiene un lugar en la gráfica, así que se lee en la lista, y su color y su nombre se ven en los eventos que la llevan.

**Administrar**

- **RF-H8.** El Product Owner debe ver cada propuesta sobre la misma línea, con lo que hay y lo que cambiaría.
- **RF-H9.** Debe poder agregar, corregir y borrar eventos directamente, también los que están dentro de otro.
- **RF-H10.** Borrar debe pedir confirmación y poder recuperarse, con el mismo identificador.
- **RF-H11.** Antes de borrar debe decirse qué se afecta: eventos que contiene, guías y pasos que lo usan, y enlaces desde otros eventos o desde el árbol.
- **RF-H12.** Debe poder agregar, corregir, ordenar y borrar eras, categorías y guías.
- **RF-H28.** Debe hacerlo en el modo de edición, desde «Administrar», en la barra de cambios, que reúne las eras, las categorías, las guías y la lista de pendientes. Una era o una guía también se abre con un clic en su título. Todo lo que cambie ahí, igual que borrar un evento o dar por revisado un texto, es parte de su borrador y vale al guardarlo como oficial.

**Revisar pendientes**

- **RF-H13.** El Product Owner debe poder ver en un solo lugar los textos pendientes, los datos dudosos, las traducciones que faltan, no están al día o no se han revisado, y las imágenes que fallan.
- **RF-H14.** Debe poder abrir cada pendiente en su evento y aprobarlo o corregirlo ahí.
- **RF-H15.** Las marcas de pendiente solo debe verlas el Product Owner. Las de dato dudoso forman parte del texto y las ve cualquiera.

## H.2 Reglas y casos límite

- Al borrar una era con eventos, debe elegirse antes a qué era pasan o ajustarse las fechas de las eras vecinas.
- Al borrar una categoría, sus eventos la pierden, pero no se borran.
- Si se cambia el año de un evento, pasa solo a la era que le corresponde.
- Un evento que contiene a otros no se borra sin decidir qué pasa con ellos.
- Al quitar del borrador un evento nuevo que ya tenía otros dentro, esos pasan a la línea principal. Al quitar una categoría nueva, la pierden los eventos que la llevaban.
- Si alguien crea una categoría con el nombre de una que ya existe, sin contar mayúsculas ni acentos, se usa la que existe.
- Al cambiar la fecha de un evento se quita su texto de fecha propio, salvo que también se escriba otro, porque hablaba de la fecha anterior.
- En un evento con presentación propia, el modo de edición avisa que sus gráficas se conservan y no se cambian ahí.

## H.3 Criterios de aceptación

- **(RF-H1 a RF-H3)** Un visitante propone un evento y lo ve en su lugar antes de enviarlo. No encuentra cómo agregar un video ni una gráfica.
- **(RF-H4, RF-H5)** Corrige uno con gráficas y estas se conservan. No encuentra opción de borrar.
- **(RF-H6, RF-H7)** Se propone un periodo con el inicio aproximado y el final exacto. Un periodo que termina antes de empezar se señala en el momento.
- **(RF-H16 a RF-H18)** Se corrige el resumen de un evento y se agrega otro dentro de él, sin salir de la gráfica. Los dos quedan marcados, y el Product Owner los ve marcados igual.
- **(RF-H19 a RF-H22)** Se enciende el modo de edición dentro de un evento y la vista no se mueve. Se cambian su título, su fecha, sus categorías y su imagen sin salir de él. `Esc` en cada uno deja lo que había. Un título borrado por completo vuelve a decir lo de antes.
- **(RF-H23, RF-H24)** Con el cursor sobre la línea aparece el «+» con su año. El evento que se crea ahí tiene ya esa fecha, y el que se crea en la línea de otro evento queda dentro de él. Si falta el resumen, lo dice y no se agrega.
- **(RF-H25, RF-H26)** En un evento corregido se deshacen solo sus cambios. Su tarjeta, su punto y su fecha dejan de estar marcados.
- **(RF-H27)** En un teléfono se corrigen todos los datos de un evento desde una ventana, que se abre al tocarlo con el modo de edición encendido y sin que la vista se mueva. Con el modo apagado, tocarlo se acerca a él.
- **(RF-H28)** El Product Owner cambia el nombre de una era, ordena las categorías y da por revisado un texto. Hasta que lo guarda como oficial, desde otro navegador no se ve.
- **(RF-H29, RF-H30)** Una propuesta que corrige un evento y agrega una categoría dice «2 cambios». Al abrirla, la vista va al evento, y la categoría se lee en la lista.
- **(RF-H8)** El Product Owner compara el antes y el después sin salir de la línea.
- **(RF-H9 a RF-H12)** Se borra un evento enlazado: se avisa, se confirma y después se recupera con su mismo enlace. Una categoría nueva aparece en los filtros.
- **(RF-H13 a RF-H15)** La lista de pendientes coincide con las cuentas de la sección 4.2 justo después del traslado, y baja al aprobar uno. Un visitante no ve las marcas de pendiente.
