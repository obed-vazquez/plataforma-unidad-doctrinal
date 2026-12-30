# Libros de la Biblia: análisis

Este documento convierte [los requerimientos de los libros de la Biblia](requerimientos-prd-narrative.md) en requisitos que se pueden comprobar uno por uno.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Este documento es del análisis: no define el diseño ni el código.
- **No es un documento cerrado.** Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal-vault/tree/main/recursos/diagramas/libros-biblia). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
- **Dice qué se necesita, no cómo construirlo.** Lo marcado como *(forma actual)* describe cómo se resuelve hoy y puede cambiarse por algo que cumpla mejor el requisito, sobre todo RNF-A1.

Cada requisito lleva la letra de su parte y un número: `RF` para lo que hace la gráfica y `RNF` para la calidad con que lo hace.

## 1. Objetivo

Que cualquier persona pueda ver y comparar, en una sola gráfica, cómo las distintas tradiciones cuentan, nombran, agrupan y numeran los libros de la Biblia, incluidos los de todas las culturas y grupos religiosos que existen o han existido, junto con los datos de cada libro.

## 2. Alcance

**Incluye:** los libros y sus datos, las tradiciones, la gráfica que las compara y las acciones para ordenar, agrupar, elegir columnas, compartir y descargar.

**No incluye:**

- Leer el texto de los libros, que corresponde a la Biblia.
- Proponer cambios desde la página.
- Lo que comparten todas las funcionalidades: menú, direcciones, traducción, idioma y tema. Está en [el análisis compartido](../../specs/analisis-req-func.md).

Es una funcionalidad propia, no parte de Recursos.

### Dos formas de hacerlo

| Opción | A favor | En contra |
|---|---|---|
| **Copiar la gráfica actual y ajustar su diseño** (recomendada) | Conserva los detalles que no están escritos en ningún documento | Hay que adaptar su aspecto y conectarla con el menú, el idioma y el tema comunes |
| **Hacerla desde cero** | Queda construida igual que el resto | Es fácil perder detalles y cambiar demasiado |

Las dos son válidas si cumplen los requisitos.

## 3. Términos

| Término | Significado |
|---|---|
| **Orden** o **tradición** | Un listado de libros con su forma de contarlos, nombrarlos, agruparlos y ordenarlos, junto con todos los que lo adoptan. «Orden» pone el enfoque en el listado y «tradición», en quienes lo adoptan. |
| **Grupo** | Cada iglesia, comunidad, edición, manuscrito o lista antigua que adopta un orden. |
| **Escrito** o **renglón** | Un texto en su unidad más pequeña. 1 Samuel y Susana son escritos distintos. |
| **Caja** | Un libro tal como lo cuenta un orden. Puede abarcar varios escritos: en el orden hebreo, «Samuel» abarca 1 y 2 Samuel. |
| **Agrupación mayor** | Conjunto de libros que define un orden, como Torá, Profetas y Escritos. |
| **Dato** | Lo que se sabe de un escrito: autor, idioma, fecha y demás. |

## 4. Funciones y contenido actuales

### 4.1 Funciones

Lista de lo que hace hoy la gráfica, para confirmar qué se queda. **Se queda** significa que funciona igual que hoy.

| Función de hoy | En la plataforma | Requisitos |
|---|---|---|
| Tradiciones en columnas, con cajas y llaves | Se queda | RF-D1 a RF-D13 |
| Columna «Escritos» | Se queda | RF-D3, RF-D4 |
| Columnas de datos y línea del tiempo de fechas | Se queda | RF-D5 a RF-D8 |
| Cajas enteras y, si no hay remedio, en pedazos | Se queda | RF-D14 a RF-D17 |
| Marcar lo que les falta a las demás («no está aquí») | Se queda | RF-D18 |
| Ordenar por una o varias columnas | Se queda | RF-E1 a RF-E6 |
| Agrupar por un dato | Se queda | RF-E7 a RF-E9 |
| Agregar, quitar y mover columnas, con menú en cada una | Se queda | RF-E10 a RF-E17 |
| Ocultar los libros que no están en una tradición | Se queda | RF-E18 |
| Detalle al señalar, que se fija con un clic | Se queda | RF-E19 a RF-E22 |
| Leyenda y notas | Se queda | RF-E23 |
| Pantalla completa, zoom, arrastre y vista inicial | Se queda | RF-E24 a RF-E26 |
| Enlace que guarda la vista | Se queda | RF-E27, RF-E28 |
| Descargar como SVG y PNG con código QR | Se queda | RF-E29 a RF-E31 |
| Comprobación de que las cuentas cuadran | Se queda | RF-C13 |
| Español, inglés y los dos temas | Se queda, pero la elección vale para toda la plataforma | RF-E32 |

