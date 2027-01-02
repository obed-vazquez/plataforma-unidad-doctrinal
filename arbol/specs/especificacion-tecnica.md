# Árbol de posturas y creencias: especificación técnica

Este documento dice cómo se construye lo que [el análisis del árbol](analisis-req-func.md) pide. Lo que comparten todas las herramientas (base de datos, copia publicada, propuestas, traducción, menú) está en [la especificación técnica compartida](../../specs/especificacion-tecnica.md) y aquí no se repite.

**No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Lo que falte se busca primero en el análisis y en el [Vault](https://github.com/obed-vazquez/unidad-doctrinal-vault), y si no se resuelve, se pregunta.

## 1. Qué se conserva, qué cambia y qué se agrega

El árbol sigue siendo JavaScript sin framework. Su comportamiento ya está construido y probado, y lo que cambia es de dónde salen los datos y a dónde van los cambios.

| Archivo de `arbol/js/` | Qué hace | Qué le pasa |
|---|---|---|
| `state.js` | Respuestas, lo abierto, vistas, lo marcado y lo resaltado | Se conserva. Usa identificadores nuevos |
| `layout.js`, `renderer.js`, `router.js` | Acomodo por niveles, dibujo y trazo de las líneas | Se conservan. `layout.js` pasa a ejecutarse aparte (sección 4) |
| `app.js` | Une todo: gestos, teclas, barra, panel | Se conserva y se divide por responsabilidad, sin cambiar lo que hace |
| `creencias.js`, `search.js` | Panel de creencias, filtro y buscador | Se conservan |
| `cuestionario.js`, `circulo.js`, `circulo-cuestionario.js` | Cuestionario, reporte y círculo | Se conservan |
| `analisis.js`, `markdown.js`, `vendor/` | Análisis profundo y diagramas | Se conservan. Los textos se piden al abrirlos |
| `edit-mode.js`, `edits.js` | Edición sobre la gráfica y sus cambios | Se conserva la edición. `edits.js` produce el formato común de cambios |
| `propuestas.js` | Une el árbol con las propuestas | Se conserva con el mismo contrato |
| `criterios.js` | Los criterios, a la mano al editar y revisar | Se conserva |
| `definiciones.js` | Definiciones de Wikipedia | Se conserva |
| `i18n.js`, `traducciones-en.js` | Textos de los controles y traducción del contenido | `i18n.js` se queda con los controles. La traducción del contenido viene con los datos. Se quita la consulta que hoy hace el navegador a MyMemory: un borrador no debe salir a otro servicio, y las claves y los términos están en el servidor |
| `datos/*.js`, `datos/*.json` | Contenido y traducciones | Se reemplazan por la copia publicada y por `datos/documentos/` |

Se agregan:

| Nuevo | Para qué |
|---|---|
| `js/datos.js` | Recibe la copia publicada y arma lo que usa `state.js`: nodos, caminos, convergencias e índice de tradiciones |
| `js/enlaces.js` | Escribe los enlaces nuevos y traduce los anteriores |
| `js/acomodo.worker.js` | Ejecuta `layout.js` sin detener la página |
| `traslado/arbol.mjs` | Lee `posturas-creencias.md` y llena la base de datos |
| `servidor/…/exportar/` | Vuelve a escribir `posturas-creencias.md` |

## 2. Datos

*Cumple: RF-A1 a RF-A20.*

| Tipo | Campos | Textos que se traducen |
|---|---|---|
| `postura` | `equivalentes`, `sugerido`, `sin_uso` (nombres que sueltos significan otra cosa), `documentos`, `eventos`, `orden` | nombre y equivalentes |
| `pregunta` | `posturas` (de las que cuelga, en orden), `documentos`, `eventos` | formal, coloquial |
| `respuesta` | `pregunta`, `postura`, `orden`, `oculta` | respuesta, aclaración |
| `tradicion` | `equivalentes` | nombre |
| `adhesion` | `postura`, `tradicion`, `dudosa` | |

- **Una convergencia es un solo elemento**: una pregunta con varias `posturas`, o una postura a la que llegan varias `respuestas`. No hay copias (RF-A6 a RF-A8).
- **Una postura sin nombre** tiene el nombre vacío. Como cada una tiene su identificador, dos nunca se confunden (RF-A12).
- **Nombres repetidos.** El servidor compara nombres y equivalentes sin acentos ni mayúsculas. Si un nombre ya existe, avisa cuál es y propone unirlos (RF-A7).
- **Ciclos y raíces.** Antes de aceptar un cambio se recorre el árbol desde la raíz: todo elemento vigente debe alcanzarse, sin volver a uno del mismo camino. La página hace la misma comprobación al arrastrar una línea (RF-A1, RF-A9).
- **Ninguna función busca un identificador fijo.** La raíz es la única postura a la que no llega ninguna respuesta. Una prueba corre todo sobre un árbol distinto, de diez nodos (RF-A2).
- **Lo que se calcula no se guarda:** tradiciones del camino, nodos que cuelgan, ramas hijas y si una tradición es dudosa en general. `datos.js` lo calcula una vez al recibir los datos (RF-A15, RF-A17, RF-B23 a RF-B25).

**Ocultar** (RF-A20) marca una respuesta. Lo que solo se alcanza por respuestas ocultas no se incluye en la copia publicada ni en lo que el servidor entrega sin la sesión del Product Owner. Una raíz oculta se marca en la propia postura.

## 3. Traslado y exportación

*Cumple: RF-A21 a RF-A31.*

El formato de `posturas-creencias.md` se lee hoy con `convertir_posturas_creencias.py`. El traslado usa las mismas reglas, pero conserva todo lo que hace falta para volver a escribirlo:

```sql
renglon_original (
  numero integer primary key,
  texto text,               -- tal como estaba, con su sangría y su fin de línea
  elementos text[],         -- lo que salió de él
  huella_elementos text     -- cómo estaban esos elementos al trasladar
)
```

**Exportar** recorre los renglones en orden. Si los elementos de uno no han cambiado, lo escribe tal como estaba. Si cambiaron, lo escribe de nuevo con la notación de RF-A22. Lo nuevo va después de su hermano anterior, con la sangría de su lugar. Por eso el archivo recién trasladado sale idéntico, byte por byte, y después solo cambia lo editado.

- El encabezado y los comentarios son renglones sin elementos. Las ramas dentro de comentarios entran como elementos ocultos y conservan su comentario.
- Un renglón que no se entiende detiene el traslado, con su número y su texto. Como todo ocurre en una transacción, no queda nada a medias.
- El archivo completo, con lo oculto, solo lo descarga el Product Owner. El que descarga un visitante (RF-J12) no incluye ramas ocultas ni los comentarios que las esconden.
- `id_anterior` guarda a qué pregunta o postura correspondía cada `Q1` y `P5`, para los enlaces anteriores (RF-J10).

## 4. Lienzo y vistas

*Cumple: partes B y C.*

- **Dibujo.** Sigue siendo SVG, que se ve nítido a cualquier escala y se puede exportar. Solo se dibuja lo que está en pantalla y un margen alrededor. De lejos se dibuja la versión reducida de cada tarjeta.
- **Acomodo.** Se calcula en un programa aparte del que dibuja (*Web Worker*), así que la página responde mientras tanto. Si se abre otra rama antes de terminar, se descarta el resultado anterior.
- **Cruces.** Una prueba abre y cierra ramas en el árbol completo, comprueba cada paso intermedio y falla si dos líneas se cruzan, si una atraviesa una tarjeta o si dos tarjetas se enciman. El trazo de las líneas es el actual y no se cambia.
- **Animación.** Anima solo la posición y la opacidad, que el navegador resuelve sin volver a calcular la página. Con «reducir movimiento» en el dispositivo, los cambios son inmediatos.
- **Mover la vista** desliza lo ya dibujado, sin redibujar las tarjetas. Lo que está a más de una pantalla de distancia no se muestra, y se revisa de nuevo cuando la vista llega al borde de lo dibujado. El campo en que se escribe nunca se oculta, y la exportación incluye el árbol entero (RNF-B2). Las medidas de los textos se guardan y se calculan otra vez solo si cambian el texto, el idioma o la letra.
- **Mover una tarjeta o cambiar su tamaño** redibuja solo esa tarjeta y las líneas que llegan a ella. El resto del árbol no se vuelve a calcular hasta soltarla (RNF-B2).
- **Agregar un campo, un evento o un documento, o salir de un campo,** acomoda de nuevo las tarjetas según su tamaño. El orden de cada fila se guarda y solo se calcula otra vez si cambian las tarjetas que se ven o sus conexiones. Las etiquetas de las líneas que no cambiaron solo se mueven de lugar, y las capas del dibujo no se vuelven a poner si ya están en su orden (RNF-B2).
- **Alto de los campos de una tarjeta.** El de religiones, documentos y eventos se mide con sus etiquetas ya acomodadas en renglones, no como texto corrido. Mientras se escribe o se agregan y quitan etiquetas, los campos de abajo, el borde de la tarjeta y sus líneas se recorren al momento, para que ningún campo quede encima de otro.
- **Gestos.** Se lleva la cuenta de los dedos que están en la pantalla. Al levantar uno de dos, el que queda empieza a mover la vista desde donde está, así que no hay saltos (RF-B4). Con el dedo, arrastrar mueve el árbol aunque empiece sobre una tarjeta o un campo. Una tarjeta solo se mueve desde su asa, que en una pantalla táctil responde un poco más allá de sus puntos (RF-B14).
- **Lo que cada vista tiene abierto** se guarda por separado en `state.js`. Indagatorio, Limpio y Exploración libre comparten uno, y Cuestionario, Árbol completo y Edición tienen el suyo (RF-C5, RF-C6).
- **El botón de regresar** (RF-C18) usa `compartido/atras.js` (sección 3 de la especificación compartida). `loAbierto`, en `app.js`, dice qué está abierto, en qué orden y cómo se cierra cada cosa, y se revisa después de cada refresco, clic o cambio de foco. Cada pregunta contestada cuenta como una cosa abierta.
- **Definiciones.** Se piden a Wikipedia al mostrar la ayuda o el detalle y se guardan en el navegador por 30 días, con su fuente. El nombre marcado en `sin_uso` no se busca.

## 5. Panel, comparar y cuestionario

*Cumple: partes D, E y F.*

Esta lógica no necesita el servidor. Todo se calcula con los datos ya cargados, y funciona con él apagado.

- **El panel** tiene su propio estado, separado de las respuestas y de la rama explorada. Al cerrarlo se descarta completo, así que no puede dejar nada en otra vista (RF-D16, RF-D17).
- **El índice del buscador** se arma por idioma, sin acentos ni mayúsculas, con los nombres y con la pregunta y la respuesta que llevan a cada postura (RF-D30).
- **Afinidad.** Las tres secciones de tradiciones del reporte salen de una sola función, que recibe respuestas y certezas y pone cada tradición en una sola de ellas (RF-F26 a RF-F29). Tiene pruebas con casos escritos a mano.
- **Comparar** exporta CSV y JSON desde la página. El CSV lleva la marca que Excel necesita para leer los acentos, y protege las celdas que parecen fórmulas.
- **Círculo.** `circulo.js` dibuja el mismo círculo en la página de inicio, el Cuestionario y el reporte.

**Formularios de Google** (RF-F14 a RF-F16, RF-F33 a RF-F37, y RF-H18 compartido). Se conservan los dos actuales, con los mismos campos:

- El resultado se envía una vez por reporte. El navegador guarda su huella para no repetirlo y cuenta hasta 3 por nombre.
- Google no permite a la página saber si un envío llegó. Por eso no se dice que se recibió, y si no hay conexión se intenta al volver.
- El aviso de un problema abre el formulario ya lleno, y la persona lo envía.

## 6. Edición y propuestas

*Cumple: parte G.*

Cada acción de Edición se convierte en cambios del formato común:

| Acción | Cambios |
|---|---|
| Corregir un texto, una religión o un vínculo | `cambiado`, con ese campo |
| Crear una postura bajo una pregunta | `postura` y `respuesta` nuevas |
| Crear una pregunta | `pregunta` nueva |
| Mover el extremo de una línea | `respuesta`, campo `postura` o `pregunta`; o la lista `posturas` de la pregunta |
| Compartir una pregunta | `posturas` agrega una |
| Quitar una unión | `posturas` quita una, o la `respuesta` se quita |
| Borrar una rama | `quitado`, uno por cada elemento que solo colgaba de ahí |
| Ocultar | `oculta`, solo el Product Owner |

- **Un nodo que se queda sin padre** abre la pregunta de siempre: eliminarlo o asignarle otro. Nada entra en la lista de cambios hasta que se elige, así que nunca se envía un nodo suelto.
- **El «+» y la «✕» de las líneas** aparecen al acercarse el puntero. Si el dispositivo no tiene uno (`hover: none`), están siempre a la vista. Con una unión en curso, arrastrar o pellizcar mueve el árbol y solo un toque elige el destino (RF-G28).
- **Mover y agrandar tarjetas** solo cambia la vista de esa persona.
- **Una postura sin nombre o una unión que no es válida** se dice en el momento, con las mismas reglas que comprueba el servidor.
- **Lo que está en espera de revisión** se ve, pero no se edita ni recibe nada dentro hasta que se decida.
- **El campo de notas** que queda en `edit-mode.js`, `edits.js` y el panel se quita, porque el análisis pide que no exista (RF-A18). Es el de «Notas históricas o aclaraciones» que viene del árbol original. Hoy ninguna postura la tiene escrita, y el traslado falla si encuentra alguna.
- **Contar** (RF-G34) se hace al leer la lista, no al guardarla: las respuestas se cuentan con su pregunta.
- **Posición, tamaño y lo abierto** se guardan aparte y nunca entran en la lista (RF-G36).
- **Deshacer** usa una pila propia en memoria, de al menos 100 pasos. Cada paso guarda la lista de cambios y las posiciones. Se vacía al enviar, guardar, decidir o descartar (RF-G31, RF-G40).
- **Todas las vistas leen el árbol a través de `datos.js`**, que pone encima el borrador y las propuestas que le tocan a esa persona. Por eso el Cuestionario y Comparar lo muestran sin código propio (RF-G41).
- **Revisar** usa Exploración libre en modo de solo lectura, con un estado temporal que se descarta al terminar (RF-G38).
- **Documentos y eventos para vincular** se buscan en `datos/documentos.json` y `datos/eventos.json`, que se generan al publicar. Se guarda el identificador, no el título ni la dirección. La lista cuenta como parte del campo: tocarla no lo cierra, y el toque no llega a lo que hay detrás.

## 7. Análisis profundo y Argdown

*Cumple: partes H e I.*

**Generar** ocurre en la tarea de documentos de GitHub, después de traer el Markdown:

1. `argdown_analisis.py`, del Vault, lee cada documento con las reglas de RF-I6 a RF-I20 y escribe su Argdown. No interviene ninguna inteligencia artificial, así que el mismo documento da siempre lo mismo.
2. Cada Argdown se valida con la biblioteca oficial, `@argdown/core`.
3. La versión en inglés parte de la misma estructura y solo reemplaza los textos por su traducción. Así los dos diagramas tienen los mismos nodos (RF-I21).
4. El resultado se guarda por documento, no en un solo archivo: `datos/documentos/<id>.json`, con Markdown, Argdown, títulos cortos y estado en los dos idiomas.

| Caso | Qué se guarda |
|---|---|
| Dos posturas con argumentos | Diagrama |
| Otro tipo de documento | Solo el texto, con el motivo para el maintainer |
| Debía tener diagrama y falló | El diagrama anterior, y un error con el documento y el motivo |
| Argumento repetido | Diagrama, y un aviso de dónde se repite |

Los motivos se ven en la sección de documentos de la página de revisión. Las pruebas actuales, `prueba_argdown_analisis.py`, se conservan.

**Mostrar** carga la biblioteca de diagramas solo al abrir el primero. El panel convive con el árbol porque cada uno tiene su propio lienzo y sus propios gestos. El texto de cada caja se mide antes de acomodar el diagrama (RF-H23). El Markdown pasa por la lista de etiquetas permitidas.

**Cuando falta algo**, el panel conserva lo que ofrece hoy: analizar la pregunta de la que sale una postura y volver a ella, aportar un análisis o completar un documento en Google Docs, y decir si no hay diagrama o versión en inglés.

**Sugerir eventos** (RF-H15) compara los títulos de los eventos con los textos del árbol y de sus documentos al publicar. El resultado solo se ve en la página de revisión.

**La plantilla y sus instrucciones** están en Google Docs. Los cambios de RF-I23 se entregan escritos al Product Owner para que los ponga.

## 8. Barra, guardar y compartir

*Cumple: parte J.*

**Enlace.** Los datos de una vista van después de `#`, comprimidos, con un número de versión al inicio. Llevan respuestas, resaltados, lo marcado, la vista, la posición y la música. El idioma y el tema van como parámetros. No llevan la certeza ni el borrador.

**Enlaces anteriores.** Si el enlace no tiene el formato nuevo, `enlaces.js` descarga la tabla de identificadores anteriores, lo traduce, abre la vista y cambia la dirección por la nueva. Lo que no tenga equivalencia se ignora.

**Lo que recuerda el navegador** se guarda con una versión. Al abrir la plataforma por primera vez se pasa lo que haya en `arbol-posturas/*`, con los identificadores traducidos. Un dato dañado se descarta sin afectar los demás.

**«Borrar todo»** dice cuántas respuestas, resaltados y anclajes se borran y pide confirmar. Borra lo que guarda el navegador, también el borrador de Edición. No toca idioma, tema, nombre ni las claves de las propuestas enviadas, para que la persona siga viendo qué pasó con ellas.

**Lo que no está en la vista** se conserva: la frase de bienvenida, que es otra cada vez que se abre; el contador de nodos y preguntas; los avisos breves de cada acción; y el modo simplificado del Cuestionario, que se recuerda.

**Descargar la imagen** copia el dibujo con sus colores y letras incluidos, y de ahí sale el PNG. Lo que no es oficial sale con su leyenda.

## 9. Pruebas

Se conservan `prueba-modelo.js` y `prueba-creencias.js`, y se agregan:

- el traslado y la exportación idéntica, con el archivo real;
- una edición de cada tipo, que solo cambie sus renglones;
- cruces y encimados en todas las vistas;
- cada acción de Edición, con los cambios que produce y su regreso con `Ctrl`+`Z`;
- el acomodo de 300 nodos en menos de 3 segundos;
- una lista de enlaces anteriores reales;
- recorridos en navegador de las seis vistas, en computadora y en teléfono.

## 10. Dónde se cumple cada requisito

| Requisitos | Sección |
|---|---|
| RF-A1 a RF-A20 | 2 |
| RF-A21 a RF-A31 | 3 |
| RF-A32 | 1 (`criterios.js`) |
| RF-B1 a RF-B39, RNF-B1, RNF-B2 | 4. El comportamiento actual se conserva |
| RF-C1 a RF-C18 | 4 |
| RF-D1 a RF-D40 | 5 |
| RF-E1 a RF-E8 | 5 y 8 (enlace) |
| RF-F1 a RF-F38 | 5 |
| RF-G1 a RF-G4, RF-G34 a RF-G41 | 6, y secciones 8 y 9 de la compartida |
| RF-G5 a RF-G33 | 6, con `edit-mode.js` |
| RF-H1 a RF-H25 | 7 |
| RF-I1 a RF-I23, RNF-I1 | 7 |
| RF-J1 a RF-J13 | 8, y sección 3 de la compartida |
