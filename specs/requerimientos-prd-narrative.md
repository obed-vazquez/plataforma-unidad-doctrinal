# Lo que comparte toda la plataforma

El [issue de la plataforma](https://github.com/obed-vazquez/plataforma-unidad-doctrinal/issues/1) ya explica por qué la quiero, qué funcionalidades incluye y cómo se proponen y revisan los cambios. Aquí solo está lo que ese documento deja abierto y que aplica a varias funcionalidades a la vez.

## Qué debe cambiar y qué no

Quiero que cada funcionalidad se vea y funcione básicamente como hoy. Lo que cambia es el diseño, que se unifica, y la forma en que está construida por debajo. Las mejoras que vayan surgiendo prefiero dejarlas para después, cuando lo que ya existe esté funcionando en la plataforma.

Esto incluye el teléfono. La versión móvil de la línea del tiempo, por ejemplo, se ve muy bien y no quiero perderla.

## La página de inicio

La página de inicio lleva a cada funcionalidad, con una descripción corta de cada una, como lo hace hoy la del Vault. Además, quiero que quien llegue por primera vez entienda qué es Unidad Doctrinal y para qué existe la plataforma, con algo como esto:

> **Unidad Doctrinal** es una iniciativa liderada por un grupo de personas dedicadas a la investigación rigurosa, el estudio sistemático y la búsqueda constante de la verdad revelada por Dios.
>
> El propósito de esta plataforma es:
>
> 1. **Unificar:** reunir en un solo lugar los recursos y herramientas que se desarrollaron por separado, con un mismo diseño y una misma forma de trabajar.
> 2. **Expandir y profundizar:** agregar nuevos estudios, investigaciones, diagramas y recursos doctrinales.
> 3. **Fomentar la interconexión:** relacionar doctrinas, textos bíblicos, antecedentes históricos y temas teológicos de manera fluida y coherente.
> 4. **Abrir la participación:** que cualquier persona que esté estudiando pueda proponer mejoras.

El texto se puede ajustar al diseño de la página, siempre que conserve esas ideas.

## Lo que viene del Vault

La plataforma sustituye al [Vault](https://github.com/obed-vazquez/unidad-doctrinal-vault). El árbol, los libros de la Biblia y la tabla de inspiración salen de ahí y tienen su propia carpeta. Lo demás no es de ninguna funcionalidad en particular, así que pasa a la raíz de la plataforma:

- la página de inicio y el menú;
- los documentos de apologética en Markdown, y la forma de traerlos de Google Docs;
- las definiciones y las demás notas en Markdown;
- la guía para contribuir.

El Vault también se puede abrir en Obsidian, y me gustaría no perder eso con los documentos en Markdown.

El README del Vault no se puede pasar tal cual, porque lo presenta solo como una bóveda de notas. La plataforma sigue siendo eso, pero también es más: reúne todo el proyecto y es el punto de entrada a cada funcionalidad. El README nuevo debe presentarla así, decir qué es cada funcionalidad, en qué carpeta está y en qué dirección se abre, y conservar del anterior lo que siga siendo cierto.

## Traer los documentos en Markdown

El Vault trae de Google Docs la carpeta de apologética y la convierte a Markdown. Con esos documentos se generan además los Argdown que usa el árbol; las reglas para generarlos están en [los requerimientos del árbol](../arbol/specs/requerimientos-prd-narrative.md).

Hoy hay que hacerlo a mano. Me gustaría que la plataforma revise esa carpeta periódicamente y traiga los cambios por su cuenta, si es posible y no implica demasiados problemas. También se debe poder pedir una actualización en el momento.

- El original siempre es el de Google Docs. La copia no se corrige a mano, porque la siguiente actualización borraría esa corrección.
- Por ahora solo se trae apologética. Más adelante quizá se traigan otras carpetas, así que agregar una no debería ser complicado.
- Los cambios a un documento que ya está publicado se publican solos, aunque el documento esté a medio editar.
- Un documento nuevo, o uno que ya no está en Google Docs, espera a que el maintainer decida si se publica o se quita.
- Si un documento tiene varias pestañas, solo se publican las que el maintainer haya elegido. Una pestaña nueva queda oculta hasta que se decida si se muestra, y la decisión se recuerda.
- Si un documento falla al traerse, los demás se actualizan y ese conserva la copia que tenía. El maintainer puede ver qué cambió y qué falló.
- Si se pueden conservar los colores del texto, mejor, pero no es indispensable.

Los documentos que se leen en `doctrinal.whiteweb.mx` se traen aparte, en HTML, y eso está en [sus propios requerimientos](../unidad-doctrinal/specs/requerimientos-prd-narrative.md).

## Traducción

Todo debe estar en español y en inglés. Lo que se escribe en español se traduce al inglés, y lo que se escribe originalmente en inglés, como algunos documentos, se traduce al español de la misma manera.

El idioma es uno solo para toda la plataforma. La primera vez se usa el idioma del navegador: si está en inglés, la plataforma abre en inglés, y en cualquier otro caso abre en español. Siempre se puede cambiar, y lo que la persona elija se recuerda en todas las funcionalidades. Si un enlace indica un idioma, se abre en ese. Cambiarlo no debe recargar la página ni mover a la persona de donde estaba.

La traducción se hace en dos pasos:

1. **Primero, automática.** Cuando alguien escribe o propone algo, o cuando llega un documento nuevo, un servicio externo lo traduce en ese momento. No se le puede pedir a una inteligencia artificial que lo haga de inmediato con cada propuesta.
2. **Después, con inteligencia artificial.** Una vez que el Product Owner aprueba el cambio, o que el documento ya está publicado, la inteligencia artificial hace la traducción buena y reemplaza a la automática.

Para eso cada texto necesita una marca que diga si todavía tiene la traducción automática o si ya lo tradujo la inteligencia artificial. Así se puede saber en cualquier momento qué falta. Si después cambia el texto original, su traducción deja de estar al día y vuelve a pasar por lo mismo, pero solo ese fragmento y no todo el documento.

Con esto lo normal es que todo tenga al menos la traducción automática. Si el servicio externo falla, el texto se muestra mientras tanto en su idioma original, se marca como pendiente y se vuelve a intentar.

Las traducciones que ya existen se conservan, sobre todo las que se escribieron a mano o ya se revisaron. Los términos doctrinales y los nombres propios deben traducirse siempre igual en toda la plataforma.

## Tema

La plataforma abre siempre en tema oscuro. Quien prefiera el claro lo puede cambiar, y su navegador lo recuerda para todas las funcionalidades.

Los colores deben ser consistentes en toda la plataforma. No hace falta conservar los tonos exactos que hoy tiene cada sitio: quien lo implemente puede elegir un tema oscuro y uno claro que combinen con todo.

## Música

Hoy el árbol y la línea del tiempo tienen cada uno su propia música, y así debe quedarse: cada funcionalidad conserva la suya, y las que hoy no tienen siguen sin música. Al pasar de una a otra, la música cambia o se detiene.

Lo que sí puede ser igual es el control para encenderla, apagarla y ajustar el volumen, con el mismo aspecto y en el mismo lugar en las funcionalidades que tengan música.

## El menú para pasar de una funcionalidad a otra

Una persona que está en el árbol debe poder irse a la línea del tiempo, a los documentos o a cualquier otra funcionalidad sin tener que volver primero a la página de inicio. Para eso, los sitios de hoy ya tienen un menú parecido arriba a la izquierda. En la plataforma debe ser uno solo, unificado y consistente: el mismo menú, en el mismo lugar, con el mismo aspecto y el mismo comportamiento en todas las funcionalidades.

El menú tiene dos partes: el logo de Unidad Doctrinal, que lleva a la página de inicio, y a su lado el nombre de la funcionalidad en la que está la persona, con su ícono y una flecha. Al pulsar el nombre se despliega, encima de la página, una lista con la página de inicio y todas las funcionalidades, cada una con su ícono, en el mismo orden que la página de inicio. Aquella en la que está la persona aparece marcada. Si el nombre no cabe, como en un teléfono, queda solo su ícono.

Mientras esa lista de funcionalidades está desplegada:

- **Para cerrarla sin ir a ningún lado**, se presiona `Esc`, se hace clic en cualquier parte fuera de la lista o se vuelve a pulsar el nombre.
- **Para elegir una funcionalidad sin usar el ratón**, se recorre la lista con las flechas del teclado y se presiona `Enter`.
- **Los atajos de teclado de la página que está detrás no funcionan.** Por ejemplo, en el árbol la tecla `T` cambia el tema y la `R` reorganiza las tarjetas. Si alguien presiona esas teclas con la lista abierta, no debe pasar nada en el árbol, para no cambiar algo por accidente. Al cerrar la lista, los atajos vuelven a funcionar.

Lo mismo vale para el resto de la barra de arriba. Hoy cada sitio tiene la suya. Debe ser la misma en todos lados, con los controles flotando sobre la página como en la línea del tiempo: el menú a la izquierda, lo que se está viendo al centro y, a la derecha, los controles de cada funcionalidad y después el idioma, la música y el tema, siempre en el mismo lugar.

## Direcciones cortas

Las direcciones de hoy están mal armadas. Para llegar al árbol, por ejemplo, hay que pasar por `doctrinal.whiteweb.mx/recursos/diagramas/arbol-web/`. Además, hoy `doctrinal.whiteweb.mx` abre la página de inicio y `unidad.whiteweb.mx` abre los documentos, y quiero que sea al revés: `unidad` para entrar a toda la plataforma y `doctrinal` para los documentos. Después del dominio va directamente el nombre de la funcionalidad, corto y en inglés:

- **`unidad.whiteweb.mx`**: la página de inicio. Presenta la plataforma y lleva a cada una de las funcionalidades. Está en la raíz del repositorio.
- **`doctrinal.whiteweb.mx`**: los documentos de Unidad Doctrinal, que se escriben en Google Docs y aquí se leen y se recorren. Es la única funcionalidad con su propio dominio, así que no lleva nada después. Se llega escribiendo la dirección o desde la página de inicio. Está en la carpeta `unidad-doctrinal`.
- **`unidad.whiteweb.mx/tree`**: el árbol de posturas y creencias. Con preguntas ayuda a descubrir cómo se llama lo que cada quien cree, y permite explorar, comparar y estudiar las posturas. Está en la carpeta `arbol`.
- **`unidad.whiteweb.mx/timeline`**: la línea del tiempo de las Escrituras, para recorrer sus eventos, con guías y presentaciones. Está en la carpeta `linea-del-tiempo`.
- **`unidad.whiteweb.mx/bible`**: la Biblia, para leerla y estudiarla con notas, resaltados y marcadores. La aplicación se llama Truth and Bible y está en su propio repositorio, `truth-and-bible`.
- **`unidad.whiteweb.mx/bible-books`**: los libros de la Biblia. Muestra cómo cada tradición los cuenta, los nombra y los ordena. Está en la carpeta `libros-de-la-biblia`.
- **`unidad.whiteweb.mx/resources`**: los recursos, que reúnen las herramientas pequeñas. Por ahora es la tabla de inspiración.
- **`unidad.whiteweb.mx/inspiration`**: la tabla que compara las posturas sobre la inspiración y el origen del texto bíblico. Está en la carpeta `recursos/tabla-inspiracion`.

Esto es solo la dirección. Los nombres que ve la persona siguen en su idioma, como «Árbol de posturas y creencias».

Aunque sean dos dominios, para la persona es una sola plataforma: el menú, el idioma y el tema deben seguir igual al pasar de uno a otro.

Las direcciones anteriores ya aparecen en Google y otras páginas las usan. Por eso deben llevar a la nueva, y los buscadores de internet deben enterarse del cambio para que no se pierda lo ganado. Antes de cambiarlas, el maintainer debe tener la lista de direcciones anteriores y nuevas, y lo que le toca ajustar. Los códigos QR ya impresos de la línea del tiempo usan `timeline.whiteweb.mx`, así que ese dominio debe conservarse y llevar a cada evento en su dirección nueva. Los enlaces antiguos del árbol que guardan una vista deben abrir el árbol en esa misma vista.

## Si algo no está aquí

Este documento puede no cubrirlo todo. Lo que falte se busca primero en los repositorios anteriores, y si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
