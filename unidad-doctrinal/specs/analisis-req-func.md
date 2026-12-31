# Documentos de Unidad Doctrinal: análisis

Este documento convierte [los requerimientos de los documentos](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- **No es un documento cerrado.** Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal), sobre todo en `scripts/`. Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* puede resolverse de otra manera si cumple lo mismo.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace esta funcionalidad y `RNF` para la calidad con que lo hace.

## 1. Objetivo

Que cualquier persona pueda encontrar, leer y recorrer en la plataforma los documentos de Unidad Doctrinal que se escriben en Google Docs, sin tener que conocer la carpeta de Drive.

## 2. Alcance

**Incluye:** traer los documentos en HTML, decidir cuáles se publican, organizarlos, leerlos, pasar de uno a otro, buscarlos, y que se encuentren en los buscadores de internet.

**No incluye:**

- Editar los documentos o proponer cambios desde el sitio. Solo se editan en Google Docs.
- La copia en Markdown de apologética, que está en [el análisis compartido](../../specs/analisis-req-func.md), y los diagramas de argumentos, que están en [el análisis del árbol](../../arbol/specs/analisis-req-func.md).
- Lo que comparten todas las funcionalidades: copia publicada, menú, direcciones, traducción, idioma y tema. También está en el análisis compartido.

Los documentos no forman parte del traslado a la base de datos.

## 3. Términos

| Término | Significado |
|---|---|
| **Original** | El documento en Google Docs. |
| **Copia** | Lo que muestra la plataforma. |
| **Actualización** | Revisar Google Docs y traer lo que cambió. |
| **Sección** | Carpeta de documentos sobre un mismo ámbito. |
| **Índice** | Documento que lista y enlaza los de una carpeta. |
| **Índice principal** | «La Unidad Doctrinal», la entrada a todos los documentos. |
| **Plantilla** | Documento sin llenar que sirve de base para escribir otros. |

## 4. Funciones y contenido actuales

### 4.1 Funciones

Lista de lo que hace hoy el sitio, para confirmar qué se queda. **Se queda** significa que funciona igual que hoy.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Traer los documentos a mano: vaciar una carpeta de Drive, ejecutar un programa, descargar y subir | **Cambia**: se actualizan solos | RF-A3 a RF-A10 |
| Excluir documentos, o publicarlos fuera de los buscadores | Se queda, con la misma lista | RF-A11 a RF-A14 |
| Aviso de documentos sin título claro o sin preguntas | Se queda, y se agregan los enlaces rotos | RF-A15 |
| Revisión que impide publicar documentos mal convertidos | Se queda | RF-A9 |
| Índice principal e índice por carpeta | Se queda | RF-B1 a RF-B3 |
| Botón «Subir» | Se queda | RF-B4 a RF-B6 |
| Enlace a la página y «↗ Docs» al original, en los índices | Se queda, y aplica en todos los documentos | RF-B7, RF-B8 |
| Enlace de cada documento a su original | Se queda | RF-B10 |
| Tema oscuro con los colores ajustados | Se queda, y se agrega el claro | RF-B12 a RF-B14 |
| Todo el ancho del navegador | Se queda | RF-B11 |
| Preguntas que responde cada documento | Se queda | RF-C4 a RF-C11 |
| Título, descripción y lista de páginas para los buscadores | Se queda | RF-C1 a RF-C3 |
| Medición de visitas | Se queda | RF-C12 |
| Español e inglés | **Nuevo**: hoy cada documento está solo en su idioma | RF-B16 a RF-B18 |
| Buscar documentos | **Nuevo** | RF-B19, RF-B20 |
| Dirección `unidad.whiteweb.mx` | **Cambia** a `doctrinal.whiteweb.mx` | RF-B21 a RF-B24 |

### 4.2 Contenido

Es lo que debe existir después del cambio. Si el contenido cambia antes, se vuelve a contar.

| Qué | Cuánto |
|---|---|
| Documentos publicados | 118 |
| De ellos, fuera de los buscadores | 5 |
| No publicados | 3: una obra de un tercero, un PDF convertido y un proceso interno |
| Con preguntas | 65, con 266 preguntas en total |
| Sin preguntas a propósito | 53: índices, procesos, plantillas, documentos muy cortos y posibles duplicados |
| Secciones | Hermenéutica, Doctrinas, Compilados de Información para Estudios, Apologética, Evangelio y Primeros Pasos, Procesos y Recursos |

---

# Parte A. Traer y publicar

