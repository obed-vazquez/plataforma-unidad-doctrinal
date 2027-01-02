# Árbol de posturas y creencias: análisis

Este documento convierte [los requerimientos del árbol](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- **No es un documento cerrado.** Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal-vault/tree/main/recursos/diagramas/arbol-web). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* puede resolverse de otra manera si cumple lo mismo.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace el árbol y `RNF` para la calidad con que lo hace.

## 1. Objetivo

Que cualquier persona pueda recorrer, responder, comparar y estudiar un árbol que clasifica posturas filosóficas, teológicas y doctrinales por medio de preguntas, hasta llegar al nombre histórico de la postura que sostiene. También debe poder proponer cambios al árbol desde la misma página.

El título de esta funcionalidad para el visitante es **«Análisis de posturas y creencias»**.

## 2. Alcance

**Incluye:**

- El contenido del árbol, sus reglas, su traslado a la base de datos y su exportación (parte A).
- El lienzo donde se dibuja y se navega (parte B).
- Las seis formas de ver el árbol: Cuestionario, Indagatorio, Limpio, Exploración libre, Árbol completo y Edición (partes C, F y G).
- El panel lateral, con el detalle, las creencias y la comparación (partes D y E).
- El análisis profundo de preguntas y posturas (parte H).
- La generación de los argumentos y diagramas a partir de los documentos (parte I).
- La barra superior, la frase de bienvenida, guardar, compartir y exportar (parte J).

**No incluye:**

- Lo que comparten todas las funcionalidades: base de datos, copia publicada, envío y revisión de propuestas, menú, direcciones, traducción, idioma, tema, control de música, nombre de la persona y la forma de traer los documentos de Google Docs. Está en [el análisis compartido](../../specs/analisis-req-func.md). Aquí solo se dice qué necesita el árbol de ello.
- Editar desde la página los documentos de análisis. Su original está en Google Docs.
- Cruzar el recorrido de una persona con las posturas para señalarle contradicciones o implicaciones.

## 3. Términos

| Término | Significado |
|---|---|
| **Postura** | Una posición sobre un tema. Es a lo que lleva una respuesta. |
| **Pregunta** o **eje** | Lo que se le pregunta a una postura. Una postura puede tener varias, cada una sobre un tema distinto. |
| **Respuesta** | Une una pregunta con la postura a la que lleva. Puede ser «Sí», «No» u otro texto. |
| **Aclaración** | Texto que precisa una respuesta, como «No, solo apariencia». |
| **Tradición** | Religión, iglesia o sistema de creencias que sostiene una postura. |
| **Adhesión dudosa** | Relación entre una tradición y una postura cuando no es segura. |
| **Convergencia** | Una pregunta a la que se llega desde varias posturas, o una postura a la que se llega desde varias respuestas. |
| **Nodo** | Cada tarjeta del árbol. |
| **Raíz** | La postura con la que empieza el árbol. Puede cambiar. |
| **Hoja** | Nodo del que no cuelga nada, o el último nodo abierto de una rama. |
| **Vista** | Cada una de las seis formas de ver el árbol. |
| **Rama explorada** | La que queda abierta después de pulsar «Explorar» en una postura. |
| **Certeza** | Qué tan segura está la persona de una respuesta del Cuestionario. |

## 4. Funciones actuales

Lista de lo que hace hoy el árbol, para confirmar qué se queda. **Se queda** significa que funciona igual que hoy.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Seis vistas, con menú y teclado | Se queda | RF-C1 a RF-C8 |
| Flecha para regresar a la vista anterior | Se queda | RF-C9 |
| Abrir y cerrar un nivel o toda la rama, recordando lo abierto | Se queda | RF-C10 a RF-C17 |
| Zoom, arrastre, gestos táctiles y ajustar a la pantalla | Se queda | RF-B1 a RF-B5 |
| Minimapa con el porcentaje de zoom | Se queda | RF-B6 |
| Línea de ayuda con los gestos disponibles | Se queda | RF-B7 |
| Acomodo automático, sin cruces ni tarjetas encimadas | Se queda | RF-B9 a RF-B13 |
| Mover tarjetas, chincheta y Reorganizar | Se queda | RF-B14 a RF-B17 |
| Números de nodos que cuelgan, puntos de tradiciones y convergencias con `&` | Se queda | RF-B18 a RF-B28 |
| Selección, doble clic y resaltado con `Ctrl`+clic | Se queda | RF-B29 a RF-B32 |
| Ayudas flotantes y definición de Wikipedia | Se queda | RF-B33 a RF-B37 |
| Deshacer una respuesta con la papelera | Se queda | RF-B38, RF-B39 |
| Contador de nodos en la barra | Se queda | RF-J2 |
| Panel con Detalle, Creencias, Comparar y Análisis | Se queda | Parte D, E y H |
| Lo marcado en Creencias al cerrar el panel | Queda como hoy: se borra. Las especificaciones anteriores decían lo contrario | RF-D16 |
| «Explorar» y «Explorar todas» | Se queda | RF-D18 a RF-D22 |
| Comparar: solo desacuerdos, profundidad, copiar, CSV y JSON | Se queda | Parte E |
| Cuestionario con ramas, modo simplificado, adelantos y certeza | Se queda | Parte F |
| «No responder» y aviso de problemas con una pregunta | Se queda, con los formularios de Google actuales | RF-F8, RF-F14 a RF-F16 |
| Reporte final con sus siete secciones | Se queda | RF-F22 a RF-F32 |
| Envío del resultado al formulario de Google, tres por nombre | Se queda | RF-F33 a RF-F37 |
| Solicitud para borrar un resultado | Se queda | RF-F37 |
| Análisis en Markdown, Argdown y Diagrama, con «Ver código» | Se queda | RF-H1 a RF-H8 |
| Recursos para profundizar y «En la línea del tiempo» | Se queda | RF-H9, RF-H14 |
| Sugerencias de eventos que se podrían vincular | Se queda | RF-H15 |
| Diagramas generados de los documentos | Se queda | Parte I |
| Edición sobre el árbol | Se queda | Parte G |
| Vincular documentos desde Edición | **Nuevo**: hoy no se puede | RF-G9 |
| Exportar los cambios en un archivo para proponerlos | **Cambia**: la propuesta se envía desde la página | RF-G2 |
| Exportar la estructura en Markdown | Se queda, con el formato exacto de `posturas-creencias.md` | RF-A29 a RF-A31 |
| Exportar imagen SVG y PNG | Se queda | RF-J11 |
| Enlace de la vista | Se queda. Los enlaces antiguos se traducen al nuevo | RF-J9, RF-J10 |
| Recordar en el navegador las respuestas, lo abierto y los cambios | Se queda | RF-J8 |
| Frase célebre al entrar | Se queda | RF-J5 |
| Música de fondo | Se queda la misma, con el control común de la plataforma | RF-J6 |
| Tema y español o inglés | Se queda, pero la elección vale para toda la plataforma | RF-J4 |
| Borrar todo, con la cuenta de lo que se pierde | Se queda | RF-J7 |
| Contenido escrito en `posturas-creencias.md` | **Cambia**: el original está en la base de datos | RF-A21 a RF-A31 |

---

# Parte A. Contenido del árbol

## A.1 Requisitos

**Modelo**

- **RF-A1.** El árbol debe tener una sola raíz de la que cuelga todo lo demás.
- **RF-A2.** Ninguna función debe depender de que exista un nodo en particular, tampoco la raíz. Las preguntas y posturas pueden cambiar, y los nodos que nombra este documento son ejemplos.
- **RF-A3.** Cada pregunta debe tener un texto formal, puede tener uno coloquial y debe tener una o más respuestas. Se prefieren dos, pero debe admitir más y con cualquier texto, no solo «Sí» y «No».
- **RF-A4.** Cada respuesta debe llevar a una postura y puede tener una aclaración.
- **RF-A5.** Una postura debe poder tener varias preguntas independientes.
- **RF-A6.** Una pregunta debe poder colgar de varias posturas a la vez. Se llega a ella desde cualquiera, sin pasar por todas.
- **RF-A7.** Varias respuestas deben poder llevar a la misma postura. Cuando el nombre al que lleva una respuesta, o uno de sus equivalentes, ya existe en el árbol, ambas deben llevar al mismo nodo, y lo que cuelga de él existe una sola vez.
- **RF-A8.** Una convergencia debe ser un único nodo con varias entradas. No se duplica, porque dos copias harían creer que son cosas distintas.
- **RF-A9.** No debe haber ciclos: ninguna pregunta ni postura puede descender de sí misma.

**Posturas**

- **RF-A10.** Una postura puede tener varios nombres equivalentes. Buscar o citar cualquiera debe llevar a la misma.
- **RF-A11.** Debe poder marcarse que un nombre es un **término sugerido** porque no existe uno oficial.
- **RF-A12.** Debe poder existir una postura **sin nombre**, que se muestra como «(sin nombre)», en gris. Dos posturas sin nombre nunca son la misma.
- **RF-A13.** Debe poder marcarse un nombre equivalente que suelto significa otra cosa, como «Dictado» en «Inspiracionalismo Mecánico / Dictado». Ese nombre no se muestra ni se usa para buscar definiciones, y la marca no cambia de qué postura se trata.

**Tradiciones**

- **RF-A14.** Una postura puede tener varias tradiciones, y una tradición puede estar en varias posturas.
- **RF-A15.** Una tradición anotada en una postura debe contarse también en **todas las del camino hasta la raíz**. No se supone nada de lo que cuelga debajo.
- **RF-A16.** Una tradición puede tener varios nombres equivalentes, y todos cuentan como la misma.
- **RF-A17.** Una adhesión puede marcarse como dudosa. Una tradición se considera dudosa en general solo si todas sus adhesiones lo son.
- **RF-A18.** No debe haber un campo de notas en posturas, preguntas ni tradiciones.

**Vínculos y contenido oculto**

- **RF-A19.** Una pregunta o una postura puede vincularse a uno o más documentos (análisis, definiciones u otros) y a uno o más eventos de la línea del tiempo. El vínculo a un documento puede llevar un texto propio. Un evento no es una tradición ni un documento, y no aparece en el texto de la tarjeta.
- **RF-A20.** El Product Owner debe poder ocultar una respuesta, una rama o una raíz completa sin borrarla. Lo oculto no aparece en ninguna parte del sitio público, ni en la copia publicada.

**Traslado del contenido actual**

- **RF-A21.** Todo el contenido de `recursos/posturas-creencias.md` debe pasar a la base de datos sin perder posturas, preguntas, respuestas, aclaraciones, tradiciones, vínculos, convergencias ni ramas ocultas en comentarios.
- **RF-A22.** El traslado debe respetar esta notación:

| Notación | Significado |
|---|---|
| `Respuesta -- Aclaración: Postura {Tradiciones}` | Una respuesta y la postura a la que lleva |
| `Postura -> ¿Pregunta? (¿Pregunta coloquial?) {[[documento]]}` | Una pregunta que se le hace a la postura |
| `A & B -> ¿Pregunta?` | Pregunta compartida por varias posturas |
| `/` | Separa nombres equivalentes. No significa «y» |
| `~` antes de un nombre equivalente | No mostrarlo ni usarlo para buscar definiciones |
| `*` | Término sugerido |
| `?` | Postura sin nombre, o adhesión dudosa si va en una tradición |
| `{A, B} {C}` | Tradiciones. Puede haber varios grupos |
| `[[documento\|texto]]` | Vínculo a un documento, con su texto visible |
| `[[evento:id]]` | Vínculo a un evento de la línea del tiempo |
| `<!-- … -->` | Contenido oculto, en una o varias líneas |