### 4.2 Contenido

| Qué | Cuánto |
|---|---|
| Escritos | 275: 66 canónicos, 12 deuterocanónicos, 9 adicionales ortodoxos, 11 adicionales etíopes, 2 que estuvieron en algún canon, 59 pseudoepígrafos del Antiguo Testamento, 79 apócrifos del Nuevo, 17 de Padres apostólicos y 20 perdidos |
| Órdenes | 28: 9 de toda la Biblia, 11 del Antiguo Testamento y 8 del Nuevo |

**Lo que falta completar, con prioridad baja.** Los requerimientos lo piden y hoy no está. Se hace al final o en otra iteración, y no detiene la publicación de la gráfica. Cada uno se completa con fuentes (RF-C4):

- La lista de **Orígenes**.
- La **Reina-Valera de 1602**.
- El Antiguo Testamento **siríaco** y el **armenio**. De ambos solo está el Nuevo.
- El canon **etíope reducido**, aparte del amplio.
- La **Vulgata** en manuscritos, si su orden difiere del de la Clementina, que sí está.

Además, el orden de la **Biblia del Oso** está reconstruido y falta cotejarlo con un facsímil.

---

# Parte A. Aspecto

## A.1 Requisitos

- **RNF-A1.** La gráfica debe ser visualmente atractiva. Es el requisito más importante: si otro choca con este, se busca cumplir ambos y, si no se puede, gana este.
- **RNF-A2.** Debe verse limpia, ordenada y legible con muchas columnas y muchos libros, en pantallas grandes y en teléfono, y en los dos temas.
- **RNF-A3.** Una misma cosa debe mostrarse siempre igual: nombres, símbolos, fechas, marcas y colores.

## A.2 Criterios de aceptación

- **(RNF-A1 a RNF-A3)** El Product Owner la revisa con la vista inicial, con todas las columnas y en teléfono, y la compara con la actual.

---

# Parte B. Libros y datos

## B.1 Requisitos

**Libros**

- **RF-B1.** Deben incluirse todos los textos que cualquier cultura, tradición o grupo religioso, de cualquier época, haya incluido en su Biblia, haya tenido como Escritura o haya relacionado con la Biblia. No hay límite de cantidad.
- **RF-B2.** Los 275 escritos actuales deben conservarse, con todos sus datos.
- **RF-B3.** Como comprobación de que no falta nada, debe estar al menos lo siguiente:
  1. Los 39 libros del Antiguo Testamento y los 27 del Nuevo.
  2. Los deuterocanónicos: Tobías, Judit, 1 y 2 Macabeos, Sabiduría, Eclesiástico, Baruc y la Carta de Jeremías, y las adiciones griegas a Ester y a Daniel.
  3. Los adicionales ortodoxos: 1 Esdras (3 Esdras en otras tradiciones), 2 Esdras (4 Esdras), Oración de Manasés, Salmo 151, 3 y 4 Macabeos, las Odas y cualquier otro.
  4. Los adicionales de la iglesia etíope y de otros cánones orientales: 1 Enoc, Jubileos, 1, 2 y 3 Meqabyan, 4 Baruc, Josippon, Sinodos, Libro de la Alianza, Clemente etíope, Didascalia y los demás.
  5. Los que estuvieron en algún canon y luego salieron: 3 Corintios, Carta a los Laodicenses, Pastor de Hermas, Epístola de Bernabé, 1 y 2 Clemente y Apocalipsis de Pedro.
  6. Los pseudoepígrafos del Antiguo Testamento, como mínimo los de *The Old Testament Pseudepigrapha* de J. H. Charlesworth.
  7. Los apócrifos del Nuevo Testamento, incluidos los gnósticos, como mínimo los de *New Testament Apocrypha* de W. Schneemelcher.
  8. Los Padres apostólicos: Didajé, 1 y 2 Clemente, cartas de Ignacio, Policarpo y su Martirio, Bernabé, Hermas, Diogneto y fragmentos de Papías.
  9. Los libros perdidos que la Biblia menciona, como el Libro de Jaser, el de las Guerras del Señor, las Crónicas de los reyes de Israel y de Judá, los escritos de Natán, Gad e Iddo, la carta a los Laodicenses de Colosenses 4:16 y la carta previa a los Corintios.