## A.1 Requisitos

**La copia**

- **RF-A1.** La copia debe conservar todo el contenido del original: títulos, listas en varios niveles, tablas, imágenes, enlaces, notas, negritas y colores.
- **RF-A2.** El original siempre manda. La plataforma nunca lo modifica, y la copia no se corrige a mano, porque la siguiente actualización borraría la corrección.

**Actualización**

- **RF-A3.** La plataforma debe revisar Google Docs periódicamente y traer los cambios por su cuenta, si es posible sin demasiados problemas.
- **RF-A4.** El maintainer debe poder pedir una actualización en el momento, sin manejar archivos.
- **RF-A5.** Los cambios a un documento ya publicado deben publicarse solos, aunque el documento esté a medio editar.
- **RF-A6.** Un documento nuevo debe esperar a que el maintainer decida si se publica.
- **RF-A7.** Un documento que ya no está en Google Docs debe seguir publicado hasta que el maintainer decida si se quita.
- **RF-A8.** Un documento que cambió de nombre o de carpeta debe reconocerse como el mismo, y no como uno borrado y otro nuevo.
- **RF-A9.** Si un documento falla al traerse o llega vacío o mal convertido, los demás se actualizan, ese conserva la copia que tenía y el maintainer ve el motivo.
- **RF-A10.** Después de cada actualización, el maintainer debe poder ver qué documentos son nuevos, cuáles cambiaron, cuáles se movieron, cuáles ya no están y cuáles fallaron.

**Qué se publica**

- **RF-A11.** De cada documento o carpeta debe poder decidirse una de estas opciones:

| Opción | Efecto | Ejemplo actual |
|---|---|---|
| Publicado | Se ve y aparece en los buscadores | La mayoría |
| Publicado, fuera de los buscadores | Se ve, pero no se ofrece a los buscadores | Plantillas y documentos sin título |
| No publicado | No llega al sitio | Obras de terceros y procesos internos |

- **RF-A12.** La decisión de un documento debe prevalecer sobre la de su carpeta, y conservarse aunque cambie de nombre o de lugar.
- **RF-A13.** Los documentos que hoy están excluidos o fuera de los buscadores deben seguir igual.
- **RF-A14.** *(Propuesta)* Las pestañas de un documento que el maintainer decidió ocultar en la copia de Markdown tampoco deben mostrarse aquí. Así una pestaña de trabajo no se publica por un lado y se oculta por el otro.
- **RF-A15.** La actualización debe avisar qué documentos necesitan atención y qué hacer con cada uno: sin título claro, sin descripción, sin preguntas, con enlaces rotos, vacíos o posibles duplicados.
- **RF-A16.** Los documentos deben poder leerse aunque el servidor local esté apagado.

## A.2 Reglas y casos límite

- Un documento no publicado no aparece en índices, buscador, lista para buscadores ni en los datos de la copia publicada.
- Si Google Docs no responde, no cambia nada y se vuelve a intentar en la siguiente revisión.
- Dos actualizaciones no se hacen a la vez: si se pide una mientras otra está en curso, se espera a que termine.

## A.3 Criterios de aceptación

- **(RF-A1)** El Product Owner compara con su original un documento con listas anidadas, uno con tablas y uno con imágenes, y no falta nada.
- **(RF-A2 a RF-A5)** Se cambia un documento publicado y el cambio aparece solo. También al pedir la actualización. El original queda intacto.
- **(RF-A6 a RF-A10)** Con un documento nuevo, uno movido, uno borrado y uno que falla, el resumen los distingue. El nuevo no se ve hasta aprobarlo, el movido conserva su dirección, y el borrado y el que falló siguen publicados.
- **(RF-A11 a RF-A13)** Las cuentas de la sección 4.2 coinciden. Una carpeta marcada como no publicada permite publicar uno solo de sus documentos.
- **(RF-A14)** Una pestaña oculta en Markdown no aparece en la página del documento.
- **(RF-A15)** Un documento sin título claro aparece en el aviso con lo que hay que hacer.
- **(RF-A16)** Con el servidor local apagado, los documentos se abren.

---

# Parte B. Leer y recorrer

## B.1 Requisitos

**Navegación**