- **RF-A23.** La pregunta coloquial debe reconocerse como el último paréntesis de la pregunta, aunque dentro tenga otros signos de pregunta o paréntesis.
- **RF-A24.** Si una línea no se puede leer, por ejemplo un comentario que no se cierra, el traslado debe detenerse, decir cuál es y dejar los datos como estaban.
- **RF-A25.** El traslado no debe modificar el archivo original.
- **RF-A26.** Las traducciones al inglés que ya existen deben pasar con su texto.
- **RF-A27.** Después del traslado, el original del árbol debe ser la base de datos, y se cambia desde Edición.
- **RF-A28.** El encabezado del archivo, con la explicación de los símbolos, y sus comentarios deben conservarse aunque no sean parte del árbol.

**Exportar el archivo**

- **RF-A29.** El árbol debe poder exportarse como `posturas-creencias.md`.
- **RF-A30.** Exportado justo después del traslado, el archivo debe ser **idéntico** al original: encabezado, orden, sangría, notación y comentarios, incluidos los que esconden ramas.
- **RF-A31.** Después de una edición, el archivo exportado solo debe cambiar en lo que se editó.

**Criterios editoriales**

- **RF-A32.** Quien edita y quien revisa propuestas deben poder consultar los criterios del [README del árbol](../README.md) sin salir de la página. Orientan a la persona, no son una comprobación automática. Además de lo que dice el README:
  - Se usa *Fundamento Último* para todo lo que no fue creado y es eterno, sea una cosa o un conjunto. Las tradiciones se acomodan a ese término, y no al revés.
  - Ninguna pregunta se repite en dos lugares con respuestas que lleven a posturas distintas. Se comparte (RF-A6), salvo que solo tenga sentido por la respuesta anterior.
  - Ninguna postura depende de combinar las respuestas de dos preguntas hermanas. En ese caso, una debe colgar de la otra.
  - Cada tradición debe poder contestar sin ambigüedad cada pregunta de su camino.

## A.2 Reglas y casos límite

- Si una postura repetida está dentro de lo que cuelga de ella misma, se trata como un nodo aparte para no formar un ciclo.
- Un vínculo a un documento o evento que no existe no se muestra al visitante. El Product Owner recibe el aviso, con el nodo que lo usa.
- Al ocultar una respuesta también se oculta lo que solo cuelga de ella.
- Una llave puede mezclar tradiciones y vínculos: `{Bautistas, [[evento:kehukee]]}`.

## A.3 Criterios de aceptación

- **(RF-A1, RF-A2)** Al cambiar el nombre y la pregunta de la raíz, las seis vistas siguen funcionando.
- **(RF-A3 a RF-A5)** Una pregunta con tres respuestas y una postura con dos preguntas se muestran completas.
- **(RF-A6, RF-A8)** `A & B -> ¿Pregunta?` aparece como una sola pregunta con dos líneas de entrada.
- **(RF-A7)** Una postura a la que llevan dos respuestas de ramas distintas es un solo nodo.
- **(RF-A9)** Un cambio que haría a una pregunta descender de sí misma se rechaza.
- **(RF-A10, RF-A13)** Buscar cualquiera de los nombres de una postura la encuentra. «Dictado» no se muestra ni se usa para buscar su definición.
- **(RF-A11, RF-A12)** Un término sugerido se distingue de uno oficial, y una postura sin nombre aparece como «(sin nombre)».
- **(RF-A14 a RF-A17)** Una tradición anotada en una hoja cuenta en todo su camino y en ninguna otra rama. Con una adhesión segura y otra dudosa, no se considera dudosa en general.
- **(RF-A18)** No existe ningún campo de notas.
- **(RF-A19)** Una pregunta con un documento y un evento vinculados los muestra en su análisis, y ninguno aparece como tradición.
- **(RF-A20)** Una rama oculta no aparece en el árbol, la búsqueda, el Cuestionario, las exportaciones públicas ni los datos de la copia publicada, y puede volver a mostrarse completa.
- **(RF-A21 a RF-A23)** Coinciden las cuentas de preguntas, posturas, respuestas, tradiciones, vínculos y convergencias entre el archivo y la base de datos. Una pregunta como «¿… sigue estando condenado? (Cuando un niño muere ¿va a un lugar diferente al cielo?)» queda separada en sus dos partes.
- **(RF-A24, RF-A25)** Con un comentario sin cerrar se informa la línea y nada cambia. El archivo original queda intacto en todos los casos.
- **(RF-A26)** Ningún texto que ya tenía traducción queda sin ella.
- **(RF-A27)** Un cambio hecho en Edición se ve en el árbol sin tocar ningún archivo.
- **(RF-A28 a RF-A30)** Al comparar byte por byte el archivo original y el exportado no hay diferencias.
- **(RF-A31)** Al cambiar el nombre de una postura y exportar, solo difieren las líneas donde aparece.
- **(RF-A32)** Los criterios se abren desde Edición y desde la revisión.

---

# Parte B. Lienzo y navegación

## B.1 Requisitos

**Cámara**

- **RF-B1.** La rueda del ratón debe acercar y alejar, sin otra tecla, hacia el punto donde está el cursor.
- **RF-B2.** El texto debe verse nítido a cualquier escala.
- **RF-B3.** Arrastrar el fondo debe mover la vista.
- **RF-B4.** En pantallas táctiles, un dedo debe mover la vista y dos deben acercar o alejar, también cuando empiezan sobre una tarjeta, un botón o un campo de Edición. Un toque sin arrastrar sigue eligiendo lo que se tocó. En el campo en que se está escribiendo, el dedo sirve para el texto. Se pasa de un gesto al otro sin levantar la mano: si de dos dedos se levanta uno, el que queda sigue moviendo la vista.
- **RF-B5.** Debe haber una acción para ajustar a la ventana todo lo visible.
- **RF-B6.** Debe haber un minimapa en la esquina inferior izquierda con todo lo desplegado, el recuadro de lo que se está viendo y el porcentaje de zoom.
- **RF-B7.** Debe haber una línea discreta que recuerde los gestos principales.
- **RF-B8.** Al aparecer nodos nuevos, la vista **no** debe recentrarse, salvo que queden en la orilla o fuera de la pantalla. Aplica a todas las vistas, en computadora y en teléfono.

**Acomodo**

- **RF-B9.** El árbol debe acomodarse solo, por niveles, cada vez que se abre o se cierra una rama.
- **RF-B10.** Las tarjetas nunca deben encimarse.
- **RF-B11.** Dos líneas nunca deben cruzarse, tampoco en los pasos intermedios ni donde hay convergencias. Un cruce es un error, no una limitación aceptable.
- **RF-B12.** Una línea que baja varios niveles debe ir recta. Las tarjetas de los niveles intermedios se apartan sin cambiar su orden, y la línea no las atraviesa.
- **RF-B13.** Abrir y cerrar ramas debe tener una animación vistosa y fluida, sin pausas, también en Árbol completo.

**Mover tarjetas**

- **RF-B14.** Cualquier tarjeta debe poder arrastrarse, incluidas las atenuadas, y sus líneas deben seguirla. Al soltarla queda **anclada** y muestra una chincheta. Con el ratón se arrastra desde cualquier parte. Con el dedo, solo desde la zona de arriba a la derecha (RF-G13), para no moverla sin querer al recorrer el árbol.
- **RF-B15.** Los nodos que se abran desde una tarjeta anclada deben acomodarse alrededor de ella.
- **RF-B16.** Un solo clic en la chincheta debe regresar la tarjeta a su lugar automático.
- **RF-B17.** «Reorganizar» debe regresar todas las tarjetas ancladas a su lugar, con animación.

**Tarjetas**

- **RF-B18.** Fuera de Edición, una postura y su única pregunta deben ir en una sola tarjeta: el nombre arriba y la pregunta con sus respuestas debajo.
- **RF-B19.** Si la postura tiene dos o más preguntas, la postura y cada pregunta deben ir en tarjetas separadas, y las de pregunta con otro color. No debe haber más estilos de tarjeta que esos dos.
- **RF-B20.** Una pregunta compartida por varias posturas siempre debe tener su propia tarjeta, señalada como convergencia y con un `&` donde se unen sus líneas.
- **RF-B21.** Sin responder, la tarjeta debe mostrar la pregunta coloquial arriba y más resaltada, la formal debajo y en gris, y las respuestas. La ayuda flotante y el panel usan el mismo orden.
- **RF-B22.** Ya respondida, debe mostrar solo la pregunta coloquial y la respuesta elegida.
- **RF-B23.** Cada tarjeta debe decir cuántos nodos distintos cuelgan de ella en todo el árbol, no solo en lo abierto. Lo que se alcanza por dos caminos cuenta una vez. Las hojas no llevan número.
- **RF-B24.** Cada respuesta debe decir cuántos nodos abre, contando la postura a la que lleva. La que abre más se ve apenas más clara, solo si gana sin empate. Ese tono cede ante el de la respuesta elegida y el de la que tiene el cursor encima.
- **RF-B25.** El significado de esos números debe explicarse en las ayudas y en el panel, donde aparecen como «Nodos debajo» y «Ramas hijas» (solo los hijos directos).
- **RF-B26.** Las tradiciones deben verse en la tarjeta como puntos dorados. Si no caben, el último lugar dice «+N».
- **RF-B27.** En Árbol completo las tarjetas no deben mostrar botones de respuesta.
- **RF-B28.** Las puntas de las flechas deben distinguirse con claridad.

**Seleccionar y resaltar**

- **RF-B29.** Un clic en un nodo debe seleccionarlo y marcar su borde. Un clic en el fondo debe quitar la selección.
- **RF-B30.** Un doble clic en un nodo debe encuadrarlo y abrir el panel en Detalle.
- **RF-B31.** `Ctrl`+clic (`Cmd` en Mac) debe resaltar el nodo en **blanco**, con un poco de brillo, o quitarle el resaltado, sin afectar a los demás.
- **RF-B32.** Debe verse cuántos nodos están resaltados, y poder encuadrarlos todos o quitarlos todos.

**Ayuda flotante**

- **RF-B33.** La ayuda de una tarjeta debe aparecer cuando el cursor descansa medio segundo sobre ella y desaparecer 1.5 segundos después de que se mueva, con animación.
- **RF-B34.** Debe mostrar la pregunta coloquial, la formal, la postura y su definición. Las tradiciones van en el panel.
- **RF-B35.** Los botones y controles de la tarjeta deben tener su propia ayuda, inmediata y con el mismo estilo. Mientras el cursor esté sobre uno, la de la tarjeta no aparece.
- **RF-B36.** La ayuda de una respuesta debe mostrarla junto con su aclaración y cuántos nodos abre. Sin aclaración, no se repite «Sí» o «No».
- **RF-B37.** La definición de una postura debe tomarse de Wikipedia, con su fuente. Si no hay artículo o no hay conexión, se dice.

**Deshacer una respuesta**

