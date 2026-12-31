# Árbol de posturas y creencias

## Por qué lo necesito

Casi todos sostenemos posturas filosóficas, teológicas y doctrinales sin saber cómo se llaman ni qué otras opciones había. Quiero que cualquier persona pueda descubrirlo respondiendo preguntas: cada respuesta la lleva a una postura y a la siguiente pregunta, hasta llegar al nombre histórico de lo que cree.

También quiero que pueda explorar el árbol por su cuenta, ver qué sostiene cada tradición, comparar unas con otras, estudiar a fondo los argumentos de cada pregunta y proponer correcciones.

Todo esto ya existe hoy en el Vault, con el nombre de **«Análisis de posturas y creencias»**. Lo que quiero en la plataforma es ese mismo árbol, con las mismas funciones.

## Cómo está organizado el árbol

El árbol está vivo: sus preguntas y posturas cambian con el tiempo, incluidas aquellas con las que empieza. Por eso nada en la plataforma debe depender de que exista un nodo en particular, y los que se nombran en este documento son solo ejemplos.

El árbol alterna preguntas y posturas. A una postura se le hace una pregunta, y cada respuesta lleva a otra postura.

**Las preguntas** tienen un texto formal y, muchas veces, una versión coloquial más fácil de entender. Lo normal es que tengan dos respuestas, pero pueden ser más y no tienen que ser «Sí» y «No». Una respuesta puede llevar una aclaración, como «No, solo apariencia».

**Las posturas** pueden tener varios nombres equivalentes, y con cualquiera de ellos se debe poder encontrar la misma postura. A veces no existe un nombre oficial y se usa uno sugerido, que debe distinguirse. Otras veces no hay ningún nombre, y entonces aparece como «(sin nombre)», en gris. Dos posturas sin nombre nunca son la misma. También hay nombres que sueltos significan otra cosa, como «Dictado», y se marcan para no mostrarlos ni usarlos al buscar una definición.

**Una postura puede tener varias preguntas independientes**, cada una sobre un tema distinto.

**Hay caminos que se vuelven a unir.** Dos posturas distintas pueden llegar a la misma pregunta, y dos respuestas distintas pueden llevar a la misma postura. En esos casos debe haber un solo nodo con varias entradas, porque duplicarlo haría creer que son cosas diferentes. Lo que no puede pasar es que un camino regrese sobre sí mismo.

**Las tradiciones** (religiones, iglesias, sistemas de creencias) se anotan en la postura que sostienen. Si una tradición sostiene una postura, se entiende que también sostiene todas las del camino hasta el inicio, pero no se supone nada de lo que cuelga debajo. Una tradición puede estar en varias posturas y tener varios nombres, y cuando no hay seguridad de que la sostenga, se marca como dudosa. No quiero un campo de notas en ninguna parte del árbol.

Una pregunta o una postura también puede estar vinculada a documentos de análisis, a definiciones y a eventos de la línea del tiempo.

A veces necesito esconder una respuesta o una rama completa mientras la trabajo, sin borrarla. Lo escondido no debe verse en ninguna parte del sitio.

### De dónde salen los datos

Hoy el árbol se escribe en un archivo, `recursos/posturas-creencias.md`. En la plataforma, el contenido pasa a la base de datos y se edita en el modo Edición. Ese archivo deja de ser el original y queda solo como algo que se puede exportar.

Al pasarlo no se debe perder nada. El archivo usa una notación propia, explicada en su encabezado, y quien haga el traslado debe respetarla. Si una línea no se puede leer, el traslado se detiene y dice cuál es, en lugar de dejar el árbol a medias.

**El archivo exportado debe salir exactamente igual que el `posturas-creencias.md` de hoy.** El traslado a la base de datos no debe cambiar en absoluto su estructura: el encabezado con las explicaciones, el orden, la sangría, la notación y los comentarios, también los que esconden una rama. Para comprobarlo, se exporta el árbol justo después de trasladarlo y se compara con el archivo original, y no debe haber ninguna diferencia. Después, al exportar, solo debe cambiar lo que se haya editado en el árbol.