- **RF-B4.** Cada libro debe registrarse en su unidad más pequeña, para que cada orden lo junte a su manera. 1 y 2 Samuel son dos; las adiciones a Daniel son tres, aparte de Daniel; las adiciones a Ester son una, aparte de Ester; la Carta de Jeremías va aparte de Baruc; cada profeta menor es uno.

**Datos**

- **RF-B5.** Cada escrito debe tener, cuando existan:
  1. Nombre en español y en inglés.
  2. Nombre hebreo y su transliteración.
  3. Tema.
  4. Autor que la tradición le atribuye.
  5. Idioma original. Si son varios, todos. Si se perdió, el probable y aquel en que se conserva.
  6. Fecha aproximada.
  7. Testamento, sección y subsección.
  8. Tipo, y para quién.
  9. En qué órdenes aparece.
  10. Enlace a Wikipedia en los dos idiomas.
  11. Notas que expliquen algo especial.
- **RF-B6.** Los datos de los 66 libros deben coincidir con la hoja «Libros y Secciones de la Biblia» del Product Owner, pestaña «Tabla de libros».
- **RF-B7.** Lo que no esté en esa hoja debe completarse con fuentes, y cada dato completado debe poder rastrearse a la suya.
- **RF-B8.** Las divisiones de esa hoja deben ser las agrupaciones mayores del orden de 66 libros:
  - Testamento: Antiguo, Nuevo.
  - Sección: Historia, Poesía, Profecía.
  - Subsección del Antiguo: Torá / Ley / Pentateuco, Libros históricos, Libros poéticos, Profetas mayores, Profetas menores.
  - Subsección del Nuevo: Evangelios, Historia, Epístolas paulinas, Epístolas generales, Profecía.
- **RF-B9.** Una fecha debe poder ser un año, un rango con cada extremo exacto o estimado por separado, dos fechas alternativas (Abdías: 840 o 586 a. C.), una década, un siglo o desconocida, antes o después de Cristo.
- **RF-B10.** Un `~` antes de un año lo marca como estimado, a cada año por separado: en «~740–680 a. C.» solo el 740 es estimado.
- **RF-B11.** Un `*` al final marca cualquier otro dato incierto («Moisés*»), y el detalle explica por qué.
- **RF-B12.** «Desconocido» debe distinguirse de «no aplica», y los libros perdidos deben llevar la marca «perdido».

## B.2 Criterios de aceptación

- **(RF-B1 a RF-B4)** Están los 275 escritos actuales y cada punto de la lista.
- **(RF-B5 a RF-B8)** Los 66 libros coinciden con la hoja dato por dato. Un dato completado permite localizar su fuente.
- **(RF-B9 a RF-B12)** Hay al menos un escrito con cada forma de fecha y se muestra bien. «Desconocido» y «no aplica» no se confunden.

---

# Parte C. Tradiciones

## C.1 Requisitos

- **RF-C1.** Debe haber un orden por cada manera distinta de contar, agrupar u ordenar los libros. Si dos grupos lo hacen exactamente igual, comparten orden. Si difieren en algo, son dos.
- **RF-C2.** Cada orden debe llevar un nombre que lo describa y abarque a todos sus grupos, nunca el de uno solo. El de 39 + 27 libros no se llama «protestante».
- **RF-C3.** Debe poder verse qué grupos adoptan cada orden.
- **RF-C4.** Deben estar los 28 órdenes actuales y, como mínimo, los de estas fuentes, verificados. Los que la sección 4.2 marca como faltantes son de prioridad baja:

| Antiguo Testamento | Nuevo Testamento |
|---|---|
| Biblias hebreas impresas («Masorético impreso») | El usual de 27 libros |
| Códices tiberianos, como Alepo y Leningrado («Masorético tiberiano») | Códices griegos, uno por cada uno que difiera |
| Talmud, Bava Batra 14b | Biblia de Lutero |
| Josefo, *Contra Apión* 1.8 (22 libros: 5 / 13 / 4) | Peshitta siríaca de 22 libros |
| Melitón de Sardes, Orígenes y Jerónimo | Biblia armenia con 3 Corintios |
| Pentateuco samaritano | Biblia etíope de 35 libros |
| Septuaginta: Vaticano, Sinaítico y Alejandrino | Manuscritos latinos con Laodicenses |
| Vulgata y Vulgata Clementina | Fragmento Muratoriano |
| Biblias católicas actuales | Códice Claromontano |
| Biblias ortodoxas griegas y eslavas | Carta de Atanasio (367) |
| Peshitta siríaca | |
| Biblia armenia | |
| Biblia etíope, canon reducido y amplio | |
| Biblia de Lutero | |
| King James de 1611 | |
| Biblia del Oso (1569) y Reina-Valera de 1602 | |
| Biblias de 66 libros | |