- **RF-B38.** Una tarjeta respondida debe mostrar, al pasar el cursor, una papelera en su esquina superior derecha. Al usarla se borra esa respuesta y la rama que solo dependía de ella, y la pregunta vuelve a estar pendiente. En una postura con varias preguntas se cierran todas.
- **RF-B39.** La ayuda de la papelera debe titularse «Deshacer» y explicar qué hace.

**Calidad**

- **RNF-B1.** Acomodar unos 300 nodos visibles debe tardar menos de 3 segundos en cualquier vista.
- **RNF-B2.** Mover la vista, acercar y arrastrar debe sentirse fluido con el árbol completo abierto, también en Edición y en un teléfono.

## B.2 Reglas y casos límite

- Solo una tarjeta movida a mano puede provocar un cruce.
- Cuando dos respuestas llevan a ramas que vuelven a unirse, la suma de sus números puede ser mayor que el de la tarjeta.
- Con «reducir movimiento» activado en el sistema, los cambios son inmediatos.

## B.3 Criterios de aceptación

- **(RF-B1 a RF-B4)** La rueda acerca hacia el cursor. A la escala máxima el texto se ve nítido. En un teléfono se mueve con un dedo, se agrega otro para acercar, se levanta cualquiera de los dos y se sigue moviendo, sin saltos. Arrastrar el dedo sobre una tarjeta o un campo de Edición mueve el árbol, y la tarjeta se queda en su lugar.
- **(RF-B5 a RF-B7)** «Ajustar» deja a la vista todo lo desplegado, y el minimapa refleja la posición y el zoom.
- **(RF-B8)** Abrir una rama que cabe en pantalla no mueve la vista. Abrir una junto a la orilla sí la acomoda.
- **(RF-B9 a RF-B12)** Una prueba automática abre el árbol rama por rama, en distintos órdenes, y no encuentra tarjetas encimadas ni cruces.
- **(RF-B13)** La animación de Árbol completo no hace pausas visibles.
- **(RF-B14 a RF-B17)** Una tarjeta arrastrada queda anclada, sus ramas nuevas se acomodan junto a ella, el **primer** clic en la chincheta la regresa y «Reorganizar» las regresa todas. En un teléfono solo se mueve desde los puntos de arriba a la derecha.
- **(RF-B18 a RF-B20)** Una postura con una pregunta ocupa una tarjeta. Una con dos ocupa tres. Una pregunta compartida va aparte, con `&`.
- **(RF-B21, RF-B22)** Antes de responder se ven las dos versiones de la pregunta. Después, la coloquial y la respuesta.
- **(RF-B23 a RF-B25)** En una rama con convergencia, el número coincide con los nodos distintos. Con empate, ninguna respuesta se aclara. La ayuda explica el número.
- **(RF-B26 a RF-B28)** Con más tradiciones de las que caben aparece «+N». En Árbol completo no hay botones de respuesta.
- **(RF-B29 a RF-B32)** Se pueden resaltar tres nodos, encuadrarlos juntos y quitar los tres de una vez.
- **(RF-B33 a RF-B36)** Pasar el cursor sin detenerse no muestra la ayuda de la tarjeta. Sobre un botón solo aparece la del botón.
- **(RF-B37)** Una postura con artículo muestra su definición y su fuente. Una sin artículo lo dice.
- **(RF-B38, RF-B39)** Al deshacer una respuesta desaparece su rama y la tarjeta vuelve a mostrar la pregunta completa.
- **(RNF-B1, RNF-B2)** Una prueba automática con unos 300 nodos abiertos falla si el acomodo tarda 3 segundos o más. Otra recorre el árbol completo en Edición, en tamaño de teléfono y con el procesador 4 veces más lento, y falla si el árbol se queda atrás del dedo más de 2 segundos en un recorrido de 2.5.

---

# Parte C. Vistas

## C.1 Requisitos

- **RF-C1.** Deben existir seis vistas, en este orden: **Cuestionario**, **Indagatorio**, **Limpio**, **Exploración libre**, **Árbol completo** y **Edición**. La primera vez se abre el Cuestionario.
- **RF-C2.** Cada vista debe mostrar lo siguiente cuando el panel de creencias está cerrado:

| Vista | Qué se ve |
|---|---|
| Cuestionario | Una pregunta a la vez, a pantalla completa, sin el árbol (parte F) |
| Indagatorio | Lo que alcanzan las respuestas de la persona. Al responder aparecen **todas** las posturas de esa pregunta, y las no elegidas quedan atenuadas. Sin respuestas, solo la raíz |
| Limpio | Solo el camino elegido |
| Exploración libre | La raíz y lo que la persona abra, incluso ramas opuestas a la vez |
| Árbol completo | Todos los nodos |
| Edición | El árbol con herramientas para modificarlo (parte G) |

- **RF-C3.** En Indagatorio, Limpio y Exploración libre debe sumarse la rama explorada, si la hay (RF-D20).
- **RF-C4.** En Indagatorio, las posturas no elegidas deben poder verse, moverse y seleccionarse, pero no responderse ni deshacerse. Su línea también se atenúa, sin dejar de verse con claridad.
- **RF-C5.** Indagatorio, Limpio y Exploración libre deben compartir lo que está abierto: pasar de una a otra no cierra nada.
- **RF-C6.** Cuestionario, Árbol completo y Edición deben guardar por separado lo que tienen abierto. Después de ver Árbol completo, Exploración libre no queda toda desplegada.
- **RF-C7.** Un nodo deshabilitado en una vista no debe quedar deshabilitado en otra.
- **RF-C8.** La vista debe poder cambiarse desde un menú de la barra y con el teclado.
- **RF-C9.** Debe haber una flecha para regresar a la vista anterior dentro del árbol. No sustituye al menú de la plataforma.
- **RF-C18.** El botón de **regresar** del navegador o del teléfono debe salir primero de lo que está abierto, una cosa a la vez, empezando por la de encima. Solo sin nada abierto sale del árbol.
  - En el Cuestionario regresa a la pregunta anterior, igual que su flecha.
  - En una tarjeta que se edita, sale del campo y conserva lo escrito.
  - También cierra el panel, el envío y la revisión de propuestas, los criterios, el nombre, los menús, las ventanas de confirmación, que se cancelan, y la lista de herramientas.
  - Si se llegó a la vista desde otra, regresa a esa.

**Abrir y cerrar ramas** (Exploración libre y Edición)

- **RF-C10.** Cada tarjeta con algo debajo debe tener dos controles: uno para abrir o cerrar **un nivel** y otro para abrir o cerrar **todo** lo que cuelga.
- **RF-C11.** Cerrar un nivel debe recordar lo que estaba abierto debajo, y volver a abrirlo debe restaurarlo igual.
- **RF-C12.** «Expandir todo» debe abrir todos los descendientes. «Colapsar todo» debe cerrarlos y olvidar lo recordado en esa rama.
- **RF-C13.** Los dos controles deben indicar el mismo estado: con la tarjeta abierta ambos ofrecen cerrar, y cerrada, abrir.
- **RF-C14.** Los íconos deben ser una flecha para un nivel y dos para todo, hacia abajo cuando invitan a abrir y hacia arriba cuando invitan a cerrar.
- **RF-C15.** El control de un nivel debe ir a la izquierda y el de todo a la derecha.
- **RF-C16.** En Exploración libre los controles deben llevar ícono y texto, en una sola línea y dentro de la tarjeta. Si no cabe, el texto de «todo» se recorta. En Edición llevan solo el ícono y su ayuda.
- **RF-C17.** Lo recordado al cerrar una rama debe conservarse al recargar.

## C.2 Reglas y casos límite

- Si algo recordado ya no existe, se ignora sin error.
- Si al cerrar no había nada abierto debajo, al abrir solo se ve el nivel siguiente.
- Cerrar un nivel después de «Expandir todo» también recuerda lo que estaba abierto.

## C.3 Criterios de aceptación

- **(RF-C1, RF-C2)** Al entrar por primera vez se abre el Cuestionario. Con una respuesta dada, Indagatorio muestra todas las posturas de esa pregunta, Limpio solo la elegida y Árbol completo todas las del árbol.
- **(RF-C3)** Con una rama explorada, las tres vistas la muestran.
- **(RF-C4, RF-C7)** La postura no elegida muestra su ayuda y puede moverse, pero sus respuestas no aceptan clic. En Exploración libre responde con normalidad.
- **(RF-C5, RF-C6)** Lo abierto en Exploración libre sigue abierto al pasar por Limpio e Indagatorio. Al pasar por Árbol completo y volver, solo está abierto lo de antes.
- **(RF-C8, RF-C9)** El menú muestra las seis vistas en orden y la flecha regresa a la anterior.
- **(RF-C18)** En un teléfono se contestan tres preguntas y se abre el panel de creencias. Regresar cierra el panel, y las tres siguientes veces lleva a la pregunta anterior. Después sale del árbol. Al editar el nombre de una postura, regresar sale del campo y el nombre queda guardado.
- **(RF-C10 a RF-C13)** Con hijos y nietos abiertos, cerrar y abrir un nivel los restaura. Tras «Colapsar todo», abrir un nivel muestra solo a los hijos.
- **(RF-C14 a RF-C16)** Los controles quedan en los extremos de la tarjeta y nunca se salen de ella ni pasan a otra línea.
- **(RF-C17)** Al recargar y abrir una rama cerrada se restaura su profundidad.

---

# Parte D. Panel y creencias

## D.1 Requisitos

**Panel**

- **RF-D1.** Debe haber un panel lateral con cuatro pestañas, en este orden: **Detalle**, **Creencias**, **Comparar** y **Análisis profundo**.
- **RF-D2.** El panel debe abrir en Creencias, y con doble clic en un nodo, en Detalle. Nada debe abrirlo directamente en Comparar.
- **RF-D3.** Debe abrir con un ancho cómodo, poder ajustarse arrastrando su borde y no tapar la barra superior.
- **RF-D4.** Debe abrirse y cerrarse con su botón y con la tecla `C`, y cerrarse también con su ✕.
- **RF-D5.** `Ctrl`+`F` (`Cmd`+`F` en Mac) debe abrir el panel en Creencias con el cursor en el buscador y su texto seleccionado. Nunca cierra el panel. No se intercepta con `Shift` o `Alt`, dentro de otro campo de texto ni mientras se elige un nodo en Edición.
- **RF-D6.** En Creencias debe haber un botón para ir a Comparar, y en Detalle y Comparar, uno para ir a Análisis profundo.

**Detalle**

- **RF-D7.** Debe mostrar la postura y su definición, la pregunta coloquial y la formal, las respuestas con su aclaración y lo que abre cada una, los nodos que cuelgan, los documentos vinculados y las tradiciones.
- **RF-D8.** Debe listar todas las tradiciones y posturas con nombre del nodo **y de todo lo que cuelga de él**. En la raíz aparecen todas. Van varias por renglón.
- **RF-D9.** Un clic en una de ellas debe marcarla en Creencias y mostrarla en el árbol.

**Marcar creencias**

