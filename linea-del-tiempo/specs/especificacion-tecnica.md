# Línea del tiempo de las Escrituras: especificación técnica

Este documento dice cómo se construye lo que piden [el análisis de la línea del tiempo](analisis-req-func.md) y [el de las líneas internas](lineas-internas/analisis-req-func.md). Lo que comparten todas las herramientas está en [la especificación técnica compartida](../../specs/especificacion-tecnica.md) y aquí no se repite.

**No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Lo que falte se busca primero en los análisis y en [scripture-timeline](https://github.com/obed-vazquez/scripture-timeline), y si no se resuelve, se pregunta.

## 1. Qué se conserva, qué cambia y qué se agrega

Sigue siendo una aplicación de Angular propia, publicada en `/timeline/`. El motor de dibujo no cambia.

| Parte de `linea-del-tiempo/src/app/` | Qué hace | Qué le pasa |
|---|---|---|
| `engine/` | Cámara, medidas, escena y dibujo de la línea | Se conserva |
| `components/stage`, `nodes`, `chrome` | Lienzo, contenido de los eventos y controles | Se conservan |
| `services/navigation`, `reading-layout`, `filter`, `media`, `print` | Recorridos, lectura, filtros, videos e impresión | Se conservan |
| `services/lines` | Líneas internas y de qué eventos cuelgan | Se conserva |
| `services/editing` | Borrador y edición sobre la gráfica | Se conserva. Produce el formato común de cambios |
| `services/proposals` | Une la línea con las propuestas compartidas | Se conserva con el mismo contrato |
| `services/timeline-data` | Entrega los eventos ya traducidos | Cambia: lee de la copia publicada y del servidor |
| `services/url-state` | Enlaces | Se conserva. Traduce también los de la primera versión |
| `data/timeline.data.ts`, `timeline.en.ts` | Contenido y traducciones | Se reemplazan por la copia publicada, después del traslado |
| `data/timeline.custom.ts` | Gráficas, videos y pasos propios | Se conserva como código (sección 3) |
| `data/legacy-ids.ts` | Los 26 identificadores de la primera versión | Pasa a la tabla de identificadores anteriores, con los demás |

Se agregan `traslado/tiempo.mjs`, que llena la base de datos, y `servidor/…/esquemas/tiempo.json`, con los campos de cada tipo.

## 2. Datos

*Cumple: RF-B2, RF-B3, RF-B6 a RF-B8, RF-E1 a RF-E9, RF-D13, RF-D14, RF-I1 a RF-I9.*

| Tipo | Campos | Textos que se traducen |
|---|---|---|
| `evento` | `inicio`, `fin`, `vigente`, `categorias`, `imagen`, `en_principal`, `pendiente` | título, resumen, texto completo, texto de la fecha, crédito de la imagen |
| `era` | `inicio`, `fin`, `orden` | nombre, descripción, texto de la fecha |
| `categoria` | `color`, `orden` | nombre |
| `guia` | `categoria` o `eventos`, `orden` | nombre, tema |
| `linea` | `eventos`, `principales` (desde cuáles se abre) | nombre |
| `orden_de_lineas` | `evento`, `lineas` | |
| `recorrido` | `puntos` | |

- **Una fecha** es `{ año, aproximado }`, con años negativos antes de Cristo y sin año cero. `parse-year.util.ts` lee las formas de RF-E2 y escribe el texto en cada idioma.
- **La era de un evento no se guarda:** sale de su año de inicio.
- **Un evento es uno solo**, esté donde esté. `en_principal` dice si se ve en la línea principal. Las líneas internas lo nombran, no lo copian (RF-I5 a RF-I8).
- **Un evento principal que entra en una línea interna** queda relacionado con ella sin guardarlo aparte: se deduce de las dos listas. `principales` solo guarda los que la muestran sin ser uno de sus puntos (RF-I3, RF-I4).
- **Ningún evento queda inalcanzable:** el servidor exige que esté en la línea principal o en una interna que tenga desde dónde abrirse.
- **Una guía por categoría** guarda la categoría, no los eventos. Por eso incluye sola los nuevos.
- **Texto pendiente** es el campo `pendiente`. **Dato dudoso** es una marca dentro del texto, que la traducción conserva.
- **Imágenes.** Se guardan como hoy, con su dirección y su crédito, y se acepta solo `https`.

## 3. Presentaciones propias

*Cumple: RF-D3, RF-D5, RF-E13 a RF-E31.*

Las gráficas, los videos y los pasos propios siguen en `timeline.custom.ts`, unidos al identificador del evento. Son código: se revisan y se publican con el sitio, y ningún formulario los cambia. Por eso corregir los datos de un evento no los toca.

Una prueba comprueba al publicar que cada presentación tenga su evento. Si el evento se borró, la gráfica que lo menciona se muestra sin ese enlace.

Los textos de las gráficas tienen sus dos idiomas en el mismo archivo, y su versión en inglés es obligatoria para publicar.

Los videos se cargan al pedirlos. Uno solo suena a la vez, y avisa a la música para que se pause. Cuando termina, la música continúa solo si estaba sonando.

## 4. Dibujar y moverse

*Cumple: partes A, B y C, RF-D1 a RF-D15.*

Se conserva el motor actual:

- **La línea, las barras y las marcas** se dibujan en un lienzo (*canvas*). **Los textos, las imágenes y las gráficas** son HTML, para que se lean nítidos, se seleccionen y los lea un lector de pantalla.
- **La cámara** es una sola posición y un solo acercamiento. Todo lo que se ve sale de ahí, así que un enlace, una guía y el botón «siguiente» usan la misma función para volar.
- **Solo existe en la página lo que está cerca de la vista.** Así se mueve igual con 40 eventos que con 400.
- **Los carriles** se calculan al recibir los datos y no cambian al filtrar (RF-B5, RF-F9).
- **El botón de regresar** (RF-C29) usa `compartido/atras.js` (sección 3 de la compartida). `open`, en `timeline-page.component.ts`, junta los niveles de la ruta (`exits`, en `navigation.service.ts`) con las ventanas y los paneles abiertos. Al cambiar de evento, la dirección se sustituye con `atras.poner`, que conserva esos pasos.
- **Cuando llega contenido nuevo**, la cámara conserva el evento y el lugar dentro de él, no la posición en píxeles. Lo mismo al cambiar de idioma, girar el dispositivo o cambiar el tamaño de la ventana.

## 5. Líneas internas

*Cumple: partes I, J, K y M de su análisis.*

- **Dónde se dibuja.** Cada línea interna abierta es una escena con su propia escala, dentro del detalle del evento. Usa el mismo motor que la principal. Abrirla no cambia la línea principal.
- **Cuál se abre.** La que trae la persona; si llegó de otra forma, la primera de `orden_de_lineas` de ese evento. Las demás van en el listado.
- **«Volver a…»** usa una pila con los eventos de origen y la línea que estaba abierta. De A a B y de B a C, regresa a B y después a A.
- **Presentar.** El recorrido se arma como una lista: encabezado, lectura completa, pasos y una parada por cada evento de la línea interna abierta. Saltarla es avanzar hasta el siguiente evento principal de esa lista.
- **Filtrar.** Cada evento se filtra por sus categorías. Si no queda a la vista ningún evento desde el que se abre la línea, sus internos tampoco aparecen en la búsqueda sin su aviso ni en la impresión.
- **Enlace y QR.** Llevan el identificador del evento y, si hace falta, el de la línea interna. Sin él se abre la primera en la que esté.
- **Teléfono.** La línea interna se ve en vertical, con años y títulos, y el resumen al tocar.

## 6. Edición y propuestas

*Cumple: parte H y parte L de las líneas internas.*

| Acción | Cambios que produce |
|---|---|
| Cambiar texto, fecha, categorías o imagen | `evento` cambiado, con ese campo |
| «+» sobre la línea principal | `evento` nuevo, con `en_principal` |
| «+» sobre una línea interna | `evento` nuevo y `linea` que lo agrega |
| «Evento dentro de este», sin línea interna | `evento` nuevo y `linea` nueva, relacionada con el evento |
| Agregar uno que ya existe | `linea` que lo agrega |
| Sugerir si va en la línea principal | `en_principal_sugerido`, que se ve al revisar y nunca se publica |
| Administrar eras, categorías y guías | `era`, `categoria` o `guia`, solo el Product Owner. El visitante solo puede agregar una categoría con su evento |
| Borrar | `quitado`, solo el Product Owner |

- **Antes de borrar** se dice qué se afecta: líneas, guías, pasos, enlaces desde otros textos y vínculos desde el árbol. La página lo calcula para mostrarlo y el servidor lo comprueba al guardar.
- **Borrar una línea interna** obliga a elegir qué pasa con cada evento que solo está en ella: pasa a la línea principal, pasa a otra línea o se borra también. Todo va en la misma lista de cambios, y se aplica completo o no se aplica.
- **Quitar de la línea principal un evento desde el que se abre una línea** pide antes otro evento desde dónde abrirla.
- **Borrar una era** deja sus eventos en la más cercana. Borrar una categoría dice qué eventos la pierden y qué guías se quedan vacías.
- **«Deshacer mis cambios»** quita del borrador solo los de ese evento.
- **En un teléfono**, con el modo de edición encendido, tocar un evento que se puede corregir abre su ventana y la cámara no se mueve (RF-H27). Cuenta como teléfono una pantalla en vertical, o una táctil de poca altura.
- **La fecha** puede tocarse sobre la línea o escribirse, y puede llevar un texto distinto. Una que está al revés o en el futuro se señala en el momento.
- **El editor del texto** admite negritas, cursivas, listas, enlaces a una página o a otro evento por su nombre, datos por confirmar e imágenes de dos tamaños. Comprueba que la dirección de la imagen sí muestre una.
- **«Dar por revisado»** quita las marcas de pendiente de ese evento. En una traducción, la deja como de una persona.
- **Aprobar unos eventos y otros no** es corregir la propuesta quitando los que no, y aprobar lo que queda.
- **Un cambio dentro de una línea cerrada** se señala en los eventos desde los que se abre con una marca distinta, que no cuenta como cambio de ellos.
- **Pendientes.** La lista de «Administrar» junta textos pendientes, datos dudosos, traducciones que faltan, no están al día o no se han revisado, e imágenes que no cargan. Sale de la base de datos, no de una lista aparte, así que no puede quedar desactualizada.
- **Textos generados** (RF-E36 a RF-E38). Cuando solo se tienen el año, el nombre y una idea, quien implementa los prepara con las instrucciones del Product Owner y entran con `pendiente`. La plataforma no los genera sola. Mientras estén pendientes, solo el Product Owner ve la marca.

## 7. Buscar, imprimir y compartir

*Cumple: parte F y parte M.*

- **Buscador:** en la página, con los títulos en los dos idiomas, los años, las eras y las líneas internas, sin acentos ni mayúsculas.
- **Impresión:** una ventana con HTML hecho para papel. Los códigos QR se hacen en la página, sin servicio externo. Si uno falla, se imprime lo demás con su enlace escrito.
- **Direcciones:** cada evento tiene la suya, `/timeline/<evento>`, con su título e imagen al compartirla. Los filtros, el resaltado, la guía y la línea abierta van en los parámetros.
- **Códigos QR impresos:** los del sitio actual abren la página de `timeline.whiteweb.mx`, que lleva al evento y conserva todo. Los 26 de la primera versión se buscan en la tabla de identificadores anteriores.
- **Un evento que ya no existe** abre la línea completa con un aviso.

## 8. Traslado

*Cumple: RF-E32 a RF-E35, RF-M6.*

`traslado/tiempo.mjs` lee `timeline.data.ts` y `timeline.en.ts` con el compilador de TypeScript, no con expresiones de texto. Conserva cada identificador. Los que están dentro de otro pasan a una línea interna relacionada con él: los cinco de Constantino forman una sola, con sus textos, traducciones y marcas.

El reporte compara las cuentas de la sección 4.2 del análisis. Un dato que no se entiende detiene el traslado y dice de qué evento es.

## 9. Pruebas

La línea del tiempo no tiene pruebas automáticas, así que se escriben antes de cambiar de dónde salen los datos. Sirven para comprobar que después del cambio todo se comporta igual:

- todas las formas de fecha, en los dos idiomas;
- los carriles y que nada se encime, en varios acercamientos y tamaños;
- el recorrido completo con «siguiente», con filtros, guías y líneas internas, de ida y de vuelta;
- un evento en dos líneas internas y en la principal, corregido una sola vez;
- cada acción de edición, con los cambios que produce;
- todos los códigos QR conocidos;
- la fluidez con el triple de eventos, en computadora y en teléfono.

## 10. Dónde se cumple cada requisito

| Requisitos | Sección |
|---|---|
| RNF-A1 a RNF-A11 | 4 y 9. El aspecto actual se conserva |
| RF-B1 a RF-B18 | 2 y 4 |
| RF-C1 a RF-C29 | 4, y sección 3 de la compartida |
| RF-D1 a RF-D15 | 2, 3 y 4 |
| RF-E1 a RF-E12 | 2 |
| RF-E13 a RF-E31 | 3 |
| RF-E32 a RF-E35 | 8 |
| RF-E36 a RF-E38 | 6 |
| RF-F1 a RF-F25 | 7 |
| RF-G1 a RF-G4 | 2, 3, 4, y sección 10 de la compartida |
| RF-G5 a RF-G9 | 3, y sección 3 de la compartida |
| RF-H1 a RF-H30 | 6, y secciones 8 y 9 de la compartida |
| RF-I1 a RF-I9 | 2 |
| RF-J1 a RF-J11, RNF-J1 | 5 |
| RF-K1 a RF-K5 | 2 y 5 |
| RF-L1 a RF-L19 | 6 |
| RF-M1 a RF-M6 | 5, 7 y 8 |