- **RF-C5.** El orden de 66 libros debe existir completo, y además por separado su Antiguo Testamento (39) y su Nuevo Testamento (27).
- **RF-C6.** La descripción de los dos órdenes masoréticos debe aclarar que ambos son el texto masorético: uno en el orden de las Biblias hebreas impresas y otro en el de los códices de Tiberíades.
- **RF-C7.** Cada orden debe usar los nombres que él da a los libros. El mismo escrito se llama «1 Esdras», «3 Esdras» o «Esdras A» según el orden, y en uno griego 1 y 2 Samuel se llaman 1 y 2 Reinos.
- **RF-C8.** Cada caja debe abarcar exactamente los escritos que ese orden cuenta como un libro.
- **RF-C9.** Cada caja debe mostrar su número en su orden, continuo de principio a fin y sin reiniciar en cada sección. Los Doce lleva un solo número.
- **RF-C10.** Una caja que junta dos o más escritos debe mostrar cuántos son. Las demás no.
- **RF-C11.** Si una fuente da los libros pero no su secuencia, como Josefo, debe indicarse que es una reconstrucción y explicarse en el detalle. *(Forma actual: `*` en el número.)*
- **RF-C12.** Cada orden debe poder mostrar sus agrupaciones mayores.
- **RF-C13.** Debe comprobarse que los datos cuadran, y avisar si algo falla: 39 + 27 en el de 66 libros; 24 en el hebreo; 22 (5 / 13 / 4) en el de Josefo; números únicos y continuos; cada escrito, una vez por orden como máximo; y ninguna secuencia con huecos.

## C.2 Criterios de aceptación

- **(RF-C1 a RF-C6)** Cada fuente de la tabla, salvo las que siguen pendientes por su prioridad baja, tiene su orden o comparte uno idéntico, y muestra sus grupos. Protestantes y anabautistas aparecen en el de 66 libros.
- **(RF-C7 a RF-C10)** Esdras aparece como 4 cajas en la Biblia del Oso (Esdras, Nehemías, 3 y 4 Esdras), 2 en el de 66 libros y 1 en el hebreo y en el de Josefo. Los Doce muestra 12. Génesis no muestra número de escritos.
- **(RF-C11 a RF-C13)** Josefo está señalado como reconstrucción. Un dato alterado a propósito produce el aviso.

---

# Parte D. La gráfica

## D.1 Requisitos

**Columnas**

- **RF-D1.** Las tradiciones deben ir en columnas, una al lado de la otra, para ver de un vistazo cómo un libro se junta, se separa, cambia de nombre o desaparece.
- **RF-D2.** Cualquier tradición debe poder ir junto a cualquier otra: cada una agrupa directamente los escritos, no la columna anterior.
- **RF-D3.** Debe existir una columna **«Escritos»** con cada texto por separado. Cuando se ve, va siempre primero y todos los escritos tienen renglón.
- **RF-D4.** Con «Escritos» oculta, solo deben verse los escritos que tiene al menos una tradición visible.
- **RF-D5.** Autor, idioma, fecha, testamento, sección, subsección y tipo deben poder verse como columnas de **dato**, a la derecha de las tradiciones y distinguidas de ellas.
- **RF-D6.** Las columnas de dato deben mostrar el valor de cada escrito, renglón por renglón. Solo forman grupos cuando la persona lo pide.
- **RF-D7.** La fecha debe mostrarse junto con una barra en una línea del tiempo, del inicio al fin de su rango, con el extremo estimado difuminado y el seguro firme.
- **RF-D8.** La escala de esa línea debe dar más espacio al siglo I y marcar dónde cambia. *(Forma actual: de −1500 a 0, la mitad del ancho; de 0 a 100, un tercio; de 100 a 1600, el resto.)*

**Uniones y espacios**