- **RF-D10.** Creencias debe listar todas las tradiciones y todas las posturas con nombre, y permitir marcar varias de ambas a la vez.
- **RF-D11.** Con el panel abierto, marcar una **tradición** debe abrir el árbol hasta sus posturas y resaltar en amarillo el camino desde la raíz. Marcar una **postura** hace lo mismo en dorado. Los dos tonos deben distinguirse.
- **RF-D12.** Los nodos que coinciden exactamente con lo marcado deben verse además en blanco (RF-B31), sin otro resaltado duplicado.
- **RF-D13.** El camino de una adhesión dudosa debe dibujarse con línea punteada.
- **RF-D14.** Lo que abre el panel debe seguir las reglas de cada vista: Indagatorio muestra atenuadas las posturas hermanas y Limpio muestra una sola rama por pregunta.
- **RF-D15.** Al abrir el panel deben aparecer marcadas las creencias del lugar donde está la persona: las del nodo seleccionado o, si no hay ninguno, las de las hojas abiertas. Si no tienen, las del antecesor más cercano. Con varias ramas abiertas se marcan las de todas, también en Limpio.
- **RF-D16.** **Al cerrar el panel debe borrarse lo marcado**, en cualquier vista, junto con el resaltado, el camino y lo que el panel abrió. No deben cambiar las respuestas ni la rama explorada. Al volver a abrirlo aplica de nuevo RF-D15.
- **RF-D17.** Abrir el panel en una vista y cerrarlo en otra no debe trasladar nada entre ellas.

**Explorar**

- **RF-D18.** Lo marcado debe aparecer arriba, en «Selección activa». Ahí cada postura, y solo las posturas, debe tener un botón **«Explorar»**, que cierra el panel, quita los resaltados y deja la postura seleccionada y encuadrada con su rama abierta, aunque la persona no haya respondido nada.
- **RF-D19.** Fuera del Cuestionario, explorar **no cuenta como responder**: no cambia el Cuestionario, el reporte ni las creencias de la persona.
- **RF-D20.** La rama explorada debe mantenerse al seleccionar, hacer doble clic, responder, hacer clic en el fondo o cambiar de vista. La barra muestra «Explorando: [postura]» con una ✕ que la cierra. Otro «Explorar» la reemplaza. No se conserva al recargar.
- **RF-D21.** Dentro del Cuestionario, «Explorar» debe dejar esa rama como contestada, sin mostrar el aviso. «Empezar de nuevo» borra las respuestas, pero conserva esa rama.
- **RF-D22.** **«Explorar todas»** debe hacer lo mismo con todas las posturas marcadas, aunque estén en ramas opuestas. En Indagatorio las respuestas de esas ramas siguen RF-C4.

**Camino del nodo seleccionado**

- **RF-D23.** Mientras haya un camino dorado, un clic o doble clic en cualquier nodo visible, incluidos los que no tienen nombre y los atenuados, debe dibujar el camino dorado desde la raíz hasta ese nodo, sin atenuar ninguna parte. Al quitar la selección, el árbol vuelve a como estaba.
- **RF-D24.** Sin nada marcado o con el panel cerrado, seleccionar un nodo no debe dibujar ningún camino. El nodo que selecciona «Explorar» tampoco lo dibuja hasta que se le haga clic.
- **RF-D25.** Con el panel abierto, un clic en un nodo debe marcar sus creencias, y uno en el fondo, quitarlas, salvo que la persona haya cambiado lo marcado a mano. El doble clic abre el detalle y no marca nada.

**Creencias en el Cuestionario**

- **RF-D26.** Las tradiciones deben verse deshabilitadas, con una nota que explique que su camino llevaría a preguntas de ramas opuestas. Las que estaban marcadas se sueltan al entrar y no vuelven solas al salir.
- **RF-D27.** Con el panel abierto, las respuestas no deben aceptar clic.
- **RF-D28.** Con posturas marcadas, el Cuestionario debe mostrar como vista previa la pregunta que lleva a cada una y ajustar el contador. Al cerrar el panel vuelve la pregunta de la persona.
- **RF-D29.** «Explorar todas» debe verse, pero deshabilitado.

**Buscar**

- **RF-D30.** Debe haber un solo buscador. Las tradiciones se encuentran por cualquiera de sus nombres. Las posturas, además, por **la pregunta y la respuesta que llevan a ellas**, no por la pregunta que ellas plantean.
- **RF-D31.** Debe ignorar mayúsculas y acentos y aceptar fragmentos. Solo filtra las listas: no marca nada ni cambia el árbol.
- **RF-D32.** Las posturas sin nombre solo deben listarse al buscarlas o mientras estén marcadas, y siempre con la pregunta y la respuesta que llevan a ellas.
- **RF-D33.** Un botón debe alternar el **modo compacto**. Sin él, cada postura muestra la pregunta que lleva a ella y su respuesta corta. Con él, solo el nombre.
- **RF-D34.** Cada elemento de las listas debe caber en una línea. Si no cabe junto a otro, pasa a la siguiente.
- **RF-D35.** «Limpiar selección» debe quitar todo lo marcado de inmediato, sin tocar las respuestas ni la rama explorada.
- **RF-D36.** Cada tradición marcada debe mostrar «Filtrar posturas» junto a su nombre, en todos los recorridos donde las tradiciones están disponibles. La lista de posturas muestra entonces solo las que esa tradición sostiene, también las que no tienen nombre, bajo un aviso con el nombre de la tradición y una `✕` para quitar el filtro.
- **RF-D37.** Al filtrar, el buscador debe vaciarse. Lo que se escriba después busca posturas solo entre las filtradas. La lista de tradiciones no cambia.
- **RF-D38.** Si la tradición sostiene una sola postura, filtrar debe además marcarla y dejar a la vista su «Explorar». Si sostiene varias, no marca ninguna y lleva a la lista de posturas.
- **RF-D39.** Solo puede haber un filtro. Se quita con la `✕`, al desmarcar la tradición, con «Limpiar selección» o al cerrar el panel. Marcar posturas no lo quita, y no se guarda al recargar.
- **RF-D40.** En Edición y en Exploración libre, «Explorar» debe dejar abierto el camino aunque antes se haya elegido «No responder» en una de sus preguntas.

## D.2 Reglas y casos límite

- Con varias posturas marcadas se unen sus caminos. Donde se contradicen, en una vista que solo admite una respuesta prevalece la primera marcada.
- Si dos tradiciones comparten parte del camino, el resaltado no se acumula ni cambia de color.
- El texto del buscador puede quedarse al cerrar el panel.
- Los nombres de los casos siguientes salen del contenido actual. Si cambia, se sustituyen por otros equivalentes sin cambiar el comportamiento.

## D.3 Criterios de aceptación

**(RF-D1 a RF-D9)** Las pestañas aparecen en orden. `C` abre y cierra, y `Ctrl`+`F` solo abre y enfoca el buscador. El detalle de la raíz lista todas las tradiciones y posturas con nombre, y un clic en una la marca.

Los casos siguientes cubren RF-D10 a RF-D35. Cada uno empieza sin datos guardados.

| Alias | Qué es |
|---|---|
| Postura A | «Diotelitismo» |
| Postura B | «Monotelitismo / monotelismo», contraria de A |
| Postura C | «Gracia Irresistible», en otra rama |
| Postura D | «Docetismo» |
| Religión A | «Nestorianismo» |
| Religión B | «Judaísmo rabínico/talmúdico», en otra rama |

| Caso | Pasos | Resultado esperado |
|---|---|---|
| **1. Marcar y cerrar** (RF-D11, RF-D16, RF-D17) | En Indagatorio, abrir el panel y marcar Religión A y Postura A. Pasar a Árbol completo y a Edición. Cerrar el panel. Reabrirlo. | Marcar no responde nada. Los dos caminos se ven y siguen al cambiar de vista. Al cerrar no queda nada marcado, resaltado ni abierto por el panel, y Edición tiene exactamente lo que tenía. Al reabrir, Religión A y Postura A ya no están marcadas: solo aparece lo que corresponde al lugar de la persona. |
| **2. Explorar** (RF-D18, RF-D20) | En Indagatorio, marcar Religión A y Postura A. Pulsar «Explorar» en A. Reabrir y cerrar el panel. Pasar a Limpio y a Exploración libre. | Solo la postura ofrece «Explorar». Queda seleccionada y encuadrada. Al reabrir vuelve a aparecer marcada, porque es el nodo seleccionado, y la religión no. La rama sigue abierta en las tres vistas. En Limpio no se ve la contraria. |
| **3. Explorar todas** (RF-D22) | En Indagatorio, marcar A y C, pulsar «Explorar todas» y pasar por Limpio, Exploración libre y Árbol completo. | Las dos ramas quedan abiertas. Al volver de Árbol completo no hay nodos de más. |
| **4. Dos tradiciones** (RF-D11, RF-D14) | En Indagatorio, marcar las dos religiones. Pasar a Limpio, Exploración libre y Árbol completo. Cerrar. | Se resalta la unión de los caminos, y lo común una sola vez. Se ven también en Limpio, sin respuestas. No hay camino dorado. |
| **5. Tradiciones en el Cuestionario** (RF-D26) | En Indagatorio, marcar Religión A y Postura A. Entrar al Cuestionario con el panel abierto. Volver. | La religión se desmarca y no puede marcarse. La postura sigue marcada. Al volver, la religión está habilitada, pero desmarcada. |
| **6. Respuestas bloqueadas** (RF-D27, RF-D28) | En el Cuestionario, abrir el panel, marcar y desmarcar A, pulsar una respuesta, cerrar el panel y responder. | Con el panel abierto ninguna respuesta se registra. Con A marcada se ve su vista previa y el contador la refleja. Al cerrar vuelve la pregunta inicial y ya se puede responder. |
| **7. Explorar en el Cuestionario** (RF-D21, RF-D29) | Con A marcada, entrar al Cuestionario. Pulsar «Explorar todas» y después «Explorar» en A. | «Explorar todas» no hace nada. «Explorar» cierra el panel y el Cuestionario continúa desde el final de esa rama. |
| **8. Sin contaminar** (RF-D16, RF-D17, RF-C6) | En Indagatorio, marcar Religión B y Postura A. Entrar al Cuestionario, cerrar el panel y volver. Abrir el panel. | Indagatorio muestra solo la raíz. Ni la postura ni la religión siguen marcadas. |
| **9. Buscar** (RF-D30, RF-D31) | Buscar «Getsemaní», «getsemani», «solo apariencia», «El universo fue causado por un Creador», «Nestorianismo» y un texto que no existe. | Las dos primeras dan exactamente las posturas A y B, no la que plantea la pregunta. La tercera, solo D. La cuarta, «Creacionismo». La quinta aparece en tradiciones. La última, listas vacías. El árbol no cambia. |
| **10. Modo compacto** (RF-D33) | Quitarlo y revisar A, D y C. Ponerlo. | Cada una muestra la pregunta que lleva a ella con su respuesta corta. En compacto, solo el nombre. |
| **11. Desmarcar** (RF-D35) | Marcar Religión A y Postura A. Desmarcar la religión y luego la postura. Marcar B. Limpiar. | Cada efecto desaparece al momento sin afectar al otro. Limpiar no toca respuestas ni ramas. |
| **12. Ver en el árbol** (RF-F13) | En el Cuestionario, responder dos preguntas y pulsar «Ver en el árbol». | Pasa a Indagatorio con el panel cerrado y las preguntas pendientes abiertas. Si había una sola, su tarjeta queda seleccionada y encuadrada. No se responde nada. |
| **13. Explorar no responde** (RF-D19 a RF-D21) | En el Cuestionario, contestar una pregunta. En Exploración libre, explorar «Monergismo». Hacer clic en el fondo. Ir al Cuestionario. Volver y pulsar la ✕. Repetir y recargar. | El aviso y la rama siguen tras el clic en el fondo. El Cuestionario sigue en la segunda pregunta y no muestra el aviso. La ✕ cierra la rama y conserva la respuesta. Al recargar no queda rama ni aviso. |
| **14. Clic, doble clic y camino** (RF-D23 a RF-D25) | Con A marcada, hacer clic en una postura sin nombre y en una atenuada, y luego en el fondo. Repetir con el panel cerrado. | El camino llega hasta el nodo y nada de él se atenúa. Las respuestas de la rama no elegida siguen sin aceptar clic. Al soltar, el árbol queda como antes. Con el panel cerrado no se pinta nada. |
| **15. Responder dentro de lo explorado** (RF-D20) | En Indagatorio, explorar una postura y responder una pregunta de su rama. Explorar «Perseverancia de los Santos» y hacer doble clic en su contraria atenuada. | La rama sigue a la vista. Se abre el detalle de la contraria y el árbol no cambia. |
| **16. Posturas sin nombre** (RF-D32) | Con el buscador vacío, revisar la lista. Buscar «Jesús declaró ser Dios». Poner modo compacto. Marcar una, borrar el texto y desmarcarla. | Vacío no lista ninguna. Al buscar aparecen con su pregunta y respuesta, también en compacto. La marcada sigue a la vista y ofrece «Explorar». Al desmarcarla se oculta. |
| **17. Varias ramas** (RF-D15) | Abrir dos ramas de preguntas distintas de una misma postura y abrir el panel. Repetir en Limpio. | Aparecen marcadas las creencias de las dos hojas. |

