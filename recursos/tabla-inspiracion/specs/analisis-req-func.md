# Tabla comparativa sobre la inspiración y el origen del texto bíblico: análisis

Este documento convierte [los requerimientos de la tabla](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- **No es un documento cerrado.** Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal-vault/tree/main/recursos/diagramas/tabla-inspiracion). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* puede resolverse de otra manera si cumple lo mismo.

Cada requisito lleva la letra de su parte y un número.

## 1. Objetivo

Que cualquier persona pueda **explorar**, y no solo leer, las diferencias entre diez posturas sobre el origen del texto bíblico: cuáles compara, en qué criterios y dónde están las diferencias reales.

El problema no es la cantidad de datos. Cada celda es una oración, la tabla no cabe en ninguna pantalla y al desplazarse se pierde de vista qué postura se está leyendo.

## 2. Alcance

**Incluye:** el contenido de la tabla, elegir posturas y criterios, comparar, voltear, leer, compartir y verla en teléfono.

**No incluye:**

- Exportar a CSV, Markdown o imagen, imprimir y buscar texto.
- Editar o proponer cambios desde la página.
- Reordenar las posturas.
- Lo que comparten todas las funcionalidades: menú, direcciones, traducción, idioma y tema. Está en [el análisis compartido](../../../specs/analisis-req-func.md).

Es la primera herramienta de **Recursos**, que después recibirá otras.

### Dos formas de hacerlo

| Opción | A favor | En contra |
|---|---|---|
| **Copiar la tabla actual y ajustar su diseño** (recomendada) | Conserva los detalles que ya funcionan | Hay que adaptar su aspecto y conectarla con el menú, el idioma y el tema comunes |
| **Hacerla desde cero** | Queda construida igual que el resto | Es más trabajo para llegar a lo mismo |

Las dos son válidas si cumplen los requisitos.

## 3. Términos

| Término | Significado |
|---|---|
| **Postura** | Cada una de las diez posiciones que se comparan. |
| **Criterio** | Cada aspecto en el que se comparan. |
| **Eje** | Característica con la que se clasifican las posturas: alcance, objeto y método. |
| **Teopneustia** | La inspiración divina del texto. Ocho posturas la afirman y dos quedan fuera. |
| **Ficha** | Todos los criterios de una sola postura. |

## 4. Funciones actuales

Lista de lo que hace hoy la tabla, para confirmar qué se queda. **Se queda** significa que funciona igual que hoy.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| 10 posturas y 20 criterios, en dos idiomas | **Cambia**: quedan 19 criterios. Se quita «Respuesta a la pregunta diagnóstica», porque la página no dice cuál es la pregunta y la columna de al lado contesta lo mismo | RF-A1 a RF-A5 |
| Guía con la explicación de los ejes | Se queda | RF-A6 |
| Elegir posturas una por una, todas o por ejes | Se queda | RF-B1 a RF-B6 |
| Ocultar, mostrar y fijar criterios, y ajustar su ancho | Se queda | RF-B7 a RF-B13 |
| Voltear | Se queda | RF-B14 a RF-B16 |
| Colores de coincidencia y «Solo diferencias» | Se queda | RF-B17 a RF-B20 |
| Vista compacta o cómoda | Se queda | RF-C1 |
| Ficha de la postura al pulsar una celda | Se queda | RF-C2, RF-C3 |
| Etiquetas de color en los valores cortos | Se queda | RF-C4 |
| Fichas en teléfono | Se queda | RF-C5 |
| Compartir la vista y recordar la última | Se queda | RF-C6, RF-C7 |
| Abrirse con doble clic y sin conexión | **Cambia**: es una página de la plataforma. Funciona con el servidor local apagado, como las demás | RF-C8 |
| Español, inglés y los dos temas | Se queda, pero la elección vale para toda la plataforma | RF-C9 |
| Enlace desde el árbol | **Nuevo** | RF-C10 |

---

# Parte A. Contenido

## A.1 Requisitos

- **RF-A1.** La tabla debe tener 10 posturas y 19 criterios, además del nombre de cada postura.
- **RF-A2.** Todo el contenido actual debe pasar sin cambios, salvo la columna que se quita, en los dos idiomas. El inglés se escribió a mano y no se vuelve a traducir mientras no cambie el español.
- **RF-A3.** El contenido debe existir en un solo lugar: una corrección se hace una vez y se ve en la tabla y en la ficha.
- **RF-A4.** Las posturas deben conservar su orden, que recorre las combinaciones de los ejes, y dejar al final las dos que quedan fuera de la teopneustia. Ese corte debe verse.

