# Líneas internas

Este documento agrega una funcionalidad a [la línea del tiempo](../requerimientos-prd-narrative.md).

## Por qué lo necesito

Hay historias que se cuentan mejor juntas, como la vida de una persona o lo que pasó durante un reinado. Algunos de sus momentos merecen estar en la línea principal y otros no, porque la llenarían de detalles que solo importan dentro de esa historia.

Hoy se parece a esto lo que hay en Constantino: al entrar en él aparece una línea del tiempo más pequeña con lo que pasó en su reinado. Pero esa línea solo se ve desde Constantino, y sus eventos no pueden estar también en la línea principal. El Concilio de Nicea ocurrió en su reinado, está en la línea principal, y por eso no aparece en la de Constantino.

## Qué quiero

Una **línea interna** es una línea del tiempo pequeña que aparece en el detalle de un evento, con los eventos de una misma historia. Cada uno de sus eventos puede aparecer también en la línea principal o solo en la interna.

La misma línea interna aparece en **todos** los eventos de la línea principal que se relacionan con ella, no solo en uno. Por ejemplo, si Nicea fuera parte de la línea interna de Constantino, al hacer clic en ella desde Constantino la vista volaría a Nicea en la línea principal, y en su detalle seguiría apareciendo la misma línea interna, además del botón para regresar a Constantino. Así puedo moverme por toda la historia sin perderla de vista.

Una línea interna siempre está en al menos un evento de la línea principal. No puede quedar suelta, porque nadie la encontraría.

Un evento que está en las dos líneas es uno solo: el mismo texto y el mismo código QR, no una copia.

## Los eventos que solo están en la línea interna

También pueden tener su detalle completo, igual que cualquier otro. De lejos se ven pequeños, con su año, su título y un resumen, y al acercarse aparece todo.

## Un evento con varias líneas internas

Un evento puede ser parte de varias historias. En ese caso se abre una de sus líneas internas y aparece un listado con las otras, para poder cambiar. Si la persona llegó por una línea interna en específico, esa es la que se abre.

## Al presentar

«Siguiente» recorre la línea interna dentro del mismo detalle del evento: se acerca a cada uno de sus eventos en pequeño, con su resumen, y al terminar pasa al siguiente evento de la línea principal. Lo hace cada vez que se llega a un evento con línea interna, aunque ya se haya recorrido en otro. Para no repetirla debe haber un botón y un atajo, como `Ctrl`+`→`, que la salten completa.

## En teléfono

Me gustaría que también se vea bien ahí. Si se complica mucho, se puede sacrificar algo en la versión móvil, pero en computadora tiene que verse muy bien.

## Proponer y administrar

Es una estructura estándar, como lo es un evento, y no una gráfica hecha a mano para cada caso. Por eso los visitantes pueden proponer eventos para una línea interna que ya existe, o una línea interna nueva con sus eventos, siempre relacionada con al menos un evento de la línea principal. Yo decido, al revisar, cuáles aparecen también en la principal.

Yo puedo crear, corregir y borrar líneas internas, elegir en qué eventos aparecen y cambiar si un evento está en la línea principal.

## Lo que ya existe

La línea interna de Constantino pasa a esta estructura con los mismos cinco eventos que tiene hoy. No se agregan otros: los que falten los agrego yo después.

## Si algo no está aquí

Se sigue lo que dicen [los requerimientos de la línea del tiempo](../requerimientos-prd-narrative.md). Si ahí tampoco se resuelve, se le pregunta al Product Owner antes de decidir.
