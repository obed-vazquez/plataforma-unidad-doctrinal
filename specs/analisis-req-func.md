# Lo que comparte toda la plataforma: análisis

Este documento convierte [los requerimientos compartidos](requerimientos-prd-narrative.md) y [el issue de la plataforma](https://github.com/obed-vazquez/plataforma-unidad-doctrinal/issues/1) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código. La regla aplica a cualquier tema que se esté tratando, no solo a las etapas, y también a los LLM que apoyen en el proyecto.
- **No es un documento cerrado.** Lo que falte se busca primero en los repositorios anteriores: [Vault](https://github.com/obed-vazquez/unidad-doctrinal-vault), [Unidad Doctrinal](https://github.com/obed-vazquez/unidad-doctrinal) y [Scripture Timeline](https://github.com/obed-vazquez/scripture-timeline). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* o *(propuesta)* puede resolverse de otra manera si cumple lo mismo.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace la plataforma y `RNF` para la calidad con que lo hace.

## 1. Objetivo

Que todas las herramientas de Unidad Doctrinal se usen como un solo sitio, que cualquier persona pueda proponer mejoras desde la misma página, y que todo se pueda consultar aunque el servidor local esté apagado.

## 2. Alcance

**Incluye:** página de inicio, menú, direcciones, idioma y traducción, tema, música, nombre de la persona, base de datos, copia publicada, respaldos, propuestas y su revisión, documentos en Markdown, lo que viene del Vault y el cambio de los sitios actuales a la plataforma.

**No incluye** lo propio de cada funcionalidad, que está en su análisis:

- [Árbol de posturas y creencias](../arbol/specs/analisis-req-func.md)
- [Línea del tiempo de las Escrituras](../linea-del-tiempo/specs/analisis-req-func.md)
- [Documentos de Unidad Doctrinal](../unidad-doctrinal/specs/analisis-req-func.md)
- [Libros de la Biblia](../libros-de-la-biblia/specs/analisis-req-func.md)
- [Tabla de inspiración](../recursos/tabla-inspiracion/specs/analisis-req-func.md)
- La Biblia (Truth and Bible), en [su propio repositorio](https://github.com/obed-vazquez/truth-and-bible/tree/current-stable/docs/web-app)

**Queda fuera por ahora:** que el autor de una propuesta consulte su estado o la retire, y las mejoras que no hagan falta para igualar lo que hoy existe.

## 3. Términos

| Término | Significado |
|---|---|
| **Product Owner** | Dueño del proyecto. Es el único que aprueba contenido. |
| **Maintainer** | Quien mantiene funcionando la plataforma: actualizaciones, direcciones, servidor y respaldos. |
| **Visitante** | Cualquier persona que usa la plataforma, sin cuenta. |
| **Servidor local** | El servidor con la base de datos. Es inestable y puede estar apagado. |
| **Copia publicada** | El contenido oficial que se muestra siempre, esté o no disponible el servidor local. |
| **Contenido oficial** | Lo que el Product Owner ya aprobó. |
| **Propuesta** | Conjunto de cambios que envía un visitante para que se revisen. |
| **Publicada bajo revisión** | Propuesta que todos pueden ver, marcada como tal, sin ser oficial. |

## 4. Funciones actuales

Lista de lo compartido que existe hoy, para confirmar qué se queda.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Página de inicio del Vault, con «Recursos» y «Complementos» | **Cambia**: presenta Unidad Doctrinal y todas las funcionalidades | RF-A1 a RF-A5 |
| Menú para cambiar de sitio, en tres versiones distintas | **Cambia**: uno solo | RF-B1 a RF-B9 |
| Direcciones largas en tres dominios | **Cambia**: cortas, y las anteriores llevan a las nuevas | RF-C1 a RF-C10 |
| Idioma elegido por separado en cada sitio | **Cambia**: uno para toda la plataforma | RF-D1 a RF-D6 |
| Traducciones hechas con programas distintos | **Cambia**: una sola forma de traducir | RF-D7 a RF-D18 |
| Tema elegido por separado en cada sitio | **Cambia**: uno para toda la plataforma | RF-E1 a RF-E4 |
| Música del árbol y de la línea del tiempo | Se queda, con un control común | RF-E5 a RF-E8 |
| Nombre opcional en el cuestionario del árbol | **Cambia**: sirve para toda la plataforma | RF-F1 a RF-F5 |
| Contenido en archivos de cada repositorio | **Cambia**: base de datos y copia publicada | Parte G |
| Descargar la propuesta y hacerla llegar por otro medio | **Cambia**: se envía desde la página | Parte H |
| Revisar cambios moviendo archivos | **Cambia**: se revisan en la página | Parte I |
| Formularios de Google para resultados y avisos | Se queda | RF-H18 |
| Traer apologética en Markdown a mano, eligiendo pestañas | **Cambia**: se actualiza sola y recuerda las pestañas | Parte J |
| Abrir las notas en Obsidian | Se queda | RF-K2 |

---

# Parte A. Página de inicio y diseño común

## A.1 Requisitos

**Página de inicio**

- **RF-A1.** La página de inicio debe llevar a cada funcionalidad, con su nombre y una descripción corta.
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

**Diseño común**

- **RNF-A1.** Todas las funcionalidades deben sentirse como un mismo sitio: tipografía, botones, avisos, paneles, íconos y colores iguales para lo mismo.
- **RNF-A2.** Cada funcionalidad debe conservar su forma de verse y funcionar. Se unifica el diseño, no se cambia lo que hoy sirve.
- **RNF-A3.** Todo debe poder usarse en computadora y en teléfono, sin perder las versiones móviles actuales.
- **RNF-A4.** Debe funcionar en las versiones recientes de Chrome, Edge, Firefox y Safari.
- **RNF-A5.** Debe poder usarse con el teclado, y el texto debe tener contraste suficiente en los dos temas.

## A.2 Criterios de aceptación

- **(RF-A1 a RF-A5)** Desde la página de inicio se llega a cada funcionalidad. Una persona que no conoce el proyecto la lee y puede decir para qué sirve.
- **(RNF-A1 a RNF-A5)** El Product Owner recorre todas las funcionalidades en computadora y en teléfono y las reconoce como un mismo sitio.

---

# Parte B. Menú

## B.1 Requisitos

- **RF-B1.** Debe haber un solo menú, en el mismo lugar (arriba a la izquierda), con el mismo aspecto y comportamiento en todas las funcionalidades, incluidos los documentos y la Biblia.
- **RF-B2.** Debe tener un botón de inicio, que lleva a la página de inicio, y a su lado una flecha.
- **RF-B3.** La flecha debe desplegar, encima de la página y sin moverla, la lista de todas las funcionalidades en el orden de RF-A3.
- **RF-B4.** La funcionalidad en que está la persona debe aparecer marcada. Elegirla solo cierra la lista.
- **RF-B5.** La lista debe cerrarse con `Esc`, con un clic fuera o volviendo a pulsar la flecha.
- **RF-B6.** Debe recorrerse con `↑` y `↓` y elegirse con `Enter`.
- **RF-B7.** Con la lista abierta, los atajos de teclado de la página no deben funcionar. Al cerrarla vuelven a funcionar.
- **RF-B8.** En un teléfono, el botón de inicio debe mostrar solo su ícono.
- **RF-B9.** En los documentos, el botón de inicio debe ser «Subir», como dice [su análisis](../unidad-doctrinal/specs/analisis-req-func.md). La página de inicio se alcanza entonces desde la lista.

## B.2 Reglas y casos límite

- El clic que cierra la lista no activa lo que hay debajo.
- `Esc` cierra primero la lista, y no lo que esté abierto en la página.
- Las flechas pasan del último elemento al primero y al revés.

## B.3 Criterios de aceptación

- **(RF-B1 a RF-B4)** Se pasa del árbol a la línea del tiempo y de ahí a un documento sin volver al inicio. El menú no cambia de lugar ni de aspecto.
- **(RF-B5 a RF-B7)** En el árbol, con la lista abierta, `T` y `R` no hacen nada. Al cerrarla, sí.
- **(RF-B8, RF-B9)** En un teléfono solo se ve el ícono. En un documento, el botón dice «Subir» y la página de inicio está en la lista.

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
| Tabla de inspiración | `unidad.whiteweb.mx/inspiration` | `doctrinal.whiteweb.mx/recursos/diagramas/tabla-inspiracion/` |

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
- **RF-E3.** Debe haber un solo tema oscuro y uno solo claro. Los tonos los elige quien lo diseñe, no hace falta conservar los actuales.
- **RF-E4.** Al cargar una página no debe verse un destello del otro tema. Cambiarlo no recarga la página ni mueve a la persona.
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
- **RF-F2.** Debe pedirse de forma discreta, sin interrumpir, solo al empezar un cuestionario o al enviar una propuesta.
- **RF-F3.** Debe ser el mismo en toda la plataforma, recordarse en ese navegador y poder cambiarse o borrarse.
- **RF-F4.** Al pedirlo debe decirse en una línea para qué se usa: se guarda con el resultado o la propuesta, y se muestra si la propuesta se publica. Vale un apodo.
- **RF-F5.** Cambiar el nombre no debe cambiar el de las propuestas ya enviadas.

## F.2 Criterios de aceptación

- **(RF-F1 a RF-F4)** El nombre dado en el cuestionario aparece ya lleno al proponer un evento. Sin nombre también se puede enviar.
- **(RF-F5)** Una propuesta enviada conserva el nombre con que se envió.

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

## H.1 Requisitos

**Editar y enviar**

- **RF-H1.** Cualquier visitante debe poder proponer cambios al árbol y a la línea del tiempo, sin cuenta y sin descargar nada. Las demás funcionalidades no reciben propuestas.
- **RF-H2.** Debe ver sus cambios de inmediato en su propia vista, y conservarlos en su navegador hasta enviarlos o descartarlos.
- **RF-H3.** Antes de enviar debe ver un resumen de lo que cambia. Puede agregar un comentario para quien revisa. *(El comentario es una propuesta.)*
- **RF-H4.** Una propuesta puede reunir varios cambios relacionados de una misma funcionalidad, y se revisa completa.
- **RF-H5.** Debe guardarse con ella: los cambios, cómo estaba el contenido cuando se hicieron, el nombre si se dio, el idioma y la fecha.
- **RF-H6.** Las dos funcionalidades deben compartir una sola forma de enviar, limitar, guardar y revisar propuestas. La forma de **editar** es distinta en cada una, porque una son tarjetas unidas por líneas y la otra, fichas de eventos.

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

## I.1 Requisitos

**Entrar**

- **RF-I1.** El Product Owner debe entrar con su cuenta, y al hacerlo ver cuántas propuestas hay sin revisar en cada funcionalidad.
- **RF-I2.** La entrada no debe distraer a los visitantes.
- **RF-I3.** La cuenta debe hacerse de forma que después pueda unirse con las cuentas de usuario que empiezan en la Biblia.

**Ver**

- **RF-I4.** Cada propuesta debe mostrarse sobre el mismo árbol o la misma línea del tiempo, con lo que hay hoy y lo que cambiaría.
- **RF-I5.** Debe distinguirse lo agregado, lo cambiado y lo eliminado, y poder ir de un cambio al siguiente.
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

## I.2 Estados de una propuesta

| Estado | Quién la ve | Puede pasar a |
|---|---|---|
| Borrador o sin enviar | Su autor | En espera |
| En espera | Su autor y el Product Owner | Aprobada, rechazada, publicada bajo revisión |
| Publicada bajo revisión | Todos, con su marca | Aprobada, retirada |
| Aprobada | Todos, como contenido oficial | Deshecha, desde el historial |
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