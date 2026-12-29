# Árbol de posturas y creencias

Casi todos sostenemos posturas filosóficas, teológicas y doctrinales sin saber cómo se llaman ni qué otras opciones había. El árbol ayuda a descubrirlo: la persona responde preguntas, y cada respuesta la lleva a una postura y a la siguiente pregunta, hasta llegar al nombre histórico de lo que cree.

Es parte de la [plataforma de Unidad Doctrinal](../README.md).

## Qué se puede hacer

- **Responder el cuestionario** y recibir un reporte con las posturas que la persona sostiene.
- **Explorar el árbol** por cuenta propia, completo o rama por rama.
- **Ver las creencias** de cada tradición y comparar unas con otras.
- **Estudiar a fondo** los argumentos de cada lado, como texto o como diagrama.
- **Proponer cambios** desde el modo Edición.

El detalle de cada función está en [sus requerimientos](specs/requerimientos-prd-narrative.md).

## Cómo está organizado

El árbol alterna preguntas y posturas: a una postura se le hace una pregunta, y cada respuesta lleva a otra postura. Está vivo, así que sus preguntas y posturas cambian con el tiempo, incluidas aquellas con las que empieza.

### Preguntas y respuestas

- Una pregunta tiene un texto formal y puede tener una versión coloquial, más fácil de entender.
- Se prefiere fuertemente que tenga dos respuestas, pero puede tener más, y cada una puede ser el nombre de una postura en lugar de «Sí» o «No».
- Una respuesta puede llevar una aclaración, como «No, solo apariencia». La aclaración es parte de la respuesta y evita que se malinterprete.

### Posturas

- Una postura puede tener varios nombres equivalentes. Con cualquiera de ellos es la misma.
- Si no existe un nombre oficial, se usa uno sugerido y se marca como tal.
- Una postura sin nombre no está incompleta: puede no existir un término para ella. Dos posturas sin nombre nunca se consideran la misma.

### No es un árbol estricto

- **Una postura puede tener varias preguntas.** Cada una abre un **eje**: un tema independiente, con su propia rama. Por eso de una misma postura pueden salir más de dos caminos.
- **Varias posturas pueden llevar a la misma pregunta.** Se llega a ella desde cualquiera de esas posturas, no desde todas a la vez.
- **Varias respuestas pueden llevar a la misma postura**, incluso desde ejes distintos. Es una sola postura con varias entradas, y sus preguntas no se repiten en cada una.
- **Un camino nunca regresa sobre sí mismo.** Al avanzar no se vuelve a pasar por la misma postura.

### Con qué se relaciona cada nodo

- **Tradiciones** (religiones, iglesias, sistemas de creencias): se anotan en la postura que sostienen. Son ejemplos, no definen la postura.
- **Documentos y definiciones:** una pregunta puede tener su documento de análisis, y una postura, el que la explica.
- **Eventos de la línea del tiempo**, como el concilio que definió una postura.

Una respuesta o una rama completa se puede ocultar mientras se trabaja en ella, sin borrarla.

## Cómo se agregan preguntas y posturas

- **Una postura por afirmación**, no por pieza de evidencia. La evidencia se reúne al desarrollar la postura.
- **Con terminología formal, genérica y neutral**, que abarque muchas posturas y defina solo el punto central en disputa.
- **Primero se decide a qué eje pertenece.** Colgar una pregunta de un eje ajeno puede romper la coherencia del recorrido.

## Dónde está el contenido

El contenido del árbol está en la base de datos de la plataforma y se cambia desde el modo Edición. Se puede exportar como `posturas-creencias.md`, un archivo de texto cuyo encabezado explica los símbolos con que se escribe todo lo anterior.

También se pueden ver los [resultados del cuestionario público](https://docs.google.com/spreadsheets/d/1xZlXdyDa671cO5tWL6k5aR-DOukEYwwO0Er3h8QDJPM/edit?gid=1281006472#gid=1281006472).

## Cómo se ubican las tradiciones

### Las posturas se juzgan con las definiciones del árbol

El árbol define al *Fundamento Último* como Dios. Algunas posturas, como el panteísmo, conciben a Dios de otra manera, de una forma que el proyecto considera indefendible. Aun así, si se toma la definición del árbol, ciertas tradiciones sí coinciden con esas posturas aunque su definición habitual no las describa.

Por ejemplo, según los manuales el jainismo no es panteísta. Pero responde a las preguntas del árbol igual que la postura `Panteísmo`, así que va ahí.

Que la etiqueta «no le quede» a la tradición no es motivo para moverla. Si el recorrido coincide, la ubicación es correcta.

### Si una tradición encaja en un nodo, encaja en todos los de arriba

Antes de ubicar una tradición hay que comprobar que responde igual todas las preguntas del camino hasta la raíz.

Por ejemplo, las Iglesias de Cristo creen que el bautismo salva, pero **no** encajan en `Salvación Bautismal`, porque esa postura cuelga de `Pecado original` y ellas lo niegan.

### En qué postura se anota

Anotar una tradición en una postura afirma que la sostiene, junto con todas las del camino hasta la raíz. No afirma nada de lo que cuelga debajo.

- **Lo normal es anotarla al final de una rama.** Se anota en una postura intermedia solo cuando ahí se detiene. Si ya aparece más abajo, no se repite arriba.
- **Si no tiene una posición oficial** sobre una pregunta, no se anota en ninguna de sus respuestas.
- **Si está dividida**, se anota en la última postura en que todos sus grupos coinciden, y cada grupo, con su propio nombre, en la que sostiene más abajo. Por ejemplo, si `X` está en la postura A, y sus grupos `X-α` y `X-β` están en B y C, debajo de A, entonces toda la tradición sostiene A, el primer grupo sostiene además B y el segundo, C.

## Sugerencia al hacer cambios

Cuando se agrega una función o cambia un comportamiento, conviene escribirlo también en `specs/`, en el documento que ya existe o en uno nuevo.