- **RF-D9.** Debe verse con claridad qué escritos junta cada caja. *(Forma actual: una llave.)* Un escrito suelto no lleva línea.
- **RF-D10.** Si la columna de al lado no tiene un escrito, una línea punteada debe unirlo con la más cercana a la izquierda que sí.
- **RF-D11.** Las cajas que juntan escritos deben llevar color, con una familia por columna y un tono por caja. Las demás van en gris. El fondo de la página no debe verse a través de la gráfica.
- **RF-D12.** Los renglones deben ir juntos. Solo hay espacio donde cambia el grupo mayor de la primera columna, donde empiezan los escritos que ese orden no tiene y entre los grupos de un dato agrupado.
- **RF-D13.** Las agrupaciones mayores de la tradición de más a la izquierda deben ir a su izquierda, de la más amplia a la más específica. Las de las demás van a su derecha.

**Cajas enteras**

- **RF-D14.** Una caja no debe partirse sin motivo. Los escritos que una tradición visible junta deben ponerse juntos aunque no haya orden elegido. Manda primero el orden elegido y después las tradiciones de izquierda a derecha.
- **RF-D15.** Un escrito que el orden elegido no tiene, pero que otra columna junta con uno que sí tiene, debe ir justo después de ese, como Susana después de Daniel. Los demás van al final.
- **RF-D16.** Si una caja debe partirse, cada pedazo debe decir su parte («1/2», «2/2») y conservar el color, el número y el total. Al señalar uno se resaltan todos.
- **RF-D17.** Un escrito incluido en la caja de otro no debe ocupar renglón propio, salvo que alguna tradición visible lo tenga por separado, que «Escritos» esté visible o que se use RF-D18.
- **RF-D18.** En cada tradición debe poder activarse que se marque en las demás lo que les falta de ella, apagado al inicio. Las demás muestran un hueco con el nombre del escrito y «no está aquí». Esos huecos no parten las agrupaciones mayores.

## D.2 Criterios de aceptación

- **(RF-D1 a RF-D6)** Se ponen juntas dos tradiciones cualesquiera y sus cajas son correctas. Con «Escritos» oculta y solo el orden de 66 libros se ven 66 renglones.
- **(RF-D7, RF-D8)** Los libros del siglo I se distinguen entre sí en la línea del tiempo.
- **(RF-D9 a RF-D13)** Con el orden hebreo y el de 66 libros, el Nuevo Testamento se une con línea punteada a la columna que lo tiene. Testamento, sección y subsección se ven a la izquierda de la primera tradición.
- **(RF-D14 a RF-D18)** La caja de Daniel del católico moderno queda en una pieza y muestra 4. Con el orden hebreo, la caja de Josefo que junta Jueces y Rut queda en dos pedazos señalados. Con RF-D18 activado en el católico moderno, Tobías aparece como «no está aquí» en las Biblias de 66 libros.

---

# Parte E. Lo que se puede hacer

## E.1 Requisitos

**Ordenar y agrupar**

- **RF-E1.** Debe poder ordenarse por cualquier columna. Su botón pasa por tres estados: de arriba hacia abajo, de abajo hacia arriba y sin orden.
- **RF-E2.** Debe poder ordenarse por varias columnas. Cada una desempata a las anteriores y muestra su prioridad (1, 2, 3).
- **RF-E3.** Los escritos sin el dato por el que se ordena deben ir al final en los dos sentidos. Un rango de fechas se ordena por su punto medio.
- **RF-E4.** Sin orden elegido debe mandar la primera tradición, de izquierda a derecha, que muestre sus agrupaciones mayores. Si no hay ninguna, el orden de «Escritos».
- **RF-E5.** Al ordenar por una columna, los números de los libros en las demás deben seguir visibles.
- **RF-E6.** La barra debe tener un selector «Ordenar por», que deja una columna como único orden.
- **RF-E7.** También debe tener «Agrupar por», con «Sin agrupar» y los datos. Los escritos con el mismo valor quedan juntos en una caja, y solo se agrupa por uno a la vez.
- **RF-E8.** La fecha debe agruparse por periodo, desde la época de Moisés hasta el siglo VI en adelante.
- **RF-E9.** Al agrupar por idioma, los libros con varios idiomas forman su propio grupo («Hebreo y arameo»), y los que solo se conservan traducidos se distinguen.

**Columnas**