## Las formas de ver el árbol

Hay seis, y se eligen desde un menú en la barra. Al entrar por primera vez se abre el Cuestionario.

- **Cuestionario:** una pregunta a la vez, a pantalla completa y sin el árbol.
- **Indagatorio:** se ve lo que la persona va respondiendo. Al contestar aparecen todas las posturas de esa pregunta, y la que no eligió queda atenuada. Esa rama atenuada se puede mirar y mover, pero no contestar.
- **Limpio:** solo el camino elegido.
- **Exploración libre:** cada quien abre las ramas que quiera, incluso ramas opuestas a la vez.
- **Árbol completo:** todo abierto, sin botones de respuesta en las tarjetas.
- **Edición:** el árbol con las herramientas para modificarlo.

Indagatorio, Limpio y Exploración libre comparten lo que está abierto, así que pasar de uno a otro no cierra nada. Cuestionario, Árbol completo y Edición guardan lo suyo por separado. Por ejemplo, después de ver el árbol completo, Exploración libre no debe quedarse con todo desplegado.

Siempre debe haber una flecha para regresar a la vista anterior dentro del árbol.

### Abrir y cerrar ramas

En Exploración libre y en Edición cada tarjeta tiene dos controles: uno abre o cierra un nivel, y otro abre o cierra todo lo que cuelga de ella. Cerrar un nivel recuerda lo que estaba abierto debajo y lo restaura al volver a abrir, también después de recargar la página. «Colapsar todo» sí lo olvida.

Los dos controles siempre muestran el mismo estado: si la tarjeta está abierta, ambos ofrecen cerrar. Se distinguen por su ícono, una flecha para un nivel y dos para todo, y van a la izquierda y a la derecha de la tarjeta. En Exploración libre llevan también texto, que nunca debe salirse de la tarjeta ni pasar a otra línea. En Edición es solo el ícono.

## Moverse por el árbol

La rueda del ratón acerca y aleja hacia donde está el cursor, y arrastrar el fondo mueve la vista. En un teléfono se hace con los dedos. Hay un botón para ajustar todo a la pantalla y un pequeño mapa en la esquina inferior izquierda. El texto se debe ver nítido a cualquier distancia.

Cuando se abre una rama, la vista no debe recentrarse, porque resultó muy molesto. Solo se acomoda si lo nuevo queda en la orilla o fuera de la pantalla.

El árbol se acomoda solo, por niveles, con una animación fluida y vistosa. Las tarjetas nunca se enciman y **las líneas nunca se cruzan**, ni siquiera en los pasos intermedios o cuando los caminos se vuelven a unir. Un cruce es un error. Una línea que baja varios niveles va recta, y las tarjetas se hacen a un lado para dejarla pasar.

La persona puede arrastrar una tarjeta a donde quiera. Queda anclada ahí, con una chincheta, y lo que se abra después se acomoda a su alrededor. Un clic en la chincheta la regresa a su lugar, y «Reorganizar» regresa todas. Solo una tarjeta movida a mano puede provocar un cruce.

Todo esto debe sentirse fluido con el árbol completo abierto. Acomodar unos 300 nodos no debe tardar 3 segundos.

## Las tarjetas

Fuera de Edición, una postura y su pregunta van en una sola tarjeta: el nombre arriba y la pregunta con sus respuestas debajo. Si la postura tiene varias preguntas, cada una va en su propia tarjeta y con otro color. Una pregunta a la que se llega desde varias posturas siempre va aparte, señalada como convergencia y con un `&` donde se unen sus líneas. No quiero más estilos de tarjeta que esos, porque un color para cada cosa sería ruido.

Mientras no se responde, la tarjeta muestra la pregunta coloquial más grande y la formal debajo, en gris. Ya respondida, muestra solo la coloquial y la respuesta elegida.

Cada tarjeta dice cuántos nodos cuelgan de ella en todo el árbol, y cada respuesta, cuántos abre. Lo que se alcanza por dos caminos cuenta una sola vez. La respuesta que abre más árbol se ve apenas más clara, salvo que haya empate. Las tradiciones se ven como puntos dorados, con un «+N» si no caben todas.