| Número | Postura |
|---|---|
| 1 | Inspiración Plenaria Verbal Mecánica (Teoría del Dictado) |
| 2 | Inspiración Plenaria Verbal Orgánica (Concursal / Confluente) |
| 3 | Inspiración Plenaria Conceptual Mecánica |
| 4 | Inspiración Plenaria Conceptual Orgánica (Concursal / Confluente) |
| 5 | Inspiración Limitada (Parcial / Selectiva) Verbal Mecánica |
| 6 | Inspiración Limitada (Parcial / Selectiva) Verbal Orgánica (Concursal / Confluente) |
| 7 | Inspiración Limitada (Parcial / Selectiva) Conceptual Mecánica |
| 8 | Inspiración Limitada (Parcial / Selectiva) Conceptual Orgánica (Concursal / Confluente) |
| 9 | Postura de la Iluminación Divina |
| 10 | Postura de la Intuición Natural |

- **RF-A5.** Los criterios deben ir agrupados por tema, como hoy:

| Grupo | Criterios |
|---|---|
| Ejes | Prefijo, Alcance, Objeto, Método |
| Obra de Dios sobre el autor | Acción del Espíritu sobre el autor, ¿Comunica contenido nuevo?, Origen de las palabras, Origen del contenido, Papel de la personalidad del autor, Sujeto de la acción divina |
| Consecuencias sobre el texto | ¿El texto es Palabra de Dios?, Inerrancia implicada, Revelación proposicional, ¿Dentro de la teopneustia?, ¿Nivela la Biblia con otros escritos? |
| Diagnóstico | Diferencia respecto de otros creyentes, ¿Algo ajeno del autor en lo afirmado? |
| Recepción | Atestiguación |
| Síntesis | Descripción |

- **RF-A6.** La página debe explicar qué significan **alcance**, **objeto** y **método**, y que el prefijo no es un eje, sino el umbral que separa las ocho posturas de inspiración de las otras dos.

## A.2 Criterios de aceptación

- **(RF-A1 a RF-A5)** Las 190 celdas coinciden con las actuales, en los dos idiomas y en el mismo orden. El corte entre la octava y la novena postura se ve. Al corregir una celda cambia en la tabla y en la ficha.
- **(RF-A6)** La explicación se lee sin salir de la página.

---

# Parte B. Elegir y comparar

## B.1 Requisitos

**Posturas**

- **RF-B1.** Debe poder mostrarse y quitarse cada postura por separado, y todas de una vez.
- **RF-B2.** Siempre debe verse cuántas hay en la comparación.
- **RF-B3.** Para elegirlas, cada una debe tener un nombre corto formado por sus ejes, como «Plenaria · Verbal · Mecánica».
- **RF-B4.** Si no queda ninguna, la página debe decirlo y ofrecer mostrar las diez.
- **RF-B5.** Debe poder elegirse por valores de los ejes. Los de un mismo eje suman (Plenaria **o** Limitada) y los de ejes distintos restringen (Plenaria **y** Verbal).
- **RF-B6.** Elegir por ejes debe **reemplazar** la selección, que después se ajusta una por una. No es un segundo filtro, para que siempre haya una sola respuesta a «qué estoy viendo».

**Criterios**

- **RF-B7.** Debe poder ocultarse y mostrarse cualquier criterio, un grupo completo o todos. El nombre de la postura siempre se ve.
- **RF-B8.** Un criterio debe poder ocultarse desde su encabezado y volver a mostrarse desde un menú.
- **RF-B9.** Un criterio debe poder fijarse. Pasa al inicio, junto al nombre de la postura y bajo el título «Fijadas», y no se pierde al desplazarse.
- **RF-B10.** Los encabezados deben seguir a la vista al desplazarse hacia abajo.
- **RF-B11.** Si lo fijado no dejaría espacio para desplazarse, la página debe impedirlo y avisar.
- **RF-B12.** El ancho de cada columna debe poder ajustarse arrastrando su borde, y devolverse a su ancho automático. El automático es el más angosto en que los textos de la columna, con su título, caben en tres líneas. Los controles del encabezado no la hacen más ancha.
- **RF-B13.** Los controles de los encabezados deben poder usarse también en una pantalla táctil.

**Voltear**

