# Línea del tiempo de las Escrituras

## Por qué lo necesito

La historia es mucha información, y nadie la va a recorrer por obligación. Aquí cabe la de la Biblia y sus traducciones, la de la doctrina, la de las iglesias, los acontecimientos importantes del mundo que las rodeaba y cualquier otro tema que ayude a entenderlas. No es una lista cerrada. Quiero que se pueda explorar en una línea del tiempo que invite a acercarse, y en la que siempre haya algo más que descubrir.

También la uso para presentar, imprimir y compartir, así que debe servir para eso y no solo para leer en silencio.

Esto ya existe en [timeline.whiteweb.mx](https://timeline.whiteweb.mx) y me gusta cómo quedó. En la plataforma quiero conservar sus funciones y sumarle lo que este documento pide. Entre lo que cambia está el diseño, que se unifica con el del resto de la plataforma, y que los visitantes puedan proponer eventos y correcciones, y yo administrarlos desde la página.

## Que se vea muy bien

Es lo más importante. Si se ve mal, no se lee. Una versión que funciona pero se ve pobre o genérica no está terminada.

- De lejos debe dar ganas de explorar. No debe parecer una tabla ni el cronograma de un proyecto.
- Los movimientos deben ser fluidos, y lo que aparece no debe saltar de golpe a la pantalla.
- En cualquier punto donde la persona se detenga, la vista debe verse compuesta a propósito: ni vacía ni amontonada.
- El contenido no va en cajas ni en tarjetas, porque dan la idea de que ahí termina todo. Las excepciones son los videos, los controles y las tarjetas de una gráfica que relaciona eventos.
- Nada se encima y el texto siempre se lee nítido.
- No hacen falta marcas para avisar que algo tiene más detalle, porque todo responde al acercarse o al hacer clic.

Todo esto aplica igual en teléfono y en los dos temas.

## Acercarse para descubrir

La línea representa el tiempo a escala real. De lejos se ven solo las eras y los menús de las guías. Al acercarse van apareciendo los eventos, y luego el detalle de cada uno: primero el año y el título, después la imagen, el resumen y al final el texto completo. Al alejarse desaparecen en el orden contrario. Unos eventos tienen poco que mostrar y en otros se puede entrar una y otra vez.

Un evento de un solo año es un punto, y uno que dura varios es una barra. Si dos barras se enciman en el tiempo, van en carriles distintos. Cuando una fecha es aproximada lleva `~`, y la barra se desvanece de ese lado. Un evento puede seguir vigente hasta hoy.

Un evento puede mostrar en su detalle una línea del tiempo más pequeña, con los eventos de una misma historia. Por ejemplo, lo que pasó durante el reinado de Constantino aparece dentro de Constantino al acercarse. Es una funcionalidad con sus propios requerimientos: [líneas internas](lineas-internas/requerimientos-prd-narrative.md).

Los textos largos se leen moviendo el diagrama, sin cuadros con su propia barra de desplazamiento.

## Moverse

La referencia es Prezi, porque sus controles hacen que este tipo de diagrama se sienta natural:

- Se arrastra desde cualquier punto, también encima de un texto, una imagen o un video.
- La rueda acerca y aleja hacia el cursor. En un panel táctil o en un teléfono se hace con los dedos.
- Un clic lleva hasta un evento, y otro clic abre su lectura completa. El clic derecho o `Esc` salen un nivel.
- Hay botones para ir al inicio, subir un nivel, acercar, alejar y ver en pantalla completa, y todo se puede hacer con el teclado.
- Hay una ayuda breve que explica cómo moverse, y nadie debe poder perderse fuera del diagrama.

Abajo, una barra dice siempre en qué época, año y evento está la persona, con una línea del tiempo pequeña para saltar a otra época y los controles de anterior y siguiente. De lejos, cuando todavía no se entra a nada, esa barra queda vacía. Si se llega a un evento por un enlace de otro, aparece un botón para regresar.

### En teléfono

Quiero conservar la versión móvil que ya existe: la línea en vertical, los mismos gestos y funciones, y el texto en una hoja que ocupa el ancho de la pantalla sin tapar las gráficas. Los botones que no caben pasan a un menú. Al girar el teléfono, la persona sigue en el mismo lugar.

## Presentar

Con «siguiente» y «anterior» se recorre todo como una presentación, acercándose a cada punto. Lo normal es que siga el orden de las fechas, pero yo puedo definir otro. En un evento, primero se ve el encabezado, luego la lectura completa y después los pasos que tenga: mostrar algo, acercarse a una parte de una gráfica o empezar un video.

Si la persona se desvía para explorar, «siguiente» continúa donde se había quedado. Lo que está oculto por los filtros se salta.

### Guías

Al inicio hay varios menús, llamados guías, y cada uno lleva a los eventos de un tema. Hoy son «La Biblia y sus versiones», «Teología y doctrina», «Historia y cultura» y «La Iglesia Católica Romana». Al elegir un punto, la vista vuela hasta él, y desde ahí se puede volver al menú de la guía o salir de ella. Dentro de una guía, «siguiente» recorre solo sus puntos.

Yo decido qué lleva cada guía: una lista en el orden que yo quiera o todos los eventos de una categoría.

## Los eventos

Cada evento tiene su año o rango, título, un resumen corto y un texto completo que puede llevar negritas, listas, enlaces e imágenes. Puede tener categorías, una imagen y enlaces a otros eventos. Los datos dudosos se marcan dentro del texto, y las citas bíblicas dicen su versión, de preferencia la 1602 Purificada, así: `Hch 15.1 (1602P)`.

Con solo esos datos, un evento nuevo ya se debe ver terminado, tenga o no imagen. Algunos tienen además una presentación propia, y todas deben conservarse: videos, puntos conectados que muestran de dónde viene cada cosa (como la familia Reina-Valera), comparaciones de lecturas entre manuscritos, crónicas, mapas de relaciones entre eventos, listas enfrentadas y grupos que se abren al acercarse. El texto de esas gráficas es texto y no parte de la imagen, para poder traducirlo, y las imágenes que lo requieran muestran su crédito.

Los videos se cargan solo cuando alguien los pide, y se puede seguir moviendo el diagrama mientras suenan. Si la persona se aleja, el video sigue en una esquina. Solo suena uno a la vez.

Al pasar a la plataforma no se debe perder ningún evento, era, categoría, guía, gráfica ni traducción.

### Textos pendientes de revisión

A veces solo tengo el año, el nombre y una idea, y el texto completo se genera a partir de eso, con el mismo tono que los demás. Ese texto no debe inventar fechas, nombres ni citas, y lo que no se pueda sustentar se marca como dudoso. Queda pendiente hasta que yo lo apruebe, y necesito poder ver qué textos, traducciones y datos dudosos me faltan por revisar.

## Buscar y filtrar

Se puede buscar un evento por su título o por su año, en cualquiera de los dos idiomas, y volar hasta él. Si está oculto por un filtro, también aparece y lo dice.

Los filtros son por categoría. Se puede pedir que un evento tenga alguna de las elegidas o todas, y se ve cuántos filtros hay activos. Ocultar no mueve lo demás de su lugar, y las eras siempre se ven. También se puede resaltar una categoría sin ocultar las otras, tanto en computadora como en teléfono.

Las categorías de hoy son Versiones de la Biblia, Teología y Doctrina, Historia y Cultura, Iglesia Católica Romana e Historia landmarquista. Debo poder agregar otras.

## Imprimir y compartir

Se puede imprimir la lista de los eventos que se están viendo, en orden y en el idioma elegido. Cada evento lleva un código QR que lo abre en la página, y también se imprimen el título, el enlace y el QR de sus videos.

El enlace de la página guarda lo que se está viendo: el evento, los filtros, lo resaltado, la guía, el idioma y la música.

**Los códigos QR que ya imprimimos deben seguir llevando a su evento**, también los de la primera versión del sitio. Por eso el identificador de un evento no debe cambiar, aunque cambien su fecha o su título. Un enlace a un evento que ya no existe abre la línea del tiempo sin error.

## Proponer y administrar

Cualquier visitante puede proponer un evento nuevo o corregir uno que ya existe, sin cuenta y sin escribir código, y ver cómo queda en su propia vista antes de enviarlo. Usa siempre el formato estándar: no puede agregar gráficas ni videos. Si corrige un evento que los tiene, se conservan. Tampoco puede proponer que se borre un evento.

Para eso hay un modo de edición, donde se puede cambiar cualquier texto, fecha o imagen de un evento en su lugar. Un evento nuevo se agrega con un símbolo de más en la gráfica, y uno que es parte de otro, desde ese otro evento. Lo que se cambia queda marcado sobre la misma gráfica, y al revisar yo lo veo marcado igual que quien lo propuso.

Yo veo cada propuesta sobre la misma línea, con lo que hay hoy y lo que cambiaría. También puedo agregar, corregir y borrar eventos directamente, además de editar las eras, las categorías y las guías. Al borrar se me pide confirmación y puedo recuperar lo borrado.

## Cambios agregados

- [Líneas internas](lineas-internas/requerimientos-prd-narrative.md): una misma historia que se puede ver y recorrer desde varios eventos.

## Si algo no está aquí

Este documento puede no cubrirlo todo. Lo que falte se busca primero en el [repositorio anterior](https://github.com/obed-vazquez/scripture-timeline), y si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