- **RF-B1.** La entrada debe ser el índice principal, «La Unidad Doctrinal», desde el que se llega a todas las secciones.
- **RF-B2.** Cada carpeta debe tener su índice.
- **RF-B3.** A todo documento publicado debe poder llegarse navegando, aunque su índice de Google Docs no lo mencione.
- **RF-B4.** Desde cualquier documento debe poder **subirse** al que lo contiene: el índice de su carpeta y, si no hay, el de la carpeta superior, hasta el principal.
- **RF-B5.** El botón para subir debe decir a dónde lleva.
- **RF-B6.** En el índice principal no hay a dónde subir, así que ese botón no debe aparecer. A la página de inicio se llega siempre con el logo del menú.

**Enlaces**

- **RF-B7.** Un enlace a un Google Doc que también está publicado debe abrir su página en la plataforma, con otro enlace discreto al lado para ver el original.
- **RF-B8.** Un enlace a un Google Doc que no está publicado debe llevar al original.
- **RF-B9.** Los enlaces a otra parte del mismo documento deben funcionar. Si en el original ya no llevan a ningún lado, se muestran como texto y el documento aparece entre los que necesitan atención (RF-A15).
- **RF-B10.** Cada documento debe tener un enlace a su propio original.

**Aspecto**

- **RF-B11.** Los documentos deben ocupar todo el ancho del navegador, también en monitores grandes.
- **RF-B12.** Deben usar el tema de la plataforma: oscuro por defecto, con opción de cambiar a claro.
- **RF-B13.** En el tema oscuro, los colores del original deben ajustarse para que todo se lea bien sin dejar de distinguirse:
  - el texto negro o gris pasa a claro, y lo más tenue sigue siendo más tenue;
  - los enlaces, títulos y textos de color conservan su color, con el contraste suficiente;
  - los fondos claros de celdas y resaltados se oscurecen con su mismo tono;
  - los bordes de las tablas quedan tenues.
- **RF-B14.** En el tema claro deben verse los colores del original, con el mismo cuidado por la lectura.
- **RF-B15.** Deben leerse cómodamente en un teléfono. Una tabla ancha no debe hacer que toda la página se desplace a los lados.
- **RNF-B1.** Fuera de los tonos, los documentos deben verse igual que en el sitio actual, incluidos los detalles que no estén escritos aquí. Quien implementa lo revisa antes de empezar.

**Idioma**

- **RF-B16.** Cada documento debe poder leerse en español y en inglés, con su título, descripción y preguntas. Se traduce como dice el análisis compartido, en los dos sentidos.
- **RF-B17.** Al cambiar un documento solo deben volver a traducirse los fragmentos que cambiaron.
- **RF-B18.** La traducción debe conservar el formato, los enlaces y las citas bíblicas en su lugar.

**Buscar**

- **RF-B19.** Debe poder buscarse un documento por su título y por las preguntas que responde, en cualquiera de los dos idiomas y sin distinguir acentos ni mayúsculas.
- **RF-B20.** El resultado debe decir en qué sección está y, si coincidió por una pregunta, cuál.
- **RF-B25.** La misma búsqueda debe encontrar las palabras dentro del documento que se está leyendo. Primero muestra dónde aparecen, con el texto que las rodea y cuántas veces, y después los otros documentos. Al elegir un lugar, la página va a él y lo deja resaltado.
- **RF-B26.** Ctrl+F (⌘F en Mac) debe abrir la búsqueda, en lugar de la del navegador.

**Direcciones**

- **RF-B21.** Cada documento debe tener una dirección propia y corta dentro de `doctrinal.whiteweb.mx`.
- **RF-B22.** Esa dirección debe seguir funcionando aunque el documento cambie de nombre o de carpeta.
- **RF-B23.** Cada dirección del sitio actual debe llevar a su documento en la nueva.
- **RF-B24.** Antes del cambio, el maintainer debe tener la lista de direcciones anteriores y nuevas, y lo que hay que ajustar para no perder lugar en los buscadores.

## B.2 Reglas y casos límite

- «Subir» sigue las carpetas, no la última página visitada.
- Dos documentos con el mismo título tienen direcciones distintas.
- Una dirección de un documento que se dejó de publicar lleva al índice de su sección y lo dice.
- `unidad.whiteweb.mx` pasa a ser la página de inicio, así que su raíz ya no abre los documentos. Las direcciones de cada documento sí deben llevar al suyo.

## B.3 Criterios de aceptación