- **(RF-D12, RF-D13)** El nodo exacto se ve en blanco sobre el camino. Una adhesión dudosa se dibuja punteada.
- **(RF-D34)** Ningún nombre de las listas ocupa dos líneas.

---

# Parte E. Comparar

## E.1 Requisitos

- **RF-E1.** Comparar debe listar cada pregunta del camino de lo marcado, con la coloquial y la formal, la respuesta y la postura a la que lleva.
- **RF-E2.** Debe poder comparar varias tradiciones y posturas a la vez. Cada pregunta aparece una vez, con la respuesta de cada una al lado.
- **RF-E3.** Las respuestas en que coinciden y las que difieren deben distinguirse por color, y debe poder verse solo los desacuerdos.
- **RF-E4.** Una postura marcada por separado debe compararse sola, por el camino que lleva a ella, sin las demás posturas de su tradición. Su ficha indica qué tradiciones la sostienen.
- **RF-E5.** Sin nada marcado debe mostrar el camino del nodo seleccionado, también si se seleccionó con doble clic.
- **RF-E6.** Debe poder limitarse la profundidad: todo, 3, 5 u 8 niveles.
- **RF-E7.** Debe poder copiarse y exportarse como CSV y como JSON.
- **RF-E8.** Lo comparado debe conservarse al recargar, con el panel abierto, y en el enlace compartido.

## E.2 Criterios de aceptación

- **(RF-E1 a RF-E3)** Con dos tradiciones que se separan en la quinta pregunta, las cuatro primeras aparecen como coincidencia. «Solo desacuerdos» las oculta.
- **(RF-E4, RF-E5)** Una postura de una tradición con varias se compara sola. Un doble clic en una postura sin nada marcado muestra su camino en Comparar, y Creencias sigue sin nada marcado.
- **(RF-E6, RF-E7)** Limitar a 3 niveles acorta la lista. Lo copiado, el CSV y el JSON contienen las mismas preguntas y respuestas.
- **(RF-E8)** Al abrir el enlace compartido aparece la misma comparación.

---

# Parte F. Cuestionario

## F.1 Requisitos

**Preguntas**

- **RF-F1.** Debe centrarse en una sola pregunta y permitir una sola respuesta, aprovechar toda la ventana y verse bien en computadora y en teléfono.
- **RF-F2.** Cada pregunta debe acompañarse de lo que ayuda a decidir: la versión formal y la coloquial, la postura de la que sale con su definición, las aclaraciones, los documentos vinculados y su análisis (RF-H2).
- **RF-F3.** Debe mostrarse el avance: el número de pregunta y cuántas se han respondido.
- **RF-F4.** Debe poder volver a la pregunta anterior y empezar de nuevo.
- **RF-F5.** Con varias ramas abiertas, la persona debe ver cuántas son, elegir cuál responder y cambiar de rama. También debe poder activar un **modo simplificado** que muestra una a la vez y avanza solo. Si hay muchas ramas, se le sugiere.
- **RF-F6.** Debe haber una opción **«Mostrar adelantos»**, apagada al inicio para no influir, que revela a qué postura lleva cada respuesta, cuántos nodos abre y qué tradiciones toman ese camino.
- **RF-F7.** Las tradiciones de cada respuesta deben ser las de su postura **y las de todo lo que cuelga de ella**, sin repetir y en orden alfabético, en 3 renglones como máximo. Dicen cuántas son en total y muestran la lista completa al pasar el cursor.
- **RF-F8.** **«No responder»** debe cerrar esa rama ahí y continuar con las demás. El reporte trata esa pregunta como el final de la rama.

**Certeza**

- **RF-F9.** Cada respuesta debe tener una barra de certeza, siempre visible, de «Muy insegur@» a «Completamente segur@». Empieza al máximo.
- **RF-F10.** La barra debe verse continua, aunque por dentro maneje 7 niveles.
- **RF-F11.** Mover la barra no debe responder. Responde el clic en el resto de la tarjeta, con la certeza que marque su barra.
- **RF-F12.** Una respuesta dada desde el árbol debe contar con certeza completa.

**Ir al árbol y avisar de un problema**

- **RF-F13.** «Ver en el árbol» debe pasar a Indagatorio con el panel cerrado y las preguntas pendientes a la vista. Si era una sola, queda seleccionada y encuadrada. No responde nada.
- **RF-F14.** Dentro de «No responder» debe haber un enlace discreto, «Tengo un problema con esta pregunta», que no responde ni cierra la rama. Ofrece dos opciones:
  - **«Proponer un cambio en el Modo de Edición»:** abre Edición con esa pregunta seleccionada y encuadrada.
  - **«Reportar el problema»:** abre el formulario de Google de avisos.
- **RF-F15.** Esas opciones deben abrirse al pasar el cursor, con un clic o con el teclado. Con el cursor se cierran poco después de salir. Con clic quedan fijas hasta un clic fuera o `Esc`.
- **RF-F16.** El formulario de avisos debe abrirse ya lleno con el nombre si se dio, la pregunta y su texto, las respuestas dadas con su certeza, el idioma y el tipo «Fraseo ambiguo o confuso», que puede cambiarse. La descripción del problema es lo único obligatorio, y el contacto es opcional.

**Nombre**

- **RF-F17.** La primera vez que se entra al Cuestionario debe pedirse el nombre, con un campo flotante y agradable que no es obligatorio. Es el mismo nombre de toda la plataforma. Queda guardado en ese navegador y no se vuelve a pedir, aunque se haya cerrado vacío, se recargue la página o se repita el cuestionario. Solo se pide otra vez si se borran los datos del navegador.
- **RF-F18.** El campo debe decir en una línea que vale un apodo, que el nombre se guarda con el resultado y que se puede borrar. Mientras está abierto, lo que hay detrás se atenúa y se desenfoca lo suficiente, en los dos temas, para que no se confunda con ese texto.
- **RF-F19.** Debe cerrarse con `Enter`, `Esc`, su botón o un clic lejos. Un clic cerca le devuelve el foco, porque suele ser un clic mal apuntado.
- **RF-F20.** El nombre se puede cambiar en cualquier momento desde el Cuestionario. Al abrirlo, el campo debe aparecer lleno y seleccionado.
- **RF-F21.** El campo no debe cubrir la barra superior ni sus menús.

**Reporte**

- **RF-F22.** Al terminar debe mostrarse un reporte moderno y vistoso, que además de dar conclusiones despierte curiosidad, con estas secciones en este orden: posturas alcanzadas, certeza, puntos de duda, tradiciones que encajan, a una respuesta de distancia, otras tradiciones afines y posturas del camino.
- **RF-F23.** Debe destacar las posturas **más específicas** a las que se llegó, con su definición, cómo se llegó a ellas, sus documentos y sus tradiciones. Los términos sugeridos y los nombres en duda se distinguen.
- **RF-F24.** Debe mostrar la **certeza del recorrido**, que es el promedio, y cuántas respuestas se dieron con certeza completa.
- **RF-F25.** **«Tus puntos de duda»** debe listar las respuestas sin certeza completa, de menor a mayor, con su certeza, la respuesta elegida, a qué postura habría llevado otra (con un botón para explorarla), qué documentos leer y «Reconsiderar esta pregunta», que borra esa respuesta y su rama y vuelve a la pregunta.
- **RF-F26.** **«Tradiciones que encajan con tu postura»** debe incluir toda tradición que coincide en **todas** las preguntas de su camino, sin importar la certeza. Se agrupan por postura, primero las más específicas y luego del camino más largo al más corto.
- **RF-F27.** **«A una respuesta de distancia»** debe mostrar las que coinciden en todo menos en una pregunta que la persona sí respondió, con al menos 2 coincidencias. Muestra la pregunta, las dos respuestas y «aquí dudaste» si no hubo certeza completa. Son 5 como máximo. Sin ninguna, la sección no aparece.
- **RF-F28.** **«Otras tradiciones afines»** debe mostrar las demás con al menos 2 coincidencias: cuántas respuestas coinciden («{n} de {total}», en enteros), la afinidad en porcentaje, que toma en cuenta la certeza, y en qué preguntas difieren (hasta dos y «N más»).
- **RF-F29.** Una tradición debe aparecer en una sola de esas tres secciones. Si su camino pasa por una convergencia, se compara con la rama que más coincida.
- **RF-F30.** Las tradiciones deben ir en renglones iguales. Lo que no quepa se recorta y se lee completo al pasar el cursor. Un clic explora la tradición en el árbol.
- **RF-F31.** «Explorar esta postura en el árbol» debe pasar a Indagatorio y comportarse como RF-D18 a RF-D20.
- **RF-F32.** Debe haber botones para copiar el enlace del resultado, con confirmación, y para repetir el cuestionario.

**Guardar resultados**

- **RF-F33.** Al mostrar el reporte de un cuestionario contestado debe enviarse el resultado al formulario de Google actual: nombre, posturas a las que se llegó, idioma y un identificador propio.
- **RF-F34.** No debe enviarse cuando el reporte solo refleja una vista previa o algo explorado.
- **RF-F35.** Volver a ver el mismo reporte no debe enviarlo otra vez.
- **RF-F36.** Deben enviarse como máximo 3 resultados distintos por nombre, sin distinguir mayúsculas ni espacios de más. Quienes no dan nombre comparten un cupo en su navegador. Pasado el límite, el reporte se muestra igual.
- **RF-F37.** Al final del reporte debe haber una opción discreta para pedir que se borre el resultado, identificándolo con su identificador.

**El camino en el árbol completo**

- **RF-F38.** Junto a las preguntas y en el reporte debe verse el árbol completo en forma de círculo. Con cada respuesta se enciende el tramo que la persona recorrió, se atenúan las ramas que descartó y se dice cuántos finales siguen abiertos.