Al dejar el cursor medio segundo sobre una tarjeta aparece una ayuda con la pregunta, la postura y su definición. Los botones tienen su propia ayuda, inmediata, que explica qué hacen, y mientras se muestra no aparece la de la tarjeta. La de una respuesta incluye su aclaración, pero si no tiene no hace falta repetir «Sí» o «No».

La definición de cada postura se toma de Wikipedia e indica su fuente. Si no hay artículo o no hay conexión, se dice.

Una respuesta se puede deshacer con una papelera que aparece en la tarjeta. Se borra esa respuesta y la rama que dependía de ella, y la pregunta vuelve a estar pendiente.

### Seleccionar y resaltar

Un clic selecciona un nodo y un clic en el fondo quita la selección. Un doble clic lo encuadra y abre su detalle. `Ctrl`+clic lo resalta en blanco, y se pueden resaltar varios para compararlos. La barra muestra cuántos hay, y permite encuadrarlos todos o quitarlos.

## El panel

A un lado hay un panel con cuatro pestañas: **Detalle**, **Creencias**, **Comparar** y **Análisis profundo**. Se abre en Creencias, se puede hacer más ancho o angosto y no tapa la barra de arriba. `C` lo abre y lo cierra, y `Ctrl`+`F` lo abre directo en el buscador.

### Detalle

Muestra todo lo que se sabe del nodo: la postura con su definición, sus preguntas, las respuestas con lo que abre cada una, los documentos vinculados y las tradiciones. También lista las tradiciones y posturas de todo lo que cuelga debajo, y un clic en cualquiera la muestra en el árbol.

### Creencias

Aquí se busca una tradición o una postura y se ve dónde está en el árbol. Se pueden marcar varias. Mientras el panel está abierto, el árbol se abre hasta ellas y se ilumina el camino desde el inicio: amarillo para las tradiciones, dorado para las posturas, y blanco en los nodos que coinciden exactamente. Si la relación es dudosa, la línea va punteada.

El buscador ignora acentos y mayúsculas. Una postura se encuentra por su nombre, pero también por la pregunta y la respuesta que llevan a ella. Las que no tienen nombre solo aparecen al buscarlas o mientras están marcadas, junto con su pregunta y su respuesta para poder distinguirlas. Hay un modo compacto que muestra solo los nombres, y un botón para limpiar la selección.

Al abrir el panel aparecen marcadas las creencias de donde está la persona en el árbol, y al seleccionar un nodo se marcan las suyas. Si el nodo no tiene nombre, se marca lo más cercano hacia arriba, pero el camino dorado llega hasta el nodo que se seleccionó y no se ve atenuado.

**Al cerrar el panel se borra lo marcado**, y desaparecen el resaltado y lo que el panel había abierto, en cualquiera de las vistas. Las respuestas de la persona no cambian. Si había un nodo seleccionado, al volver a abrir se marca otra vez lo que le corresponde.

### Explorar una postura

Para que una postura se quede abierta después de cerrar el panel está el botón **«Explorar»**, que aparece solo en las posturas marcadas. Cierra el panel y deja el árbol abierto y encuadrado en ella. «Explorar todas» hace lo mismo con todas las que estén marcadas. Las tradiciones no lo tienen, porque pueden estar en muchos lugares a la vez.

Explorar solo abre el árbol: no cuenta como haber respondido. La rama se queda abierta aunque se seleccione otra cosa o se responda, y arriba aparece el aviso «Explorando: [postura]» con una ✕ para cerrarla. No se guarda al recargar.

### Creencias dentro del Cuestionario

En el Cuestionario las cosas cambian un poco, para no confundir a quien está respondiendo:

- Las tradiciones se ven, pero no se pueden marcar, porque llevarían a preguntas de ramas opuestas.
- Mientras el panel está abierto no se puede responder. Si hay una postura marcada, se ve como vista previa la pregunta que lleva a ella.
- «Explorar» sí deja esa rama como contestada, y se conserva aunque se empiece de nuevo.
- «Explorar todas» se ve deshabilitado.