- **(RF-B1 a RF-B6)** Desde el índice principal se llega a los 118 documentos, y desde el más profundo se sube paso a paso hasta el índice principal.
- **(RF-B7 a RF-B10)** En un índice, el texto abre la página y el enlace de al lado, el original. Uno no publicado abre el original.
- **(RF-B11 a RF-B15, RNF-B1)** Una muestra de documentos con tablas, colores y resaltados se compara con el sitio actual, en los dos temas, en un monitor grande y en un teléfono.
- **(RF-B16 a RF-B18)** Un documento escrito en inglés se lee en español, y al revés. Al cambiar un párrafo, los demás conservan su traducción.
- **(RF-B19, RF-B20)** Buscar «¿el bautismo salva?» encuentra el documento que lo responde y muestra la pregunta.
- **(RF-B25, RF-B26)** Dentro de un documento, Ctrl+F abre la búsqueda. Al escribir «salvacion» aparecen los lugares donde dice «salvación», y al elegir uno la página llega a él.
- **(RF-B21 a RF-B24)** Al renombrar un documento, su dirección anterior funciona. Se prueban todas las direcciones del sitio actual y ninguna falla.

---

# Parte C. Que la gente los encuentre

Los documentos se titulan con términos doctrinales, como «La Salvación Bautismal», pero la gente busca «¿el bautismo salva?». Esta parte acerca esas dos cosas, para los buscadores y para los asistentes de inteligencia artificial.

## C.1 Requisitos

- **RF-C1.** Cada documento debe tener un título y una descripción claros, tomados de su contenido.
- **RF-C2.** Si el título solo puede salir del nombre del archivo, el maintainer debe revisarlo.
- **RF-C3.** Los buscadores deben poder conocer todos los documentos publicados: dirección, título, descripción, preguntas e idiomas.
- **RF-C4.** Cada documento debe mostrar al inicio las **«Preguntas que responde este documento»**.
- **RF-C5.** Las preguntas deben salir de leer el documento completo, y el documento debe responderlas de verdad.
- **RF-C6.** Deben ser tantas como preguntas distintas responda, sin una cantidad fija, y la más buscada va primero.
- **RF-C7.** Deben estar escritas como las teclearía una persona, ser neutrales y no dar a entender que el tema está cerrado, porque toda conclusión es provisional.
- **RF-C8.** Si el documento analiza un versículo, debe incluirse la pregunta sobre él, como «¿Qué significa Gálatas 5:4…?».
- **RF-C9.** La misma pregunta no debe repetirse en dos documentos. Si pasa, se avisa al maintainer, porque quizá están duplicados.
- **RF-C10.** Puede escribirlas una inteligencia artificial, pero una persona debe revisarlas antes de publicarse. Una actualización nunca publica preguntas que nadie leyó ni pierde las revisadas. Si el documento cambió, avisa para volver a revisarlas.
- **RF-C11.** Los índices, las plantillas, los procesos internos y los documentos muy cortos no deben llevar preguntas ni aparecer como pendientes.
- **RF-C12.** Debe conservarse la medición de visitas, con su historial.
- **RF-C13.** Las preguntas, títulos y descripciones actuales deben pasar a la plataforma sin perderse.

## C.2 Reglas y casos límite

- Un documento nuevo sin preguntas se publica sin ellas y aparece como pendiente.
- Los documentos en los dos idiomas se ofrecen a los buscadores como versiones del mismo, no como duplicados.
- Las visitas de quien está probando el sitio antes de publicarlo no se cuentan.

## C.3 Criterios de aceptación

- **(RF-C1 a RF-C3)** Todos los publicados tienen título y descripción, y los que se ofrecen a los buscadores están en su lista. Ninguno excluido aparece ahí.
- **(RF-C4 a RF-C9)** El Product Owner revisa una muestra. Una pregunta repetida a propósito produce el aviso.
- **(RF-C10, RF-C11)** Una pregunta sin revisar no se ve en el sitio. Un índice no aparece como pendiente.
- **(RF-C12)** Una visita a un documento queda registrada junto a las anteriores.
- **(RF-C13)** Coinciden las 266 preguntas.

---

## 5. Pendiente del Product Owner

No impide avanzar, pero conviene resolverlo antes del cambio. Son documentos que el sitio actual ya tiene señalados:

- **Siete posibles duplicados**, sin preguntas mientras no se decida cuál se queda: La Disciplina de parte de la Iglesia, Gobierno Presbítero de la Iglesia, Inexistencia de misiones y No hay misiones, La Perdida de la Salvación, La Doctrina del Cielo, Eclesiología, y Why do we believe God Exist.
- **Un documento vacío:** «Discrepancias en el Evangelio», en Asambleas de Dios.