## F.2 Reglas y casos límite

- Si el enlace no se puede copiar, se muestra para copiarlo a mano.
- Si falla el envío de un resultado o un aviso, el Cuestionario y el reporte siguen funcionando.
- Una postura sin nombre se titula en el reporte «Postura sin nombre: «¿pregunta?» → respuesta».
- El límite de resultados evita repeticiones normales, no abusos.

## F.3 Criterios de aceptación

- **(RF-F1 a RF-F4)** Se ve una pregunta con su información y su avance, en computadora y en teléfono. Se puede regresar y reiniciar.
- **(RF-F5)** En una postura con dos preguntas se avisa que hay dos ramas, se elige una y la otra queda pendiente. En modo simplificado se avanza sin elegir.
- **(RF-F6, RF-F7)** Los adelantos empiezan ocultos. Cerca de la raíz una respuesta muestra sus tradiciones en 3 renglones, con su total.
- **(RF-F8)** Al no responder, el reporte termina esa rama en esa pregunta.
- **(RF-F9 a RF-F12)** Mover la barra no avanza. Responder después guarda ese nivel. Una respuesta desde el árbol aparece como segura.
- **(RF-F13)** Ver el caso 12 de la parte D.
- **(RF-F14 a RF-F16)** El enlace no responde la pregunta. La primera opción deja la pregunta a la vista en Edición, aunque su rama estuviera cerrada. El formulario se abre con los datos llenos.
- **(RF-F17 a RF-F21)** El campo aparece la primera vez. Después de contestarlo o cerrarlo no vuelve a aparecer al recargar ni al repetir el cuestionario. Un clic a pocos píxeles no lo cierra y uno lejano sí. La barra se puede usar con el campo abierto.
- **(RF-F22 a RF-F25)** Las siete secciones salen en orden. Con tres respuestas inseguras, se listan de menor a mayor certeza, y reconsiderar una borra su rama.
- **(RF-F26 a RF-F29)** Una tradición con 17 de 17 coincidencias aparece en «encajan» y no en «afines», aunque haya habido dudas. Una con una sola diferencia aparece solo en «a una respuesta de distancia». Ningún conteo muestra decimales.
- **(RF-F30 a RF-F32)** Los renglones tienen la misma altura con nombres largos y cortos. El enlace copiado reproduce el recorrido.
- **(RF-F33 a RF-F37)** Terminar envía un resultado y volver a verlo no envía otro. El cuarto distinto con el mismo nombre no se envía. Un reporte de algo explorado no se envía. Se puede pedir que se borre.
- **(RF-F38)** Al contestar, el círculo enciende el tramo nuevo y baja el número de finales abiertos. Al regresar, vuelve a como estaba.

---

# Parte G. Edición y propuestas

Edición es el modo de edición del árbol. Su barra de cambios, su borrador, sus marcas, el panel para enviar y su relación con el modo de revisión son los de toda la plataforma, y están en la parte L del [análisis compartido](../../specs/analisis-req-func.md). Aquí está lo que es propio del árbol.

Las tarjetas, estados y controles de Edición son exclusivos de esta vista y no deben alterar las demás. Las marcas de lo que cambió sí se ven en todas.

## G.1 Requisitos

**Quién edita y qué pasa con los cambios**

- **RF-G1.** Cualquier visitante debe poder modificar el árbol sin cuenta, ver sus cambios de inmediato en su propia vista y conservarlos en su navegador.
- **RF-G2.** Debe poder **enviar** sus cambios como propuesta desde la misma página, sin descargar nada. El envío, los límites, la revisión y la publicación siguen [el análisis compartido](../../specs/analisis-req-func.md).
- **RF-G3.** El Product Owner debe poder usar la misma vista para cambiar el contenido oficial y para corregir una propuesta. Las propuestas las revisa sobre el árbol, con lo que hay y lo que cambiaría (RF-G38).
- **RF-G4.** Un cambio enviado, corregido o aprobado debe conservar la ortografía y los nombres que escribió su autor, y no perder ni alterar ninguna otra parte del árbol.

**Tarjetas**

- **RF-G5.** Las posturas y las preguntas siempre deben ir en tarjetas separadas, aunque la postura tenga una sola pregunta.
- **RF-G6.** Deben poder editarse el nombre de la postura, sus religiones, la pregunta formal, la coloquial, la respuesta y su aclaración.
- **RF-G7.** El nombre de la postura debe verse siempre, más grande que los títulos de los campos, y editarse al hacerle clic.
- **RF-G8.** Cada tarjeta debe mostrar solo los campos con contenido y un **+** para agregar los que faltan.
- **RF-G9.** Debe poder vincularse una postura o una pregunta con uno o varios documentos de Unidad Doctrinal, buscándolos por su título, y quitarse ese vínculo. En la lista se elige con un clic o con un toque, que nunca llega a lo que hay detrás de ella. Lo mismo con los eventos. El documento vinculado aparece en el detalle y en el análisis profundo.
- **RF-G33.** *(Propuesta)* De la misma manera debe poder vincularse con uno o varios eventos de la línea del tiempo, que aparecen como dice RF-H14.
- **RF-G10.** El título de cada campo debe ir completo sobre su borde, en letra pequeña. Las tradiciones se muestran como «Religiones», en etiquetas individuales.
- **RF-G11.** Las tarjetas y sus campos deben crecer para mostrar todo el texto, sin cortarlo ni usar barras de desplazamiento. La persona también puede cambiar el tamaño de la tarjeta.
- **RF-G12.** Al alejarse hasta que el texto no se lea, cada tarjeta debe mostrar solo su nombre o su pregunta coloquial en grande, y ese texto se reduce en proporción si se aleja más.
- **RF-G13.** Cada tarjeta debe tener arriba a la derecha una zona para sujetarla y moverla, que se convierte en la chincheta al anclarla.
- **RF-G14.** La ayuda flotante debe explicar para qué sirve cada campo y control, no el detalle del nodo.

**Crear, unir y borrar**

- **RF-G15.** Bajo cada pregunta debe haber un **+** para crear una postura, y bajo cada postura otro, con el color de las preguntas, para crear una pregunta.
- **RF-G16.** Al crear una postura, el cursor debe pasar al campo de su respuesta.
- **RF-G17.** La respuesta debe editarse sobre la línea que une la pregunta con la postura, siempre por encima de las tarjetas. Si está vacía, muestra un **+** tenue. Nunca corta el texto ni deja una línea en blanco al final.
- **RF-G18.** Los extremos de cada línea deben poder arrastrarse a otra tarjeta. Solo se une pregunta con postura, y nunca se forma un ciclo. Si el destino no es válido, la línea vuelve a su lugar.
- **RF-G19.** Un extremo también debe poder deslizarse por el borde de su tarjeta. Ese ajuste dura mientras la página está abierta. Las líneas se dibujan por encima de las tarjetas.
- **RF-G20.** Soltar un extremo en el vacío debe desconectar la línea.
- **RF-G21.** Un nodo vacío que se queda sin padre se elimina sin preguntar. Si tiene información o hijos, se pregunta si **Eliminar**, **Cancelar** o **Asignar padre**. No puede quedar como una segunda raíz.
- **RF-G22.** Al asignar padre, una línea debe seguir al cursor hasta que se haga clic en una tarjeta válida, y mientras tanto se bloquea lo demás. Un destino inválido avisa y se sigue esperando. `Esc` deja todo como estaba. La postura conserva la respuesta que tenía, con su texto seleccionado para editarlo.
- **RF-G23.** La papelera debe borrar el nodo y lo que solo cuelga de él, después de confirmar y decir cuánto se borrará. La raíz no se puede borrar.

**Preguntas compartidas**

- **RF-G24.** Una pregunta debe poder unirse a otra postura desde un **+** en la línea que entra a ella, desde su tarjeta, desde la tarjeta de la postura eligiendo una pregunta que ya existe, o arrastrando el extremo de una línea con `Ctrl` (`Alt` en Mac), que la **copia** en lugar de moverla. Vale la tecla que haya al soltar.
- **RF-G25.** El **+** debe funcionar con dos clics o arrastrando hasta el destino. Mientras dura, los destinos válidos se distinguen. Un destino inválido avisa y sigue esperando. Un clic en el vacío o `Esc` cancelan. Soltar un arrastre en el vacío no cancela.
- **RF-G26.** Una postura no puede unirse dos veces a la misma pregunta. Si se mueve una línea a una postura ya unida, las dos se funden en una.
- **RF-G27.** Para quitar una unión debe haber una **✕** en cada extremo, o se arrastra al vacío. La pregunta y las demás uniones no cambian. Si era la última, aplica RF-G21.
- **RF-G28.** El **+** y la **✕** de las líneas deben aparecer cuando el cursor se acerca, antes de estar encima, y no estorbar para soltar algo sobre una tarjeta. En una pantalla táctil, donde no hay cursor, deben estar siempre a la vista mientras las tarjetas se ven completas. Al tocar el **+**, un aviso dice qué tarjeta hay que tocar después, y mientras tanto se puede mover y acercar el árbol para encontrarla.
- **RF-G29.** Una pregunta compartida debe reconocerse sin seleccionarla, en cuanto se crea. Al seleccionar la pregunta o una de sus posturas se resalta todo el grupo.

**Teclado y deshacer**

- **RF-G30.** En un campo, `Enter`, `Esc` y el clic fuera deben guardar y salir. `Alt`+`Enter` agrega una línea.
- **RF-G31.** `Ctrl`+`Z` debe deshacer, y `Ctrl`+`Y` o `Ctrl`+`Shift`+`Z`, rehacer, al menos 100 pasos mientras la página esté abierta. Incluye textos, vínculos, uniones, borrados, tamaños y posiciones, no mover la vista. Dentro de un campo deshace el texto, y al salir todo lo escrito cuenta como un paso.
- **RF-G32.** Creencias y «Explorar» deben funcionar también en Edición, con la ruta hasta la postura abierta.

**Los cambios, sus marcas y la revisión**

- **RF-G34.** En la barra, en el resumen y al revisar, los cambios del árbol deben contarse y leerse así:

| Cuenta como un cambio | Qué puede decir |
|---|---|
| Una postura | Nombre, religiones, documentos y eventos. Si es nueva, también la pregunta de la que sale, su respuesta y su aclaración |
| Una pregunta | Texto formal, texto coloquial, documentos y eventos. Si es nueva, también la postura de la que sale |
| Una respuesta | Su texto, su aclaración y la postura a la que lleva |
| Una unión | La postura y la pregunta que se unen o se separan |