- **RF-E10.** Al abrir deben verse solo las Biblias de 66 libros con sus agrupaciones mayores, el Católico moderno, el Masorético impreso, el autor, el idioma y la fecha. No hay libros ocultos.
- **RF-E11.** Debe poder agregarse cualquier otra columna con un **+** para «Todos los escritos» y las tradiciones, que dice cuántos libros tiene cada una, y otro para los datos.
- **RF-E12.** Una tradición nueva debe aparecer a la derecha de las demás tradiciones.
- **RF-E13.** Debe poder quitarse cualquier columna desde su encabezado.
- **RF-E14.** Deben poder moverse las tradiciones entre tradiciones y los datos entre datos, arrastrando el encabezado. Se ve dónde caerá la columna y `Esc` cancela.
- **RF-E15.** En un teléfono, los controles del encabezado deben verse siempre y la columna se agarra con una pulsación larga. También debe poder moverse a la izquierda o a la derecha sin arrastrar.
- **RF-E16.** Cada columna debe tener un menú con sus acciones: ordenar solo por ella, agrupar por ella si es un dato, mostrar u ocultar sus agrupaciones mayores, RF-E18, RF-D18, mover y ocultar.
- **RF-E17.** Un clic en el título de una columna no debe cambiar nada. Señalarlo o tocarlo muestra qué grupos adoptan ese orden.
- **RF-E18.** Debe poder ocultarse en toda la gráfica lo que no está en un orden, uno a la vez, y su encabezado debe indicarlo.

**Detalle**

- **RF-E19.** Al señalar una caja debe verse todo lo de sus escritos (RF-B5), con su número y su nombre en cada orden.
- **RF-E20.** Un clic o un toque debe dejar fijo ese detalle para abrir sus enlaces. Otro fuera, o `Esc`, lo cierra.
- **RF-E21.** Al señalar una caja deben resaltarse sus renglones y las cajas relacionadas.
- **RF-E22.** Si una caja abarca varios escritos, el detalle debe permitir ver cada uno.
- **RF-E23.** Debe haber una leyenda que se pueda plegar, con todos los símbolos y colores en uso y las notas.

**Moverse**

- **RF-E24.** La gráfica debe ocupar toda la pantalla y acercarse con la rueda, botones o los dedos.
- **RF-E25.** Debe haber un botón para volver a la vista inicial. Si cabe a lo ancho, abre centrada. Si no, empieza arriba a la izquierda.
- **RF-E26.** Debe poder arrastrarse en cualquier dirección, con al menos una décima parte de la pantalla siempre con contenido.

**Compartir y descargar**

- **RF-E27.** El enlace debe guardar las columnas y su posición, el orden y su sentido, el dato agrupado, lo oculto, las opciones de cada tradición, el tema y el idioma.
- **RF-E28.** Al abrir un enlace debe mandar lo que dice el enlace. Al volver sin uno se recupera la última vista.
- **RF-E29.** Debe poder descargarse la gráfica completa como SVG y PNG, aunque se vea solo una parte, y sin los controles.
- **RF-E30.** La imagen debe llevar una franja con el título, la dirección y un código QR con «Escanea para abrir esta vista interactiva».
- **RF-E31.** El código QR debe poder escanearse en los dos temas.

**Idioma**

- **RF-E32.** Todo debe estar en los dos idiomas y los dos temas, siguiendo el análisis compartido. Las traducciones actuales se conservan, y los nombres hebreos no se traducen.

## E.2 Criterios de aceptación

- **(RF-E1 a RF-E6)** Ordenar por autor y luego por fecha muestra 1 y 2, con los de Pablo juntos y por fecha. Los escritos sin fecha van al final en los dos sentidos. Al ordenar por el orden hebreo, el número de cada libro en el de 66 sigue visible.
- **(RF-E7 a RF-E9)** Agrupar por idioma pone Daniel en «Hebreo y arameo» y separa 1 Enoc como conservado en traducción.
- **(RF-E10 a RF-E18)** La vista inicial es la indicada. Se agrega, mueve y quita una columna en computadora y en teléfono.
- **(RF-E19 a RF-E23)** Se fija el detalle de Esdras, se ven sus escritos y se abre su enlace. La leyenda explica todos los símbolos visibles.
- **(RF-E24 a RF-E26)** La gráfica no se puede perder de vista.
- **(RF-E27 a RF-E31)** El enlace y el código QR de la imagen abren la misma vista en otro dispositivo.
- **(RF-E32)** Al cambiar de idioma no cambian las columnas ni la posición.