### Comparar

Pone lado a lado lo que responden varias tradiciones o posturas, pregunta por pregunta. Se distingue con color en qué coinciden y en qué no, y se pueden dejar solo los desacuerdos o limitar la profundidad. Si no hay nada marcado, muestra el camino del nodo seleccionado. Se puede copiar o descargar en CSV y JSON.

## El Cuestionario

Quiero que se concentre en una sola pregunta, que aproveche toda la pantalla y que se vea bien también en teléfono. Junto a la pregunta está lo que ayuda a decidir: la postura de la que sale, su definición, las aclaraciones y el análisis profundo. La persona ve cuánto lleva, puede regresar a la anterior y puede empezar de nuevo.

También ve el árbol completo en forma de círculo. Con cada respuesta se enciende el camino que lleva recorrido y se apagan las ramas que descartó, y el reporte lo muestra terminado.

Cuando una postura tiene varias preguntas se abren varias ramas. La persona puede elegir cuál seguir, o usar un modo simplificado que le muestra una a la vez.

A qué postura lleva cada respuesta no se muestra al principio, para no influir. Quien quiera verlo activa **«Mostrar adelantos»**, y entonces aparecen la postura, cuánto árbol abre y qué tradiciones toman ese camino.

**Certeza.** Cada respuesta tiene una barra para indicar qué tan segura está la persona, de «Muy insegur@» a «Completamente segur@». Empieza al máximo y se ve continua, aunque por dentro maneje siete niveles. Moverla no responde: se responde con un clic en el resto de la respuesta.

**No responder.** La persona puede dejar una pregunta sin contestar. Esa rama termina ahí y sigue con las demás. En ese mismo lugar hay un enlace discreto, «Tengo un problema con esta pregunta», que permite ir a Edición a proponer un cambio o reportar el problema.

**Ver en el árbol** lleva a Indagatorio, con la pregunta que se estaba contestando a la vista.

**El nombre** se pide al empezar, con un campo flotante y agradable que no obliga ni estorba. Explica que vale un apodo y que se guarda con el resultado. Se cierra con `Enter`, con `Esc` o con un clic lejos de él, porque un clic muy cerca suele ser un error. Es el mismo nombre de toda la plataforma y se puede cambiar después.

### El reporte

Al terminar debe haber un reporte moderno y vistoso, que además de dar conclusiones despierte curiosidad. En este orden muestra:

1. **Las posturas a las que llegó**, destacando las más específicas, con su definición, sus documentos y cómo llegó a ellas.
2. **Qué tan seguro fue su recorrido.**
3. **Sus puntos de duda:** las respuestas en las que dudó, a dónde habría llegado con otra, qué leer para decidirse y un botón para reconsiderarla.
4. **Las tradiciones que encajan**, que coinciden con todas sus respuestas.
5. **Las que están a una respuesta de distancia**, con la pregunta que las separa. Son cinco como máximo.
6. **Otras tradiciones afines**, con cuántas respuestas coinciden y en cuáles no. La afinidad toma en cuenta la certeza.
7. **Las demás posturas de su camino.**

Una tradición aparece en una sola de esas listas. Desde el reporte se puede explorar cualquier postura o tradición en el árbol, copiar un enlace al resultado y repetir el cuestionario.

### Resultados y avisos

Los resultados y los avisos de problemas se siguen recibiendo en los formularios de Google que se usan hoy. Del resultado llegan el nombre, las posturas, el idioma y un identificador. El aviso de un problema se abre ya lleno con la pregunta, las respuestas dadas y el idioma, para que la persona solo describa qué pasó.

Volver a ver un reporte no lo manda otra vez, y de cada nombre se guardan tres resultados distintos como máximo. Al final del reporte hay una opción discreta para pedir que se borre. Si algo falla al enviar, el cuestionario sigue funcionando.

## Análisis profundo