- **RF-G35.** Al borrar una rama, el resumen debe decir cada postura y cada pregunta que se va, no solo la que se borró.
- **RF-G36.** Mover una tarjeta, cambiar su tamaño o abrir y cerrar ramas no cambia el contenido: no se cuenta, no se marca y no se envía.
- **RF-G37.** La marca debe ir en la tarjeta de la postura o de la pregunta que cambió. Si lo que cambió es una respuesta o una unión, se marca la tarjeta de su pregunta, y la línea toma el color de lo que pasó.
- **RF-G38.** Una propuesta debe revisarse en Exploración libre, con las tarjetas como las ve cualquier visitante. Al ir a un cambio se abre la ruta completa hasta su tarjeta, aunque su rama estuviera cerrada.
- **RF-G39.** «Corregir» debe abrir Edición con la propuesta puesta (RF-L51 del análisis compartido). Elegir Edición en la lista de vistas durante una revisión la cierra sin decidir nada.
- **RF-G40.** `Ctrl`+`Z` no debe deshacer un envío, un guardado como oficial ni una decisión. Después de cualquiera de ellos, y al descartar el borrador, los pasos para deshacer empiezan de nuevo.
- **RF-G41.** Las demás vistas, el Cuestionario, su reporte, Creencias y Comparar deben usar el árbol tal como lo ve esa persona, con su borrador. Lo que no es oficial lleva también ahí su sello, junto al texto, con la misma leyenda que en la gráfica. Lo que se copia o se descarga de Comparar, donde no cabe un sello, lo dice con palabras.

## G.2 Reglas y casos límite

- Al quitar del borrador una postura o una pregunta nueva, se quita también lo que se colgó de ella. Al quitar un borrado, regresa la rama completa.
- *(Propuesta)* El archivo con la estructura (RF-A29) lleva solo el contenido oficial, porque su formato no tiene cómo señalar lo que no lo es.

- Una postura está vacía si no tiene nombre, religiones, vínculos, preguntas ni nada debajo. Una pregunta está vacía si no tiene texto, vínculos ni respuestas.
- Una pregunta deja de ser compartida al quedarle una sola postura.
- No se elige cuál postura de una pregunta compartida es la principal.
- Si un documento vinculado ya no está publicado, aplica la regla de vínculos inexistentes de la parte A.

## G.3 Criterios de aceptación

- **(RF-G1, RF-G2)** Un visitante cambia un nombre, recarga y lo sigue viendo. Lo envía sin descargar nada.
- **(RF-G3, RF-G4)** El Product Owner ve la propuesta sobre el árbol y, al aprobarla, el árbol oficial solo cambia en eso.
- **(RF-G5 a RF-G8, RF-G10 a RF-G14)** Una postura con una pregunta ocupa dos tarjetas. Un texto cuya última línea tiene una sola palabra se ve completo. Al alejarse queda solo el título.
- **(RF-G9, RF-G33)** Al escribir parte de un título aparece el documento, se vincula y se ve en el detalle y en el análisis. Al quitarlo desaparece de ambos. Lo mismo con un evento, y las dos cosas también en un teléfono, tocando la lista.
- **(RF-G15 a RF-G17)** Al crear una postura se puede escribir su respuesta de inmediato, y un texto largo se ve completo mientras se escribe y al terminar.
- **(RF-G18 a RF-G23)** Unir pregunta con pregunta no se permite. Al desconectar un nodo con hijos aparecen las tres opciones, y «Asignar padre» funciona o se cancela sin perder nada. La raíz no ofrece borrarse.
- **(RF-G24 a RF-G29)** La unión se logra por todas las formas. Los intentos inválidos no cambian nada. Quitar una de tres uniones deja las otras dos. En un teléfono se une una pregunta a una postura que estaba fuera de la pantalla, y se quita esa unión.
- **(RF-G30, RF-G31)** Cada operación anterior se deshace y se rehace.
- **(RF-G32)** Explorar una postura profunda en Edición deja abierta la ruta completa.
- **(RF-G34 a RF-G37)** Se agrega una postura con su respuesta, se corrige otra respuesta, se une una pregunta a otra postura y se borra una rama de tres tarjetas. El resumen dice cada cambio con su nombre, y cada tarjeta y cada línea llevan su color. Mover una tarjeta no suma ningún cambio.
- **(RF-G38, RF-G39)** El Product Owner abre una propuesta sobre una rama cerrada, y la rama se abre hasta la tarjeta marcada. Desde ahí la corrige en Edición y regresa a revisarla.
- **(RF-G40)** Después de enviar, `Ctrl`+`Z` no trae de vuelta el borrador ni cambia la propuesta.
- **(RF-G41)** Con una pregunta corregida sin enviar, el Cuestionario muestra el texto nuevo con su sello. En Creencias y en Comparar también lo lleva, y el archivo que se descarga dice que es un cambio sin enviar.

---

# Parte H. Análisis profundo

## H.1 Requisitos

**Contenido**

