# Documentos de Unidad Doctrinal

## Por qué lo necesito

Los estudios de Unidad Doctrinal se escriben en Google Docs, pero ahí es difícil encontrarlos y recorrerlos. Necesito que cualquier persona pueda leerlos en la plataforma, pasar de uno a otro y encontrarlos en Google, sin tener que conocer la carpeta de Drive.

Esto ya existe y quiero que siga funcionando igual, dentro de la plataforma. Lo que cambia es la dirección: el sitio de los documentos hoy está en `unidad.whiteweb.mx` y pasará a `doctrinal.whiteweb.mx`, porque `unidad.whiteweb.mx` será la página de inicio de toda la plataforma.

## Cómo se ve

Los documentos ocupan todo el ancho del navegador, también en monitores grandes, y eso debe mantenerse.

Hoy solo tienen tema oscuro. En la plataforma usan el mismo tema que todo lo demás: oscuro por defecto, con la opción de cambiar a claro. No hace falta conservar los tonos exactos del sitio actual, porque es más importante que combinen con el resto de la plataforma.

Lo que sí debe conservarse es que todo se lea bien. Los documentos vienen de Google Docs con colores pensados para una hoja blanca, y en el tema oscuro cada uno se ajusta para que se lea sin dejar de distinguirse: textos, enlaces, tablas y resaltados.

Quien lo implemente debe abrir primero el sitio actual, ver cómo se ven los documentos y, fuera de esos tonos, mantenerlos igual, incluidos los detalles que no estén escritos aquí. Si para entonces la dirección ya cambió, todo está en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal).

## Traer los documentos de Google Docs

El original siempre es el de Google Docs. Se necesita traer una copia y pasarla a un formato que la plataforma pueda mostrar, sin perder nada en el camino: títulos, listas con varios niveles, tablas, imágenes, enlaces, notas, negritas y colores.

La plataforma nunca modifica el original, y la copia no se corrige a mano, porque la siguiente actualización borraría esa corrección. Los documentos tampoco se editan ni reciben propuestas desde la página.

### Que se actualicen solos

Hoy todos los documentos se traen a mano, en HTML. Me gustaría que la plataforma revise Google Docs periódicamente y traiga los cambios por su cuenta, si es posible y no implica demasiados problemas. También se debe poder pedir una actualización en el momento, sin esperar a la siguiente revisión.

- Los cambios a un documento que ya está publicado se publican solos, aunque el documento esté a medio editar.
- Un documento nuevo, o uno que ya no está en Google Docs, espera a que el maintainer decida si se publica o se quita.
- Si un documento falla al traerse, los demás se actualizan y ese conserva la copia que tenía.
- Después de cada actualización, el maintainer puede ver qué documentos son nuevos, cuáles cambiaron, cuáles se movieron, cuáles ya no están y cuáles fallaron.

Como el servidor local es inestable, los documentos deben poder leerse aunque esté apagado.

## Qué se publica y qué no

No todo lo que está en la carpeta es para el público. De cada documento, o de una carpeta completa, se puede decidir que:

- **se publique**, como la mayoría;
- **se publique, pero no aparezca en los resultados de Google** ni de otros buscadores de internet, como las plantillas y los documentos sin título;
- **no se publique**, como las obras de terceros o los procesos internos.

Los documentos que hoy están en alguno de esos dos últimos casos deben seguir igual.

La actualización también debe avisar al maintainer qué documentos necesitan atención: los que no tienen un título claro, una descripción o sus preguntas, y los que tienen enlaces rotos.

## Leer y pasar de un documento a otro

La puerta de entrada es el índice principal, «La Unidad Doctrinal». Desde ahí se llega a las secciones: Hermenéutica, Doctrinas, Compilados de Información para Estudios, Apologética, Evangelio y Primeros Pasos, Procesos y Recursos. Cada carpeta tiene su propio índice, y a todo documento publicado se debe poder llegar navegando, aunque su índice se haya quedado sin mencionarlo.

Desde cualquier documento se puede **subir** al que lo contiene: primero al índice de su carpeta, luego al de la carpeta de arriba, y así hasta el principal. El botón dice a dónde lleva. En el índice principal ya no hay a dónde subir, así que ahí no aparece. A la página de inicio se llega siempre con el logo del menú.

Muchos documentos se enlazan entre sí. Si el documento enlazado está publicado, el enlace debe abrirlo en la plataforma, con otro enlace discreto al lado para ver el original en Google Docs. Si no está publicado, lleva al original. Los enlaces a otra parte del mismo documento también deben funcionar, y cada documento debe tener un enlace a su propio original.

Los documentos deben leerse cómodamente en computadora y en teléfono.

Todos deben poder verse en español y en inglés. Los que están en español se traducen al inglés, y los que se escribieron originalmente en inglés se traducen al español. Se hace igual que en el resto de la plataforma: primero con una traducción automática y después con inteligencia artificial, con la marca que dice cuál de las dos tiene.

La dirección de cada documento, dentro de `doctrinal.whiteweb.mx`, también debe ser corta. Las del sitio actual ya están compartidas, otras páginas las usan y aparecen en Google, así que cada una debe llevar a su documento en la dirección nueva. El maintainer debe conocer antes la lista de las que cambian y lo que hay que ajustar para que los documentos no dejen de aparecer en las búsquedas de internet.

Me gustaría además poder buscar un documento por su título o por las preguntas que responde.

## Que la gente los encuentre

Los documentos se titulan con términos doctrinales, como «La Salvación Bautismal», pero la gente busca «¿el bautismo salva?». Para acercar esas dos cosas, cada documento muestra al inicio una lista de **preguntas que responde este documento**. Sirve para Google y otros buscadores de internet, y también para los asistentes de inteligencia artificial.

Esas preguntas salen de leer el documento completo, no de su título, y el documento de verdad las responde. Son tantas como haga falta, están escritas como las teclearía una persona y son neutrales. Los documentos pueden tener conclusiones, pero siempre son provisionales: ninguno está cerrado, y las preguntas no deben dar a entender que sí. Si el documento analiza un versículo, se incluye la pregunta sobre ese versículo. La misma pregunta no se repite en dos documentos: si pasa, se debe avisar al maintainer, porque quizá los documentos están duplicados.

Las puede escribir una inteligencia artificial, pero una persona las revisa antes de que se publiquen. Actualizar los documentos nunca debe publicar preguntas que nadie leyó, ni perder las que ya están revisadas. Los índices, las plantillas y los procesos internos no llevan preguntas.

Además, cada documento necesita un título y una descripción claros, y los buscadores de internet deben poder conocer la lista de todos los que están publicados.

Las preguntas, títulos y descripciones que ya existen deben pasar a la plataforma, y quiero conservar la medición de visitas que tiene el sitio actual.

## Si algo no está aquí

Este documento puede no cubrirlo todo. Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/unidad-doctrinal), y si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