Muchas preguntas tienen un documento de Unidad Doctrinal que analiza los argumentos de cada lado. En esta pestaña se puede estudiar sin perder de vista el árbol, y de tres formas:

- **Markdown:** el documento completo, para leerlo.
- **Argdown:** los argumentos y cómo se relacionan, ordenados como un documento. También se puede ver el código. [Argdown](https://argdown.org) es la notación que ya se usa para generarlos.
- **Diagrama:** el mapa de los argumentos.

Si hay varios documentos se puede ver cada uno, y los que no son análisis, como las definiciones, van aparte en «Recursos para profundizar». Cuando no hay análisis o no tiene diagrama, se dice y se invita a aportar uno.

Una postura no abre sola el análisis de la pregunta que lleva a ella, porque ese análisis es de la disyuntiva y no de la postura. En su lugar pregunta si se quiere analizar, y después permite volver.

Si hay eventos de la línea del tiempo relacionados, aparecen con su año, una descripción corta y un enlace para verlos allá. Me gustaría seguir recibiendo sugerencias de qué eventos podrían vincularse, pero yo decido cuáles.

Con el análisis abierto, el árbol se sigue moviendo, y al seleccionar otro nodo cambia el análisis. Se puede hacer más ancho, ampliar para leer, o ir al árbol y regresar al mismo punto. En un teléfono ocupa toda la pantalla. El título y el selector de las tres formas siempre están a la vista.

En el diagrama, de lejos se ve solo un título corto en cada argumento. Al acercarse, el título se desvanece y aparece el texto completo en la misma caja, sin salirse de ella en ningún dispositivo. Un clic acerca hasta que se pueda leer. Lo que está a favor y lo que está en contra se distingue por el color y también por el trazo de la línea.

Los enlaces a otra parte del documento se mueven dentro del panel, y los demás se abren en otra ventana.

### Cómo se obtienen los argumentos

El Argdown y el diagrama se generan a partir de los documentos de análisis, que se escriben en Google Docs con una plantilla. No los escribe una inteligencia artificial: salen de reglas fijas, para que el mismo documento dé siempre el mismo resultado.

- **Se necesitan exactamente dos posturas enfrentadas**, cada una con argumentos a favor o en contra. Con una sola el análisis está incompleto, y con tres o más es otro tipo de documento. En esos casos se muestra solo el texto, y debo poder saber por qué no hay diagrama.
- **Las secciones se reconocen por su nombre**, aunque cambien el nivel del título, la numeración, los acentos o la sangría. «A favor» es lo mismo que «Argumentos a favor», y «En contra» que «Argumentos en contra». «Versículos» puede venir como «Bíblicos», «Versículos bíblicos» o «Argumentos bíblicos», e «Ideas» como «Metáforas», «Ideas y metáforas» u «Otros argumentos». Lo mismo con sus nombres en inglés.
- **Cada réplica** (`R:`) ataca al argumento que responde, y puede tener su propia réplica. Los argumentos conservan su versículo y su enlace, y los que están agrupados bajo un título siguen agrupados.
- **Las conclusiones** del documento se muestran como la resolución del análisis, siempre provisional: ningún análisis queda cerrado. Si no hay, se indica que está pendiente.
- **Un argumento puede marcarse** al inicio con `[Conjunto]`, cuando sus puntos solo valen juntos, o con `[Múltiple]`, cuando de él salen varias conclusiones. En inglés son `[Joint]` y `[Multiple]`. Con `[Título: …]` el autor elige el título corto del diagrama. Si no lo pone, se usa la frase en negritas con que empieza, la cita del versículo o las primeras palabras.
- **El texto de ejemplo de la plantilla** no cuenta como contenido.
- **Un documento con problemas** no debe impedir que salgan los demás, ni borrar el diagrama que ya existía. Si el mismo argumento está repetido, se avisa.

Cómo llegan esos documentos desde Google Docs está en [los requerimientos de la raíz](../../specs/requerimientos-prd-narrative.md).

La plantilla y las instrucciones para escribir estos documentos deben explicar esas marcas, en español y en inglés.

## Edición

Cualquier visitante puede modificar el árbol sin tener cuenta, verlo de inmediato en su propia vista y conservarlo en su navegador. Lo nuevo es que ya no tenga que descargar su propuesta: la envía desde la misma página, como lo explica el issue de la plataforma. Yo uso el mismo modo para cambiar el contenido oficial.

En Edición cada postura y cada pregunta va en su propia tarjeta. Se editan ahí mismo el nombre, las religiones, la pregunta formal, la coloquial, la respuesta y su aclaración. Cada tarjeta muestra solo los campos que tienen algo, con un **+** para agregar los que faltan, y crece para que se vea todo el texto, sin cortarlo. También se puede cambiar su tamaño. Al alejarse, cuando ya no se puede leer, queda solo el nombre o la pregunta en grande.

**Crear.** Debajo de cada pregunta hay un **+** para agregar una postura, y debajo de cada postura otro para agregar una pregunta. Al crear una postura se puede escribir de inmediato la respuesta que lleva a ella, que va sobre la línea que las une.

**Vincular documentos.** Hoy no hay forma de hacerlo desde la página, y se necesita. En Edición se debe poder vincular una postura o una pregunta con uno o varios documentos de Unidad Doctrinal, buscándolos por su título, y también quitar ese vínculo. El documento vinculado aparece en el detalle y en el análisis profundo.

**Mover y desconectar.** Los extremos de una línea se arrastran a otra tarjeta. Solo se puede unir una pregunta con una postura y nunca formar un círculo. Soltarla en el vacío la desconecta. Si una tarjeta con contenido se queda sin padre, se pregunta si se elimina, se cancela o se le asigna otro.

**Compartir una pregunta entre posturas.** Se puede hacer desde un **+** en la línea, desde la tarjeta de la pregunta o de la postura, o arrastrando la línea con `Ctrl` para copiarla (`Alt` en Mac). Para quitar una de esas uniones hay una **✕** en cada extremo. Esos botones aparecen cuando el cursor se acerca. Las preguntas compartidas deben reconocerse sin tener que seleccionarlas, y al seleccionar una se resalta todo el grupo.

**Borrar.** La papelera borra la tarjeta y lo que solo cuelga de ella, después de confirmar y decir cuánto se va a borrar. El inicio del árbol no se puede borrar.

**Deshacer.** `Ctrl`+`Z` y `Ctrl`+`Y` deben funcionar con todo: textos, uniones, borrados, tamaños y posiciones. Al menos cien pasos.

## Barra, frases y compartir

La barra de arriba tiene la forma de ver el árbol, ajustar, reorganizar, resaltados, creencias, exportar, idioma, tema, música y borrar todo. Las acciones principales tienen atajos de teclado, que se indican en su ayuda: `F` ajustar, `R` reorganizar, `A` cambiar de vista, `H` encuadrar lo resaltado, `C` creencias y `T` tema. No actúan mientras se escribe.

Al cargar la página aparece una frase célebre sobre la búsqueda de la verdad, con su autor. Sale en grande, se mueve con suavidad a una esquina y se desvanece. Van rotando, y no deben ser lemas de una escuela en particular.

El navegador recuerda todo: respuestas, certeza, ramas abiertas, resaltados, tarjetas movidas, la vista y los cambios que no se han enviado. «Borrar todo» regresa el árbol a su estado inicial, y antes avisa cuánto se va a perder.

La vista se puede compartir con un enlace que abre lo mismo en otro navegador, salvo la certeza de las respuestas, que es personal. También se puede descargar lo que se ve como imagen, en SVG o PNG y con los colores de la pantalla, y exportar la estructura del árbol. Los enlaces antiguos se traducen a los nuevos y abren lo mismo que guardaban, aunque la posición exacta en la pantalla puede cambiar.

## Si algo no está aquí

Este documento reúne muchas especificaciones y puede no cubrirlo todo. Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal-vault/tree/main/recursos/diagramas/arbol-web), y si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