- **RF-H1.** Debe mostrar el análisis de la pregunta o postura seleccionada. Sin selección, pide que se elija una.
- **RF-H2.** En el Cuestionario debe abrirse desde una tarjeta «Análisis de la pregunta» y cambiar al avanzar a otra.
- **RF-H3.** Un documento de análisis debe poder verse de tres formas, y alternar entre ellas:
  - **Markdown:** el documento completo, como texto.
  - **Argdown:** los enunciados, argumentos y relaciones, ordenados como un documento, con la misma tipografía y tema que la forma Markdown y los colores del diagrama. Se usa [Argdown](https://argdown.org) porque es la notación en que ya se generan.
  - **Diagrama:** el mapa de los argumentos.
- **RF-H4.** En la forma Argdown debe poder verse el código.
- **RF-H5.** La forma Markdown no debe repetir el código que se muestra en las otras dos.
- **RF-H6.** Si hay varios documentos de análisis, deben poder verse todos, conservando la forma elegida al cambiar de uno a otro.
- **RF-H7.** Si no hay documento de análisis, debe decirlo e invitar a aportar uno, también en la tarjeta del Cuestionario.
- **RF-H8.** Si el documento no tiene diagrama, debe mostrar el texto, avisarlo e invitar a aportar.
- **RF-H9.** Los documentos vinculados que no son análisis deben ir aparte, en «Recursos para profundizar». Las plantillas no se muestran.
- **RF-H10.** Las conclusiones de un análisis siempre deben presentarse como provisionales.
- **RF-H11.** Una postura no debe abrir por sí sola el análisis de la pregunta que lleva a ella.
- **RF-H12.** Si esa pregunta, o la antecesora más cercana, tiene análisis, debe preguntarse si se quiere analizar esa disyuntiva, con un botón para abrirlo y otro para volver a la postura.
- **RF-H13.** Los enlaces a otra parte del mismo documento deben llevar ahí dentro del panel, sin cambiar la dirección de la página. Los demás se abren en otra ventana. Las marcas técnicas que deja Google Docs en los encabezados no se muestran.
- **RF-H14.** Los eventos vinculados deben mostrarse en «En la línea del tiempo», aunque no haya análisis, con el año, el título, la descripción corta y un botón para ir al evento. Sin eventos, la sección no aparece.
- **RF-H15.** El sistema debe poder sugerirle al Product Owner eventos que podrían vincularse, porque su título aparece en una pregunta, una postura o su documento. Solo sugiere.

**Convivencia con el árbol**

- **RF-H16.** Con el análisis abierto, el árbol debe seguir visible y poder moverse, acercarse y seleccionarse. Al seleccionar otro nodo cambia el análisis.
- **RF-H17.** Debe poder irse al árbol y regresar con una sola acción cada vez, conservando el documento, la forma y la posición de lectura.
- **RF-H18.** El ancho debe poder ajustarse, y debe haber una forma ampliada para leer que deje visible parte del árbol. En un teléfono ocupa toda la pantalla y se contrae para ver el árbol.
- **RF-H19.** El título y el selector de formas deben quedar siempre visibles.

**Diagrama**

- **RF-H20.** De lejos cada nodo debe mostrar solo un título corto. Al acercarse, el título se desvanece y aparece el texto completo dentro de la misma caja, a un tamaño cómodo de leer. Si el título ya es el texto completo, no cambia.
- **RF-H21.** Un clic o un toque en un nodo debe acercarlo hasta que su texto completo se lea.
- **RF-H22.** Debe poder moverse arrastrando, acercarse con la rueda o con dos dedos, y ajustarse a la vista con botones, un doble clic o un doble toque fuera de los nodos. Moverlo no afecta al árbol, ni al revés.
- **RF-H23.** Ningún texto debe salirse de su caja, en ningún dispositivo ni con ninguna fuente.
- **RF-H24.** Lo que está a favor y lo que está en contra debe distinguirse por color y por trazo (en contra, discontinuo), con buen contraste en los dos temas.

**Idioma**

- **RF-H25.** Las tres formas y todos los textos deben mostrarse en el idioma elegido. Lo que todavía no tenga traducción se muestra en su idioma original.

## H.2 Reglas y casos límite

- Las imágenes del documento se muestran en la forma Markdown si están disponibles.
- Un vínculo interno cuyo destino no existe no hace nada.
- Una tarjeta que reúne una postura y su pregunta reúne los documentos de ambas, sin repetir.
- Cuando se actualiza la copia de un documento, las tres formas muestran la versión nueva.
- Con «reducir movimiento» activado, los cambios del diagrama son inmediatos.

## H.3 Criterios de aceptación

- **(RF-H1, RF-H2)** Sin selección se pide una. En el Cuestionario la tarjeta abre el análisis, y avanzar lo cambia.
- **(RF-H3 a RF-H6)** En una pregunta con análisis se alterna entre las tres formas y el texto no muestra el código. Con dos análisis, la forma elegida se conserva al cambiar.
- **(RF-H7 a RF-H9)** Una pregunta sin documento invita a aportar. Una con un análisis y una definición muestra la definición aparte.
- **(RF-H10)** Ningún análisis presenta sus conclusiones como definitivas.
- **(RF-H11, RF-H12)** Una postura no abre el documento sola: ofrece analizar su pregunta y permite volver.
- **(RF-H13)** Un enlace interno desplaza el panel. Uno externo abre otra ventana.
- **(RF-H14, RF-H15)** Un evento vinculado aparece en los dos idiomas y lleva al evento. Las sugerencias no cambian nada por sí solas.
- **(RF-H16 a RF-H19)** Con el diagrama abierto se mueve el árbol, se va a él y se vuelve al mismo punto. En un teléfono, el selector sigue visible al final de un documento largo.
- **(RF-H20 a RF-H24)** En un teléfono, los textos quedan dentro de sus cajas al acercar cualquier nodo. En gris se distinguen las relaciones a favor y en contra.
- **(RF-H25)** Al cambiar a inglés cambian las tres formas.

---

# Parte I. Argumentos y diagramas a partir de los documentos

Los documentos de análisis se escriben en Google Docs con una plantilla. De ellos salen los argumentos de cada postura para las formas Argdown y Diagrama. Cómo se traen, cada cuándo, qué pestañas se publican y cómo se traducen está en [el análisis compartido](../../specs/analisis-req-func.md).

## I.1 Requisitos

**Qué documentos**

- **RF-I1.** Deben leerse los documentos de análisis de apologética que trae la plataforma. Las plantillas y sus copias se ignoran.
- **RF-I2.** Para producir un diagrama, un análisis debe enfrentar **exactamente dos posturas**, cada una con al menos un argumento a favor o en contra. Con una está incompleto, y con tres o más es otro tipo de documento. Lo demás es opcional.
- **RF-I3.** Un documento que no lo cumple debe mostrarse como texto, sin diagrama, y el maintainer debe poder saber por qué. No impide que se procesen los demás.
- **RF-I4.** Si un documento cumple RF-I2 y se queda sin diagrama por una falla, debe tratarse como error, con el motivo y el documento, y conservar el diagrama anterior.
- **RF-I5.** En un documento con varias pestañas publicadas, cada una debe tratarse como un análisis aparte, y verse dónde empieza.

**Cómo se reconoce la estructura**

- **RF-I6.** Las secciones deben reconocerse por su nombre, sin importar el nivel del título, la numeración, las mayúsculas, los acentos, el singular o plural ni la sangría. Las posturas pueden estar en el primer nivel o dentro de una sección que las agrupe, como «Árbol Dialéctico».
- **RF-I7.** Estos nombres deben reconocerse como la misma sección:

| Sección | En español | En inglés |
|---|---|---|
| A favor | «A favor», «Argumentos a favor» | «In favor», «Arguments in favor» |
| En contra | «En contra», «Argumentos en contra» | «Against», «Arguments against» |
| Versículos | «Versículos», «Bíblicos», «Versículos bíblicos», «Argumentos bíblicos» | «Verses», «Biblical», «Biblical verses», «Bible verses», «Biblical arguments» |
| Ideas | «Ideas», «Metáforas», «Ideas o metáforas», «Ideas y metáforas», «Otros», «Otros argumentos» | «Ideas», «Metaphors», «Ideas or metaphors», «Ideas and metaphors», «Others», «Other arguments» |
| Conclusiones | «Conclusiones», «Conclusiones del Análisis», «Conclusiones Provisionales del Análisis» | «Conclusion» |

- **RF-I8.** El texto de ejemplo de la plantilla no debe tomarse como contenido, en ninguno de los dos idiomas. Una postura que solo tiene ese texto, o que conserva el nombre de ejemplo («Idea1»), no cuenta.

**Qué debe contener**

- **RF-I9.** Cada postura debe aparecer con su nombre y su definición, si la tiene. Las dos quedan marcadas como contrarias.
- **RF-I10.** Cada elemento de «A favor» debe apoyar a su postura y cada uno de «En contra», atacarla. Se conserva si viene de versículos o de ideas, la cita con su enlace y su argumentación.
- **RF-I11.** Cada réplica (`R:`) debe atacar al argumento que contesta, a cualquier profundidad. Bajo la definición de una postura, ataca a la postura.
- **RF-I12.** Un título que agrupa argumentos debe producir un grupo que los contiene.
- **RF-I13.** Las conclusiones deben ser la resolución provisional del análisis. Si no hay, se indica que está pendiente.
- **RF-I14.** Un argumento que empieza con `[Conjunto]` (`[Joint]`) debe tratarse como la conclusión de sus elementos, que son premisas que solo valen juntas. Una réplica bajo una premisa la ataca a ella, y bajo el argumento, al razonamiento.
- **RF-I15.** Un argumento que empieza con `[Múltiple]` (`[Multiple]`) debe tratarse como la base de la que salen varias conclusiones, y cada una apoya o ataca a la postura según su lado. También se aceptan los nombres anteriores: `[Varias conclusiones]` y `[Multiple conclusions]`.
- **RF-I16.** Las marcas solo deben contar si los corchetes están escritos a mano. La palabra puede llevar un enlace a su definición, pero un enlace solo no es una marca. Sin marca, cada elemento es un argumento independiente.
- **RF-I17.** Si el mismo argumento aparece en dos lugares, debe avisarse dónde, sin unirlos.

**Títulos del diagrama**

- **RF-I18.** El título de cada nodo debe salir de la primera regla que aplique:
  1. El que escribió el autor al inicio: `[Título: …]` o `[Title: …]`, después de `R:` y de otra marca. No se repite en el texto.
  2. La frase en negritas con que empieza, si no es solo la cita.
  3. En un versículo, la cita y el comienzo de la argumentación o, si no hay, el comienzo de la frase citada.
  4. Las primeras palabras.
- **RF-I19.** Un título no debe pasar de 60 caracteres, ni de 45 después de la cita. Se corta entre palabras y termina en «…». Los de réplicas empiezan con «R:». Los repetidos llevan número.
- **RF-I20.** El mismo documento debe dar siempre el mismo resultado. Los argumentos y los títulos salen de estas reglas, no de una inteligencia artificial.

**Idioma**

- **RF-I21.** Cada diagrama debe existir en español y en inglés, con la misma estructura en los dos.
- **RF-I22.** Un documento escrito en inglés, con su plantilla en inglés, debe procesarse igual.

**Instrucciones para quien escribe**

- **RF-I23.** La plantilla de análisis y las instrucciones para generar documentos con inteligencia artificial deben explicar, en español y en inglés, las marcas `[Conjunto]`, `[Múltiple]` y `[Título: …]`, con ejemplos. Viven en Google Docs, así que los cambios se le proponen al Product Owner.

**Calidad**

- **RNF-I1.** Todo el Argdown generado debe ser válido, en los dos idiomas.

## I.2 Reglas y casos límite

- Un elemento vacío no produce argumento. Las imágenes no aparecen en el diagrama. Un enlace roto conserva su texto.
- Un encabezado de más de 90 caracteres, o que está más adentro que su «A favor» o «En contra», es un argumento y nunca una postura.
- Si un documento tiene varios análisis, se convierten los que cumplen y se avisa de los demás.
- El mismo argumento significa el mismo texto sin contar formato, acentos, mayúsculas ni espacios.

## I.3 Criterios de aceptación

- **(RF-I1 a RF-I4)** Un documento con dos posturas produce diagrama. Uno con una o con tres se muestra como texto y se informa el motivo. Uno inválido no detiene a los demás, y una falla conserva el diagrama anterior.
- **(RF-I5)** Dos pestañas publicadas producen dos análisis.
- **(RF-I6, RF-I7)** Un mismo documento escrito con cualquiera de los nombres de la tabla, con sangría irregular o con las posturas en otro nivel produce el mismo resultado.
- **(RF-I8)** La plantilla sin llenar no produce diagrama.
- **(RF-I9 a RF-I13)** Un documento de prueba produce dos posturas contrarias con sus argumentos del lado correcto, réplicas a tres niveles, un grupo y su resolución.
- **(RF-I14 a RF-I16)** Con `[Conjunto]` y dos elementos hay dos premisas y una conclusión. Con `[Múltiple]`, una base y dos conclusiones. Con solo un enlace, argumentos independientes.
- **(RF-I17)** Un argumento repetido produce un aviso que nombra ambos lugares.
- **(RF-I18 a RF-I20)** Cada regla produce el título esperado y ninguno pasa de 60 caracteres. Generarlo dos veces da el mismo resultado.
- **(RF-I21, RF-I22)** El diagrama en inglés tiene la misma forma que el español, sin importar en qué idioma se escribió el documento.
- **(RF-I23)** La plantilla y las instrucciones incluyen las tres marcas.
- **(RNF-I1)** Todos los Argdown generados pasan la validación.

---

# Parte J. Barra, bienvenida, guardar y compartir

## J.1 Requisitos

**Barra superior**

- **RF-J1.** La barra debe ser la común de la plataforma (RF-B10 a RF-B13 del [análisis compartido](../../specs/analisis-req-func.md)). Al centro lleva la vista, y como controles propios: ajustar, reorganizar, creencias, exportar y borrar todo. El regreso a la vista anterior va debajo del menú. Los resaltados y la rama que se está explorando aparecen debajo de la barra solo cuando los hay.
- **RF-J2.** Debe mostrar cuántos nodos hay a la vista.
- **RF-J3.** Las acciones principales deben tener atajos, indicados en su ayuda: `F` ajustar, `R` reorganizar, `A` cambiar de vista (también `Ctrl`+flechas), `H` encuadrar lo resaltado, `C` creencias y `T` tema. No actúan mientras se escribe ni con el menú de la plataforma abierto.
- **RF-J4.** El idioma y el tema deben seguir [el análisis compartido](../../specs/analisis-req-func.md). Todo el contenido del árbol debe estar en los dos idiomas.

**Bienvenida y música**

- **RF-J5.** Al cargar la página, y solo entonces, debe aparecer una frase célebre con su autor sobre la búsqueda de la verdad. Sale en grande medio segundo después, se mueve con suavidad a una esquina y se desvanece. Las frases rotan y no deben ser lemas de una escuela.
- **RF-J6.** El árbol debe conservar su propia música, en silencio al inicio y al 10 % de volumen, con el control común de la plataforma. Un enlace puede pedir que empiece sonando.

**Guardar**

- **RF-J7.** «Borrar todo» debe devolver el árbol a su estado inicial (respuestas, resaltados, anclajes y cambios propios), después de confirmar y decir cuánto se borrará. No toca el idioma, el tema, el nombre, el contenido oficial ni las propuestas ya enviadas.
- **RF-J8.** El navegador debe recordar las respuestas y su certeza, lo abierto, los resaltados, los anclajes, la posición de la vista, la vista elegida y los cambios de Edición que no se han enviado.

**Compartir y exportar**

- **RF-J9.** Debe poder compartirse la vista actual con un enlace que reproduzca las respuestas, los resaltados, lo marcado para comparar, la vista elegida, la posición, el idioma, el tema y la música. La certeza no se incluye.
- **RF-J10.** Un enlace anterior debe traducirse al nuevo y abrir la misma vista: respuestas, resaltados, creencias, posturas, vista, idioma, tema y música. Como los enlaces anteriores señalan cada pregunta y postura con un número que depende de su lugar en el árbol (`Q1`, `P5`), el traslado debe guardar a qué pregunta o postura corresponde cada número. Lo que no tenga equivalencia se ignora, y el árbol abre con lo demás. La posición exacta de la cámara puede perderse: el árbol se ajusta a lo que se ve.
- **RF-J11.** Debe poder descargarse lo que se ve como SVG y PNG, con los colores de la pantalla.
- **RF-J12.** Debe poder exportarse la estructura del árbol (RF-A29). Es una copia para quien la quiera, no la forma de proponer.

**Teléfono**

- **RF-J13.** Todas las vistas, el panel y la barra deben poder usarse en un teléfono. *(Forma actual: en 860 px o menos la barra ocupa dos renglones.)*

## J.2 Reglas y casos límite

- Si algo guardado ya no existe en el árbol, se ignora sin error.
- Si el contenido oficial cambió, se conservan las respuestas que siguen siendo válidas.
- Si el navegador impide que la música suene sola, empieza con la primera acción de la persona.
- Sin conexión con el servidor local, el árbol se consulta completo con la copia publicada.

## J.3 Criterios de aceptación

- **(RF-J1 a RF-J3)** Todos los controles están en la barra y sus atajos funcionan, salvo al escribir o con el menú abierto.
- **(RF-J4)** Al cambiar el idioma o el tema, todo cambia sin recargar y sin mover la vista.
- **(RF-J5, RF-J6)** La frase aparece solo al cargar. La música empieza en silencio y el control funciona al primer clic. Con el enlace indicado, suena.
- **(RF-J7, RF-J8)** Al recargar todo está como estaba. «Borrar todo» pide confirmación y también quita los resaltados.
- **(RF-J9)** El enlace abierto en otro navegador muestra lo mismo, también en Árbol completo.
- **(RF-J10)** Un enlace del sitio anterior, con respuestas, resaltados y creencias, abre en el nuevo con lo mismo. Uno que menciona algo que ya no existe abre con lo demás, sin error.
- **(RF-J11, RF-J12)** Las imágenes tienen los colores de la pantalla. La estructura exportada contiene el mismo árbol.
- **(RF-J13)** En un teléfono se puede contestar el Cuestionario, abrir ramas, usar el panel y leer un análisis.
