# Líneas internas: análisis

Este documento convierte [los requerimientos de las líneas internas](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno. Es un cambio sobre [el análisis de la línea del tiempo](../analisis-req-func.md): lo que no se menciona aquí sigue como está ahí, y donde los dos digan algo distinto vale este.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- Lo marcado como *(propuesta)* no lo pidió el Product Owner. Se puede cambiar o quitar.
- Las partes siguen las letras del análisis de la línea del tiempo, que termina en la H, para que ningún requisito se llame igual en los dos.

## 1. Objetivo

Que una historia con varios momentos se pueda recorrer completa desde cualquiera de sus eventos, sin llenar la línea principal de detalles.

## 2. Alcance

**Incluye:** la estructura de las líneas internas, cómo se ven, cómo se recorren, varias líneas en un mismo evento, el teléfono, los filtros, la búsqueda, la impresión, los enlaces, las propuestas, la administración y el traslado de la línea de Constantino.

**No incluye:**

- Eventos o historias nuevas, ni agregar a una línea interna eventos que hoy no están en ella. Eso lo hace el Product Owner después.
- Las gráficas de «puntos conectados», como «La familia Reina-Valera». Son dibujos hechos para un solo evento y siguen igual.

## 3. Términos

| Término | Significado |
|---|---|
| **Línea principal** | La línea del tiempo completa, con sus eras. |
| **Línea interna** | Línea del tiempo pequeña, con nombre, que reúne los eventos de una historia. Aparece en el detalle de los eventos relacionados con ella. |
| **Evento principal** | El que aparece en la línea principal. Puede estar además en una o varias líneas internas. |
| **Evento interno** | El que solo aparece en líneas internas. |
| **Evento relacionado** | Evento principal en cuyo detalle aparece una línea interna. |

**Los criterios de aceptación usan datos de prueba.** Son una copia en la que «Concilio de Nicea» también es parte de la línea interna de Constantino, porque hoy ningún evento está en las dos líneas y sin eso no se podría probar. En los datos reales Nicea se queda solo en la línea principal.

## 4. Qué cambia

| Hoy | Con este cambio | Requisitos |
|---|---|---|
| Un evento contiene a otros, y solo se ven desde él | Una línea interna se ve desde todos sus eventos relacionados | RF-I1 a RF-I4 |
| Un evento está en la línea principal o dentro de otro | Puede estar en la principal, en una o varias internas, o en ambas | RF-I5 a RF-I8 |
| El botón «Volver a…» regresa al evento de origen | Igual, y la línea interna sigue a la vista | RF-J4 a RF-J7 |
| Al presentar, cada evento de adentro tiene dos paradas | Una parada por evento, con su resumen, y se puede saltar la línea interna completa | RF-J8 a RF-J10 |
| Solo el Product Owner agrega eventos dentro de otro | Los visitantes también pueden proponerlos | Parte L |

---

# Parte I. La estructura

## I.1 Requisitos

- **RF-I1.** Una línea interna debe tener un nombre en los dos idiomas, un identificador que no cambie y uno o más eventos.
- **RF-I2.** Debe estar relacionada siempre con **al menos un evento principal**, y puede estarlo con varios. Ninguno es su dueño: aparece igual en todos.
- **RF-I3.** Todo evento principal que sea parte de una línea interna debe quedar relacionado con ella automáticamente.
- **RF-I4.** Un evento principal debe poder mostrar una línea interna sin ser uno de sus puntos, cuando la línea interna entera es su desarrollo. Es el caso de «Constantino es emperador» con la línea interna de su reinado. *(Propuesta.)*
- **RF-I5.** Un evento que está en la línea principal y en una interna debe ser uno solo, con el mismo contenido, identificador, enlace y código QR. Corregirlo en un lugar lo corrige en todos.
- **RF-I6.** Un evento debe poder estar en varias líneas internas.
- **RF-I7.** Un evento interno debe poder tener todo lo que tiene cualquier evento: resumen, texto completo, imagen, categorías, enlaces y presentación propia.
- **RF-I8.** Debe poder cambiarse si un evento está en la línea principal, sin que cambie su identificador ni dejen de funcionar sus enlaces.
- **RF-I9.** Una línea interna debe abarcar desde la fecha de su primer evento hasta la del último, con su propia escala. **Eso no cambia nada en la línea principal**: el punto o la barra de cada evento principal sigue midiendo lo que duró ese evento, aunque su línea interna tenga eventos de antes o de después.

## I.2 Reglas y casos límite

- Un evento no se repite dentro de la misma línea interna.
- Dos eventos de la misma fecha se ven los dos.
- Los eventos de una línea interna siguen el orden de sus fechas.
- Si una línea interna tiene un solo evento, se muestra igual.
- No hay líneas internas dentro de los eventos internos. Si un evento interno es parte de otra historia, se agrega a esa otra línea interna (RF-I6). *(Propuesta: hoy un evento puede contener a otros sin límite de niveles, pero ninguno pasa del primero.)*

## I.3 Criterios de aceptación

- **(RF-I1, RF-I2)** No se puede guardar una línea interna sin un evento principal relacionado.
- **(RF-I3, RF-I4)** La línea interna de Constantino aparece en «Constantino es emperador» y en «Concilio de Nicea». En la línea interna se ve Nicea como punto, y el emperador no.
- **(RF-I5)** Se corrige el resumen de Nicea desde la línea principal y cambia también en la interna. Su QR es el mismo.
- **(RF-I6, RF-I7)** Un evento interno con imagen y texto completo, que está en dos líneas internas, se ve completo en las dos.
- **(RF-I8)** Un evento interno pasa a la línea principal, y el enlace que ya se había compartido lo abre.
- **(RF-I9)** Se agrega un evento del año 340 a la línea interna de Constantino. Se ve completo en la línea interna, y en la línea principal la barra de «Constantino es emperador» sigue yendo de 306 a 337.

---

# Parte J. Verla y recorrerla

## J.1 Requisitos

**Cómo se ve**

- **RF-J1.** La línea interna debe aparecer en el detalle de cada evento relacionado, con su nombre y sus eventos en su lugar según la fecha. De lejos no debe verse, igual que el resto del detalle.
- **RF-J2.** Cada evento debe verse en pequeño, con su año y su título, y con su resumen al acercarse.
- **RF-J3.** Debe distinguirse el evento en el que está la persona, y cuáles están también en la línea principal, porque el clic en ellos lleva a otro lugar. Debe distinguirse también sin depender solo del color.

**Moverse**

- **RF-J4.** Si la persona está en un evento A y hace clic en un evento B de la línea interna que también está en la principal, la vista debe volar hasta B en la línea principal. En el detalle de B debe seguir apareciendo la misma línea interna, ahora con B marcado.
- **RF-J5.** En B debe aparecer el botón para regresar a A. Si desde B se pasa a C, el botón regresa a B, y después a A.
- **RF-J6.** Un clic en un evento interno, o acercarse a él, debe abrirlo ahí mismo, dentro de la línea interna, y mostrar todo su detalle. Al alejarse se vuelve a la línea interna.
- **RF-J7.** Acercarse a un evento principal dentro de la línea interna debe mostrar su resumen, y su detalle completo se abre en su lugar de la línea principal, con un clic. *(Propuesta: así su texto y sus gráficas están en un solo lugar.)*

**Presentar**

- **RF-J8.** «Siguiente» debe pasar por el encabezado del evento, su lectura completa y sus pasos, y después recorrer la línea interna sin salir de ese evento: una parada por cada uno de sus eventos, en pequeño y con su resumen.
- **RF-J9.** Al terminar la línea interna, «siguiente» debe pasar al siguiente evento de la línea principal. «Anterior» hace lo mismo en sentido contrario. La línea interna se recorre cada vez que se llega a uno de sus eventos relacionados, sin llevar cuenta de si ya se había recorrido.
- **RF-J10.** Debe poder saltarse la línea interna y pasar directo al siguiente evento de la línea principal, con un botón visible mientras se recorre y con `Ctrl`+`→`. Con `Ctrl`+`←` se salta hacia atrás. *(Propuesta: en Mac, `Option` en lugar de `Ctrl`, porque ahí el sistema usa `Ctrl` y las flechas para cambiar de escritorio.)*

**Teléfono**

- **RF-J11.** En teléfono debe poder verse la línea interna y pasar de un evento a otro. Si el espacio no alcanza, puede simplificarse: por ejemplo, solo años y títulos.
- **RNF-J1.** En computadora, la línea interna debe verse bien también en los eventos que ya tienen imagen, texto largo y gráficas, sin tapar ni apretar nada.

## J.2 Reglas y casos límite

- Si la persona se desvía mientras se recorre una línea interna, «siguiente» continúa donde se había quedado (RF-D7).
- Dentro de una guía, la línea interna de cada punto se recorre igual que en la presentación general.
- Seguir un enlace dentro del texto de un evento interno funciona como cualquier otro enlace entre eventos.
- Con muchos eventos seguidos en fechas cercanas, los nombres no se enciman: se ven al acercarse.

## J.3 Criterios de aceptación

- **(RF-J1 a RF-J3)** En Constantino se ven los seis eventos con su año y su título. Nicea se distingue de los otros cinco, también en gris.
- **(RF-J4, RF-J5)** Desde Constantino, un clic en Nicea vuela a Nicea en la línea principal. Ahí está la línea interna con Nicea marcado, y el botón regresa a Constantino.
- **(RF-J6, RF-J7)** Al acercarse a «El sueño de Constantino» aparece su texto completo sin salir de la línea interna. Al acercarse a Nicea aparece su resumen.
- **(RF-J8 a RF-J10)** Desde Constantino, «siguiente» muestra su texto, recorre los seis eventos de la línea interna y sigue con la línea principal. Al llegar a Nicea la recorre otra vez, y el botón o `Ctrl`+`→` la saltan. «Anterior» regresa por las mismas paradas.
- **(RF-J11)** En un teléfono se llega de Constantino a Nicea por la línea interna y se regresa.
- **(RNF-J1)** Se revisa la línea interna en un evento con imagen, texto largo y una gráfica, y nada se encima.

---

# Parte K. Varias líneas internas en un evento

## K.1 Requisitos

- **RF-K1.** Un evento con varias líneas internas debe mostrar una abierta, con sus eventos, y un listado con los nombres de las otras a las que pertenece.
- **RF-K2.** Si la persona llegó por una línea interna en específico, esa debe ser la abierta. Si llegó de otra forma, se abre la que está marcada por defecto en ese evento.
- **RF-K3.** Al elegir otra del listado, esa debe abrirse en el mismo lugar, sin salir del evento, y la anterior pasa al listado.
- **RF-K4.** El listado no debe aparecer si el evento tiene una sola línea interna.
- **RF-K5.** El Product Owner debe poder elegir el orden de las líneas internas de cada evento. La primera es la que se abre por defecto.

## K.2 Reglas y casos límite

- Un evento interno que es parte de varias líneas internas muestra el mismo listado al abrirlo. Al elegir otra, la vista va a ella en el primero de sus eventos relacionados. *(Propuesta.)*
- Al presentar, «siguiente» recorre solo la línea interna que está abierta. *(Propuesta.)*

## K.3 Criterios de aceptación

- **(RF-K1, RF-K2)** Con datos de prueba, un evento con tres líneas internas abre la primera y lista las otras dos. Al llegar a él desde la segunda, abre la segunda.
- **(RF-K3, RF-K4)** Se elige otra del listado y cambia sin mover a la persona del evento. En Nicea, que tiene una sola, no hay listado.
- **(RF-K5)** Se cambia el orden, y al entrar al evento se abre la que quedó primero.

---

# Parte L. Proponer, administrar y revisar

El envío, la revisión y la publicación siguen lo que ya dicen [la parte H de la línea del tiempo](../analisis-req-func.md) y [el análisis compartido](../../../specs/analisis-req-func.md). También el modo de edición y su relación con el de revisión, que están en la parte L del análisis compartido. Los números RF-L de este documento son los suyos, no los de aquel.

## L.1 Requisitos

**Proponer**

- **RF-L1.** Un visitante debe poder proponer un evento para una línea interna que ya existe.
- **RF-L2.** Debe poder proponer una línea interna nueva con varios eventos, en un solo envío. Debe elegir al menos un evento principal con el que se relaciona: uno que ya existe o uno nuevo del mismo envío.
- **RF-L3.** Debe poder proponer que un evento que ya existe se agregue a una línea interna.
- **RF-L4.** Debe poder sugerir si cada evento aparece también en la línea principal. La decisión es del Product Owner.
- **RF-L5.** Antes de enviar debe ver la línea interna tal como quedaría, en todos sus eventos relacionados.
- **RF-L6.** Las líneas internas son parte del formato estándar, así que no necesitan trabajo de quien implementa para verse terminadas.

**Administrar y revisar**

- **RF-L7.** El Product Owner debe poder crear, corregir y borrar líneas internas, agregarles y quitarles eventos, y elegir en qué eventos aparecen.
- **RF-L8.** Debe poder elegir, para cada evento, si está en la línea principal.
- **RF-L9.** Al revisar una propuesta debe ver la línea interna completa, con lo que ya había y lo que cambiaría, y poder aprobar unos eventos y otros no. Para eso la corrige, quitando los que no, y aprueba lo que queda.
- **RF-L10.** Borrar una línea interna debe pedir confirmación, decir en qué eventos aparece y qué eventos internos se quedarían sin ninguna línea, y poder recuperarse.
- **RF-L11.** Los textos, traducciones y datos dudosos de los eventos internos y los nombres de las líneas internas deben aparecer en la lista de pendientes.

**En el modo de edición y en el de revisión**

- **RF-L12.** Un evento interno debe agregarse con el «+» sobre la línea interna, o con «Evento dentro de este» en el evento principal desde el que se abre. Queda en esa línea interna sin preguntar a cuál pertenece.
- **RF-L13.** Agregar un evento que ya existe debe hacerse desde el mismo lugar, buscándolo por su título. No se copia: es el mismo evento en otra línea.
- **RF-L14.** El nombre de una línea interna debe cambiarse en su lugar, sobre su título. Los eventos principales con los que se relaciona se eligen en una ventana pequeña junto a él.
- **RF-L15.** Si el evento desde el que se agrega uno todavía no tiene línea interna, debe crearse una, relacionada con él, y pedirse su nombre.
- **RF-L16.** En la barra, en el resumen y al revisar debe contar como un cambio cada evento y cada línea interna que se agregó, se corrigió o se quitó. De una línea interna se dice qué cambió de su nombre, sus eventos y los eventos principales con los que se relaciona.
- **RF-L17.** Si algo cambia dentro de una línea interna cerrada, debe notarse en los eventos principales desde los que se abre, sin marcarlos como si ellos hubieran cambiado.
- **RF-L18.** Al revisar, «Ver» debe abrir la línea interna del cambio y llevar la vista hasta él. Si aparece en varios eventos principales, abre el primero en el tiempo y dice en cuáles más.
- **RF-L19.** Lo que el visitante sugiere para la línea principal (RF-L4) debe verse al revisar como sugerencia. El Product Owner la acepta o la cambia al corregir la propuesta.

## L.2 Reglas y casos límite

- Un evento que está en varias líneas se edita una sola vez: el cambio cuenta como uno y se ve marcado en todas.
- Al quitar del borrador una línea interna nueva, se quitan también los eventos nuevos que solo estaban en ella. Los que ya existían se quedan como estaban.
- Quitar de la línea principal, o borrar, el último evento relacionado con una línea interna no se permite hasta elegir otro o borrar la línea interna.
- Al borrar una línea interna, sus eventos principales no se borran. Por cada evento interno que se queda sin ninguna se elige si pasa a la principal, a otra interna o se borra.
- Quitar un evento de una línea interna no lo borra de las otras ni de la principal.
- Si se rechaza el único evento principal de una línea interna propuesta, la línea interna no se aprueba hasta relacionarla con otro.

## L.3 Criterios de aceptación

- **(RF-L1 a RF-L5)** Un visitante propone una línea interna con tres eventos, relacionada con uno que ya existe, sugiere uno para la línea principal y la ve en su lugar antes de enviarla. Sin evento relacionado no puede enviarla.
- **(RF-L6)** Esa línea interna se ve terminada solo con sus datos.
- **(RF-L7 a RF-L9)** El Product Owner aprueba dos de los tres eventos, pone uno en la principal, y los visitantes ven eso.
- **(RF-L10)** Se borra una línea interna, se decide qué pasa con sus eventos internos y después se recupera completa.
- **(RF-L11)** Un evento interno con texto pendiente aparece en la lista, y se abre desde ahí en su lugar.
- **(RF-L12 a RF-L15)** Sin salir de la gráfica se agrega un evento nuevo a una línea interna, se agrega otro que ya existía y se cambia el nombre de la línea. Desde un evento sin línea interna se crea la primera.
- **(RF-L16 a RF-L19)** El resumen dice «3 cambios». Con la línea interna cerrada se nota que tiene cambios. Al revisar, «Ver» la abre en el lugar del cambio, y se distingue la sugerencia para la línea principal.

---

# Parte M. Buscar, filtrar, imprimir, compartir y traslado

## M.1 Requisitos

- **RF-M1.** Buscar un evento interno debe llevar hasta él, dentro de su línea interna. Una línea interna también debe poder encontrarse por su nombre.
- **RF-M2.** Cada evento debe mostrarse u ocultarse según **sus propias** categorías, tanto en la línea principal como en la interna. Ocultar un evento no oculta a los demás de su línea interna.
- **RF-M3.** Si el filtro oculta todos los eventos relacionados con una línea interna, tampoco se ven sus eventos internos, porque no queda desde dónde entrar.
- **RF-M4.** En la impresión, cada evento debe salir una sola vez, con los nombres de sus líneas internas. Los eventos internos salen en su orden por fecha, si en pantalla se puede llegar a ellos.
- **RF-M5.** El enlace y el código QR de un evento interno deben abrirlo dentro de su línea interna. El enlace de la vista debe guardar además qué línea interna estaba abierta.
- **RF-M6.** Los cinco eventos de Constantino deben pasar a una línea interna con sus identificadores, textos, traducciones y marcas de pendiente, y sus QR deben seguir funcionando.

## M.2 Reglas y casos límite

- Un evento interno que está en varias líneas internas se abre, desde un enlace o una búsqueda, en la primera. La primera es la que tenga el evento relacionado más antiguo. *(Propuesta.)*
- Un evento oculto por el filtro deja libre su lugar en la línea interna, y los demás no se mueven.

## M.3 Criterios de aceptación

- **(RF-M1)** Buscar «Puente Milvio» lleva a «El sueño de Constantino», dentro de la línea interna.
- **(RF-M2, RF-M3)** «Constantino es emperador» solo tiene la categoría Iglesia Católica Romana, y Nicea tiene además Historia landmarquista. Al dejar activa solo esta última, Constantino se oculta y Nicea se sigue viendo, con su línea interna.
- **(RF-M4)** Nicea sale una sola vez en la impresión, con el nombre de la línea interna.
- **(RF-M5, RF-M6)** Un QR ya impreso de «Fundación de Constantinopla» la abre dentro de la línea interna.
- **(RF-M6)** Con los datos reales, la línea interna de Constantino tiene sus cinco eventos de hoy, y el total de eventos de la plataforma no cambió.