- **RF-B14.** Debe poder voltearse la tabla: los criterios pasan a filas y las posturas a columnas. Así, las diez posturas deben verse de una vez, sin desplazarse a los lados, en una pantalla de 1920 de ancho o más, como una 4K con cualquier escala usual.
- **RF-B15.** Con la tabla volteada se fijan posturas en lugar de criterios.
- **RF-B16.** Lo fijado y los anchos deben guardarse por separado para cada orientación, y voltear no debe perder ningún ajuste.

**Diferencias**

- **RF-B17.** Con dos o más posturas debe distinguirse de un vistazo en qué criterios coinciden todas y en cuáles difieren, con una leyenda. *(Forma actual: verde y rojo.)* No debe depender solo del color.
- **RF-B18.** Dos posturas coinciden en un criterio solo si el texto es idéntico. No se interpretan equivalencias.
- **RF-B19.** Debe haber un modo **«Solo diferencias»** que oculte los criterios en que todas coinciden y diga cuántos oculta.
- **RF-B20.** Si no ocultaría ninguno, o hay menos de dos posturas, debe avisar en lugar de no hacer nada.

## B.2 Criterios de aceptación

- **(RF-B1 a RF-B4)** Quitar todas muestra el aviso. Agregar tres deja esas tres en su orden.
- **(RF-B5, RF-B6)** Plenaria y Verbal deja dos posturas. Agregar Mecánica deja una. Después se puede sumar otra a mano.
- **(RF-B7 a RF-B13)** Ocultar y volver a mostrar un grupo devuelve sus columnas al mismo lugar. Un criterio lejano, al fijarlo, aparece junto al nombre. Con demasiados fijados aparece el aviso.
- **(RF-B14 a RF-B16)** Voltear dos veces deja todo igual. Volteada, con las diez posturas y una ventana de 1920, no hay desplazamiento horizontal.
- **(RF-B17 a RF-B20)** Con dos posturas, «Solo diferencias» oculta exactamente los criterios de texto idéntico. Con las diez avisa que no hay nada que ocultar. En gris se distinguen los que coinciden.

---

# Parte C. Leer y compartir

## C.1 Requisitos

- **RF-C1.** Al inicio la tabla debe ser compacta, con tres líneas como máximo en todas las celdas, incluidos los nombres de las posturas en su columna, y las que no quepan, recortadas. Debe poder cambiarse a una vista cómoda con todo el texto.
- **RF-C2.** Un clic en una celda debe abrir la ficha completa de esa postura, con los 19 criterios por grupo, incluidos los ocultos.
- **RF-C3.** La ficha debe abrirse en el criterio pulsado, resaltado.
- **RF-C4.** Los valores cortos que se repiten deben verse como etiquetas de color: dentro de la teopneustia (Sí, No) y atestiguación (Amplia, Moderada, Escasa, Histórica).
- **RF-C5.** En un teléfono, cada postura debe presentarse como una ficha con sus criterios apilados. Los controles siguen disponibles y lo oculto no aparece.
- **RF-C6.** El enlace debe guardar las posturas y criterios visibles, lo fijado, los anchos, la orientación, la densidad, «Solo diferencias» y el idioma. Un botón lo copia y lo confirma.
- **RF-C7.** Al volver sin un enlace debe recuperarse la última vista.
- **RF-C8.** La tabla debe funcionar aunque el servidor local esté apagado.
- **RF-C9.** El idioma y el tema deben seguir el análisis compartido, y cambiarlos no debe mover la tabla ni perder la selección.
- **RF-C10.** El árbol debe poder enlazar a la tabla desde sus preguntas y posturas sobre la inspiración.

## C.2 Criterios de aceptación

- **(RF-C1 a RF-C4)** En vista compacta ninguna celda pasa de tres líneas, y al pulsarla se lee completa, con los criterios ocultos incluidos.
- **(RF-C5)** En un teléfono hay una ficha por postura, sin los criterios ocultos.
- **(RF-C6, RF-C7)** El enlace abierto en otro navegador muestra la misma vista. Al volver sin enlace está la última usada.
- **(RF-C8, RF-C9)** Con el servidor apagado se abre completa. Al cambiar de idioma siguen las mismas columnas.
- **(RF-C10)** Desde una pregunta del árbol sobre la inspiración se llega a la tabla.

---

## 5. Pendiente del Product Owner

- **La agrupación de los criterios** (RF-A5) está marcada en la especificación anterior como pendiente de revisión doctrinal. Mientras tanto se queda como está.
